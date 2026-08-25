import JSZip from 'jszip';
import type { CategoryValues, FaturamentoData, PacData } from '@/types/ccn';
import type { CcnImportPreview } from '@/types/importacao';

const ZIP_MAX_BYTES = 5 * 1024 * 1024;
const EXTRACTED_MAX_BYTES = 10 * 1024 * 1024;
const ENTRY_MAX = 30;
const UNITS = ['PRED', 'MAN', 'CMD', 'LOC'] as const;

type Jsonish = null | boolean | number | string | Jsonish[] | { [key: string]: Jsonish };

class LiteralParser {
  private i = 0;
  constructor(private readonly source: string) {}

  parse(): Jsonish {
    const value = this.value();
    this.ws();
    if (this.i !== this.source.length) throw new Error(`Conteúdo inesperado próximo de "${this.source.slice(this.i, this.i + 24)}".`);
    return value;
  }

  private ws() { while (/\s/.test(this.source[this.i] ?? '')) this.i++; }
  private peek() { this.ws(); return this.source[this.i]; }
  private take(expected: string) {
    this.ws();
    if (this.source[this.i] !== expected) throw new Error(`Esperado "${expected}" na posição ${this.i}.`);
    this.i++;
  }

  private value(): Jsonish {
    const c = this.peek();
    if (c === '{') return this.object();
    if (c === '[') return this.array();
    if (c === '"' || c === "'") return this.string();
    if (c === '-' || /[0-9]/.test(c ?? '')) return this.number();
    const id = this.identifier();
    if (id === 'null') return null;
    if (id === 'true') return true;
    if (id === 'false') return false;
    throw new Error(`Valor não suportado: ${id || '(vazio)'}.`);
  }

  private object(): { [key: string]: Jsonish } {
    const out: { [key: string]: Jsonish } = {};
    this.take('{');
    if (this.peek() === '}') { this.i++; return out; }
    while (true) {
      const c = this.peek();
      let key: string;
      if (c === '"' || c === "'") key = this.string();
      else if (c === '-' || /[0-9]/.test(c ?? '')) key = String(this.number());
      else key = this.identifier();
      if (!key) throw new Error(`Chave de objeto inválida na posição ${this.i}.`);
      this.take(':');
      out[key] = this.value();
      const next = this.peek();
      if (next === '}') { this.i++; break; }
      this.take(',');
      if (this.peek() === '}') { this.i++; break; }
    }
    return out;
  }

  private array(): Jsonish[] {
    const out: Jsonish[] = [];
    this.take('[');
    if (this.peek() === ']') { this.i++; return out; }
    while (true) {
      out.push(this.value());
      const next = this.peek();
      if (next === ']') { this.i++; break; }
      this.take(',');
      if (this.peek() === ']') { this.i++; break; }
    }
    return out;
  }

  private string(): string {
    this.ws();
    const quote = this.source[this.i++];
    let out = '';
    while (this.i < this.source.length) {
      const c = this.source[this.i++];
      if (c === quote) return out;
      if (c !== '\\') { out += c; continue; }
      const e = this.source[this.i++];
      if (e === 'n') out += '\n';
      else if (e === 'r') out += '\r';
      else if (e === 't') out += '\t';
      else if (e === 'b') out += '\b';
      else if (e === 'f') out += '\f';
      else if (e === 'v') out += '\v';
      else if (e === '0') out += '\0';
      else if (e === 'u') {
        const hex = this.source.slice(this.i, this.i + 4);
        if (!/^[0-9a-fA-F]{4}$/.test(hex)) throw new Error('Escape Unicode inválido.');
        out += String.fromCharCode(Number.parseInt(hex, 16));
        this.i += 4;
      } else if (e === 'x') {
        const hex = this.source.slice(this.i, this.i + 2);
        if (!/^[0-9a-fA-F]{2}$/.test(hex)) throw new Error('Escape hexadecimal inválido.');
        out += String.fromCharCode(Number.parseInt(hex, 16));
        this.i += 2;
      } else out += e ?? '';
    }
    throw new Error('String sem fechamento no arquivo de origem.');
  }

  private number(): number {
    this.ws();
    const rest = this.source.slice(this.i);
    const match = rest.match(/^-?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/);
    if (!match) throw new Error(`Número inválido na posição ${this.i}.`);
    this.i += match[0].length;
    const value = Number(match[0]);
    if (!Number.isFinite(value)) throw new Error(`Número fora do intervalo: ${match[0]}.`);
    return value;
  }

  private identifier(): string {
    this.ws();
    const match = this.source.slice(this.i).match(/^[A-Za-z_$][A-Za-z0-9_$-]*/);
    if (!match) return '';
    this.i += match[0].length;
    return match[0];
  }
}

function parseLiteral<T>(source: string): T {
  return new LiteralParser(source.trim()).parse() as T;
}

function balancedLiteral(source: string, start: number): string {
  let i = start;
  while (/\s/.test(source[i] ?? '')) i++;
  const opener = source[i];
  if (opener === '"' || opener === "'") {
    const begin = i++;
    let escaped = false;
    for (; i < source.length; i++) {
      const c = source[i];
      if (escaped) { escaped = false; continue; }
      if (c === '\\') { escaped = true; continue; }
      if (c === opener) return source.slice(begin, i + 1);
    }
    throw new Error('Literal de texto sem fechamento.');
  }
  if (opener !== '[' && opener !== '{') {
    const end = source.indexOf(';', i);
    if (end < 0) throw new Error('Constante sem fechamento.');
    return source.slice(i, end).trim();
  }
  const closer = opener === '[' ? ']' : '}';
  const begin = i;
  let depth = 0;
  let quote = '';
  let escaped = false;
  for (; i < source.length; i++) {
    const c = source[i];
    if (quote) {
      if (escaped) { escaped = false; continue; }
      if (c === '\\') { escaped = true; continue; }
      if (c === quote) quote = '';
      continue;
    }
    if (c === '"' || c === "'") { quote = c; continue; }
    if (c === opener) depth++;
    if (c === closer) {
      depth--;
      if (depth === 0) return source.slice(begin, i + 1);
    }
  }
  throw new Error('Estrutura sem fechamento no arquivo de faturamento.');
}

function extractConst<T>(source: string, name: string): T {
  const match = new RegExp(`\\bconst\\s+${name}\\s*=`).exec(source);
  if (!match) throw new Error(`Constante obrigatória não encontrada: ${name}.`);
  const literal = balancedLiteral(source, match.index + match[0].length);
  return parseLiteral<T>(literal);
}

function assertRecord(value: unknown, label: string): asserts value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`${label} inválido.`);
}

function sumSeries(values: Array<number | null>) { return values.reduce((sum, value) => sum + (value ?? 0), 0); }
function sumCategory(values: CategoryValues) { return UNITS.reduce((sum, unit) => sum + Number(values[unit] ?? 0), 0); }
function sumCarteiraRows(rows: Array<{ sp: CategoryValues; rj: CategoryValues }>) { return rows.reduce((sum, row) => sum + sumCategory(row.sp) + sumCategory(row.rj), 0); }

async function sha256(file: File) {
  const hash = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function decodeFaturamentoExport(source: string) {
  const trimmed = source.trim();
  const prefix = 'export default ';
  if (!trimmed.startsWith(prefix)) throw new Error('faturamentoHtml.js não possui o formato esperado (export default).');
  const literal = trimmed.slice(prefix.length).replace(/;\s*$/, '');
  try { return JSON.parse(literal) as string; }
  catch { throw new Error('Não foi possível decodificar o HTML embutido em faturamentoHtml.js.'); }
}

function extractPac(source: string): PacData {
  const match = /\bconst\s+DATA\s*=/.exec(source);
  if (!match) throw new Error('Dashboard.jsx não contém a constante DATA esperada.');
  const literal = balancedLiteral(source, match.index + match[0].length);
  let data: unknown;
  try { data = JSON.parse(literal); }
  catch { throw new Error('A constante DATA de Dashboard.jsx deixou de ser JSON válido.'); }
  assertRecord(data, 'DATA PAC');
  if (!Array.isArray(data.projetos) || !Array.isArray(data.coordenadores)) throw new Error('DATA PAC não contém projetos/coordenadores no formato esperado.');
  assertRecord(data.portfolio, 'portfolio');
  if (!Array.isArray(data.portfolio.history)) throw new Error('portfolio.history ausente no PAC.');
  assertRecord(data.meta, 'meta PAC');
  return data as unknown as PacData;
}

function extractFaturamento(source: string) {
  const html = decodeFaturamentoExport(source);
  const months = extractConst<string[]>(html, 'months');
  const monthlySP = extractConst<Array<number | null>>(html, 'monthlySP');
  const monthlyRJ = extractConst<Array<number | null>>(html, 'monthlyRJ');
  const catMonthlySP = extractConst<Record<(typeof UNITS)[number], Array<number | null>>>(html, 'catMonthlySP');
  const catMonthlyRJ = extractConst<Record<(typeof UNITS)[number], Array<number | null>>>(html, 'catMonthlyRJ');
  const catTotals = extractConst<FaturamentoData['catTotals']>(html, 'catTotals');
  const carteiraData = extractConst<FaturamentoData['carteiraData']>(html, 'carteiraData');

  if (months.length !== 12 || monthlySP.length !== 12 || monthlyRJ.length !== 12) throw new Error('Faturamento precisa conter 12 posições mensais.');
  for (const unit of UNITS) {
    if (!Array.isArray(catMonthlySP[unit]) || catMonthlySP[unit].length !== 12) throw new Error(`catMonthlySP.${unit} inválido.`);
    if (!Array.isArray(catMonthlyRJ[unit]) || catMonthlyRJ[unit].length !== 12) throw new Error(`catMonthlyRJ.${unit} inválido.`);
  }
  if (!carteiraData?.['2026']?.rows || !carteiraData?.['2027']?.rows) throw new Error('Carteira 2026/2027 não encontrada no arquivo de faturamento.');

  const totals = { sp: sumSeries(monthlySP), rj: sumSeries(monthlyRJ), total: sumSeries(monthlySP) + sumSeries(monthlyRJ) };
  const faturamento: Omit<FaturamentoData, 'carteiraData'> = {
    months,
    monthlySP,
    monthlyRJ,
    totals,
    catLabels: [...UNITS],
    catMonthlySP,
    catMonthlyRJ,
    catTotals,
  };
  return { faturamento, carteiraData };
}

function findUniqueEntry(zip: JSZip, basename: string) {
  const entries = Object.values(zip.files).filter((entry) => !entry.dir && entry.name.split('/').pop() === basename);
  if (entries.length === 0) throw new Error(`${basename} não encontrado dentro do ZIP.`);
  if (entries.length > 1) throw new Error(`ZIP ambíguo: existem ${entries.length} arquivos chamados ${basename}.`);
  return entries[0];
}

export async function parseCcnZip(file: File): Promise<CcnImportPreview> {
  if (!/\.zip$/i.test(file.name)) throw new Error('Selecione o arquivo ZIP de atualização da CCN.');
  if (file.size <= 0) throw new Error('O arquivo selecionado está vazio.');
  if (file.size > ZIP_MAX_BYTES) throw new Error(`ZIP excede o limite de ${ZIP_MAX_BYTES / 1024 / 1024} MB.`);

  const zip = await JSZip.loadAsync(await file.arrayBuffer(), { checkCRC32: true, createFolders: false });
  const entries = Object.values(zip.files).filter((entry) => !entry.dir);
  if (entries.length > ENTRY_MAX) throw new Error(`ZIP possui ${entries.length} arquivos; limite de segurança: ${ENTRY_MAX}.`);
  const dashboard = findUniqueEntry(zip, 'Dashboard.jsx');
  const faturamentoFile = findUniqueEntry(zip, 'faturamentoHtml.js');
  const [dashboardText, faturamentoText] = await Promise.all([dashboard.async('string'), faturamentoFile.async('string')]);
  const extractedBytes = new Blob([dashboardText, faturamentoText]).size;
  if (extractedBytes > EXTRACTED_MAX_BYTES) throw new Error('Conteúdo descompactado excede o limite de segurança de 10 MB.');

  const pac = extractPac(dashboardText);
  const { faturamento, carteiraData } = extractFaturamento(faturamentoText);
  const warnings: string[] = [];
  if (!/^PainelUnificado_JSX(?:.*)?\.zip$/i.test(file.name)) warnings.push('O nome do ZIP difere do padrão PainelUnificado_JSX.zip; a estrutura interna foi validada mesmo assim.');

  const carteira2026 = sumCarteiraRows(carteiraData['2026'].rows);
  const carteira2027 = sumCarteiraRows(carteiraData['2027'].rows);
  const diff2026 = carteira2026 - Number(carteiraData['2026'].totals.grand ?? 0);
  const diff2027 = carteira2027 - Number(carteiraData['2027'].totals.grand ?? 0);
  if (Math.abs(diff2026) > 0.02) warnings.push(`Carteira 2026: soma das linhas difere do total declarado em ${diff2026.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}.`);
  if (Math.abs(diff2027) > 0.02) warnings.push(`Carteira 2027: soma das linhas difere do total declarado em ${diff2027.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}.`);
  const nullMargins = pac.projetos.filter((project) => project.margem_pct_atual == null).length;
  if (nullMargins) warnings.push(`${nullMargins} projetos PAC estão sem margem % atual; esses valores serão preservados como N/D.`);

  const file_sha256 = await sha256(file);
  return {
    payload: {
      source: {
        filename: file.name,
        file_size: file.size,
        file_sha256,
        dashboard_entry: dashboard.name,
        faturamento_entry: faturamentoFile.name,
      },
      pac,
      faturamento,
      carteiraData,
    },
    warnings,
    metrics: {
      pac_projects: pac.projetos.length,
      pac_completed: pac.projetos.filter((project) => project.concluido).length,
      pac_coordinators: pac.coordenadores.length,
      realized_total: faturamento.totals.total,
      carteira_2026: carteira2026,
      carteira_2027: carteira2027,
      null_margin_projects: nullMargins,
    },
  };
}

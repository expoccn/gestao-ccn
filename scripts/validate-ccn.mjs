import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const src = path.join(root, 'src');
const fail = (message) => { console.error(`ERRO: ${message}`); process.exitCode = 1; };
const read = (file) => fs.readFileSync(file, 'utf8');
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
const tsFiles = walk(src).filter((file) => /\.tsx?$/.test(file));

// Imports locais
for (const file of tsFiles) {
  const text = read(file);
  const specs = [...text.matchAll(/(?:from\s+|import\s*)['"]([^'"]+)['"]/g)].map((match) => match[1]);
  for (const original of specs) {
    if (!original.startsWith('.') && !original.startsWith('@/')) continue;
    const spec = original.split('?')[0];
    const base = spec.startsWith('@/') ? path.join(src, spec.slice(2)) : path.resolve(path.dirname(file), spec);
    const candidates = [base, `${base}.ts`, `${base}.tsx`, `${base}.js`, `${base}.jsx`, `${base}.css`, path.join(base, 'index.ts'), path.join(base, 'index.tsx')];
    if (!candidates.some(fs.existsSync)) fail(`import local não resolvido: ${path.relative(root, file)} -> ${original}`);
  }
}

// Rotas
const routeTree = read(path.join(src, 'routeTree.gen.ts'));
const routeFiles = fs.readdirSync(path.join(src, 'routes')).filter((file) => file.endsWith('.tsx') && file !== '__root.tsx');
for (const file of routeFiles) {
  const text = read(path.join(src, 'routes', file));
  const match = text.match(/createFileRoute\(['"]([^'"]+)['"]\)/);
  if (match && !routeTree.includes(`'${match[1]}'`)) fail(`rota ausente no routeTree: ${match[1]}`);
}
for (const legacy of ['/energia-pue', '/disponibilidade', '/manutencao', '/capacidade', '/climatizacao', '/diesel', '/racks', '/plano-acao', '/analises-ia']) {
  if (routeTree.includes(legacy)) fail(`rota legada ainda presente: ${legacy}`);
}

// Tema
const css = read(path.join(src, 'styles.css'));
const rootBlock = css.match(/:root\s*\{([^}]*)\}/s)?.[1] ?? '';
const darkBlock = css.match(/\.dark\s*\{([^}]*)\}/s)?.[1] ?? '';
for (const token of ['--background', '--foreground', '--card', '--primary', '--muted-foreground', '--border', '--sidebar', '--chart-blue', '--success', '--warning', '--critical']) {
  if (!rootBlock.includes(token)) fail(`token ausente no tema claro: ${token}`);
  if (!darkBlock.includes(token)) fail(`token ausente no tema escuro: ${token}`);
}

// Dados
const snapshot = JSON.parse(read(path.join(src, 'data', 'ccn-mock.json')));
if (!routeTree.includes("'/importacao-dados'")) fail('rota de importação ausente');
const pkg = JSON.parse(read(path.join(root, 'package.json')));
if (!pkg.dependencies?.jszip) fail('dependência jszip ausente');
const importRoute = read(path.join(src, 'routes', 'importacao-dados.tsx'));
if (!importRoute.includes('parseCcnZip') || !importRoute.includes('commitCcnImport')) fail('rota de importação sem parser/commit');
const importParser = read(path.join(src, 'lib', 'importCcnZip.ts'));
if (/new Function|\beval\s*\(/.test(importParser)) fail('parser de importação não pode executar código do ZIP');
const faturamento = snapshot.faturamento;
const pac = snapshot.pac;
const realized = [...faturamento.monthlySP, ...faturamento.monthlyRJ].reduce((sum, value) => sum + (value ?? 0), 0);
const carteira2026 = faturamento.carteiraData['2026'].rows.reduce((sum, row) => sum + ['PRED', 'MAN', 'CMD', 'LOC'].reduce((rowSum, unit) => rowSum + row.sp[unit] + row.rj[unit], 0), 0);
if (Math.abs(realized - 22242450.09) > 0.02) fail(`faturamento realizado divergente: ${realized}`);
if (Math.abs(carteira2026 - 13953055) > 0.02) fail(`carteira 2026 (soma das linhas) divergente: ${carteira2026}`);
if (pac.projetos.length !== 213 || pac.meta.total_projetos !== 213) fail('quantidade PAC divergente de 213 projetos');
if (pac.projetos.filter((project) => project.concluido).length !== 104) fail('quantidade PAC concluída divergente de 104');

if (!process.exitCode) {
  console.log(`OK: ${tsFiles.length} arquivos TS/TSX com imports locais resolvidos.`);
  console.log(`OK: ${routeFiles.length} rotas de arquivo conferidas, incluindo importação de dados.`);
  console.log('OK: tokens de tema claro/escuro conferidos.');
  console.log(`OK: realizado R$ ${realized.toFixed(2)} | carteira 2026 R$ ${carteira2026.toFixed(2)} | PAC ${pac.projetos.length} projetos.`);
}

import { createFileRoute } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  CheckCircle2,
  DatabaseZap,
  FileArchive,
  FileCheck2,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  UploadCloud,
  XCircle,
} from 'lucide-react';
import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import { AppShell } from '@/components/dashboard/AppShell';
import { Panel } from '@/components/dashboard/Panel';
import { PageState } from '@/components/dashboard/PageState';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { useCcnData } from '@/hooks/useCcnData';
import { parseCcnZip } from '@/lib/importCcnZip';
import { commitCcnImport, fetchCcnHealth } from '@/services/importacao';
import type { CcnImportPreview, CcnImportResponse } from '@/types/importacao';

export const Route = createFileRoute('/importacao-dados')({ component: ImportacaoDadosPage });

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const integer = new Intl.NumberFormat('pt-BR');

function Metric({ label, current, next, format = String }: { label: string; current: number | null; next: number; format?: (value: number) => string }) {
  const delta = current == null ? null : next - current;
  return (
    <div className="rounded-xl border border-border bg-surface/45 px-4 py-3">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <div className="mt-2 grid grid-cols-2 gap-3 text-sm">
        <div><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Atual</p><p className="mt-0.5 font-semibold">{current == null ? 'N/D' : format(current)}</p></div>
        <div><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Novo arquivo</p><p className="mt-0.5 font-semibold text-primary">{format(next)}</p></div>
      </div>
      {delta != null ? <p className={`mt-2 text-xs ${Math.abs(delta) < 0.01 ? 'text-muted-foreground' : delta > 0 ? 'text-success' : 'text-warning'}`}>Variação: {delta > 0 ? '+' : ''}{format(delta)}</p> : null}
    </div>
  );
}

function ImportacaoDadosPage() {
  const { user } = useAuth();
  const snapshotQuery = useCcnData();
  const queryClient = useQueryClient();
  const healthQuery = useQuery({ queryKey: ['ccn-health'], queryFn: fetchCcnHealth, enabled: user?.role === 'ADMIN', retry: 1, staleTime: 30_000 });
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<CcnImportPreview | null>(null);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const [reading, setReading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<CcnImportResponse | null>(null);

  const current = useMemo(() => {
    const snapshot = snapshotQuery.data;
    if (!snapshot) return null;
    const carteira = (year: '2026' | '2027') => snapshot.faturamento.carteiraData[year].rows.reduce((sum, row) => sum + ['PRED', 'MAN', 'CMD', 'LOC'].reduce((rowSum, unit) => rowSum + row.sp[unit as keyof typeof row.sp] + row.rj[unit as keyof typeof row.rj], 0), 0);
    return {
      projects: snapshot.pac.projetos.length,
      completed: snapshot.pac.projetos.filter((project) => project.concluido).length,
      realized: snapshot.faturamento.monthlySP.reduce((s, v) => s + (v ?? 0), 0) + snapshot.faturamento.monthlyRJ.reduce((s, v) => s + (v ?? 0), 0),
      carteira2026: carteira('2026'),
      carteira2027: carteira('2027'),
    };
  }, [snapshotQuery.data]);

  if (user?.role !== 'ADMIN') {
    return <AppShell title="Importação de Dados" description="Atualização controlada das fontes PAC, Faturamento e Carteira." filterScope="none"><PageState kind="error" title="Acesso restrito" description="Somente administradores podem importar novas bases." /></AppShell>;
  }

  const onFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setPreview(null); setResult(null); setError(''); setFileName(file?.name || '');
    if (!file) return;
    setReading(true);
    try { setPreview(await parseCcnZip(file)); }
    catch (err) { setError(err instanceof Error ? err.message : 'Não foi possível validar o ZIP.'); }
    finally { setReading(false); }
  };

  const reset = () => {
    setPreview(null); setResult(null); setError(''); setFileName('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const commit = async () => {
    if (!preview) return;
    if (!window.confirm(`Confirmar a atualização da dashboard com ${preview.payload.source.filename}?`)) return;
    setSubmitting(true); setError(''); setResult(null);
    try {
      const response = await commitCcnImport(preview.payload);
      setResult(response);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['ccn-snapshot'] }),
        queryClient.invalidateQueries({ queryKey: ['ccn-health'] }),
      ]);
    } catch (err) { setError(err instanceof Error ? err.message : 'Não foi possível processar a importação.'); }
    finally { setSubmitting(false); }
  };

  const lastImport = healthQuery.data?.last_import;
  return (
    <AppShell title="Importação de Dados" description="Envie o PainelUnificado_JSX.zip. O navegador abre e valida o arquivo localmente; somente os dados normalizados são enviados ao n8n." filterScope="none">
      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <Panel title="Arquivo de atualização CCN" icon={UploadCloud}>
          <div className="rounded-2xl border border-dashed border-primary/35 bg-primary/5 p-6 text-center">
            <FileArchive className="mx-auto h-10 w-10 text-primary" />
            <h2 className="mt-3 text-base font-semibold">PainelUnificado_JSX.zip</h2>
            <p className="mx-auto mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">O ZIP não é enviado bruto ao n8n. O frontend localiza <strong>Dashboard.jsx</strong> e <strong>faturamentoHtml.js</strong>, extrai PAC, faturamento e carteira e só depois envia o JSON validado.</p>
            <input ref={inputRef} type="file" accept=".zip,application/zip" onChange={onFile} className="sr-only" />
            <Button className="mt-4" onClick={() => inputRef.current?.click()} disabled={reading || submitting}>{reading ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <UploadCloud className="mr-2 h-4 w-4" />}{reading ? 'Validando ZIP...' : 'Selecionar arquivo ZIP'}</Button>
            {fileName ? <p className="mt-3 text-xs text-muted-foreground">Arquivo selecionado: <span className="font-medium text-foreground">{fileName}</span></p> : null}
          </div>

          {error ? <div className="mt-4 flex gap-3 rounded-xl border border-critical/25 bg-critical/8 p-4 text-sm text-critical"><XCircle className="mt-0.5 h-5 w-5 shrink-0" /><div><p className="font-semibold">Importação bloqueada</p><p className="mt-1 leading-relaxed">{error}</p></div></div> : null}
          {result ? <div className="mt-4 flex gap-3 rounded-xl border border-success/25 bg-success/8 p-4 text-sm text-success"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" /><div><p className="font-semibold">Base atualizada com sucesso</p><p className="mt-1 leading-relaxed">Importação {result.import_id} processada em {new Date(result.imported_at).toLocaleString('pt-BR')}. Snapshot consolidado imediatamente.</p></div></div> : null}

          {preview ? (
            <div className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-border bg-surface/40 p-3"><FileCheck2 className="h-5 w-5 text-success" /><p className="mt-2 text-sm font-semibold">Estrutura válida</p><p className="mt-1 text-xs text-muted-foreground">Dashboard.jsx + faturamentoHtml.js encontrados.</p></div>
                <div className="rounded-xl border border-border bg-surface/40 p-3"><ShieldCheck className="h-5 w-5 text-success" /><p className="mt-2 text-sm font-semibold">ZIP verificado</p><p className="mt-1 break-all text-[10px] text-muted-foreground">SHA-256: {preview.payload.source.file_sha256.slice(0, 24)}…</p></div>
                <div className="rounded-xl border border-border bg-surface/40 p-3"><DatabaseZap className="h-5 w-5 text-primary" /><p className="mt-2 text-sm font-semibold">3 datasets</p><p className="mt-1 text-xs text-muted-foreground">PAC, Faturamento e Carteira serão atualizados juntos.</p></div>
              </div>

              {preview.warnings.length ? <div className="rounded-xl border border-warning/30 bg-warning/8 p-4"><div className="flex items-center gap-2 text-sm font-semibold text-warning"><AlertTriangle className="h-4 w-4" /> Alertas da fonte</div><ul className="mt-2 space-y-1 text-xs leading-relaxed text-muted-foreground">{preview.warnings.map((warning) => <li key={warning}>• {warning}</li>)}</ul></div> : null}

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <Metric label="Projetos PAC" current={current?.projects ?? null} next={preview.metrics.pac_projects} format={(v) => integer.format(v)} />
                <Metric label="Projetos concluídos" current={current?.completed ?? null} next={preview.metrics.pac_completed} format={(v) => integer.format(v)} />
                <Metric label="Faturamento realizado" current={current?.realized ?? null} next={preview.metrics.realized_total} format={(v) => money.format(v)} />
                <Metric label="Carteira 2026" current={current?.carteira2026 ?? null} next={preview.metrics.carteira_2026} format={(v) => money.format(v)} />
                <Metric label="Carteira 2027" current={current?.carteira2027 ?? null} next={preview.metrics.carteira_2027} format={(v) => money.format(v)} />
                <Metric label="Coordenadores" current={snapshotQuery.data?.pac.coordenadores.length ?? null} next={preview.metrics.pac_coordinators} format={(v) => integer.format(v)} />
              </div>
              <div className="flex flex-wrap justify-end gap-2"><Button variant="outline" onClick={reset} disabled={submitting}>Cancelar</Button><Button onClick={commit} disabled={submitting}>{submitting ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <DatabaseZap className="mr-2 h-4 w-4" />}{submitting ? 'Processando...' : 'Confirmar importação'}</Button></div>
            </div>
          ) : null}
        </Panel>

        <div className="space-y-4">
          <Panel title="Última importação" icon={RefreshCw}>
            {healthQuery.isPending ? <p className="text-sm text-muted-foreground">Consultando serviço...</p> : healthQuery.isError ? <p className="text-sm text-warning">O histórico ficará disponível quando o endpoint /health estiver configurado.</p> : lastImport ? <div className="space-y-3 text-sm"><div><p className="text-xs text-muted-foreground">Arquivo</p><p className="mt-0.5 font-semibold">{lastImport.filename}</p></div><div className="grid grid-cols-2 gap-3"><div><p className="text-xs text-muted-foreground">Processado em</p><p className="mt-0.5">{new Date(lastImport.imported_at).toLocaleString('pt-BR')}</p></div><div><p className="text-xs text-muted-foreground">Usuário</p><p className="mt-0.5">{lastImport.imported_by}</p></div></div><p className="break-all text-[10px] text-muted-foreground">SHA-256: {lastImport.file_sha256}</p></div> : <p className="text-sm text-muted-foreground">Nenhuma importação pelo frontend registrada ainda. A base atual pode ter vindo do bootstrap inicial.</p>}
          </Panel>
          <Panel title="Regras de segurança" icon={ShieldCheck}>
            <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground"><li>• Apenas administradores podem confirmar uma importação.</li><li>• Limite do ZIP: 5 MB, até 30 arquivos e 10 MB de conteúdo extraído.</li><li>• O ZIP é descompactado no navegador; o n8n recebe somente JSON normalizado.</li><li>• O backend valida novamente todos os campos antes de gravar no Redis.</li><li>• Valores ausentes, como margem %, permanecem <strong>N/D</strong> e não viram zero.</li></ul>
          </Panel>
        </div>
      </div>
    </AppShell>
  );
}

import { createFileRoute } from '@tanstack/react-router';
import { CheckCircle2, ChevronLeft, ChevronRight, CircleDollarSign, ClipboardList, Filter, Percent } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/dashboard/AppShell';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { PageState } from '@/components/dashboard/PageState';
import { Panel } from '@/components/dashboard/Panel';
import { useCcnFilters } from '@/context/CcnFiltersContext';
import { useCcnData } from '@/hooks/useCcnData';
import { compactCurrency, filterProjects } from '@/lib/ccn';

export const Route = createFileRoute('/projetos')({ component: ProjetosPage });

type StatusFilter = 'todos' | 'ativos' | 'concluidos';
const PAGE_SIZE = 20;

function ProjetosPage() {
  const query = useCcnData();
  const { search } = useCcnFilters();
  const [status, setStatus] = useState<StatusFilter>('todos');
  const [coordinator, setCoordinator] = useState('todos');
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [search]);
  if (query.isPending) return <PageState loading title="Carregando projetos" description="Preparando o detalhamento do PAC." />;
  if (query.isError || !query.data) return <PageState title="Projetos indisponíveis" description="Não foi possível carregar a base." onRetry={() => void query.refetch()} />;
  const data = query.data;

  const filtered = filterProjects(data, search).filter((project) => {
    const statusOk = status === 'todos' || (status === 'ativos' ? !project.concluido : project.concluido);
    const coordOk = coordinator === 'todos' || project.coordenador === coordinator;
    return statusOk && coordOk;
  });

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const venda = filtered.reduce((sum, item) => sum + item.venda_bruta, 0);
  const margem = filtered.reduce((sum, item) => sum + item.margem_rs_atual, 0);

  const changeStatus = (value: StatusFilter) => { setStatus(value); setPage(1); };
  const changeCoord = (value: string) => { setCoordinator(value); setPage(1); };

  return (
    <AppShell title="Projetos" description="Detalhamento do PAC por obra, centro de custo, coordenador, avanço, faturamento, margem, custos e horas." filterScope="search">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <KpiCard label="Projetos filtrados" value={String(filtered.length)} subtitle={`${filtered.filter((item) => item.concluido).length} concluídos`} icon={ClipboardList} />
        <KpiCard label="Venda Bruta" value={compactCurrency(venda)} subtitle="seleção atual" icon={CircleDollarSign} />
        <KpiCard label="Margem" value={compactCurrency(margem)} subtitle="seleção atual" icon={CircleDollarSign} tone="success" />
        <KpiCard label="Margem %" value={venda ? `${(margem / venda * 100).toFixed(1).replace('.', ',')}%` : '—'} subtitle="margem / venda" icon={Percent} tone="success" />
      </div>

      <Panel title="Filtros do portfólio" icon={Filter}>
        <div className="flex flex-wrap gap-3">
          <select value={status} onChange={(event) => changeStatus(event.target.value as StatusFilter)} className="h-10 rounded-xl border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"><option value="todos">Situação: Todos</option><option value="ativos">Situação: Ativos</option><option value="concluidos">Situação: Concluídos</option></select>
          <select value={coordinator} onChange={(event) => changeCoord(event.target.value)} className="h-10 min-w-[230px] rounded-xl border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"><option value="todos">Coordenador: Todos</option>{data.pac.coordenadores.map((item) => <option key={item.coordenador} value={item.coordenador}>{item.coordenador}</option>)}</select>
          <span className="flex items-center rounded-xl bg-surface px-3 text-xs text-muted-foreground">A busca do cabeçalho filtra obra, centro de custo e coordenador.</span>
        </div>
      </Panel>

      <Panel title="Portfólio detalhado" icon={ClipboardList} action={<span className="text-xs text-muted-foreground">{filtered.length} registros</span>}>
        <div className="dashboard-scrollbar overflow-x-auto"><table className="w-full min-w-[1280px] text-sm"><thead><tr className="border-b border-border text-left text-xs text-muted-foreground"><th className="pb-2 font-medium">Projeto</th><th className="pb-2 font-medium">CC</th><th className="pb-2 font-medium">Coordenador</th><th className="pb-2 text-right font-medium">Venda</th><th className="pb-2 text-right font-medium">Físico</th><th className="pb-2 text-right font-medium">Faturado</th><th className="pb-2 text-right font-medium">Gap</th><th className="pb-2 text-right font-medium">Margem</th><th className="pb-2 text-right font-medium">Margem %</th><th className="pb-2 text-right font-medium">Custo YTD</th><th className="pb-2 text-right font-medium">Horas YTD</th><th className="pb-2 text-center font-medium">Status</th></tr></thead><tbody>{rows.map((project) => { const gap = project.oper_pct_atual - project.fatur_pct_atual; return <tr key={project.id} className="border-b border-border/60 last:border-0"><td className="max-w-[330px] truncate py-3 pr-4 font-medium" title={project.obra}>{project.obra}</td><td className="py-3 pr-4 font-mono text-xs text-muted-foreground">{project.codigo}</td><td className="py-3 pr-4 text-muted-foreground">{project.coordenador}</td><td className="py-3 text-right">{compactCurrency(project.venda_bruta)}</td><td className="py-3 text-right">{(project.oper_pct_atual * 100).toFixed(1).replace('.', ',')}%</td><td className="py-3 text-right">{(project.fatur_pct_atual * 100).toFixed(1).replace('.', ',')}%</td><td className={`py-3 text-right font-medium ${gap > .05 ? 'text-warning' : 'text-success'}`}>{(gap * 100).toFixed(1).replace('.', ',')} p.p.</td><td className="py-3 text-right">{compactCurrency(project.margem_rs_atual)}</td><td className={`py-3 text-right font-semibold ${project.margem_pct_atual == null ? 'text-muted-foreground' : project.margem_pct_atual < .25 ? 'text-warning' : 'text-success'}`}>{project.margem_pct_atual == null ? 'N/D' : `${(project.margem_pct_atual * 100).toFixed(1).replace('.', ',')}%`}</td><td className="py-3 text-right text-muted-foreground">{compactCurrency(project.custo_ytd_atual)}</td><td className="py-3 text-right text-muted-foreground">{project.horas_ytd_atual.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}</td><td className="py-3 text-center">{project.concluido ? <span className="inline-flex items-center gap-1 rounded-md bg-success/10 px-2 py-1 text-xs font-semibold text-success"><CheckCircle2 className="h-3 w-3" />Concluído</span> : <span className="rounded-md bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">Ativo</span>}</td></tr>; })}</tbody></table></div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"><p className="text-xs text-muted-foreground">Mostrando {rows.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} de {filtered.length}</p><div className="flex items-center gap-2"><button type="button" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={currentPage === 1} className="rounded-lg border border-border p-2 text-muted-foreground hover:bg-accent disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button><span className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground">{currentPage} / {pages}</span><button type="button" onClick={() => setPage((value) => Math.min(pages, value + 1))} disabled={currentPage === pages} className="rounded-lg border border-border p-2 text-muted-foreground hover:bg-accent disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button></div></div>
      </Panel>
    </AppShell>
  );
}

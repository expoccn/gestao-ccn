import { createFileRoute } from '@tanstack/react-router';
import { CircleDollarSign, Percent, UsersRound } from 'lucide-react';
import { AppShell } from '@/components/dashboard/AppShell';
import { CoordinatorBarChart } from '@/components/dashboard/CcnCharts';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { PageState } from '@/components/dashboard/PageState';
import { Panel } from '@/components/dashboard/Panel';
import { useCcnFilters } from '@/context/CcnFiltersContext';
import { useCcnData } from '@/hooks/useCcnData';
import { compactCurrency } from '@/lib/ccn';

export const Route = createFileRoute('/coordenadores')({ component: CoordenadoresPage });

function CoordenadoresPage() {
  const query = useCcnData();
  const { search } = useCcnFilters();
  if (query.isPending) return <PageState loading title="Carregando coordenadores" description="Preparando indicadores por responsável." />;
  if (query.isError || !query.data) return <PageState title="Coordenadores indisponíveis" description="Não foi possível carregar a base." onRetry={() => void query.refetch()} />;
  const data = query.data;
  const q = search.trim().toLocaleLowerCase('pt-BR');
  const list = [...data.pac.coordenadores]
    .filter((item) => !q || item.coordenador.toLocaleLowerCase('pt-BR').includes(q))
    .sort((a, b) => b.venda_bruta_total_atual - a.venda_bruta_total_atual);
  const totalVenda = list.reduce((sum, item) => sum + item.venda_bruta_total_atual, 0);
  const totalMargem = list.reduce((sum, item) => sum + item.margem_rs_atual, 0);
  const avgMargin = totalVenda ? totalMargem / totalVenda : 0;

  return (
    <AppShell title="Coordenadores" description="Comparativo de carteira de projetos, venda bruta, avanço e margem por coordenador." filterScope="search">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <KpiCard label="Coordenadores" value={String(list.length)} subtitle="resultado do filtro" icon={UsersRound} />
        <KpiCard label="Venda Bruta" value={compactCurrency(totalVenda)} subtitle="portfólio selecionado" icon={CircleDollarSign} />
        <KpiCard label="Margem" value={compactCurrency(totalMargem)} subtitle="valor atual" icon={CircleDollarSign} tone="success" />
        <KpiCard label="Margem média" value={`${(avgMargin * 100).toFixed(1).replace('.', ',')}%`} subtitle="margem / venda" icon={Percent} tone="success" />
      </div>

      <Panel title="Venda e margem por coordenador" icon={CircleDollarSign}><CoordinatorBarChart data={list.map((item) => ({ name: item.coordenador.split(' ').slice(0, 2).join(' '), venda: item.venda_bruta_total_atual, margem: item.margem_rs_atual }))} /></Panel>

      <Panel title="Detalhamento" icon={UsersRound}>
        <div className="dashboard-scrollbar overflow-x-auto"><table className="w-full min-w-[900px] text-sm"><thead><tr className="border-b border-border text-left text-xs text-muted-foreground"><th className="pb-2 font-medium">Coordenador</th><th className="pb-2 text-right font-medium">Projetos</th><th className="pb-2 text-right font-medium">Concluídos</th><th className="pb-2 text-right font-medium">Venda</th><th className="pb-2 text-right font-medium">Físico</th><th className="pb-2 text-right font-medium">Faturado</th><th className="pb-2 text-right font-medium">Gap</th><th className="pb-2 text-right font-medium">Margem %</th></tr></thead><tbody>{list.map((item) => { const gap = item.oper_pct_atual - item.fatur_pct_atual; return <tr key={item.coordenador} className="border-b border-border/60 last:border-0"><td className="py-3 font-medium">{item.coordenador}</td><td className="py-3 text-right">{item.n_projetos_atual}</td><td className="py-3 text-right text-muted-foreground">{item.n_concluidos_atual}</td><td className="py-3 text-right font-semibold">{compactCurrency(item.venda_bruta_total_atual)}</td><td className="py-3 text-right">{(item.oper_pct_atual * 100).toFixed(1).replace('.', ',')}%</td><td className="py-3 text-right">{(item.fatur_pct_atual * 100).toFixed(1).replace('.', ',')}%</td><td className={`py-3 text-right font-medium ${gap > .05 ? 'text-warning' : 'text-success'}`}>{(gap * 100).toFixed(1).replace('.', ',')} p.p.</td><td className="py-3 text-right text-success">{(item.margem_pct_atual * 100).toFixed(1).replace('.', ',')}%</td></tr>; })}</tbody></table></div>
      </Panel>
    </AppShell>
  );
}

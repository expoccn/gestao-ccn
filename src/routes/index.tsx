import { createFileRoute, Link } from '@tanstack/react-router';
import {
  AlertTriangle,
  BriefcaseBusiness,
  CircleDollarSign,
  FolderKanban,
  Gauge,
  LineChart,
  PieChart,
  TrendingDown,
  TrendingUp,
  UsersRound,
} from 'lucide-react';
import { AppShell } from '@/components/dashboard/AppShell';
import { BranchDonutChart, MonthlyEvolutionChart, UnitsStackChart } from '@/components/dashboard/CcnCharts';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { PageState } from '@/components/dashboard/PageState';
import { Panel } from '@/components/dashboard/Panel';
import { useCcnFilters } from '@/context/CcnFiltersContext';
import { useCcnData } from '@/hooks/useCcnData';
import { annualForecast, carteiraTotal, compactCurrency, filterProjects, forecastMonthly, pp, realizedTotal } from '@/lib/ccn';

export const Route = createFileRoute('/')({ component: ExecutivePage });

function ExecutivePage() {
  const query = useCcnData();
  const { year, branch, unit, search } = useCcnFilters();
  if (query.isPending) return <PageState loading title="Carregando visão executiva" description="Preparando faturamento, carteira e portfólio PAC." />;
  if (query.isError || !query.data) return <PageState title="Dados indisponíveis" description={query.error instanceof Error ? query.error.message : 'Não foi possível carregar a base CCN.'} onRetry={() => void query.refetch()} />;

  const data = query.data;
  const latestPac = data.pac.portfolio.history.at(-1)!;
  const realized = year === 2026 ? realizedTotal(data, branch, unit) : 0;
  const carteira = carteiraTotal(data, year, branch, unit);
  const forecast = annualForecast(data, branch, unit, year);
  const evolution = forecastMonthly(data, branch, unit, year);
  const visibleUnits = unit === 'total' ? data.faturamento.catLabels : [unit];
  const units = visibleUnits.map((key) => ({
    unit: key,
    realizado: year === 2026 ? data.faturamento.catTotals[branch][key] : 0,
    carteira: carteiraTotal(data, year, branch, key),
  }));
  const branchSpBase = year === 2026 ? realizedTotal(data, 'sp', unit) : carteiraTotal(data, 2027, 'sp', unit);
  const branchRjBase = year === 2026 ? realizedTotal(data, 'rj', unit) : carteiraTotal(data, 2027, 'rj', unit);
  const branchSp = branch === 'rj' ? 0 : branchSpBase;
  const branchRj = branch === 'sp' ? 0 : branchRjBase;

  const gapProjects = [...filterProjects(data, search)]
    .map((project) => ({ ...project, gap: project.oper_pct_atual - project.fatur_pct_atual }))
    .filter((project) => project.gap > 0)
    .sort((a, b) => b.gap - a.gap)
    .slice(0, 6);

  const delayedCount = data.pac.projetos.filter((project) => project.oper_pct_atual - project.fatur_pct_atual >= 0.15).length;
  const lowMarginCount = data.pac.projetos.filter((project) => project.margem_pct_atual != null && project.margem_pct_atual < 0.25).length;
  const negativeHoursCount = data.pac.projetos.filter((project) => project.saldo_horas_atual < 0).length;

  return (
    <AppShell title="Visão Executiva" description="Painel consolidado de faturamento, carteira e portfólio de projetos.">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Faturamento Realizado" value={year === 2026 ? compactCurrency(realized) : 'Não disponível'} subtitle={year === 2026 ? 'jan–ago/26' : 'sem fonte de realizado para 2027'} icon={CircleDollarSign} tone={year === 2026 ? 'success' : 'neutral'} />
        <KpiCard label="Previsão Anual" value={compactCurrency(forecast)} subtitle={year === 2026 ? 'realizado + carteira' : 'carteira informada'} icon={LineChart} tone="primary" />
        <KpiCard label="Carteira" value={compactCurrency(carteira)} subtitle={`ano ${year}`} icon={BriefcaseBusiness} tone="blue" />
        <KpiCard label="Venda Bruta PAC" value={compactCurrency(latestPac.venda_bruta_total ?? 0)} subtitle={`referência ${data.pac.meta.mes_referencia}`} icon={FolderKanban} />
        <KpiCard label="Margem Atual" value={compactCurrency(data.pac.meta.margem_rs_total)} badge={`${(data.pac.meta.margem_pct_total * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`} subtitle="PAC" icon={PieChart} tone="success" />
        <KpiCard label="Projetos Ativos" value={String(data.pac.meta.total_ativos)} subtitle={`${data.pac.meta.total_concluidos} concluídos`} icon={UsersRound} />
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        <Panel title="Evolução Mensal" icon={LineChart} className="xl:col-span-6">
          <MonthlyEvolutionChart data={evolution} />
        </Panel>
        <Panel title="Distribuição por Filial" icon={PieChart} className="xl:col-span-3">
          <BranchDonutChart sp={branchSp} rj={branchRj} />
        </Panel>
        <Panel title="Unidades de Negócio" icon={Gauge} className="xl:col-span-3">
          <UnitsStackChart data={units} />
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        <Panel title="Projetos com Maior Gap" icon={TrendingDown} className="xl:col-span-8" action={<Link to="/projetos" className="text-xs font-medium text-primary hover:underline">Ver projetos</Link>}>
          <div className="dashboard-scrollbar overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead><tr className="border-b border-border text-left text-xs text-muted-foreground"><th className="pb-2 font-medium">Projeto</th><th className="pb-2 font-medium">Coordenador</th><th className="pb-2 text-right font-medium">Físico</th><th className="pb-2 text-right font-medium">Faturado</th><th className="pb-2 text-right font-medium">Gap</th><th className="pb-2 text-right font-medium">Margem</th></tr></thead>
              <tbody>{gapProjects.map((project) => <tr key={project.id} className="border-b border-border/60 last:border-0"><td className="max-w-[310px] truncate py-3 pr-4 font-medium" title={project.obra}>{project.obra}</td><td className="py-3 pr-4 text-muted-foreground">{project.coordenador}</td><td className="py-3 text-right">{(project.oper_pct_atual * 100).toFixed(1).replace('.', ',')}%</td><td className="py-3 text-right">{(project.fatur_pct_atual * 100).toFixed(1).replace('.', ',')}%</td><td className="py-3 text-right font-semibold text-critical">{pp(-project.gap)}</td><td className={`py-3 text-right font-semibold ${project.margem_pct_atual == null ? 'text-muted-foreground' : 'text-success'}`}>{project.margem_pct_atual == null ? 'N/D' : `${(project.margem_pct_atual * 100).toFixed(1).replace('.', ',')}%`}</td></tr>)}</tbody>
            </table>
          </div>
        </Panel>

        <div className="space-y-4 xl:col-span-4">
          <Panel title="Portfólio PAC" icon={FolderKanban}>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-surface p-3"><p className="text-xs text-muted-foreground">Projetos</p><p className="mt-1 text-xl font-semibold">{data.pac.meta.total_projetos}</p></div>
              <div className="rounded-xl bg-surface p-3"><p className="text-xs text-muted-foreground">Coordenadores</p><p className="mt-1 text-xl font-semibold">{data.pac.coordenadores.length}</p></div>
              <div className="rounded-xl bg-surface p-3"><p className="text-xs text-muted-foreground">Físico médio</p><p className="mt-1 text-xl font-semibold text-primary">{(latestPac.oper_pct * 100).toFixed(1).replace('.', ',')}%</p></div>
              <div className="rounded-xl bg-surface p-3"><p className="text-xs text-muted-foreground">Faturado médio</p><p className="mt-1 text-xl font-semibold text-chart-blue">{(latestPac.fatur_pct * 100).toFixed(1).replace('.', ',')}%</p></div>
            </div>
            <p className="mt-3 text-[0.7rem] leading-relaxed text-muted-foreground">A base PAC fornecida não possui recorte por filial ou unidade de negócio; os filtros superiores afetam os indicadores financeiros.</p>
          </Panel>

          <Panel title="Alertas & Insights" icon={AlertTriangle}>
            <div className="space-y-2.5">
              <Insight tone="critical" icon={TrendingDown} title={`${delayedCount} projetos com gap ≥ 15 p.p.`} text="Diferença entre avanço físico e percentual faturado." />
              <Insight tone="warning" icon={AlertTriangle} title={`${lowMarginCount} projetos com margem abaixo de 25%`} text="Itens que merecem revisão de margem e custos." />
              <Insight tone="primary" icon={TrendingUp} title={`${negativeHoursCount} projetos com saldo de horas negativo`} text="Comparativo disponível na base PAC atual." />
            </div>
          </Panel>
        </div>
      </div>
    </AppShell>
  );
}

function Insight({ tone, icon: Icon, title, text }: { tone: 'critical' | 'warning' | 'primary'; icon: typeof TrendingUp; title: string; text: string }) {
  const classes = tone === 'critical' ? 'bg-critical/10 text-critical' : tone === 'warning' ? 'bg-warning/10 text-warning' : 'bg-primary/10 text-primary';
  return <div className="flex gap-3 rounded-xl border border-border bg-surface/50 p-3"><span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${classes}`}><Icon className="h-4.5 w-4.5" /></span><div><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{text}</p></div></div>;
}

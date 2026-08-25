import { createFileRoute } from '@tanstack/react-router';
import { BarChart3, Building2, CircleDollarSign, LineChart, Trophy } from 'lucide-react';
import { AppShell } from '@/components/dashboard/AppShell';
import { BranchDonutChart, MonthlyEvolutionChart, UnitsStackChart } from '@/components/dashboard/CcnCharts';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { PageState } from '@/components/dashboard/PageState';
import { Panel } from '@/components/dashboard/Panel';
import { useCcnFilters } from '@/context/CcnFiltersContext';
import { useCcnData } from '@/hooks/useCcnData';
import { compactCurrency, forecastMonthly, realizedMonthly, realizedTotal } from '@/lib/ccn';

export const Route = createFileRoute('/faturamento')({ component: FaturamentoPage });

function FaturamentoPage() {
  const query = useCcnData();
  const { year, branch, unit } = useCcnFilters();
  if (query.isPending) return <PageState loading title="Carregando faturamento" description="Consolidando os indicadores financeiros." />;
  if (query.isError || !query.data) return <PageState title="Faturamento indisponível" description="Não foi possível carregar os dados." onRetry={() => void query.refetch()} />;
  const data = query.data;
  const series = year === 2026 ? realizedMonthly(data, branch, unit) : Array(12).fill(null) as Array<number | null>;
  const values = series.filter((value): value is number => value != null);
  const best = values.length ? Math.max(...values) : 0;
  const bestIndex = best ? series.findIndex((value) => value === best) : -1;
  const realized = year === 2026 ? realizedTotal(data, branch, unit) : 0;
  const evolution = forecastMonthly(data, branch, unit, year);
  const visibleUnits = unit === 'total' ? data.faturamento.catLabels : [unit];
  const units = visibleUnits.map((key) => ({ unit: key, realizado: year === 2026 ? data.faturamento.catTotals[branch][key] : 0, carteira: 0 }));
  const branchSp = branch === 'rj' ? 0 : realizedTotal(data, 'sp', unit);
  const branchRj = branch === 'sp' ? 0 : realizedTotal(data, 'rj', unit);

  return (
    <AppShell title="Faturamento" description="Acompanhamento do faturamento por mês, filial e unidade de negócio." filterScope="business">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <KpiCard label="Realizado" value={year === 2026 ? compactCurrency(realized) : 'Não disponível'} subtitle={year === 2026 ? 'jan–ago/26' : 'sem fonte de realizado para 2027'} icon={CircleDollarSign} tone={year === 2026 ? 'success' : 'neutral'} />
        <KpiCard label="Melhor mês" value={bestIndex >= 0 ? data.faturamento.months[bestIndex]!.toUpperCase() : '—'} subtitle={best ? compactCurrency(best) : 'sem base'} icon={Trophy} />
        <KpiCard label="Média mensal" value={values.length ? compactCurrency(values.reduce((a, b) => a + b, 0) / values.length) : '—'} subtitle={`${values.length} meses com dados`} icon={LineChart} />
        <KpiCard label="Filiais" value="SP + RJ" subtitle="base consolidada" icon={Building2} tone="blue" />
      </div>

      {year === 2026 ? (
        <>
          <div className="grid gap-4 xl:grid-cols-12">
            <Panel title="Evolução mensal" icon={LineChart} className="xl:col-span-7"><MonthlyEvolutionChart data={evolution.map((row) => ({ ...row, carteira: null, previsao: null }))} /></Panel>
            <Panel title="Participação por filial" icon={Building2} className="xl:col-span-5"><BranchDonutChart sp={branchSp} rj={branchRj} /></Panel>
          </div>

          <div className="grid gap-4 xl:grid-cols-12">
            <Panel title="Unidades de negócio" icon={BarChart3} className="xl:col-span-7"><UnitsStackChart data={units} /></Panel>
            <Panel title="Resumo por unidade" icon={CircleDollarSign} className="xl:col-span-5">
              <div className="space-y-2">{visibleUnits.map((key) => {
                const value = data.faturamento.catTotals[branch][key];
                const share = realized ? value / realized : 0;
                return <div key={key} className="flex items-center gap-3 rounded-xl bg-surface px-4 py-3"><strong className="w-12 text-sm text-primary">{key}</strong><div className="min-w-0 flex-1"><div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, share * 100)}%` }} /></div></div><span className="w-28 text-right text-sm font-semibold">{compactCurrency(value)}</span></div>;
              })}</div>
            </Panel>
          </div>
        </>
      ) : (
        <Panel title="Faturamento realizado 2027" icon={LineChart}>
          <div className="rounded-xl border border-warning/20 bg-warning/8 p-5 text-sm leading-relaxed text-muted-foreground">A base fornecida não contém faturamento realizado de 2027. Para esse ano, utilize <strong className="text-foreground">Carteira & Previsão</strong>, que possui dados futuros disponíveis.</div>
        </Panel>
      )}
    </AppShell>
  );
}

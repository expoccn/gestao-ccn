import { createFileRoute } from '@tanstack/react-router';
import { BriefcaseBusiness, CalendarRange, LineChart, MapPin, WalletCards } from 'lucide-react';
import { AppShell } from '@/components/dashboard/AppShell';
import { MonthlyEvolutionChart } from '@/components/dashboard/CcnCharts';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { PageState } from '@/components/dashboard/PageState';
import { Panel } from '@/components/dashboard/Panel';
import { useCcnFilters } from '@/context/CcnFiltersContext';
import { useCcnData } from '@/hooks/useCcnData';
import { annualForecast, carteiraRows, carteiraTotal, compactCurrency, forecastMonthly, realizedTotal } from '@/lib/ccn';

export const Route = createFileRoute('/carteira-previsao')({ component: CarteiraPage });

function CarteiraPage() {
  const query = useCcnData();
  const { year, branch, unit } = useCcnFilters();
  if (query.isPending) return <PageState loading title="Carregando carteira" description="Preparando previsão e carteira futura." />;
  if (query.isError || !query.data) return <PageState title="Carteira indisponível" description="Não foi possível carregar a base." onRetry={() => void query.refetch()} />;
  const data = query.data;
  const rows = carteiraRows(data, year, branch, unit);
  const carteira = carteiraTotal(data, year, branch, unit);
  const forecast = annualForecast(data, branch, unit, year);
  const realized = year === 2026 ? realizedTotal(data, branch, unit) : 0;
  const maxRow = [...rows].sort((a, b) => b.value - a.value)[0];

  return (
    <AppShell title="Carteira & Previsão" description="Projeção anual a partir do realizado e da carteira informada para os meses futuros." filterScope="business">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <KpiCard label="Carteira" value={compactCurrency(carteira)} subtitle={`ano ${year}`} icon={BriefcaseBusiness} tone="blue" />
        <KpiCard label="Realizado" value={year === 2026 ? compactCurrency(realized) : 'Não disponível'} subtitle={year === 2026 ? 'jan–ago/26' : 'sem fonte de realizado para 2027'} icon={WalletCards} tone={year === 2026 ? 'success' : 'neutral'} />
        <KpiCard label="Previsão anual" value={compactCurrency(forecast)} subtitle={year === 2026 ? 'realizado + carteira' : 'somente carteira'} icon={LineChart} />
        <KpiCard label="Maior mês da carteira" value={maxRow?.label ?? '—'} subtitle={maxRow ? compactCurrency(maxRow.value) : 'sem dados'} icon={CalendarRange} tone="warning" />
      </div>

      <Panel title="Realizado + Carteira + Previsão" icon={LineChart}><MonthlyEvolutionChart data={forecastMonthly(data, branch, unit, year)} /></Panel>

      <Panel title={`Detalhamento da carteira · ${year}`} icon={MapPin}>
        <div className="dashboard-scrollbar overflow-x-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead><tr className="border-b border-border text-left text-xs text-muted-foreground"><th className="pb-2 font-medium">Mês</th><th className="pb-2 text-right font-medium">São Paulo</th><th className="pb-2 text-right font-medium">Rio de Janeiro</th><th className="pb-2 text-right font-medium">Total filtrado</th><th className="pb-2 text-right font-medium">Participação</th></tr></thead>
            <tbody>{rows.map((row) => <tr key={row.label} className="border-b border-border/60 last:border-0"><td className="py-3 font-medium">{row.label}</td><td className="py-3 text-right text-muted-foreground">{compactCurrency(row.sp)}</td><td className="py-3 text-right text-muted-foreground">{compactCurrency(row.rj)}</td><td className="py-3 text-right font-semibold">{compactCurrency(row.value)}</td><td className="py-3 text-right text-primary">{carteira ? `${(row.value / carteira * 100).toFixed(1).replace('.', ',')}%` : '—'}</td></tr>)}</tbody>
            <tfoot><tr className="border-t border-border"><td className="pt-3 font-semibold">Total</td><td colSpan={2} /><td className="pt-3 text-right font-semibold text-primary">{compactCurrency(carteira)}</td><td /></tr></tfoot>
          </table>
        </div>
      </Panel>
    </AppShell>
  );
}

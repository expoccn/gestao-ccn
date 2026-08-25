import { createFileRoute, Link } from '@tanstack/react-router';
import { CheckCircle2, CircleDollarSign, FolderKanban, LineChart, Percent, UsersRound } from 'lucide-react';
import { AppShell } from '@/components/dashboard/AppShell';
import { PacEvolutionChart } from '@/components/dashboard/CcnCharts';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { PageState } from '@/components/dashboard/PageState';
import { Panel } from '@/components/dashboard/Panel';
import { useCcnData } from '@/hooks/useCcnData';
import { compactCurrency, pp } from '@/lib/ccn';

export const Route = createFileRoute('/portfolio-pac')({ component: PortfolioPage });

function PortfolioPage() {
  const query = useCcnData();
  if (query.isPending) return <PageState loading title="Carregando portfólio PAC" description="Consolidando projetos e coordenadores." />;
  if (query.isError || !query.data) return <PageState title="PAC indisponível" description="Não foi possível carregar a base." onRetry={() => void query.refetch()} />;
  const data = query.data;
  const latest = data.pac.portfolio.history.at(-1)!;
  const evolution = data.pac.portfolio.history.map((item) => ({ label: item.mes_label, fisico: item.oper_pct, faturado: item.fatur_pct, margem: item.margem_rs }));
  const coord = [...data.pac.coordenadores].sort((a, b) => b.venda_bruta_total_atual - a.venda_bruta_total_atual);
  const gap = latest.oper_pct - latest.fatur_pct;

  return (
    <AppShell title="Portfólio PAC" description="Visão consolidada de projetos, avanço físico, faturamento e margem do PAC." filterScope="none">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Projetos" value={String(data.pac.meta.total_projetos)} subtitle={`${data.pac.meta.total_ativos} ativos`} icon={FolderKanban} />
        <KpiCard label="Concluídos" value={String(data.pac.meta.total_concluidos)} subtitle={`referência ${data.pac.meta.mes_referencia}`} icon={CheckCircle2} tone="success" />
        <KpiCard label="Venda Bruta" value={compactCurrency(latest.venda_bruta_total ?? 0)} subtitle="portfólio" icon={CircleDollarSign} />
        <KpiCard label="Margem" value={compactCurrency(latest.margem_rs)} badge={latest.margem_pct == null ? 'N/D' : `${(latest.margem_pct * 100).toFixed(1).replace('.', ',')}%`} icon={Percent} tone="success" />
        <KpiCard label="Físico × Faturado" value={pp(gap)} subtitle={`${(latest.oper_pct * 100).toFixed(1).replace('.', ',')}% × ${(latest.fatur_pct * 100).toFixed(1).replace('.', ',')}%`} icon={LineChart} tone={gap > 0.05 ? 'warning' : 'primary'} />
        <KpiCard label="Coordenadores" value={String(data.pac.coordenadores.length)} subtitle="na base atual" icon={UsersRound} tone="blue" />
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        <Panel title="Evolução do PAC" icon={LineChart} className="xl:col-span-8"><PacEvolutionChart data={evolution} /></Panel>
        <Panel title="Resumo atual" icon={FolderKanban} className="xl:col-span-4">
          <div className="space-y-3">
            <Metric label="Físico médio" value={`${(latest.oper_pct * 100).toFixed(1).replace('.', ',')}%`} />
            <Metric label="Faturado médio" value={`${(latest.fatur_pct * 100).toFixed(1).replace('.', ',')}%`} />
            <Metric label="Margem %" value={latest.margem_pct == null ? 'N/D' : `${(latest.margem_pct * 100).toFixed(1).replace('.', ',')}%`} />
            <Metric label="Hora de referência" value={`R$ ${data.pac.meta.hora_rs.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} />
          </div>
          <p className="mt-4 rounded-xl bg-surface px-4 py-3 text-xs leading-relaxed text-muted-foreground">O PAC fornecido possui histórico de Jan/26 a Jun/26. Novos meses poderão ser incorporados pelo workflow do n8n sem alteração desta tela.</p>
        </Panel>
      </div>

      <Panel title="Coordenadores por venda bruta" icon={UsersRound} action={<Link to="/coordenadores" className="text-xs font-medium text-primary hover:underline">Ver análise completa</Link>}>
        <div className="dashboard-scrollbar overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm"><thead><tr className="border-b border-border text-left text-xs text-muted-foreground"><th className="pb-2 font-medium">Coordenador</th><th className="pb-2 text-right font-medium">Projetos</th><th className="pb-2 text-right font-medium">Concluídos</th><th className="pb-2 text-right font-medium">Venda bruta</th><th className="pb-2 text-right font-medium">Físico</th><th className="pb-2 text-right font-medium">Faturado</th><th className="pb-2 text-right font-medium">Margem</th></tr></thead><tbody>{coord.map((item) => <tr key={item.coordenador} className="border-b border-border/60 last:border-0"><td className="py-3 font-medium">{item.coordenador}</td><td className="py-3 text-right">{item.n_projetos_atual}</td><td className="py-3 text-right text-muted-foreground">{item.n_concluidos_atual}</td><td className="py-3 text-right font-semibold">{compactCurrency(item.venda_bruta_total_atual)}</td><td className="py-3 text-right">{(item.oper_pct_atual * 100).toFixed(1).replace('.', ',')}%</td><td className="py-3 text-right">{(item.fatur_pct_atual * 100).toFixed(1).replace('.', ',')}%</td><td className="py-3 text-right text-success">{(item.margem_pct_atual * 100).toFixed(1).replace('.', ',')}%</td></tr>)}</tbody></table>
        </div>
      </Panel>
    </AppShell>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between rounded-xl bg-surface px-4 py-3"><span className="text-sm text-muted-foreground">{label}</span><strong>{value}</strong></div>;
}

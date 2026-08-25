import { createFileRoute } from '@tanstack/react-router';
import { CheckCircle2, Database, FileSpreadsheet, PlugZap, ShieldCheck, TriangleAlert } from 'lucide-react';
import { AppShell } from '@/components/dashboard/AppShell';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { PageState } from '@/components/dashboard/PageState';
import { Panel } from '@/components/dashboard/Panel';
import { useCcnData } from '@/hooks/useCcnData';
import { carteiraTotal, currency } from '@/lib/ccn';
import { CCN_DATA_MODE } from '@/services/ccn';

export const Route = createFileRoute('/qualidade-dados')({ component: QualityPage });

function QualityPage() {
  const query = useCcnData();
  if (query.isPending) return <PageState loading title="Validando dados" description="Verificando as bases utilizadas pela dashboard." />;
  if (query.isError || !query.data) return <PageState title="Dados indisponíveis" description="Não foi possível validar as bases." onRetry={() => void query.refetch()} />;
  const data = query.data;
  const pacMonths = data.pac.portfolio.history.length;
  const faturamentoMonths = data.faturamento.monthlySP.filter((value) => value != null).length;
  const carteiraYears = Object.keys(data.faturamento.carteiraData).length;
  const carteira2026Rows = carteiraTotal(data, 2026, 'total', 'total');
  const carteira2026Declared = data.faturamento.carteiraData['2026'].totals.grand;
  const carteira2027Rows = carteiraTotal(data, 2027, 'total', 'total');
  const carteira2027Declared = data.faturamento.carteiraData['2027'].totals.grand;
  const carteiraDiff2026 = carteira2026Rows - carteira2026Declared;
  const carteiraDiff2027 = carteira2027Rows - carteira2027Declared;

  return (
    <AppShell title="Qualidade dos Dados" description="Transparência sobre cobertura, referências disponíveis e preparação para integração com os workflows n8n." filterScope="none">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <KpiCard label="PAC" value={`${data.pac.meta.total_projetos} projetos`} subtitle={`${pacMonths} meses de histórico`} icon={FileSpreadsheet} tone="success" />
        <KpiCard label="Faturamento" value={`${faturamentoMonths} meses`} subtitle="jan–ago/26" icon={Database} tone="success" />
        <KpiCard label="Carteira" value={`${carteiraYears} anos`} subtitle="2026 e 2027" icon={ShieldCheck} tone="success" />
        <KpiCard label="Modo de dados" value={CCN_DATA_MODE === 'mock' ? 'Mock validado' : 'API n8n'} subtitle={CCN_DATA_MODE === 'mock' ? 'pronto para integração' : 'fonte conectada'} icon={PlugZap} tone={CCN_DATA_MODE === 'mock' ? 'warning' : 'success'} />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Cobertura das bases" icon={Database}>
          <div className="space-y-3">
            <SourceRow ok title="PAC / Projetos" detail={`Referência ${data.pac.meta.mes_referencia}; ${data.pac.meta.total_projetos} projetos e ${data.pac.coordenadores.length} coordenadores.`} />
            <SourceRow ok title="Faturamento" detail="Realizado disponível de janeiro a agosto de 2026, com SP, RJ e unidades PRED/MAN/CMD/LOC." />
            <SourceRow ok title="Carteira & Previsão" detail="Carteira disponível para o restante de 2026 e para 2027." />
            <SourceRow ok={carteiraDiff2026 === 0 && carteiraDiff2027 === 0} title="Conciliação da carteira" detail={`A soma das linhas difere do total declarado em ${currency(carteiraDiff2026)} (2026) e ${currency(carteiraDiff2027)} (2027). A interface usa a soma das linhas para preservar a coerência dos filtros.`} />
            <SourceRow ok={CCN_DATA_MODE === 'api'} title="Integração n8n" detail={CCN_DATA_MODE === 'api' ? 'A dashboard está consumindo o endpoint configurado em VITE_CCN_API_BASE_URL.' : 'Ainda não conectada; a dashboard está usando exatamente o contrato que o n8n deverá fornecer.'} />
          </div>
        </Panel>

        <Panel title="Contrato previsto para o n8n" icon={PlugZap}>
          <div className="space-y-3 text-sm">
            <Contract path="/snapshot" text="Payload consolidado usado por todas as telas." />
            <Contract path="pac" text="portfolio.history, coordenadores, projetos e meta." />
            <Contract path="faturamento" text="mensal SP/RJ, unidades de negócio e totais." />
            <Contract path="carteiraData" text="linhas mensais e totais por ano, filial e unidade." />
          </div>
          <div className="mt-4 flex gap-3 rounded-xl border border-warning/20 bg-warning/8 p-4 text-xs leading-relaxed text-muted-foreground">
            <TriangleAlert className="h-5 w-5 shrink-0 text-warning" />
            <p>O frontend não assume valores inexistentes. Quando uma fonte futura não enviar um campo esperado, o workflow deverá sinalizar ausência de dado em vez de preencher com zero.</p>
          </div>
        </Panel>
      </div>
    </AppShell>
  );
}

function SourceRow({ ok, title, detail }: { ok: boolean; title: string; detail: string }) {
  return <div className="flex gap-3 rounded-xl bg-surface p-4"><span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${ok ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'}`}>{ok ? <CheckCircle2 className="h-4.5 w-4.5" /> : <TriangleAlert className="h-4.5 w-4.5" />}</span><div><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{detail}</p></div></div>;
}
function Contract({ path, text }: { path: string; text: string }) {
  return <div className="rounded-xl bg-surface px-4 py-3"><code className="text-xs font-semibold text-primary">{path}</code><p className="mt-1 text-xs text-muted-foreground">{text}</p></div>;
}

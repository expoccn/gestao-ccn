import { createFileRoute } from '@tanstack/react-router';
import { BarChart3, FileDown, FileText, LockKeyhole } from 'lucide-react';
import { AppShell } from '@/components/dashboard/AppShell';
import { Panel } from '@/components/dashboard/Panel';

export const Route = createFileRoute('/relatorios')({ component: ReportsPage });

function ReportsPage() {
  return (
    <AppShell title="Relatórios" description="Área reservada para relatórios executivos gerados pelos workflows n8n." filterScope="none">
      <div className="grid gap-4 md:grid-cols-3">
        <ReportCard icon={BarChart3} title="Executivo CCN" description="Faturamento, previsão, carteira, PAC e principais alertas." />
        <ReportCard icon={FileText} title="PAC / Projetos" description="Portfólio, coordenadores, gaps, margens, custos e horas." />
        <ReportCard icon={FileDown} title="Faturamento & Carteira" description="Realizado, composição, filiais, unidades e previsão anual." />
      </div>

      <Panel title="Integração pendente" icon={LockKeyhole}>
        <div className="max-w-3xl rounded-xl bg-surface p-5">
          <p className="text-sm font-semibold">Os relatórios foram mantidos como rota, mas a geração está propositalmente desabilitada nesta versão.</p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Quando montarmos os workflows n8n, conectaremos os endpoints de PDF/PPTX nesta tela. Isso evita reaproveitar relatórios de outro contexto ou apontar para endpoints incorretos.</p>
        </div>
      </Panel>
    </AppShell>
  );
}

function ReportCard({ icon: Icon, title, description }: { icon: typeof BarChart3; title: string; description: string }) {
  return <article className="rounded-2xl border border-border bg-card p-5 shadow-sm"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="h-5 w-5" /></span><h2 className="mt-4 font-semibold">{title}</h2><p className="mt-2 min-h-12 text-sm leading-relaxed text-muted-foreground">{description}</p><button type="button" disabled className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-muted px-3 text-xs font-semibold text-muted-foreground opacity-70"><LockKeyhole className="h-3.5 w-3.5" />Aguardando workflow n8n</button></article>;
}

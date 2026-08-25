import type { ReactNode } from 'react';
import { ThemeToggle } from '@/components/dashboard/ThemeToggle';

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-[100svh] overflow-hidden bg-background text-foreground">
      <div aria-hidden="true" className="absolute inset-0 ccn-grid-bg opacity-50 dark:opacity-30" />
      <div aria-hidden="true" className="absolute -left-40 top-[-12rem] h-[38rem] w-[38rem] rounded-full bg-primary/15 blur-3xl" />
      <div aria-hidden="true" className="absolute bottom-[-18rem] right-[-8rem] h-[44rem] w-[44rem] rounded-full bg-chart-blue/10 blur-3xl" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-background/10 via-background/45 to-background/95" />

      <div className="absolute right-5 top-5 z-20 sm:right-8 sm:top-8">
        <ThemeToggle compact />
      </div>

      <div className="relative z-10 mx-auto grid min-h-[100svh] w-full max-w-[1540px] gap-10 px-6 py-20 md:grid-cols-[minmax(0,1fr)_minmax(420px,540px)] md:items-center md:px-12 lg:gap-20 lg:px-16 xl:px-20">
        <section className="flex flex-col justify-center">
          <div className="flex h-20 w-64 items-center rounded-2xl border border-border bg-sidebar/90 px-5 shadow-sm backdrop-blur">
            <img src="/ccn-logo-white.png" alt="CCN Automação" className="w-[190px] object-contain brightness-0 dark:brightness-100" />
          </div>
          <div className="mt-10 max-w-xl">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-primary">Gestão integrada</p>
            <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight text-foreground lg:text-5xl">Visão executiva de projetos e resultados</h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground">Faturamento, carteira, previsão, portfólio PAC, coordenadores e projetos em uma única plataforma.</p>
            <div className="mt-7 h-[3px] w-16 rounded-full bg-primary shadow-lg" />
          </div>
        </section>

        <section className="flex items-center justify-center py-8 md:justify-end">{children}</section>
      </div>
    </div>
  );
}

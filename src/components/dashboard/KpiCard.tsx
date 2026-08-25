import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export type KpiTone = 'primary' | 'success' | 'warning' | 'critical' | 'neutral' | 'blue';

const toneClass: Record<KpiTone, { icon: string; value: string; badge: string }> = {
  primary: { icon: 'bg-primary/12 text-primary', value: 'text-foreground', badge: 'bg-primary/10 text-primary' },
  success: { icon: 'bg-success/10 text-success', value: 'text-foreground', badge: 'bg-success/10 text-success' },
  warning: { icon: 'bg-warning/10 text-warning', value: 'text-foreground', badge: 'bg-warning/10 text-warning' },
  critical: { icon: 'bg-critical/10 text-critical', value: 'text-foreground', badge: 'bg-critical/10 text-critical' },
  neutral: { icon: 'bg-muted text-muted-foreground', value: 'text-foreground', badge: 'bg-muted text-muted-foreground' },
  blue: { icon: 'bg-chart-blue/10 text-chart-blue', value: 'text-foreground', badge: 'bg-chart-blue/10 text-chart-blue' },
};

export function KpiCard({
  label,
  value,
  subtitle,
  badge,
  icon: Icon,
  tone = 'primary',
}: {
  label: string;
  value: string;
  subtitle?: string;
  badge?: string;
  icon: LucideIcon;
  tone?: KpiTone;
}) {
  const styles = toneClass[tone];
  return (
    <article className="flex min-h-[132px] flex-col rounded-2xl border border-border bg-card px-4 py-4 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start gap-3">
        <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', styles.icon)}>
          <Icon className="h-5 w-5" strokeWidth={1.9} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">{label}</p>
          <p className={cn('mt-2 truncate text-[1.55rem] font-semibold leading-none tracking-tight', styles.value)} title={value}>{value}</p>
        </div>
      </div>
      <div className="mt-auto flex min-h-6 items-end gap-2 pt-3">
        {badge ? <span className={cn('rounded-md px-2 py-1 text-[0.68rem] font-semibold', styles.badge)}>{badge}</span> : null}
        {subtitle ? <span className="truncate text-[0.72rem] text-muted-foreground">{subtitle}</span> : null}
      </div>
    </article>
  );
}

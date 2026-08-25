import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { compactCurrency } from '@/lib/ccn';

const tooltipStyle = {
  borderRadius: 12,
  border: '1px solid var(--border)',
  background: 'var(--card)',
  color: 'var(--foreground)',
  boxShadow: '0 12px 35px rgba(0,0,0,.16)',
  fontSize: 12,
};

const axisStyle = { fill: 'var(--muted-foreground)', fontSize: 11 };

export function MonthlyEvolutionChart({ data }: { data: Array<{ label: string; realizado: number | null; carteira: number | null; previsao: number | null }> }) {
  return (
    <div className="h-[285px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 4, bottom: 0 }}>
          <defs>
            <linearGradient id="realizadoFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.30} />
              <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.01} />
            </linearGradient>
            <linearGradient id="carteiraFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--chart-blue)" stopOpacity={0.20} />
              <stop offset="95%" stopColor="var(--chart-blue)" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--border)" strokeOpacity={0.55} vertical={false} />
          <XAxis dataKey="label" tick={axisStyle} axisLine={false} tickLine={false} />
          <YAxis tick={axisStyle} axisLine={false} tickLine={false} tickFormatter={(value) => `${Math.round(Number(value) / 1_000_000)}M`} width={42} />
          <Tooltip contentStyle={tooltipStyle} formatter={(value, name) => [compactCurrency(Number(value)), String(name)]} />
          <Legend wrapperStyle={{ fontSize: 11, color: 'var(--muted-foreground)' }} />
          <Area type="monotone" dataKey="realizado" name="Realizado" stroke="var(--primary)" fill="url(#realizadoFill)" strokeWidth={2.4} connectNulls={false} />
          <Area type="monotone" dataKey="carteira" name="Carteira" stroke="var(--chart-blue)" fill="url(#carteiraFill)" strokeWidth={2} connectNulls={false} />
          <Line type="monotone" dataKey="previsao" name="Previsão" stroke="var(--chart-neutral)" strokeDasharray="5 5" strokeWidth={2.2} dot={false} connectNulls />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BranchDonutChart({ sp, rj }: { sp: number; rj: number }) {
  const total = sp + rj;
  const data = [
    { name: 'SP', value: sp, fill: 'var(--primary)' },
    { name: 'RJ', value: rj, fill: 'var(--chart-blue)' },
  ];
  return (
    <div className="grid min-h-[250px] grid-cols-[minmax(0,1fr)_130px] items-center gap-2">
      <div className="h-[235px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius="58%" outerRadius="82%" paddingAngle={2} stroke="var(--card)" strokeWidth={3}>
              {data.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} formatter={(value) => compactCurrency(Number(value))} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="space-y-4 text-xs">
        {data.map((entry) => (
          <div key={entry.name}>
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-muted-foreground"><i className="h-2.5 w-2.5 rounded-sm" style={{ background: entry.fill }} />{entry.name}</span>
              <strong>{total ? ((entry.value / total) * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) : 0}%</strong>
            </div>
            <p className="mt-1 text-right text-[0.68rem] text-muted-foreground">{compactCurrency(entry.value)}</p>
          </div>
        ))}
        <div className="border-t border-border pt-3">
          <p className="text-muted-foreground">Total</p>
          <p className="mt-1 font-semibold">{compactCurrency(total)}</p>
        </div>
      </div>
    </div>
  );
}

export function UnitsStackChart({ data }: { data: Array<{ unit: string; realizado: number; carteira: number }> }) {
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeOpacity={0.5} vertical={false} />
          <XAxis dataKey="unit" tick={axisStyle} axisLine={false} tickLine={false} />
          <YAxis tick={axisStyle} axisLine={false} tickLine={false} tickFormatter={(value) => `${Math.round(Number(value) / 1_000_000)}M`} width={38} />
          <Tooltip contentStyle={tooltipStyle} formatter={(value, name) => [compactCurrency(Number(value)), String(name)]} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar dataKey="realizado" name="Realizado" stackId="a" fill="var(--primary)" radius={[0, 0, 3, 3]} />
          <Bar dataKey="carteira" name="Carteira" stackId="a" fill="var(--chart-blue)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PacEvolutionChart({ data }: { data: Array<{ label: string; fisico: number; faturado: number; margem: number }> }) {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeOpacity={0.5} vertical={false} />
          <XAxis dataKey="label" tick={axisStyle} axisLine={false} tickLine={false} />
          <YAxis yAxisId="pct" tick={axisStyle} axisLine={false} tickLine={false} domain={[0, 1]} tickFormatter={(v) => `${Math.round(Number(v) * 100)}%`} width={42} />
          <YAxis yAxisId="rs" orientation="right" tick={axisStyle} axisLine={false} tickLine={false} tickFormatter={(v) => `${Math.round(Number(v) / 1_000_000)}M`} width={42} />
          <Tooltip contentStyle={tooltipStyle} formatter={(value, name) => String(name) === 'Margem R$' ? compactCurrency(Number(value)) : `${(Number(value) * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Line yAxisId="pct" type="monotone" dataKey="fisico" name="Físico" stroke="var(--primary)" strokeWidth={2.4} dot={{ r: 3 }} />
          <Line yAxisId="pct" type="monotone" dataKey="faturado" name="Faturado" stroke="var(--chart-blue)" strokeWidth={2.4} dot={{ r: 3 }} />
          <Line yAxisId="rs" type="monotone" dataKey="margem" name="Margem R$" stroke="var(--chart-neutral)" strokeDasharray="5 4" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CoordinatorBarChart({ data }: { data: Array<{ name: string; venda: number; margem: number }> }) {
  return (
    <div className="h-[330px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 14, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeOpacity={0.5} horizontal={false} />
          <XAxis type="number" tick={axisStyle} axisLine={false} tickLine={false} tickFormatter={(v) => `${Math.round(Number(v) / 1_000_000)}M`} />
          <YAxis type="category" dataKey="name" width={105} tick={{ ...axisStyle, fontSize: 10 }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={tooltipStyle} formatter={(value, name) => [compactCurrency(Number(value)), String(name)]} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar dataKey="venda" name="Venda bruta" fill="var(--primary)" radius={[0, 4, 4, 0]} />
          <Bar dataKey="margem" name="Margem" fill="var(--chart-blue)" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

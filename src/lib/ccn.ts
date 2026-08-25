import type { CcnBranch, CcnSnapshot, CcnUnit, CcnYear, CategoryValues } from '@/types/ccn';

export const UNIT_LABELS: Record<Exclude<CcnUnit, 'total'>, string> = {
  PRED: 'Predial',
  MAN: 'Manutenção',
  CMD: 'Comando',
  LOC: 'Locação',
};

export const BRANCH_LABELS: Record<CcnBranch, string> = {
  total: 'Todas',
  sp: 'São Paulo',
  rj: 'Rio de Janeiro',
};

export function currency(value: number, digits = 0) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function compactCurrency(value: number) {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `R$ ${(value / 1_000_000).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Mi`;
  if (abs >= 1_000) return `R$ ${(value / 1_000).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} mil`;
  return currency(value);
}

export function pct(value: number, digits = 1) {
  return `${(value * 100).toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits })}%`;
}

export function pp(value: number, digits = 1) {
  return `${(value * 100).toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits })} p.p.`;
}

export function sumCategories(value: CategoryValues) {
  return value.PRED + value.MAN + value.CMD + value.LOC;
}

export function categoryForBranch(snapshot: CcnSnapshot, branch: CcnBranch) {
  return snapshot.faturamento.catTotals[branch];
}

export function realizedMonthly(snapshot: CcnSnapshot, branch: CcnBranch, unit: CcnUnit) {
  const f = snapshot.faturamento;
  if (unit === 'total') {
    if (branch === 'sp') return f.monthlySP;
    if (branch === 'rj') return f.monthlyRJ;
    return f.monthlySP.map((value, index) => value == null ? null : value + (f.monthlyRJ[index] ?? 0));
  }
  const sp = f.catMonthlySP[unit];
  const rj = f.catMonthlyRJ[unit];
  if (branch === 'sp') return sp;
  if (branch === 'rj') return rj;
  return sp.map((value, index) => value == null ? null : value + (rj[index] ?? 0));
}

function categoryValue(value: CategoryValues, unit: CcnUnit) {
  return unit === 'total' ? sumCategories(value) : value[unit];
}

export function carteiraRows(snapshot: CcnSnapshot, year: CcnYear, branch: CcnBranch, unit: CcnUnit) {
  const yearData = snapshot.faturamento.carteiraData[String(year) as '2026' | '2027'];
  return yearData.rows.map((row) => {
    const sp = categoryValue(row.sp, unit);
    const rj = categoryValue(row.rj, unit);
    return {
      label: row.label,
      value: branch === 'sp' ? sp : branch === 'rj' ? rj : sp + rj,
      sp,
      rj,
    };
  });
}

export function carteiraTotal(snapshot: CcnSnapshot, year: CcnYear, branch: CcnBranch, unit: CcnUnit) {
  return carteiraRows(snapshot, year, branch, unit).reduce((total, row) => total + row.value, 0);
}

export function realizedTotal(snapshot: CcnSnapshot, branch: CcnBranch, unit: CcnUnit) {
  return realizedMonthly(snapshot, branch, unit).reduce<number>((sum, value) => sum + (value ?? 0), 0);
}

export function annualForecast(snapshot: CcnSnapshot, branch: CcnBranch, unit: CcnUnit, year: CcnYear) {
  if (year === 2027) return carteiraTotal(snapshot, 2027, branch, unit);
  return realizedTotal(snapshot, branch, unit) + carteiraTotal(snapshot, 2026, branch, unit);
}

export function forecastMonthly(snapshot: CcnSnapshot, branch: CcnBranch, unit: CcnUnit, year: CcnYear) {
  if (year === 2027) {
    return carteiraRows(snapshot, 2027, branch, unit).map((row) => ({
      label: row.label.replace('/27', ''),
      realizado: null as number | null,
      carteira: row.value,
      previsao: row.value,
    }));
  }

  const realized = realizedMonthly(snapshot, branch, unit);
  const rows = carteiraRows(snapshot, 2026, branch, unit);
  const carteiraByMonth = new Map(rows.map((row) => [row.label.slice(0, 3).toLowerCase(), row.value]));

  return snapshot.faturamento.months.map((label, index) => {
    const real = realized[index] ?? null;
    const carteira = carteiraByMonth.get(label) ?? 0;
    const previsao = real == null ? (carteira || null) : real + carteira;
    return { label, realizado: real, carteira: carteira || null, previsao };
  });
}

export function filterProjects(snapshot: CcnSnapshot, search: string) {
  const query = search.trim().toLocaleLowerCase('pt-BR');
  if (!query) return snapshot.pac.projetos;
  return snapshot.pac.projetos.filter((project) =>
    [project.obra, project.codigo, project.coordenador].some((value) => value.toLocaleLowerCase('pt-BR').includes(query)),
  );
}

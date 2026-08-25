export type CcnBranch = 'total' | 'sp' | 'rj';
export type CcnUnit = 'total' | 'PRED' | 'MAN' | 'CMD' | 'LOC';
export type CcnYear = 2026 | 2027;

export interface PacHistoryPoint {
  mes: string;
  mes_label: string;
  n_projetos?: number;
  n_concluidos?: number;
  venda_bruta_total?: number;
  oper_pct: number;
  fatur_pct: number;
  margem_rs: number;
  margem_pct: number | null;
}

export interface PacCoordinator {
  coordenador: string;
  n_projetos_atual: number;
  n_concluidos_atual: number;
  venda_bruta_total_atual: number;
  oper_pct_atual: number;
  fatur_pct_atual: number;
  margem_rs_atual: number;
  margem_pct_atual: number;
  history: PacHistoryPoint[];
}

export interface PacProject {
  id: number;
  obra: string;
  codigo: string;
  coordenador: string;
  venda_bruta: number;
  concluido: boolean;
  oper_pct_atual: number;
  fatur_pct_atual: number;
  n_meses: number;
  history: PacHistoryPoint[];
  margem_rs_atual: number;
  margem_pct_atual: number | null;
  base_receita_atual: number;
  custo_ytd_atual: number;
  horas_ytd_atual: number;
  saldo_custo_atual: number;
  saldo_horas_atual: number;
  saldo_horas_rs_atual: number;
}

export interface PacData {
  portfolio: { history: PacHistoryPoint[] };
  coordenadores: PacCoordinator[];
  projetos: PacProject[];
  meta: {
    total_projetos: number;
    total_concluidos: number;
    total_ativos: number;
    mes_referencia: string;
    margem_rs_total: number;
    margem_pct_total: number;
    hora_rs: number;
  };
}

export interface CategoryValues {
  PRED: number;
  MAN: number;
  CMD: number;
  LOC: number;
}

export interface CarteiraRow {
  label: string;
  sp: CategoryValues;
  rj: CategoryValues;
}

export interface CarteiraYearData {
  rows: CarteiraRow[];
  totals: {
    sp: CategoryValues & { Total: number };
    rj: CategoryValues & { Total: number };
    grand: number;
  };
}

export interface FaturamentoData {
  months: string[];
  monthlySP: Array<number | null>;
  monthlyRJ: Array<number | null>;
  totals: { sp: number; rj: number; total: number };
  catLabels: Array<'PRED' | 'MAN' | 'CMD' | 'LOC'>;
  catMonthlySP: Record<'PRED' | 'MAN' | 'CMD' | 'LOC', Array<number | null>>;
  catMonthlyRJ: Record<'PRED' | 'MAN' | 'CMD' | 'LOC', Array<number | null>>;
  catTotals: Record<'total' | 'sp' | 'rj', CategoryValues>;
  carteiraData: Record<'2026' | '2027', CarteiraYearData>;
}

export interface CcnSnapshot {
  pac: PacData;
  faturamento: FaturamentoData;
}

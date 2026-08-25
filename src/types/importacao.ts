import type { CcnSnapshot, PacData, FaturamentoData, CarteiraYearData } from '@/types/ccn';

export interface CcnImportSource {
  filename: string;
  file_size: number;
  file_sha256: string;
  dashboard_entry: string;
  faturamento_entry: string;
}

export interface CcnImportPayload {
  source: CcnImportSource;
  pac: PacData;
  faturamento: Omit<FaturamentoData, 'carteiraData'>;
  carteiraData: Record<'2026' | '2027', CarteiraYearData>;
}

export interface CcnImportPreview {
  payload: CcnImportPayload;
  warnings: string[];
  metrics: {
    pac_projects: number;
    pac_completed: number;
    pac_coordinators: number;
    realized_total: number;
    carteira_2026: number;
    carteira_2027: number;
    null_margin_projects: number;
  };
}

export interface CcnImportResponse {
  ok: boolean;
  import_id: string;
  imported_at: string;
  imported_by: string;
  filename: string;
  records: {
    pac_projects: number;
    faturamento_months: number;
    carteira_rows: number;
  };
  warnings: string[];
  quality_ok: boolean;
  snapshot_generated_at: string;
}

export interface CcnHealthResponse {
  ok: boolean;
  status: 'ready' | 'not_ready';
  snapshot_generated_at: string | null;
  quality_ok: boolean | null;
  quality_checks: Array<{ id: string; ok: boolean; detail: string }>;
  last_import: null | {
    import_id: string;
    filename: string;
    imported_at: string;
    imported_by: string;
    file_sha256: string;
    warnings: string[];
  };
  server_time: string;
}

export type SnapshotForComparison = CcnSnapshot;

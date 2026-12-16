export const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api/v1";

export interface SchemeSummary {
  scheme_id: number;
  amc: string;
  scheme_name: string;
  sebi_category: string | null;
  benchmark_name: string | null;
  latest_date: string | null;
  reconstructed_score: number | null;
  implied_label: string | null;
  disclosed_label: string | null;
  realized_vol_1y_pct: number | null;
  max_drawdown_1y_pct: number | null;
  active_share_pct: number | null;
  tracking_error_1y_pct: number | null;
  direct_ter_pct: number | null;
}

export interface AuditHistoryPoint {
  as_of_date: string;
  reconstructed_score: number | null;
  implied_label: string | null;
  disclosed_label: string | null;
  realized_vol_1y_pct: number | null;
  max_drawdown_1y_pct: number | null;
  active_share_pct: number | null;
  tracking_error_1y_pct: number | null;
  direct_ter_pct: number | null;
  actual_forward_vol_pct: number | null;
  pred_lgbm_pct: number | null;
  top_shap_driver: string | null;
}

export interface TopHoldingItem {
  isin: string;
  instrument_name: string;
  industry: string | null;
  weight_pct: number;
}

export interface SchemeDossier {
  scheme: SchemeSummary;
  history: AuditHistoryPoint[];
  top_holdings: TopHoldingItem[];
}

export interface QualityStatus {
  quarantine_rows: number;
  ml_metrics: Record<string, number>;
  feature_drift: Array<{
    feature: string;
    psi: number;
    ks_stat: number;
    ks_pvalue: number;
    drift_flag: string;
  }>;
}

export async function fetchSchemes(): Promise<SchemeSummary[]> {
  const res = await fetch(`${API_BASE}/schemes`);
  if (!res.ok) throw new Error(`Failed to fetch schemes: ${res.status}`);
  return res.json();
}

export async function fetchSchemeDossier(schemeId: number): Promise<SchemeDossier> {
  const res = await fetch(`${API_BASE}/schemes/${schemeId}/audit`);
  if (!res.ok) throw new Error(`Failed to fetch dossier: ${res.status}`);
  return res.json();
}

export async function fetchQualityStatus(): Promise<QualityStatus> {
  const res = await fetch(`${API_BASE}/quality/status`);
  if (!res.ok) throw new Error(`Failed to fetch quality status: ${res.status}`);
  return res.json();
}
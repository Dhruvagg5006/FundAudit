from __future__ import annotations

from pydantic import BaseModel


class HealthResponse(BaseModel):
    status: str
    schemes_count: int
    audit_a_rows: int
    audit_b_rows: int
    audit_c_rows: int
    audit_d_rows: int


class SchemeSummary(BaseModel):
    scheme_id: int
    amc: str
    scheme_name: str
    sebi_category: str | None
    benchmark_name: str | None
    latest_date: str | None
    reconstructed_score: float | None
    implied_label: str | None
    disclosed_label: str | None
    realized_vol_1y_pct: float | None
    max_drawdown_1y_pct: float | None
    active_share_pct: float | None
    tracking_error_1y_pct: float | None
    direct_ter_pct: float | None


class AuditHistoryPoint(BaseModel):
    as_of_date: str
    reconstructed_score: float | None
    implied_label: str | None
    disclosed_label: str | None
    realized_vol_1y_pct: float | None
    max_drawdown_1y_pct: float | None
    active_share_pct: float | None
    tracking_error_1y_pct: float | None
    direct_ter_pct: float | None
    actual_forward_vol_pct: float | None
    pred_lgbm_pct: float | None
    top_shap_driver: str | None


class TopHoldingItem(BaseModel):
    isin: str
    instrument_name: str
    industry: str | None
    weight_pct: float


class SchemeDossierResponse(BaseModel):
    scheme: SchemeSummary
    history: list[AuditHistoryPoint]
    top_holdings: list[TopHoldingItem]
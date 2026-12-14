from __future__ import annotations

import json
from pathlib import Path

import pandas as pd
from fastapi import APIRouter, HTTPException, Request
from slowapi import Limiter
from slowapi.util import get_remote_address
from sqlalchemy import text

from fundtruth.api.schemas.audit import (
    AuditHistoryPoint,
    HealthResponse,
    SchemeDossierResponse,
    SchemeSummary,
    TopHoldingItem,
)
from fundtruth.config.settings import settings
from fundtruth.db.session import engine

limiter = Limiter(key_func=get_remote_address)
router = APIRouter(prefix="/api/v1", tags=["fundtruth-v1"])


@router.get("/health", response_model=HealthResponse)
@limiter.limit("60/minute")
def health_check(request: Request) -> HealthResponse:
    """Return DB health and row counts across core & mart tables."""
    with engine.connect() as conn:
        counts = conn.execute(
            text(
                """
                SELECT
                    (SELECT COUNT(*) FROM dim_scheme WHERE NOT is_index_proxy) AS schemes_count,
                    (SELECT COUNT(*) FROM mart_audit_a) AS audit_a_rows,
                    (SELECT COUNT(*) FROM mart_audit_b) AS audit_b_rows,
                    (SELECT COUNT(*) FROM mart_audit_c) AS audit_c_rows,
                    (SELECT COUNT(*) FROM mart_audit_d) AS audit_d_rows
                """
            )
        ).mappings().one()
    return HealthResponse(status="ok", **dict(counts))



@router.get("/schemes", response_model=list[SchemeSummary])
@limiter.limit("60/minute")
def list_schemes(
    request: Request,
    category: str | None = None,
    amc: str | None = None,
) -> list[SchemeSummary]:
    """Return all active equity schemes with their latest available Audit A/B/C metrics."""
    filters = ["NOT s.is_index_proxy"]
    params: dict[str, object] = {}
    if category:
        filters.append("LOWER(s.sebi_category) = LOWER(:category)")
        params["category"] = category
    if amc:
        filters.append("LOWER(s.amc) = LOWER(:amc)")
        params["amc"] = amc
    where_sql = " AND ".join(filters)

    query = f"""
        WITH latest_a AS (
            SELECT DISTINCT ON (scheme_id) * FROM mart_audit_a ORDER BY scheme_id, as_of_date DESC
        ),
        latest_b AS (
            SELECT DISTINCT ON (scheme_id) * FROM mart_audit_b ORDER BY scheme_id, as_of_date DESC
        ),
        latest_c AS (
            SELECT DISTINCT ON (scheme_id) * FROM mart_audit_c ORDER BY scheme_id, as_of_date DESC
        )
        SELECT
            s.scheme_id, s.amc, s.scheme_name, s.sebi_category, s.benchmark_name,
            CAST(a.as_of_date AS TEXT) AS latest_date,
            a.reconstructed_score, a.implied_label, a.disclosed_label,
            b.realized_vol_1y_pct, b.max_drawdown_1y_pct,
            c.active_share_pct, c.tracking_error_1y_pct, c.direct_ter_pct
        FROM dim_scheme s
        LEFT JOIN latest_a a ON s.scheme_id = a.scheme_id
        LEFT JOIN latest_b b ON s.scheme_id = b.scheme_id
        LEFT JOIN latest_c c ON s.scheme_id = c.scheme_id
        WHERE {where_sql}
        ORDER BY s.amc, s.scheme_name
    """
    with engine.connect() as conn:
        rows = conn.execute(text(query), params).mappings().all()
    return [SchemeSummary(**dict(r)) for r in rows]


@router.get("/schemes/{scheme_id}/audit", response_model=SchemeDossierResponse)
@limiter.limit("60/minute")
def get_scheme_audit(request: Request, scheme_id: int) -> SchemeDossierResponse:
    """Return full Audit A-D history and top 10 latest holdings for one scheme."""
    schemes = [s for s in list_schemes(request) if s.scheme_id == scheme_id]
    if not schemes:
        raise HTTPException(status_code=404, detail="Scheme not found")

    hist_query = """
        SELECT
            CAST(a.as_of_date AS TEXT) AS as_of_date,
            a.reconstructed_score, a.implied_label, a.disclosed_label,
            b.realized_vol_1y_pct, b.max_drawdown_1y_pct,
            c.active_share_pct, c.tracking_error_1y_pct, c.direct_ter_pct,
            d.actual_forward_vol_pct, d.pred_lgbm_pct, d.top_shap_driver
        FROM mart_audit_a a
        LEFT JOIN mart_audit_b b ON a.scheme_id = b.scheme_id AND a.as_of_date = b.as_of_date
        LEFT JOIN mart_audit_c c ON a.scheme_id = c.scheme_id AND a.as_of_date = c.as_of_date
        LEFT JOIN mart_audit_d d ON a.scheme_id = d.scheme_id AND a.as_of_date = d.as_of_date
        WHERE a.scheme_id = :scheme_id
        ORDER BY a.as_of_date
    """
    hold_query = """
        SELECT isin, instrument_name, industry, weight_pct
        FROM fact_holdings_monthly
        WHERE scheme_id = :scheme_id
          AND as_of_date = (SELECT MAX(as_of_date) FROM fact_holdings_monthly WHERE scheme_id = :scheme_id)
        ORDER BY weight_pct DESC
        LIMIT 10
    """
    with engine.connect() as conn:
        hist_rows = conn.execute(text(hist_query), {"scheme_id": scheme_id}).mappings().all()
        hold_rows = conn.execute(text(hold_query), {"scheme_id": scheme_id}).mappings().all()

    return SchemeDossierResponse(
        scheme=schemes[0],
        history=[AuditHistoryPoint(**dict(r)) for r in hist_rows],
        top_holdings=[TopHoldingItem(**dict(r)) for r in hold_rows],
    )


@router.get("/quality/status")
@limiter.limit("60/minute")
def quality_and_drift_status(request: Request) -> dict[str, object]:
    """Return quarantine counts, ML metrics, and PSI/KS feature drift status."""
    clean = Path(settings.staging_data_dir) / "clean"
    quar_file = Path(settings.staging_data_dir) / "quarantine" / "holdings_quarantine.parquet"

    quarantine_rows = len(pd.read_parquet(quar_file)) if quar_file.exists() else 0
    ml_metrics = (
        json.loads((clean / "ml_metrics.json").read_text(encoding="utf-8"))
        if (clean / "ml_metrics.json").exists()
        else {}
    )
    drift_rows = (
        pd.read_csv(clean / "drift_report.csv").to_dict(orient="records")
        if (clean / "drift_report.csv").exists()
        else []
    )
    return {
        "quarantine_rows": quarantine_rows,
        "ml_metrics": ml_metrics,
        "feature_drift": drift_rows,
    }
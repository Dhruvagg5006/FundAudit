from __future__ import annotations

import json
import logging
from pathlib import Path

import pandas as pd
from sqlalchemy import text

from fundtruth.config.settings import settings
from fundtruth.db.session import engine

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("fundtruth.health")


def check_pipeline_health() -> dict[str, object]:
    """Emit structured pipeline health & drift summary (CloudWatch-ready JSON log)."""
    staging = Path(settings.staging_data_dir)
    quar_path = staging / "quarantine" / "holdings_quarantine.parquet"
    drift_path = staging / "clean" / "drift_report.csv"

    quarantine_rows = len(pd.read_parquet(quar_path)) if quar_path.exists() else 0
    high_drift_count = 0
    if drift_path.exists():
        ddf = pd.read_csv(drift_path)
        high_drift_count = int((ddf["drift_flag"] == "HIGH").sum())

    with engine.connect() as conn:
        row = conn.execute(
            text(
                """
                SELECT
                    (SELECT COUNT(*) FROM fact_holdings_monthly) AS holdings_rows,
                    (SELECT COUNT(*) FROM mart_audit_a) AS audit_a_rows,
                    (SELECT CAST(MAX(as_of_date) AS TEXT) FROM mart_audit_a) AS latest_audit_date
                """
            )
        ).mappings().one()

    report = {
        "service": "fundtruth",
        "status": "WARN" if (quarantine_rows > 0 or high_drift_count > 0) else "OK",
        "quarantine_rows": quarantine_rows,
        "high_drift_features": high_drift_count,
        **dict(row),
    }
    logger.info("PIPELINE_HEALTH %s", json.dumps(report))
    return report


if __name__ == "__main__":
    print(json.dumps(check_pipeline_health(), indent=2))
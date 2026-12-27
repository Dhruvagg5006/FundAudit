# FundTruth — Operations & Troubleshooting Runbook

## 1. AMC Excel Format Change / Quarantined Rows > 0
- **Symptom:** `quarantine_rows > 0` in `data/staging/quarantine/holdings_quarantine.parquet` or `status == "WARN"` in health logs.
- **Action:**
  1. Inspect failure reason: `uv run python -c "import pandas as pd; print(pd.read_parquet('data/staging/quarantine/holdings_quarantine.parquet')[['amc','scheme_name','quarantine_reason']].drop_duplicates())"`.
  2. Update the matching adapter under `src/fundtruth/ingestion/adapters/` and add a unit test reproducing the new quirk.
  3. Re-run `ingest_portfolios` → `load_warehouse` → `compute_audits`.

## 2. High Feature Drift (`PSI >= 0.25`)
- **Symptom:** `high_drift_features > 0` in `drift_report.csv` or UI "AI & Data Health" tab.
- **Action:**
  1. Check whether new schemes/AMCs entered the portfolio universe or market volatility regime shifted.
  2. Re-run rolling time-split evaluation (`uv run python -m fundtruth.ml.train`) and compare LightGBM MAE against both baselines before updating the served model.

## 3. AWS Cost Guardrail
- Stop EC2 instance (`aws ec2 stop-instances`) when not demoing; keep `.pbix` screenshots, Terraform files, and demo video in the repository.
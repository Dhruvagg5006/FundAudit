# FundTruth — Indian Equity Mutual Fund Label-vs-Behavior Audit

> **Educational Analytics Only — Not Investment Advice.**  
> Audits whether Indian equity mutual funds' disclosed Risk-o-meter labels, SEBI categories, and fees (TER) match their actual portfolio holdings and realized price history.

---

## Architecture

`Raw Files (AMC Excels, AMFI, NSE/BSE, Yahoo Finance)` → `Source Adapters + Pandera Quality Gate (Parquet / Quarantine)` → `PostgreSQL Core & Audit Marts` → `LightGBM + SHAP + PSI/KS Drift (MLflow)` → `FastAPI (/api/v1)` → `React + TypeScript UI & Power BI`

Full documentation: [docs/README.md](docs/README.md) · [Architecture](docs/architecture/ARCHITECTURE.md) · [Methodology](docs/methodology.md) · [Data Sources](docs/data_sources.md) · [Operations Runbook](docs/runbooks/OPERATIONS.md)

---

## Screenshots

### 1. Explore Funds & Audit Overview
![Explore Funds](docs/screenshots/explore_funds.png)

### 2. Scheme Audit A–D Dossier & Top 10 Holdings
![Fund Report Card](docs/screenshots/fund_dossier.png)

### 3. AI Model Metrics & PSI/KS Drift Monitor
![AI and Data Health](docs/screenshots/ai_drift.png)

---

## Measured Pipeline & Audit Results

* **Data Scale:** Ingested `1,999` raw files (`602.36 MB`) across `4` AMCs (`HDFC`, `Nippon India`, `PPFAS`, `Motilal Oswal`), loading **`1,196,393` rows** into PostgreSQL (`992,031` daily stock prices across `886` ISINs, `103,244` daily NAV rows, `59,912` monthly holdings across `576` scheme-months and `26` schemes).
* **Data Quality Catch:** Pandera weight-sum checks quarantined `4,135` rows from 2024 PPFAS `.xls` files (caused by a column-offset scheme title merging two funds), resolved to `0` quarantined rows after fixing the adapter.
* **Audit A (SEBI Risk-o-meter Reconstruction):** Reconstructed `406` scheme-months (`405` Very High `[5.04–7.21]`, `1` borderline High `[4.97]`), decoding HDFC's embedded JPEG Riskometer dials via SHA-256 hash lookup.
* **Audit B (Within-Label Dispersion):** Within the same `"Very High"` label (Oct 2026), 1-year realized volatility spanned `13.12%` (`HDFC Flexi Cap`) to `18.71%` (`Motilal Oswal ELSS`).
* **Audit C (Activeness vs. TER):** Active Share spanned `36.49%` (`Motilal Oswal Large Cap`, `0.982%` TER) to `96.70%` (`Motilal Oswal ELSS`, `0.957%` TER).
* **Audit D (Out-of-Time Forward Risk ML):** Time-split LightGBM (`235` train / `61` val / `90` test) achieved **`2.798%` MAE** vs. **`5.27%` MAE** for a trailing 63-day volatility baseline (`~47%` lower error) and `2.626%` for constant label mean, with `SciPy` PSI/KS drift checks explaining regime shifts (`max_drawdown_1y_pct` PSI `5.85`).
* **API Performance (Locust):** `0.00%` errors across `/api/v1/schemes`, `/api/v1/schemes/{id}/audit`, and `/api/v1/quality/status` (`21 ms` median, `89 ms` p95).

---

## Tech Stack

* **Data & Quality:** Python 3.12, Pandas, PyArrow (Parquet), OpenPyXL, xlrd, Pandera
* **Database & SQL:** PostgreSQL 16, SQLAlchemy 2, Alembic, SQL views (`sql/views/`)
* **ML & Monitoring:** LightGBM, Optuna, SHAP, MLflow, SciPy (PSI / KS drift), structured health logging
* **Backend & Frontend:** FastAPI (`/api/v1`), Pydantic, slowapi, React, TypeScript, Vite, Nginx
* **Ops & Cloud:** Docker Compose, GitHub Actions CI, Apache Airflow DAG, Locust, Terraform (`EC2`, `S3`, `SSM`)

---

## Quickstart (Docker)

```bash
docker compose -f infra/docker/docker-compose.yml up -d --build
```

* Web App: `http://localhost:8080`
* FastAPI Docs: `http://localhost:8000/docs`
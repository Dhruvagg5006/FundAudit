from __future__ import annotations

from datetime import datetime, timedelta

from airflow.operators.bash import BashOperator

from airflow import DAG

default_args = {
    "owner": "fundtruth",
    "retries": 2,
    "retry_delay": timedelta(minutes=5),
}

with DAG(
    dag_id="fundtruth_monthly_audit",
    default_args=default_args,
    description="Monthly ingestion, validation, warehouse load, Audits A-C, and Audit D scoring",
    schedule="0 6 12 * *",  # Monthly on the 12th (after SEBI 10-day AMC disclosure window)
    start_date=datetime(2026, 1, 1),
    catchup=False,
    tags=["fundtruth", "mutual-funds"],
) as dag:
    ingest_portfolios = BashOperator(
        task_id="ingest_portfolios",
        bash_command="python -m fundtruth.pipelines.ingest_portfolios",
    )
    ingest_reference = BashOperator(
        task_id="ingest_fund_reference",
        bash_command="python -m fundtruth.pipelines.ingest_fund_reference",
    )
    ingest_market = BashOperator(
        task_id="ingest_market_data",
        bash_command="python -m fundtruth.pipelines.ingest_market_data",
    )
    load_warehouse = BashOperator(
        task_id="load_warehouse",
        bash_command="python -m fundtruth.pipelines.load_warehouse",
    )
    compute_audits = BashOperator(
        task_id="compute_audits_abc",
        bash_command="python -m fundtruth.pipelines.compute_audits",
    )
    train_audit_d = BashOperator(
        task_id="train_audit_d_ml",
        bash_command="python -m fundtruth.ml.train",
    )

    [ingest_portfolios, ingest_reference] >> ingest_market >> load_warehouse >> compute_audits >> train_audit_d
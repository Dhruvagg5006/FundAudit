-- 1. Potential Closet-Indexing Candidates (Latest Month: Lowest Active Share vs Direct TER)
SELECT
    amc,
    scheme_name,
    sebi_category,
    active_share_pct,
    tracking_error_1y_pct,
    direct_ter_pct,
    active_fee_ratio
FROM v_fund_audit_summary
WHERE as_of_date = (SELECT MAX(as_of_date) FROM mart_audit_a)
ORDER BY active_share_pct ASC NULLS LAST;

-- 2. Within-Label Dispersion ("Very High" label vs Actual 1Y Realized Volatility)
SELECT
    sebi_category,
    COUNT(*) AS scheme_months,
    ROUND(MIN(realized_vol_1y_pct)::numeric, 2) AS min_vol_pct,
    ROUND(MAX(realized_vol_1y_pct)::numeric, 2) AS max_vol_pct,
    ROUND(AVG(max_drawdown_1y_pct)::numeric, 2) AS avg_max_dd_pct
FROM v_fund_audit_summary
WHERE implied_label = 'Very High'
  AND realized_vol_1y_pct IS NOT NULL
GROUP BY sebi_category
ORDER BY max_vol_pct DESC;

-- 3. Audit D Out-of-Time ML Evaluation (LightGBM vs Baselines)
SELECT
    COUNT(*) AS test_rows,
    ROUND(AVG(ABS(actual_forward_vol_pct - pred_lgbm_pct))::numeric, 3) AS lgbm_mae,
    ROUND(AVG(ABS(actual_forward_vol_pct - baseline_label_pct))::numeric, 3) AS label_baseline_mae,
    ROUND(AVG(ABS(actual_forward_vol_pct - baseline_trailing_pct))::numeric, 3) AS trailing_vol_mae
FROM mart_audit_d;
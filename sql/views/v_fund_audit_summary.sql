-- Combined Analytics View joining all 4 Audits (A, B, C, D) per scheme-month
CREATE OR REPLACE VIEW v_fund_audit_summary AS
SELECT
    s.scheme_id,
    s.amc,
    s.scheme_name,
    s.sebi_category,
    s.benchmark_name,
    a.as_of_date,
    a.mcap_component,
    a.vol_component,
    a.liq_proxy_component,
    a.reconstructed_score,
    a.score_optimistic,
    a.score_conservative,
    a.implied_label,
    a.disclosed_label,
    a.is_match,
    b.realized_vol_1y_pct,
    b.downside_vol_1y_pct,
    b.max_drawdown_1y_pct,
    b.var_95_1d_pct,
    b.label_vol_percentile,
    c.active_share_pct,
    c.tracking_error_1y_pct,
    c.direct_ter_pct,
    c.active_fee_ratio,
    d.actual_forward_vol_pct,
    d.pred_lgbm_pct,
    d.baseline_label_pct,
    d.baseline_trailing_pct,
    d.top_shap_driver
FROM dim_scheme s
JOIN mart_audit_a a ON s.scheme_id = a.scheme_id
LEFT JOIN mart_audit_b b ON a.scheme_id = b.scheme_id AND a.as_of_date = b.as_of_date
LEFT JOIN mart_audit_c c ON a.scheme_id = c.scheme_id AND a.as_of_date = c.as_of_date
LEFT JOIN mart_audit_d d ON a.scheme_id = d.scheme_id AND a.as_of_date = d.as_of_date
WHERE NOT s.is_index_proxy;
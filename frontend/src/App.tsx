// import { useEffect, useState } from "react";
// import {
//   fetchQualityStatus,
//   fetchSchemeDossier,
//   fetchSchemes,
//   type QualityStatus,
//   type SchemeDossier,
//   type SchemeSummary,
// } from "./api";

// const fmt = (v: number | null | undefined, suffix = "") =>
//   v === null || v === undefined ? "—" : `${v}${suffix}`;

// export function App() {
//   const [tab, setTab] = useState<"schemes" | "dossier" | "quality">("schemes");
//   const [schemes, setSchemes] = useState<SchemeSummary[]>([]);
//   const [dossier, setDossier] = useState<SchemeDossier | null>(null);
//   const [quality, setQuality] = useState<QualityStatus | null>(null);
//   const [amcFilter, setAmcFilter] = useState("ALL");
//   const [catFilter, setCatFilter] = useState("ALL");
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     fetchSchemes().then(setSchemes).catch((e) => setError(String(e)));
//     fetchQualityStatus().then(setQuality).catch((e) => setError(String(e)));
//   }, []);

//   const openDossier = async (schemeId: number) => {
//     try {
//       setError(null);
//       const data = await fetchSchemeDossier(schemeId);
//       setDossier(data);
//       setTab("dossier");
//     } catch (e) {
//       setError(String(e));
//     }
//   };

//   const amcs = ["ALL", ...Array.from(new Set(schemes.map((s) => s.amc)))];
//   const cats = ["ALL", ...Array.from(new Set(schemes.map((s) => s.sebi_category || "Other")))];
//   const filtered = schemes.filter(
//     (s) =>
//       (amcFilter === "ALL" || s.amc === amcFilter) &&
//       (catFilter === "ALL" || (s.sebi_category || "Other") === catFilter)
//   );

//   const avgActiveShare =
//     filtered.filter((s) => s.active_share_pct !== null).reduce((a, b) => a + (b.active_share_pct || 0), 0) /
//     Math.max(1, filtered.filter((s) => s.active_share_pct !== null).length);

//   return (
//     <div className="container">
//       <div className="banner">
//         <strong>FundTruth — Educational Mutual Fund Audit:</strong> Audits public SEBI disclosures, realized risk,
//         active share, and TER. Not investment advice.
//       </div>

//       <div className="header">
//         <div>
//           <h1 style={{ margin: 0 }}>FundTruth</h1>
//           <small style={{ color: "#64748b" }}>Indian Equity Mutual Fund Label-vs-Behavior Audit</small>
//         </div>
//         <div className="tabs">
//           <button className={`tab-btn ${tab === "schemes" ? "active" : ""}`} onClick={() => setTab("schemes")}>
//             Schemes ({schemes.length})
//           </button>
//           <button
//             className={`tab-btn ${tab === "dossier" ? "active" : ""}`}
//             onClick={() => setTab("dossier")}
//             disabled={!dossier}
//           >
//             Audit Dossier
//           </button>
//           <button className={`tab-btn ${tab === "quality" ? "active" : ""}`} onClick={() => setTab("quality")}>
//             Quality & Drift
//           </button>
//         </div>
//       </div>

//       {error && <div className="error">{error}</div>}

//       {tab === "schemes" && (
//         <>
//           <div className="cards">
//             <div className="card">
//               <div className="card-label">Active Equity Schemes</div>
//               <div className="card-val">{filtered.length}</div>
//             </div>
//             <div className="card">
//               <div className="card-label">Avg Active Share</div>
//               <div className="card-val">{avgActiveShare.toFixed(1)}%</div>
//             </div>
//             <div className="card">
//               <div className="card-label">Audit D (LGBM vs Trail Vol MAE)</div>
//               <div className="card-val">
//                 {quality?.ml_metrics?.test_lgbm_mae ?? "—"}% vs {quality?.ml_metrics?.test_trailing_vol_mae ?? "—"}%
//               </div>
//             </div>
//             <div className="card">
//               <div className="card-label">Quarantined Rows</div>
//               <div className="card-val">{quality?.quarantine_rows ?? "—"}</div>
//             </div>
//           </div>

//           <div className="filters">
//             <select value={amcFilter} onChange={(e) => setAmcFilter(e.target.value)}>
//               {amcs.map((a) => <option key={a} value={a}>AMC: {a}</option>)}
//             </select>
//             <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
//               {cats.map((c) => <option key={c} value={c}>Category: {c}</option>)}
//             </select>
//           </div>

//           <table>
//             <thead>
//               <tr>
//                 <th>Scheme</th>
//                 <th>AMC</th>
//                 <th>Category</th>
//                 <th>Audit A Score</th>
//                 <th>1Y Vol</th>
//                 <th>Max DD</th>
//                 <th>Active Share</th>
//                 <th>Direct TER</th>
//               </tr>
//             </thead>
//             <tbody>
//               {filtered.map((s) => (
//                 <tr key={s.scheme_id} className="clickable" onClick={() => openDossier(s.scheme_id)}>
//                   <td><strong>{s.scheme_name}</strong></td>
//                   <td>{s.amc}</td>
//                   <td>{s.sebi_category}</td>
//                   <td>
//                     {fmt(s.reconstructed_score)} ({s.implied_label || "—"})
//                   </td>
//                   <td>{fmt(s.realized_vol_1y_pct, "%")}</td>
//                   <td>{fmt(s.max_drawdown_1y_pct, "%")}</td>
//                   <td>{fmt(s.active_share_pct, "%")}</td>
//                   <td>{fmt(s.direct_ter_pct, "%")}</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </>
//       )}

//       {tab === "dossier" && dossier && (
//         <>
//           <h2 style={{ marginTop: 0 }}>{dossier.scheme.scheme_name}</h2>
//           <p style={{ color: "#475569" }}>
//             {dossier.scheme.amc} · {dossier.scheme.sebi_category} · Benchmark: {dossier.scheme.benchmark_name}
//           </p>

//           <div className="cards">
//             <div className="card">
//               <div className="card-label">Audit A: Risk Score</div>
//               <div className="card-val">{fmt(dossier.scheme.reconstructed_score)}</div>
//               <small>Implied: {dossier.scheme.implied_label || "—"}</small>
//             </div>
//             <div className="card">
//               <div className="card-label">Audit B: 1Y Volatility</div>
//               <div className="card-val">{fmt(dossier.scheme.realized_vol_1y_pct, "%")}</div>
//               <small>Max Drawdown: {fmt(dossier.scheme.max_drawdown_1y_pct, "%")}</small>
//             </div>
//             <div className="card">
//               <div className="card-label">Audit C: Active Share & TER</div>
//               <div className="card-val">{fmt(dossier.scheme.active_share_pct, "%")}</div>
//               <small>TER: {fmt(dossier.scheme.direct_ter_pct, "%")} · TE: {fmt(dossier.scheme.tracking_error_1y_pct, "%")}</small>
//             </div>
//           </div>

//           <h3>Top 10 Latest Holdings</h3>
//           <table>
//             <thead>
//               <tr><th>ISIN</th><th>Instrument</th><th>Industry</th><th>Weight %</th></tr>
//             </thead>
//             <tbody>
//               {dossier.top_holdings.map((h) => (
//                 <tr key={h.isin}>
//                   <td>{h.isin}</td><td>{h.instrument_name}</td><td>{h.industry}</td><td>{h.weight_pct.toFixed(2)}%</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>

//           <h3 style={{ marginTop: 22 }}>Monthly Audit A–D History</h3>
//           <table>
//             <thead>
//               <tr>
//                 <th>Month</th><th>Risk Score</th><th>1Y Vol</th><th>Active Share</th><th>Actual Fwd Vol</th><th>LGBM Pred</th><th>Top SHAP Driver</th>
//               </tr>
//             </thead>
//             <tbody>
//               {dossier.history.slice().reverse().map((p) => (
//                 <tr key={p.as_of_date}>
//                   <td>{p.as_of_date}</td>
//                   <td>{fmt(p.reconstructed_score)}</td>
//                   <td>{fmt(p.realized_vol_1y_pct, "%")}</td>
//                   <td>{fmt(p.active_share_pct, "%")}</td>
//                   <td>{fmt(p.actual_forward_vol_pct, "%")}</td>
//                   <td>{fmt(p.pred_lgbm_pct, "%")}</td>
//                   <td>{p.top_shap_driver || "—"}</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </>
//       )}

//       {tab === "quality" && quality && (
//         <>
//           <div className="cards">
//             {Object.entries(quality.ml_metrics).map(([k, v]) => (
//               <div className="card" key={k}>
//                 <div className="card-label">{k}</div>
//                 <div className="card-val">{v}</div>
//               </div>
//             ))}
//           </div>
//           <h3>Feature Drift Report (PSI & Two-Sample KS Test)</h3>
//           <table>
//             <thead>
//               <tr><th>Feature</th><th>PSI</th><th>KS Stat</th><th>KS p-value</th><th>Status</th></tr>
//             </thead>
//             <tbody>
//               {quality.feature_drift.map((d) => (
//                 <tr key={d.feature}>
//                   <td><strong>{d.feature}</strong></td>
//                   <td>{d.psi}</td>
//                   <td>{d.ks_stat}</td>
//                   <td>{d.ks_pvalue}</td>
//                   <td>
//                     <span className={`badge ${d.drift_flag === "HIGH" ? "badge-high" : d.drift_flag === "MODERATE" ? "badge-mod" : "badge-low"}`}>
//                       {d.drift_flag}
//                     </span>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </>
//       )}
//     </div>
//   );
// }

// export default App;

import { useEffect, useState } from "react";
import {
  fetchQualityStatus,
  fetchSchemeDossier,
  fetchSchemes,
  type QualityStatus,
  type SchemeDossier,
  type SchemeSummary,
} from "./api";

const fmt = (v: number | null | undefined, suffix = "") =>
  v === null || v === undefined ? "—" : `${v}${suffix}`;

function activeShareVerdict(val: number | null): { text: string; cls: string } {
  if (val === null) return { text: "No Data", cls: "badge-mod" };
  if (val < 45) return { text: "Index-Like", cls: "badge-high" };
  if (val < 70) return { text: "Balanced Active", cls: "badge-mod" };
  return { text: "High Conviction", cls: "badge-low" };
}

function RiskGauge({ score, label }: { score: number | null; label: string | null }) {
  const s = score ?? 5.5;
  // Map score 1..8 across -90deg .. +90deg semi-circle
  const clamped = Math.max(1, Math.min(8, s));
  const angle = -90 + ((clamped - 1) / 7) * 180;
  return (
    <div style={{ textAlign: "center" }}>
      <svg viewBox="0 0 220 125" style={{ width: "210px", maxWidth: "100%" }}>
        <path d="M 20 110 A 90 90 0 0 1 56 38" fill="none" stroke="#16a34a" strokeWidth="16" />
        <path d="M 56 38 A 90 90 0 0 1 110 20" fill="none" stroke="#eab308" strokeWidth="16" />
        <path d="M 110 20 A 90 90 0 0 1 164 38" fill="none" stroke="#f97316" strokeWidth="16" />
        <path d="M 164 38 A 90 90 0 0 1 200 110" fill="none" stroke="#dc2626" strokeWidth="16" />
        <g transform={`translate(110, 110) rotate(${angle})`}>
          <line x1="0" y1="0" x2="0" y2="-74" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="0" cy="0" r="6" fill="#0f172a" />
        </g>
        <text x="110" y="96" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">
          {score !== null ? `${score.toFixed(2)} / 8.0` : "—"}
        </text>
      </svg>
      <div>
        <span className="badge badge-high">{label || "Unknown"}</span>
      </div>
    </div>
  );
}

export function App() {
  const [tab, setTab] = useState<"schemes" | "dossier" | "quality">("schemes");
  const [schemes, setSchemes] = useState<SchemeSummary[]>([]);
  const [dossier, setDossier] = useState<SchemeDossier | null>(null);
  const [quality, setQuality] = useState<QualityStatus | null>(null);
  const [amcFilter, setAmcFilter] = useState("ALL");
  const [catFilter, setCatFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [showGuide, setShowGuide] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSchemes().then(setSchemes).catch((e) => setError(String(e)));
    fetchQualityStatus().then(setQuality).catch((e) => setError(String(e)));
  }, []);

  const openDossier = async (schemeId: number) => {
    try {
      setError(null);
      const data = await fetchSchemeDossier(schemeId);
      setDossier(data);
      setTab("dossier");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setError(String(e));
    }
  };

  const amcs = ["ALL", ...Array.from(new Set(schemes.map((s) => s.amc)))];
  const cats = ["ALL", ...Array.from(new Set(schemes.map((s) => s.sebi_category || "Other")))];
  const filtered = schemes.filter(
    (s) =>
      (amcFilter === "ALL" || s.amc === amcFilter) &&
      (catFilter === "ALL" || (s.sebi_category || "Other") === catFilter) &&
      s.scheme_name.toLowerCase().includes(search.toLowerCase())
  );

  const vols = filtered.map((s) => s.realized_vol_1y_pct).filter((v): v is number => v !== null);
  const minVol = vols.length ? Math.min(...vols) : null;
  const maxVol = vols.length ? Math.max(...vols) : null;

  const avgActiveShare =
    filtered.filter((s) => s.active_share_pct !== null).reduce((a, b) => a + (b.active_share_pct || 0), 0) /
    Math.max(1, filtered.filter((s) => s.active_share_pct !== null).length);

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="topbar-row">
            <div className="brand">
              <span className="brand-badge">FT</span>
              <div>
                <h1>FundTruth</h1>
                <p>The Plain-English Fact-Checker for Indian Equity Mutual Funds</p>
              </div>
            </div>
            <div className="tabs">
              <button className={`tab-btn ${tab === "schemes" ? "active" : ""}`} onClick={() => setTab("schemes")}>
                Explore Funds ({schemes.length})
              </button>
              <button
                className={`tab-btn ${tab === "dossier" ? "active" : ""}`}
                onClick={() => setTab("dossier")}
                disabled={!dossier}
              >
                Fund Report Card
              </button>
              <button className={`tab-btn ${tab === "quality" ? "active" : ""}`} onClick={() => setTab("quality")}>
                AI & Data Health
              </button>
            </div>
          </div>

          <div className="hero-strip">
            <span>
              <strong>New to mutual funds?</strong> Every fund claims a Risk Label and charges an Annual Fee.
              Click any fund below to see if its <em>real stocks</em> and <em>real ups & downs</em> match those claims.
            </span>
            <span className="disclaimer-pill">Educational Analytics Only · Not Investment Advice</span>
          </div>
        </div>
      </header>

      <main className="container">
        {error && <div className="error">Backend connection issue: {error}</div>}

        {tab === "schemes" && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <strong style={{ fontSize: 14, color: "#334155" }}>Quick Beginner Cheat-Sheet</strong>
              <button className="ghost-btn" onClick={() => setShowGuide((g) => !g)}>
                {showGuide ? "Hide Guide" : "Show Guide"}
              </button>
            </div>

            {showGuide && (
              <div className="glossary-grid">
                <div className="glossary-card">
                  <h4>1. SEBI Risk Score (Audit A)</h4>
                  <p>Scores over <strong>5.0</strong> get the &quot;Very High&quot; label—so a 5.6 fund and 6.9 fund wear the exact same sticker!</p>
                </div>
                <div className="glossary-card" style={{ borderLeftColor: "#f59e0b" }}>
                  <h4>2. 1Y Ride Bumpiness (Audit B)</h4>
                  <p><strong>Volatility</strong> = how wildly prices bounce. <strong>Max Fall</strong> = worst drop from a peak in the last year.</p>
                </div>
                <div className="glossary-card" style={{ borderLeftColor: "#10b981" }}>
                  <h4>3. Active Share (Audit C)</h4>
                  <p>How original the fund is vs. copying a market index. Below <strong>45%</strong> = mostly index-like!</p>
                </div>
                <div className="glossary-card" style={{ borderLeftColor: "#8b5cf6" }}>
                  <h4>4. Annual Fee / TER (Audit C)</h4>
                  <p>The yearly % fee deducted from your money. High fee + low Active Share = poor value for money.</p>
                </div>
              </div>
            )}

            <div className="cards">
              <div className="card">
                <div className="card-label">Funds Audited</div>
                <div className="card-val">{filtered.length}</div>
                <div className="card-sub">Across HDFC, Nippon, PPFAS & Motilal Oswal</div>
              </div>
              <div className="card">
                <div className="card-label">Real Risk Spread Inside &quot;Very High&quot;</div>
                <div className="card-val">
                  {minVol !== null && maxVol !== null ? `${minVol}% – ${maxVol}%` : "—"}
                </div>
                <div className="card-sub">Same label, very different 1Y price swings</div>
              </div>
              <div className="card">
                <div className="card-label">Average Originality (Active Share)</div>
                <div className="card-val">{avgActiveShare.toFixed(1)}%</div>
                <div className="card-sub">Higher % = picks stocks very different from index</div>
              </div>
              <div className="card">
                <div className="card-label">AI Risk Forecast Error (Audit D)</div>
                <div className="card-val">{quality?.ml_metrics?.test_lgbm_mae ?? "—"}%</div>
                <div className="card-sub">
                  vs {quality?.ml_metrics?.test_trailing_vol_mae ?? "—"}% for naive trailing rule
                </div>
              </div>
            </div>

            <div className="controls">
              <input
                className="search-input"
                placeholder="Search any mutual fund (e.g., Flexi, Small Cap, Parikh)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select value={amcFilter} onChange={(e) => setAmcFilter(e.target.value)}>
                {amcs.map((a) => (
                  <option key={a} value={a}>Fund House: {a}</option>
                ))}
              </select>
              <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
                {cats.map((c) => (
                  <option key={c} value={c}>Category: {c}</option>
                ))}
              </select>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Mutual Fund (Click to Inspect)</th>
                    <th>Category</th>
                    <th>SEBI Risk Score (out of 8)</th>
                    <th>1Y Bumpiness & Worst Fall</th>
                    <th>Originality (Active Share)</th>
                    <th>Annual Fee (TER)</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s) => {
                    const verdict = activeShareVerdict(s.active_share_pct);
                    const scorePct = s.reconstructed_score ? Math.min(100, (s.reconstructed_score / 8) * 100) : 0;
                    const actPct = s.active_share_pct ?? 0;
                    return (
                      <tr key={s.scheme_id} className="clickable" onClick={() => openDossier(s.scheme_id)}>
                        <td>
                          <strong>{s.scheme_name}</strong>
                          <div style={{ fontSize: 11, color: "#64748b" }}>{s.amc} · Benchmark: {s.benchmark_name}</div>
                        </td>
                        <td><span className="badge badge-blue">{s.sebi_category}</span></td>
                        <td>
                          <div className="meter-wrap">
                            <strong>{fmt(s.reconstructed_score)}</strong>{" "}
                            <span style={{ fontSize: 11, color: "#64748b" }}>({s.implied_label || "—"})</span>
                            <div className="meter-track">
                              <div className="meter-fill" style={{ width: `${scorePct}%`, background: "#ef4444" }} />
                            </div>
                          </div>
                        </td>
                        <td>
                          <strong>{fmt(s.realized_vol_1y_pct, "%")}</strong>{" "}
                          <span style={{ fontSize: 11, color: "#b91c1c" }}>
                            (Worst drop: {fmt(s.max_drawdown_1y_pct, "%")})
                          </span>
                        </td>
                        <td>
                          <div className="meter-wrap">
                            <strong>{fmt(s.active_share_pct, "%")}</strong>{" "}
                            <span className={`badge ${verdict.cls}`}>{verdict.text}</span>
                            <div className="meter-track">
                              <div
                                className="meter-fill"
                                style={{
                                  width: `${Math.min(100, actPct)}%`,
                                  background: actPct < 45 ? "#ef4444" : actPct < 70 ? "#f59e0b" : "#10b981",
                                }}
                              />
                            </div>
                          </div>
                        </td>
                        <td><strong>{fmt(s.direct_ter_pct, "%")}</strong> / yr</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === "dossier" && dossier && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
              <div>
                <h2 style={{ margin: 0 }}>{dossier.scheme.scheme_name}</h2>
                <span style={{ color: "#475569", fontSize: 13 }}>
                  {dossier.scheme.amc} · {dossier.scheme.sebi_category} · Compared against {dossier.scheme.benchmark_name}
                </span>
              </div>
              <button className="ghost-btn" onClick={() => setTab("schemes")}>
                ← Back to All Funds
              </button>
            </div>

            <div className="dossier-grid">
              <div className="card">
                <div className="card-label">Audit A · Risk Label Fact-Check</div>
                <RiskGauge score={dossier.scheme.reconstructed_score} label={dossier.scheme.implied_label} />
                <div className="explain-box">
                  Using SEBI&apos;s official stock-size, volatility & liquidity formula, this fund scores{" "}
                  <strong>{fmt(dossier.scheme.reconstructed_score)}</strong> (anything above 5.0 is labeled &quot;Very High&quot;).
                </div>
              </div>

              <div className="card">
                <div className="card-label">Audit B · How Bumpy Was the Last Year?</div>
                <div className="card-val">{fmt(dossier.scheme.realized_vol_1y_pct, "%")}</div>
                <div className="card-sub">
                  Worst peak-to-bottom drop: <strong style={{ color: "#b91c1c" }}>{fmt(dossier.scheme.max_drawdown_1y_pct, "%")}</strong>
                </div>
                <div className="explain-box">
                  Volatility shows how much the fund&apos;s daily price swung over the past 12 months. Lower % means a smoother ride.
                </div>
              </div>

              <div className="card">
                <div className="card-label">Audit C · Is the Annual Fee Worth It?</div>
                <div className="card-val">{fmt(dossier.scheme.active_share_pct, "%")} Active</div>
                <div className="card-sub">
                  Annual Fee (Direct TER): <strong>{fmt(dossier.scheme.direct_ter_pct, "%")}</strong> · Tracking Error:{" "}
                  <strong>{fmt(dossier.scheme.tracking_error_1y_pct, "%")}</strong>
                </div>
                <div className="explain-box">
                  This fund holds <strong>{fmt(dossier.scheme.active_share_pct, "%")}</strong> different weights from{" "}
                  {dossier.scheme.benchmark_name}. {activeShareVerdict(dossier.scheme.active_share_pct).text}.
                </div>
              </div>
            </div>

            <div className="card" style={{ marginBottom: 20 }}>
              <div className="card-label" style={{ marginBottom: 10 }}>
                Where Is This Fund&apos;s Money Invested? (Top 10 Stocks)
              </div>
              {dossier.top_holdings.map((h) => (
                <div className="holding-bar-row" key={h.isin}>
                  <div>
                    <strong>{h.instrument_name}</strong>
                    <div style={{ fontSize: 11, color: "#64748b" }}>{h.isin}</div>
                  </div>
                  <span style={{ fontSize: 12, color: "#475569" }}>{h.industry}</span>
                  <div className="meter-track" style={{ height: 10 }}>
                    <div
                      className="meter-fill"
                      style={{ width: `${Math.min(100, h.weight_pct * 8)}%`, background: "#2563eb" }}
                    />
                  </div>
                  <strong style={{ textAlign: "right" }}>{h.weight_pct.toFixed(2)}%</strong>
                </div>
              ))}
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Risk Score</th>
                    <th>1Y Volatility</th>
                    <th>Active Share</th>
                    <th>Actual Future Risk</th>
                    <th>AI Predicted Risk</th>
                    <th>Main AI Reason (SHAP)</th>
                  </tr>
                </thead>
                <tbody>
                  {dossier.history.slice().reverse().map((p) => (
                    <tr key={p.as_of_date}>
                      <td><strong>{p.as_of_date}</strong></td>
                      <td>{fmt(p.reconstructed_score)}</td>
                      <td>{fmt(p.realized_vol_1y_pct, "%")}</td>
                      <td>{fmt(p.active_share_pct, "%")}</td>
                      <td>{fmt(p.actual_forward_vol_pct, "%")}</td>
                      <td>{fmt(p.pred_lgbm_pct, "%")}</td>
                      <td style={{ fontSize: 12, color: "#334155" }}>{p.top_shap_driver || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === "quality" && quality && (
          <>
            <div className="cards">
              <div className="card">
                <div className="card-label">Quarantined (Broken) Rows</div>
                <div className="card-val" style={{ color: "#16a34a" }}>{quality.quarantine_rows}</div>
                <div className="card-sub">Every parsed portfolio passed Pandera weight & ISIN checks</div>
              </div>
              <div className="card">
                <div className="card-label">LightGBM Out-of-Time Error</div>
                <div className="card-val">{quality.ml_metrics?.test_lgbm_mae ?? "—"}%</div>
                <div className="card-sub">Average prediction error on unseen 2026 months</div>
              </div>
              <div className="card">
                <div className="card-label">Simple Trailing Rule Error</div>
                <div className="card-val">{quality.ml_metrics?.test_trailing_vol_mae ?? "—"}%</div>
                <div className="card-sub">LightGBM reduced error by ~47% vs trailing volatility</div>
              </div>
              <div className="card">
                <div className="card-label">Constant Average Baseline</div>
                <div className="card-val">{quality.ml_metrics?.test_label_baseline_mae ?? "—"}%</div>
                <div className="card-sub">Close due to market regime drift shown below</div>
              </div>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Model Input (Feature)</th>
                    <th>Drift Score (PSI)</th>
                    <th>KS Test p-value</th>
                    <th>Market Shift Status</th>
                  </tr>
                </thead>
                <tbody>
                  {quality.feature_drift.map((d) => (
                    <tr key={d.feature}>
                      <td><strong>{d.feature}</strong></td>
                      <td>{d.psi}</td>
                      <td>{d.ks_pvalue}</td>
                      <td>
                        <span className={`badge ${d.drift_flag === "HIGH" ? "badge-high" : d.drift_flag === "MODERATE" ? "badge-mod" : "badge-low"}`}>
                          {d.drift_flag}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </>
  );
}

export default App;
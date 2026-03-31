import { useState, useEffect, useRef, useCallback } from "react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

const CATEGORIES = ["Equity","Debt","Commodity","Emergency Fund","Luxury Fund","Travel Fund","REITs","US Stocks","Cash"];
const LIQUID = ["Cash","Equity","US Stocks"];
const FIXED = ["REITs","Emergency Fund"];
const CURRENCIES = [
  { symbol: "₹", code: "INR", label: "INR ₹" },
  { symbol: "$", code: "USD", label: "USD $" },
  { symbol: "€", code: "EUR", label: "EUR €" },
  { symbol: "£", code: "GBP", label: "GBP £" },
  { symbol: "¥", code: "JPY", label: "JPY ¥" },
];

const CAT_COLORS = {
  "Equity": "#00E5CC",
  "Debt": "#7B61FF",
  "Commodity": "#FFB547",
  "Emergency Fund": "#FF6B6B",
  "Luxury Fund": "#F472B6",
  "Travel Fund": "#34D399",
  "REITs": "#60A5FA",
  "US Stocks": "#A78BFA",
  "Cash": "#FCD34D",
};

const uid = () => Math.random().toString(36).slice(2, 9);

const calcValue = (asset) => {
  if (asset.isAuto) {
    const m = parseFloat(asset.monthly) || 0;
    const mo = parseInt(asset.months) || 0;
    return m * mo;
  }
  return parseFloat(asset.value) || 0;
};

const fmt = (n, sym) => `${sym}${Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const defaultAssets = () => [
  { id: uid(), category: "Equity", isAuto: false, value: "50000", monthly: "", months: "" },
  { id: uid(), category: "Cash", isAuto: false, value: "15000", monthly: "", months: "" },
  { id: uid(), category: "Travel Fund", isAuto: true, value: "", monthly: "2000", months: "12" },
];

export default function App() {
  const [tab, setTab] = useState("manager");
  const [assets, setAssets] = useState(() => {
    try { const s = localStorage.getItem("nwt_assets_v2"); return s ? JSON.parse(s) : defaultAssets(); } catch { return defaultAssets(); }
  });
  const [currency, setCurrency] = useState(() => localStorage.getItem("nwt_currency") || "INR");
  const cur = CURRENCIES.find(c => c.code === currency) || CURRENCIES[0];

  useEffect(() => { localStorage.setItem("nwt_assets_v2", JSON.stringify(assets)); }, [assets]);
  useEffect(() => { localStorage.setItem("nwt_currency", currency); }, [currency]);

  const totalNW = assets.reduce((s, a) => s + calcValue(a), 0);

  const addRow = () => setAssets(p => [...p, { id: uid(), category: "Equity", isAuto: false, value: "", monthly: "", months: "" }]);
  const delRow = (id) => setAssets(p => p.filter(a => a.id !== id));
  const updateRow = (id, field, val) => setAssets(p => p.map(a => a.id === id ? { ...a, [field]: val } : a));

  return (
    <div style={{ fontFamily: "'DM Mono', 'Courier New', monospace", background: "#0a0e1a", minHeight: "100vh", color: "#e2e8f0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Syne:wght@400;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #0a0e1a; } ::-webkit-scrollbar-thumb { background: #1e2d4a; border-radius: 2px; }
        input, select { font-family: inherit; }
        .tab-btn { background: none; border: none; cursor: pointer; font-family: inherit; font-size: 0.78rem; letter-spacing: 0.12em; text-transform: uppercase; padding: 0.6rem 1.4rem; border-radius: 4px; transition: all 0.2s; }
        .tab-btn.active { background: #00E5CC22; color: #00E5CC; border: 1px solid #00E5CC44; }
        .tab-btn:not(.active) { color: #4a5a7a; border: 1px solid transparent; }
        .tab-btn:not(.active):hover { color: #8899bb; }
        .add-btn { background: #00E5CC11; border: 1px solid #00E5CC44; color: #00E5CC; padding: 0.55rem 1.2rem; border-radius: 4px; cursor: pointer; font-family: inherit; font-size: 0.75rem; letter-spacing: 0.1em; text-transform: uppercase; transition: all 0.2s; }
        .add-btn:hover { background: #00E5CC22; }
        .del-btn { background: none; border: 1px solid #ff4a4a33; color: #ff4a4a88; width: 28px; height: 28px; border-radius: 3px; cursor: pointer; font-size: 1rem; display: flex; align-items: center; justify-content: center; transition: all 0.2s; flex-shrink: 0; }
        .del-btn:hover { background: #ff4a4a22; color: #ff4a4a; border-color: #ff4a4a66; }
        .row-card { background: #0f1628; border: 1px solid #1a2540; border-radius: 8px; padding: 0.9rem 1rem; display: flex; flex-wrap: wrap; gap: 0.6rem; align-items: flex-end; transition: border-color 0.2s; }
        .row-card:hover { border-color: #2a3d60; }
        .field-group { display: flex; flex-direction: column; gap: 0.3rem; }
        .field-label { font-size: 0.62rem; letter-spacing: 0.12em; color: #3a4d6a; text-transform: uppercase; }
        .field-input { background: #070b14; border: 1px solid #1a2540; color: #c8d8f0; padding: 0.45rem 0.7rem; border-radius: 4px; font-family: inherit; font-size: 0.82rem; outline: none; transition: border-color 0.2s; width: 100%; }
        .field-input:focus { border-color: #00E5CC44; }
        .field-select { background: #070b14; border: 1px solid #1a2540; color: #c8d8f0; padding: 0.45rem 0.7rem; border-radius: 4px; font-family: inherit; font-size: 0.82rem; outline: none; cursor: pointer; }
        .toggle-wrap { display: flex; gap: 0.3rem; }
        .tog { padding: 0.35rem 0.7rem; border-radius: 3px; font-size: 0.67rem; letter-spacing: 0.1em; text-transform: uppercase; cursor: pointer; border: 1px solid transparent; transition: all 0.15s; font-family: inherit; }
        .tog.on { background: #7B61FF22; color: #7B61FF; border-color: #7B61FF44; }
        .tog.off { background: none; color: #3a4d6a; border-color: #1a2540; }
        .stat-card { background: #0f1628; border: 1px solid #1a2540; border-radius: 10px; padding: 1.4rem 1.6rem; }
        .currency-sel { background: #0f1628; border: 1px solid #1a2540; color: #8899bb; padding: 0.4rem 0.7rem; border-radius: 4px; font-family: inherit; font-size: 0.75rem; outline: none; cursor: pointer; }
        .cat-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; margin-right: 6px; flex-shrink: 0; }
        @media (max-width: 640px) { .row-card { flex-direction: column; } .field-group { width: 100% !important; } }
      `}</style>

      {/* Header */}
      <div style={{ borderBottom: "1px solid #111827", padding: "1rem 1.5rem", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.8rem", position: "sticky", top: 0, background: "#080c18", zIndex: 50 }}>
        <div>
          <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: "1.1rem", letterSpacing: "0.05em", color: "#00E5CC" }}>NETWORTHX</div>
          <div style={{ fontSize: "0.62rem", color: "#3a4d6a", letterSpacing: "0.15em", marginTop: "1px" }}>PORTFOLIO TRACKER</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "0.6rem", color: "#3a4d6a", letterSpacing: "0.12em", textTransform: "uppercase" }}>Total Net Worth</div>
            <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: "1.35rem", color: "#00E5CC", letterSpacing: "0.02em" }}>{fmt(totalNW, cur.symbol)}</div>
          </div>
          <select className="currency-sel" value={currency} onChange={e => setCurrency(e.target.value)}>
            {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.label}</option>)}
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ padding: "1rem 1.5rem 0", display: "flex", gap: "0.5rem" }}>
        <button className={`tab-btn ${tab === "manager" ? "active" : ""}`} onClick={() => setTab("manager")}>⌗ Asset Manager</button>
        <button className={`tab-btn ${tab === "analytics" ? "active" : ""}`} onClick={() => setTab("analytics")}>◈ Analytics</button>
      </div>

      <div style={{ padding: "1.2rem 1.5rem 2rem", maxWidth: 900, margin: "0 auto" }}>
        {tab === "manager" ? (
          <ManagerTab assets={assets} cur={cur} addRow={addRow} delRow={delRow} updateRow={updateRow} totalNW={totalNW} />
        ) : (
          <AnalyticsTab assets={assets} cur={cur} totalNW={totalNW} />
        )}
      </div>
    </div>
  );
}

function ManagerTab({ assets, cur, addRow, delRow, updateRow, totalNW }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      {assets.length === 0 && (
        <div style={{ textAlign: "center", padding: "3rem", color: "#2a3d60", fontSize: "0.8rem", letterSpacing: "0.1em" }}>
          NO ASSETS YET — ADD YOUR FIRST ROW
        </div>
      )}
      {assets.map((asset, i) => (
        <AssetRow key={asset.id} asset={asset} cur={cur} onUpdate={updateRow} onDelete={delRow} index={i} />
      ))}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.3rem" }}>
        <button className="add-btn" onClick={addRow}>+ Add Asset</button>
        {assets.length > 0 && (
          <div style={{ fontSize: "0.72rem", color: "#3a4d6a", letterSpacing: "0.1em" }}>
            {assets.length} asset{assets.length > 1 ? "s" : ""} · <span style={{ color: "#00E5CC88" }}>{fmt(totalNW, cur.symbol)}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function AssetRow({ asset, cur, onUpdate, onDelete, index }) {
  const val = calcValue(asset);
  const dot = CAT_COLORS[asset.category] || "#4a5a7a";

  return (
    <div className="row-card" style={{ animation: `fadeIn 0.25s ease ${index * 0.04}s both` }}>
      <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }`}</style>

      {/* Category */}
      <div className="field-group" style={{ minWidth: 150, flex: "1 1 150px" }}>
        <label className="field-label">Category</label>
        <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
          <span className="cat-dot" style={{ background: dot, position: "absolute", left: 8, pointerEvents: "none" }} />
          <select className="field-select" style={{ paddingLeft: 24, width: "100%" }} value={asset.category} onChange={e => onUpdate(asset.id, "category", e.target.value)}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* Mode toggle */}
      <div className="field-group" style={{ minWidth: 120 }}>
        <label className="field-label">Input Mode</label>
        <div className="toggle-wrap">
          <button className={`tog ${!asset.isAuto ? "on" : "off"}`} onClick={() => onUpdate(asset.id, "isAuto", false)}>Manual</button>
          <button className={`tog ${asset.isAuto ? "on" : "off"}`} onClick={() => onUpdate(asset.id, "isAuto", true)}>Auto</button>
        </div>
      </div>

      {/* Inputs */}
      {!asset.isAuto ? (
        <div className="field-group" style={{ minWidth: 130, flex: "1 1 130px" }}>
          <label className="field-label">Amount ({cur.symbol})</label>
          <input className="field-input" type="number" min="0" placeholder="0" value={asset.value}
            onChange={e => { if (parseFloat(e.target.value) >= 0 || e.target.value === "") onUpdate(asset.id, "value", e.target.value); }} />
        </div>
      ) : (
        <>
          <div className="field-group" style={{ minWidth: 110, flex: "1 1 110px" }}>
            <label className="field-label">Monthly ({cur.symbol})</label>
            <input className="field-input" type="number" min="0" placeholder="0" value={asset.monthly}
              onChange={e => { if (parseFloat(e.target.value) >= 0 || e.target.value === "") onUpdate(asset.id, "monthly", e.target.value); }} />
          </div>
          <div className="field-group" style={{ minWidth: 90, flex: "0 0 90px" }}>
            <label className="field-label">Months</label>
            <input className="field-input" type="number" min="1" step="1" placeholder="12" value={asset.months}
              onChange={e => { const v = Math.floor(Number(e.target.value)); if (v >= 0 || e.target.value === "") onUpdate(asset.id, "months", e.target.value === "" ? "" : String(v)); }} />
          </div>
        </>
      )}

      {/* Computed value */}
      <div className="field-group" style={{ minWidth: 100 }}>
        <label className="field-label">Value</label>
        <div style={{ padding: "0.45rem 0.7rem", background: "#070b14", border: "1px solid #1a2540", borderRadius: 4, fontSize: "0.82rem", color: dot, letterSpacing: "0.02em" }}>
          {fmt(val, cur.symbol)}
        </div>
      </div>

      {/* Delete */}
      <div className="field-group" style={{ justifyContent: "flex-end" }}>
        <label className="field-label" style={{ opacity: 0 }}>x</label>
        <button className="del-btn" onClick={() => onDelete(asset.id)} title="Remove">×</button>
      </div>
    </div>
  );
}

function AnalyticsTab({ assets, cur, totalNW }) {
  const byCategory = {};
  assets.forEach(a => {
    const v = calcValue(a);
    byCategory[a.category] = (byCategory[a.category] || 0) + v;
  });

  const pieData = Object.entries(byCategory).filter(([, v]) => v > 0).map(([name, value]) => ({ name, value }));

  const liquidTotal = LIQUID.reduce((s, c) => s + (byCategory[c] || 0), 0);
  const fixedTotal = FIXED.reduce((s, c) => s + (byCategory[c] || 0), 0);
  const barData = [
    { name: "Liquid", value: liquidTotal, fill: "#00E5CC" },
    { name: "Fixed/Target", value: fixedTotal, fill: "#7B61FF" },
  ];

  const highest = pieData.sort((a, b) => b.value - a.value)[0];
  const projected = assets.filter(a => a.isAuto).reduce((s, a) => s + calcValue(a), 0);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload?.length) {
      const { name, value } = payload[0].payload;
      return (
        <div style={{ background: "#0f1628", border: "1px solid #1a2540", borderRadius: 6, padding: "0.6rem 0.9rem", fontSize: "0.75rem", color: "#c8d8f0" }}>
          <div style={{ color: CAT_COLORS[name] || "#00E5CC", marginBottom: 2 }}>{name}</div>
          <div>{fmt(value, cur.symbol)}</div>
          {totalNW > 0 && <div style={{ color: "#3a4d6a" }}>{((value / totalNW) * 100).toFixed(1)}%</div>}
        </div>
      );
    }
    return null;
  };

  if (assets.length === 0 || totalNW === 0) {
    return <div style={{ textAlign: "center", padding: "4rem", color: "#2a3d60", fontSize: "0.8rem", letterSpacing: "0.1em" }}>ADD ASSETS IN THE MANAGER TAB TO SEE ANALYTICS</div>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}>
      {/* Summary cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.8rem" }}>
        <SummaryCard label="Total Net Worth" value={fmt(totalNW, cur.symbol)} color="#00E5CC" sub={`${assets.length} assets`} />
        <SummaryCard label="Highest Allocation" value={highest ? highest.name : "—"} color={highest ? CAT_COLORS[highest.name] : "#4a5a7a"} sub={highest ? `${fmt(highest.value, cur.symbol)} · ${totalNW > 0 ? ((highest.value / totalNW) * 100).toFixed(1) : 0}%` : ""} />
        <SummaryCard label="Projected (Auto)" value={fmt(projected, cur.symbol)} color="#7B61FF" sub={`${assets.filter(a => a.isAuto).length} auto-calc assets`} />
      </div>

      {/* Charts row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "0.8rem" }}>
        {/* Donut */}
        <div className="stat-card">
          <div style={{ fontSize: "0.65rem", letterSpacing: "0.15em", color: "#3a4d6a", textTransform: "uppercase", marginBottom: "0.9rem" }}>Portfolio Composition</div>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={95} paddingAngle={2} dataKey="value">
                {pieData.map((entry) => (
                  <Cell key={entry.name} fill={CAT_COLORS[entry.name] || "#4a5a7a"} stroke="none" />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem 1rem", marginTop: "0.5rem" }}>
            {pieData.map(d => (
              <div key={d.name} style={{ display: "flex", alignItems: "center", fontSize: "0.67rem", color: "#6a7d9a" }}>
                <span className="cat-dot" style={{ background: CAT_COLORS[d.name] || "#4a5a7a" }} />
                {d.name}
              </div>
            ))}
          </div>
        </div>

        {/* Bar - Liquidity */}
        <div className="stat-card">
          <div style={{ fontSize: "0.65rem", letterSpacing: "0.15em", color: "#3a4d6a", textTransform: "uppercase", marginBottom: "0.9rem" }}>Liquidity Ratio</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData} barSize={40}>
              <XAxis dataKey="name" tick={{ fill: "#4a5a7a", fontSize: 11, fontFamily: "DM Mono, monospace" }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip content={({ active, payload }) => active && payload?.length ? (
                <div style={{ background: "#0f1628", border: "1px solid #1a2540", borderRadius: 6, padding: "0.6rem 0.9rem", fontSize: "0.75rem", color: "#c8d8f0" }}>
                  {fmt(payload[0].value, cur.symbol)}
                </div>
              ) : null} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {barData.map((entry, i) => <Cell key={i} fill={entry.fill} fillOpacity={0.85} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", gap: "1rem", marginTop: "0.6rem" }}>
            <div style={{ fontSize: "0.67rem", color: "#3a4d6a" }}>
              <span style={{ color: "#00E5CC" }}>■</span> Liquid: {fmt(liquidTotal, cur.symbol)}
            </div>
            <div style={{ fontSize: "0.67rem", color: "#3a4d6a" }}>
              <span style={{ color: "#7B61FF" }}>■</span> Fixed: {fmt(fixedTotal, cur.symbol)}
            </div>
          </div>
          <div style={{ marginTop: "0.8rem", padding: "0.6rem 0.8rem", background: "#070b14", borderRadius: 6, fontSize: "0.7rem", color: "#4a5a7a" }}>
            Liquid ratio: <span style={{ color: totalNW > 0 ? "#00E5CC" : "#4a5a7a" }}>
              {totalNW > 0 ? `${((liquidTotal / totalNW) * 100).toFixed(1)}%` : "—"}
            </span>
            <span style={{ marginLeft: "1rem" }}>Fixed: <span style={{ color: "#7B61FF" }}>{totalNW > 0 ? `${((fixedTotal / totalNW) * 100).toFixed(1)}%` : "—"}</span></span>
          </div>
        </div>
      </div>

      {/* Allocation breakdown table */}
      <div className="stat-card">
        <div style={{ fontSize: "0.65rem", letterSpacing: "0.15em", color: "#3a4d6a", textTransform: "uppercase", marginBottom: "0.9rem" }}>Allocation Breakdown</div>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          {Object.entries(byCategory).filter(([,v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([cat, val]) => {
            const pct = totalNW > 0 ? (val / totalNW) * 100 : 0;
            return (
              <div key={cat}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.25rem", fontSize: "0.72rem" }}>
                  <span style={{ color: "#8899bb", display: "flex", alignItems: "center" }}>
                    <span className="cat-dot" style={{ background: CAT_COLORS[cat] || "#4a5a7a" }} />{cat}
                  </span>
                  <span style={{ color: CAT_COLORS[cat] || "#4a5a7a" }}>{fmt(val, cur.symbol)} <span style={{ color: "#3a4d6a" }}>({pct.toFixed(1)}%)</span></span>
                </div>
                <div style={{ height: 3, background: "#0d1525", borderRadius: 2 }}>
                  <div style={{ height: "100%", width: `${pct}%`, background: CAT_COLORS[cat] || "#4a5a7a", borderRadius: 2, transition: "width 0.5s ease" }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ label, value, color, sub }) {
  return (
    <div className="stat-card" style={{ borderLeft: `2px solid ${color}44` }}>
      <div style={{ fontSize: "0.6rem", letterSpacing: "0.14em", color: "#3a4d6a", textTransform: "uppercase", marginBottom: "0.5rem" }}>{label}</div>
      <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: "1.25rem", color, lineHeight: 1.2, wordBreak: "break-word" }}>{value}</div>
      {sub && <div style={{ fontSize: "0.65rem", color: "#3a4d6a", marginTop: "0.35rem" }}>{sub}</div>}
    </div>
  );
}
import { useEffect, useRef, useState } from "react";
import {
  getHistory,
  getMetrics,
  searchCompanies
} from "./api";

import {
    addIndicators
} from "./indicators";
import type {
  StockPrice,
  CompanySearchResult,
  MarketMetrics
} from "./api";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import {
  createChart,
  CandlestickSeries,
  HistogramSeries
} from "lightweight-charts";
import "./styles.css";

function App() {

  const [symbol, setSymbol] =
      useState("RELIANCE");

  const [query, setQuery] =
      useState("");

  const [companies, setCompanies] =
      useState<CompanySearchResult[]>([]);

  const [from, setFrom] =
      useState("2025-01-01");

  const [to, setTo] =
      useState("2026-01-01");

  const [data, setData] =
      useState<StockPrice[]>([]);

  const [metrics, setMetrics] =
      useState<MarketMetrics | null>(null);

  const [loading, setLoading] =
      useState(false);

  const [searching, setSearching] =
      useState(false);

  const [error, setError] =
      useState("");

  const [chartType, setChartType] =
      useState<"line" | "candlestick">("line");

  const chartContainerRef =
      useRef<HTMLDivElement | null>(null);

    const [showSMA20, setShowSMA20] =
        useState(false);

    const [showSMA50, setShowSMA50] =
        useState(false);

    const [showSMA200, setShowSMA200] =
        useState(false);

    const [showEMA20, setShowEMA20] =
        useState(false);
    const [showRSI, setShowRSI] =
        useState(false);

    const [showMACD, setShowMACD] =
        useState(false);

    const [showBollinger, setShowBollinger] =
        useState(false);

    const [showATR, setShowATR] =
        useState(false);

    const [showStochastic, setShowStochastic] =
        useState(false);

    const [showROC, setShowROC] =
        useState(false);

      const [activeModule, setActiveModule] =
        useState("Market Explorer");

      const [commandOpen, setCommandOpen] =
        useState(false);

      const [commandQuery, setCommandQuery] =
        useState("");

    const indicatorData =
        addIndicators(data);

  async function search() {

    if (!query.trim()) {
      setCompanies([]);
      return;
    }

    try {

      setSearching(true);

      const results =
          await searchCompanies(query);

      setCompanies(results);

    } catch (err) {

      console.error(err);
      setCompanies([]);

    } finally {

      setSearching(false);
    }
  }

  async function loadData(
      selectedSymbol = symbol,
      selectedFrom = from,
      selectedTo = to
  ) {

    try {

      setLoading(true);
      setError("");
      setData([]);
      setMetrics(null);

      const selectedFromIso =
          `${selectedFrom}T00:00:00Z`;

      const selectedToIso =
          `${selectedTo}T23:59:59Z`;

      const result =
          await getHistory(
              selectedSymbol,
              selectedFromIso,
              selectedToIso,
              0,
              1000
          );

      setData(result.content);

      try {

        const metricsResult =
            await getMetrics(
                selectedSymbol,
                selectedFromIso,
                selectedToIso
            );

        setMetrics(metricsResult);

      } catch (metricsError) {

        console.warn(
            "Metrics failed to load:",
            metricsError
        );
      }

    } catch (err) {

      console.error(err);

      setError(
          "Failed to load market data."
      );

    } finally {

      setLoading(false);
    }
  }

  function selectCompany(
      company: CompanySearchResult
  ) {

    let selectedSymbol =
        company.symbol;

    if (selectedSymbol.endsWith(".NS")) {

      selectedSymbol =
          selectedSymbol.replace(".NS", "");
    }

    setSymbol(selectedSymbol);
    setQuery(selectedSymbol);
    setCompanies([]);
    loadData(selectedSymbol);
  }

  function setRange(
      range: "1M" | "3M" | "6M" | "1Y" | "5Y"
  ) {

    const end = new Date();
    const start = new Date(end);

    if (range === "1M") start.setMonth(start.getMonth() - 1);
    if (range === "3M") start.setMonth(start.getMonth() - 3);
    if (range === "6M") start.setMonth(start.getMonth() - 6);
    if (range === "1Y") start.setFullYear(start.getFullYear() - 1);
    if (range === "5Y") start.setFullYear(start.getFullYear() - 5);

    const startDate = start.toISOString().split("T")[0];
    const endDate = end.toISOString().split("T")[0];

    setFrom(startDate);
    setTo(endDate);
    loadData(symbol, startDate, endDate);
  }

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    function handleCommandShortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen(true);
      }

      if (event.key === "Escape") {
        setCommandOpen(false);
      }
    }

    window.addEventListener("keydown", handleCommandShortcut);
    return () => window.removeEventListener("keydown", handleCommandShortcut);
  }, []);

  useEffect(() => {
    if (
        chartType !== "candlestick" ||
        !chartContainerRef.current ||
        data.length === 0
    ) {
      return;
    }

    const container = chartContainerRef.current;
    const chart = createChart(container, {
      width: container.clientWidth,
      height: 500,
      layout: {
        background: { color: "#08121f" },
        textColor: "#dfeafc"
      },
      grid: {
        vertLines: { color: "rgba(148,163,184,0.12)" },
        horzLines: { color: "rgba(148,163,184,0.12)" }
      }
    });

    const candlestick = chart.addSeries(CandlestickSeries);
    candlestick.setData(
        data.map(item => ({
          time: Math.floor(new Date(item.timestamp).getTime() / 1000) as any,
          open: item.open,
          high: item.high,
          low: item.low,
          close: item.close
        })).sort((a, b) => Number(a.time) - Number(b.time))
    );

    const volume = chart.addSeries(HistogramSeries, {
      priceFormat: { type: "volume" },
      priceScaleId: ""
    });

    volume.priceScale().applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 }
    });

    volume.setData(
        data.map(item => ({
          time: Math.floor(new Date(item.timestamp).getTime() / 1000) as any,
          value: item.volume
        })).sort((a, b) => Number(a.time) - Number(b.time))
    );

    chart.timeScale().fitContent();

    function handleResize() {
      if (!container) return;
      chart.applyOptions({ width: container.clientWidth });
    }

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      chart.remove();
    };
  }, [data, chartType]);

  function formatPercent(value: number) {
    return `${(value * 100).toFixed(2)}%`;
  }

  function formatCompact(value: number) {
    return new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 0,
      notation: "compact"
    }).format(value);
  }

  function MetricCard({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
    return (
      <div className={accent ? "metric-card metric-card-accent" : "metric-card"}>
        <div className="metric-label">{label}</div>
        <div className="metric-value">{value}</div>
      </div>
    );
  }

  const navigation = [
    { label: "Command Center", group: "Workspace", icon: "⌂", status: "active" },
    { label: "Market Explorer", group: "Markets", icon: "◈", status: "active" },
    { label: "Watchlists", group: "Markets", icon: "☆", status: "planned" },
    { label: "Company Detective", group: "Research", icon: "◎", status: "planned" },
    { label: "Valuator", group: "Research", icon: "∑", status: "planned" },
    { label: "Strategy Lab", group: "Quant", icon: "⌁", status: "planned" },
    { label: "Backtester", group: "Quant", icon: "◌", status: "planned" },
    { label: "Risk Lab", group: "Quant", icon: "△", status: "planned" },
    { label: "Portfolio", group: "Portfolio", icon: "▣", status: "planned" }
  ];

  const commandItems = [
    { label: "Open Market Explorer", detail: "Search symbols and inspect price history", module: "Market Explorer" },
    { label: "Open Company Detective", detail: "Research a company as a business", module: "Company Detective" },
    { label: "Open Strategy Lab", detail: "Define systematic research workflows", module: "Strategy Lab" },
    { label: "Open Risk Lab", detail: "Study volatility, drawdown, and exposure", module: "Risk Lab" },
    { label: "Open Portfolio", detail: "Portfolio analysis and attribution", module: "Portfolio" }
  ].filter((item) => `${item.label} ${item.detail}`.toLowerCase().includes(commandQuery.toLowerCase()));

  return (
    <>
      <style>{`
        :root {
          color-scheme: dark;
        }

        * {
          box-sizing: border-box;
        }

        html, body, #root {
          margin: 0;
          min-height: 100%;
          background:
            radial-gradient(circle at top left, rgba(59,130,246,0.18), transparent 25%),
            radial-gradient(circle at bottom right, rgba(168,85,247,0.2), transparent 30%),
            #050b14;
          color: #eaf4ff;
          font-family: Inter, "Segoe UI", sans-serif;
        }

        body {
          min-height: 100vh;
        }

        button, input {
          font: inherit;
        }

        .dashboard-shell {
          position: relative;
          max-width: 1360px;
          margin: 0 auto;
          padding: 32px 22px 60px;
        }

        .background-glow {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(circle at 15% 10%, rgba(14,165,233,0.28), transparent 18%),
            radial-gradient(circle at 80% 12%, rgba(168,85,247,0.22), transparent 22%),
            radial-gradient(circle at 50% 80%, rgba(34,197,94,0.12), transparent 28%);
          filter: blur(50px);
          pointer-events: none;
        }

        .top-panel {
          position: relative;
          z-index: 1;
          background: rgba(8, 15, 24, 0.68);
          border: 1px solid rgba(148, 163, 184, 0.18);
          border-radius: 24px;
          box-shadow: 0 20px 80px rgba(5, 11, 20, 0.8);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          padding: 24px;
        }

        .header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 24px;
        }

        .brand-wrap {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .brand-mark {
          width: 42px;
          height: 42px;
          border-radius: 14px;
          background: linear-gradient(135deg, rgba(14,165,233,0.9), rgba(168,85,247,0.9));
          box-shadow: 0 0 28px rgba(14,165,233,0.5);
          position: relative;
        }

        .brand-mark::before {
          content: "";
          position: absolute;
          inset: 9px;
          border-radius: 10px;
          border: 1px solid rgba(255,255,255,0.75);
          transform: rotate(45deg);
        }

        .brand-text {
          font-size: 2rem;
          font-weight: 800;
          letter-spacing: -0.06em;
        }

        .tag {
          background: rgba(59,130,246,0.12);
          border: 1px solid rgba(59,130,246,0.35);
          color: #bfe7ff;
          padding: 8px 12px;
          border-radius: 999px;
          font-size: 0.78rem;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        .search-row {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          align-items: center;
          position: relative;
          margin-bottom: 18px;
        }

        .search-box {
          flex: 1 1 420px;
          display: flex;
          align-items: center;
          gap: 12px;
          background: rgba(15, 23, 42, 0.9);
          border: 1px solid rgba(148,163,184,0.2);
          border-radius: 16px;
          padding: 10px 14px;
          box-shadow: inset 0 0 0 1px rgba(255,255,255,0.02);
        }

        .search-box input {
          width: 100%;
          background: transparent;
          border: none;
          outline: none;
          color: #edf7ff;
          font-size: 1rem;
        }

        .search-box input::placeholder {
          color: rgba(191, 219, 254, 0.55);
        }

        .primary-btn, .secondary-btn, .toggle-btn, .range-btn {
          border: 1px solid rgba(148,163,184,0.16);
          border-radius: 12px;
          transition: all 180ms ease;
          cursor: pointer;
        }

        .primary-btn {
          background: linear-gradient(135deg, rgba(14,165,233,0.9), rgba(59,130,246,0.8));
          color: white;
          padding: 12px 18px;
          font-weight: 700;
          box-shadow: 0 12px 26px rgba(59,130,246,0.28);
        }

        .secondary-btn {
          background: rgba(15, 23, 42, 0.9);
          color: #ebf8ff;
          padding: 12px 18px;
        }

        .primary-btn:hover, .secondary-btn:hover, .range-btn:hover, .toggle-btn:hover {
          transform: translateY(-1px);
          border-color: rgba(96,165,250,0.5);
        }

        .search-results {
          position: absolute;
          top: 58px;
          left: 0;
          width: min(760px, calc(100vw - 80px));
          background: rgba(8, 15, 24, 0.96);
          border: 1px solid rgba(148,163,184,0.2);
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 20px 60px rgba(2,6,23,0.7);
          z-index: 50;
        }

        .search-item {
          padding: 14px 16px;
          border-bottom: 1px solid rgba(148,163,184,0.1);
          cursor: pointer;
          transition: background 180ms ease;
        }

        .search-item:last-child {
          border-bottom: none;
        }

        .search-item:hover {
          background: rgba(15,23,42,0.8);
        }

        .company-symbol {
          display: inline-block;
          font-weight: 800;
          color: #dff7ff;
          margin-bottom: 4px;
        }

        .company-name {
          color: #d1dae7;
          display: block;
          margin-bottom: 2px;
        }

        .company-exchange {
          color: rgba(148,163,184,0.9);
          font-size: 0.74rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .range-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin: 18px 0 22px;
        }

        .range-btn {
          background: rgba(15,23,42,0.8);
          color: #d9eafc;
          padding: 10px 14px;
          min-width: 58px;
          font-weight: 700;
        }

        .range-btn.is-active {
          background: linear-gradient(135deg, rgba(14,165,233,0.2), rgba(96,165,250,0.16));
          border-color: rgba(96,165,250,0.45);
          box-shadow: inset 0 0 0 1px rgba(125,211,252,0.2);
        }

        .date-row {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 22px;
          align-items: flex-end;
        }

        .date-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-width: 180px;
        }

        .date-field label {
          color: rgba(191,219,254,0.8);
          font-size: 0.72rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }

        .date-field input {
          background: rgba(15,23,42,0.9);
          color: #edf7ff;
          border: 1px solid rgba(148,163,184,0.2);
          border-radius: 12px;
          padding: 12px 14px;
          outline: none;
        }

        .chart-type-toggle {
          display: inline-flex;
          gap: 8px;
          padding: 8px;
          background: rgba(15,23,42,0.7);
          border: 1px solid rgba(148,163,184,0.18);
          border-radius: 14px;
          margin-bottom: 18px;
        }

        .toggle-btn {
          background: transparent;
          color: #d5e9ff;
          padding: 10px 16px;
          font-weight: 700;
        }

        .toggle-btn.is-active {
          background: linear-gradient(135deg, rgba(14,165,233,0.18), rgba(168,85,247,0.14));
          border-color: rgba(125,211,252,0.45);
        }

        .status-label {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin: 8px 0 20px;
          color: #d6ebff;
        }

        .status-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #34d399;
          box-shadow: 0 0 18px rgba(52,211,153,0.9);
        }

        .error-box {
          border: 1px solid rgba(248,113,113,0.38);
          background: rgba(127, 29, 29, 0.18);
          color: #fecaca;
          border-radius: 14px;
          padding: 12px 14px;
          margin: 18px 0;
        }

        .symbol-card {
          display: flex;
          justify-content: space-between;
          align-items: end;
          gap: 16px;
          margin-bottom: 18px;
          padding: 16px 18px;
          border: 1px solid rgba(148,163,184,0.18);
          background: linear-gradient(135deg, rgba(15,23,42,0.9), rgba(8,13,22,0.75));
          border-radius: 18px;
        }

        .symbol-title {
          font-size: clamp(1.5rem, 2vw, 2.2rem);
          font-weight: 800;
          letter-spacing: -0.06em;
        }

        .symbol-subtitle {
          color: rgba(191,219,254,0.82);
          margin-top: 8px;
        }

        .pulse-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          border-radius: 999px;
          border: 1px solid rgba(52,211,153,0.4);
          background: rgba(16,185,129,0.1);
          color: #bbf7d0;
          font-size: 0.72rem;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        .metric-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
          gap: 14px;
          margin-bottom: 18px;
        }

        .metric-card {
          background: rgba(9, 18, 29, 0.8);
          border: 1px solid rgba(148,163,184,0.16);
          border-radius: 18px;
          padding: 16px 18px;
          box-shadow: inset 0 0 0 1px rgba(255,255,255,0.02);
        }

        .metric-card-accent {
          background: linear-gradient(135deg, rgba(14,165,233,0.16), rgba(168,85,247,0.12));
          border-color: rgba(125,211,252,0.3);
        }

        .metric-label {
          font-size: 0.7rem;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: rgba(191,219,254,0.7);
        }

        .metric-value {
          margin-top: 10px;
          font-size: clamp(1.3rem, 2vw, 2rem);
          font-weight: 800;
        }

        .chart-panel {
          background: rgba(7, 15, 22, 0.78);
          border: 1px solid rgba(148,163,184,0.16);
          border-radius: 20px;
          padding: 16px 16px 10px;
          box-shadow: inset 0 0 0 1px rgba(255,255,255,0.02);
        }

        .indicator-bar {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 16px;
        }

        .indicator-pill {
          background: rgba(15,23,42,0.9);
          border: 1px solid rgba(148,163,184,0.18);
          color: #dcf2ff;
          padding: 9px 12px;
          border-radius: 999px;
          font-size: 0.82rem;
          font-weight: 700;
        }

        .indicator-pill.active {
          background: linear-gradient(135deg, rgba(59,130,246,0.18), rgba(168,85,247,0.18));
          border-color: rgba(125,211,252,0.38);
        }

        .chart-wrap {
          width: 100%;
          height: 500px;
        }

        .empty-state {
          border: 1px solid rgba(148,163,184,0.16);
          padding: 20px 22px;
          border-radius: 16px;
          color: rgba(191,219,254,0.82);
          background: rgba(15, 23, 42, 0.5);
        }

        @media (max-width: 700px) {
          .dashboard-shell {
            padding: 28px 14px 42px;
          }

          .header {
            align-items: flex-start;
            flex-direction: column;
          }

          .brand-text {
            font-size: 1.6rem;
          }

          .search-results {
            width: 100%;
          }
        }
      `}</style>

      {commandOpen && (
        <div className="command-backdrop" onClick={() => setCommandOpen(false)}>
          <div className="command-panel" onClick={(event) => event.stopPropagation()}>
            <input
              autoFocus
              className="command-input"
              value={commandQuery}
              placeholder="Search HedgeLab modules..."
              onChange={(event) => setCommandQuery(event.target.value)}
            />
            <div className="command-list">
              {commandItems.length > 0 ? commandItems.map((item) => (
                <button
                  key={item.module}
                  className="command-item"
                  onClick={() => {
                    setActiveModule(item.module);
                    setCommandOpen(false);
                    setCommandQuery("");
                  }}
                >
                  <strong>{item.label}</strong>
                  <span>{item.detail}</span>
                </button>
              )) : <div className="command-empty">No module matches that query.</div>}
            </div>
          </div>
        </div>
      )}

      <div className="app-frame">
        <aside className="module-rail" aria-label="HedgeLab modules">
          <div className="rail-brand">
            <div className="rail-mark">H</div>
            <div>
              <strong>HedgeLab</strong>
              <small>Research OS</small>
            </div>
          </div>

          {["Workspace", "Markets", "Research", "Quant", "Portfolio"].map((group) => {
            const groupItems = navigation.filter((item) => item.group === group);

            return (
              <div className="rail-section" key={group}>
                <div className="rail-section-label">{group}</div>
                {groupItems.map((item) => (
                  <button
                    key={item.label}
                    className={`rail-item ${activeModule === item.label ? "active" : ""}`}
                    onClick={() => setActiveModule(item.label)}
                    title={item.status === "planned" ? `${item.label} is planned` : item.label}
                  >
                    <span className="rail-icon" aria-hidden="true">{item.icon}</span>
                    <span>{item.label}</span>
                    {item.status === "planned" && <span className="rail-state">Soon</span>}
                  </button>
                ))}
              </div>
            );
          })}

          <div className="rail-footer">
            <div><span className="system-light" />Data layer connected</div>
            <div>Market Explorer vertical slice</div>
          </div>
        </aside>

        <main className="app-main">
          <div className="app-topbar">
            <div className="workspace-context">
              <strong>HedgeLab OS</strong>
              <span className="context-separator">/</span>
              <span>{activeModule}</span>
            </div>
            <div className="topbar-actions">
              <button className="command-trigger" onClick={() => setCommandOpen(true)}>
                <span>Jump to a workspace</span>
                <span className="shortcut-key">Ctrl K</span>
              </button>
              <div className="topbar-status">Research mode</div>
            </div>
          </div>

          <div className="product-canvas">
            <div className="module-intro">
              <div>
                <div className="module-kicker">Financial research operating system</div>
                <h1>{activeModule}</h1>
                <p>
                  {activeModule === "Market Explorer"
                    ? "Study market behavior from persisted historical data, then carry the observation forward into indicators, strategies, and risk research."
                    : "This workspace is part of the HedgeLab research map and will be added as its domain model, calculations, and verification workflow mature."}
                </p>
              </div>
              <div className="module-meta">
                <strong>FOUNDATION / 01</strong>
                {activeModule === "Market Explorer" ? "Live data surface" : "Planned vertical slice"}
              </div>
            </div>

            {activeModule === "Market Explorer" ? (
              <>
                <div className="readiness-strip">
                  <span className="readiness-dot" />
                  <strong>Implemented</strong>
                  <span>Historical OHLCV, company search, metrics, charting, and indicator overlays are the current verified product surface.</span>
                </div>

                <div className="dashboard-shell">
        <div className="background-glow" />

        <div className="top-panel">
          <header className="header">
            <div className="brand-wrap">
              <div className="brand-mark" />
              <div>
                <div className="brand-text">HedgeLab</div>
              </div>
            </div>

            <div className="tag">Market Explorer</div>
          </header>

          <div className="search-row">
            <div className="search-box">
              <span aria-hidden="true">⌕</span>
              <input
                value={query}
                placeholder="Search company..."
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") search();
                }}
              />
            </div>

            <button className="primary-btn" onClick={search} disabled={searching}>
              {searching ? "Searching..." : "Search"}
            </button>

            {companies.length > 0 && (
              <div className="search-results">
                {companies.map((company) => (
                  <div key={company.symbol} className="search-item" onClick={() => selectCompany(company)}>
                    <span className="company-symbol">{company.symbol}</span>
                    <span className="company-name">{company.name}</span>
                    <span className="company-exchange">{company.exchange}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="range-row">
            {["1M", "3M", "6M", "1Y", "5Y"].map((range) => (
              <button
                key={range}
                className={`range-btn ${from && to ? "is-active" : ""}`}
                onClick={() => setRange(range as "1M" | "3M" | "6M" | "1Y" | "5Y")}
              >
                {range}
              </button>
            ))}
          </div>

          <div className="date-row">
            <div className="date-field">
              <label>From</label>
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            </div>

            <div className="date-field">
              <label>To</label>
              <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            </div>

            <button className="secondary-btn" onClick={() => loadData()} disabled={loading}>
              {loading ? "Loading..." : "Load Data"}
            </button>
          </div>

          <div className="chart-type-toggle" aria-label="chart selector">
            <button
              className={`toggle-btn ${chartType === "line" ? "is-active" : ""}`}
              onClick={() => setChartType("line")}
            >
              Line
            </button>
            <button
              className={`toggle-btn ${chartType === "candlestick" ? "is-active" : ""}`}
              onClick={() => setChartType("candlestick")}
            >
              Candlestick
            </button>
          </div>

          {loading && (
            <div className="status-label">
              <span className="status-dot" />
              Loading {symbol} market data...
            </div>
          )}

          {error && <div className="error-box">{error}</div>}

          {!loading && !error && data.length > 0 && (
            <>
              <div className="symbol-card">
                <div>
                  <div className="symbol-title">{symbol}</div>
                  <div className="symbol-subtitle">{data.length} trading days in view</div>
                </div>
                <div className="pulse-pill">Live signal</div>
              </div>

              {metrics && (
                <div className="metric-grid">
                  <MetricCard label="Last" value={`$${metrics.lastPrice.toFixed(2)}`} accent />
                  <MetricCard label="Daily Return" value={formatPercent(metrics.dailyReturn)} />
                  <MetricCard label="Period Return" value={formatPercent(metrics.cumulativeReturn)} />
                  <MetricCard label="Volatility" value={formatPercent(metrics.volatility)} />
                  <MetricCard label="Ann. Vol." value={formatPercent(metrics.annualizedVolatility)} />
                  <MetricCard label="52W High" value={`$${metrics.periodHigh.toFixed(2)}`} />
                  <MetricCard label="52W Low" value={`$${metrics.periodLow.toFixed(2)}`} />
                  <MetricCard label="Avg Volume" value={formatCompact(metrics.averageVolume)} />
                </div>
              )}

              {chartType === "line" && (
                <div className="chart-panel">
                  <div className="indicator-bar">
                    {[
                      [showSMA20, () => setShowSMA20(!showSMA20), "SMA 20"],
                      [showSMA50, () => setShowSMA50(!showSMA50), "SMA 50"],
                      [showSMA200, () => setShowSMA200(!showSMA200), "SMA 200"],
                      [showEMA20, () => setShowEMA20(!showEMA20), "EMA 20"],
                      [showRSI, () => setShowRSI(!showRSI), "RSI"],
                      [showMACD, () => setShowMACD(!showMACD), "MACD"],
                      [showBollinger, () => setShowBollinger(!showBollinger), "Bollinger"],
                      [showATR, () => setShowATR(!showATR), "ATR"],
                      [showStochastic, () => setShowStochastic(!showStochastic), "Stochastic"],
                      [showROC, () => setShowROC(!showROC), "ROC"]
                    ].map(([active, onClick, label]) => (
                      <button
                        key={String(label)}
                        className={`indicator-pill ${active ? "active" : ""}`}
                        onClick={onClick as () => void}
                      >
                        {active ? "Hide" : "Show"} {label}
                      </button>
                    ))}
                  </div>

                  <div className="chart-wrap">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={indicatorData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                        <XAxis dataKey="timestamp" tickFormatter={(value) => new Date(value).toLocaleDateString()} stroke="#9db7d5" />
                        <YAxis stroke="#9db7d5" />
                        <Tooltip contentStyle={{ background: "#07121d", border: "1px solid rgba(148,163,184,0.2)", borderRadius: 12, color: "#eaf4ff" }} />
                        <Line type="monotone" dataKey="close" dot={false} stroke="#a5f3fc" strokeWidth={2.2} />

                        {showSMA20 && <Line type="monotone" dataKey="sma20" dot={false} stroke="#38bdf8" />}
                        {showSMA50 && <Line type="monotone" dataKey="sma50" dot={false} stroke="#60a5fa" />}
                        {showSMA200 && <Line type="monotone" dataKey="sma200" dot={false} stroke="#93c5fd" />}
                        {showEMA20 && <Line type="monotone" dataKey="ema20" dot={false} stroke="#c084fc" />}
                        {showRSI && <Line type="monotone" dataKey="rsi" dot={false} stroke="#c4b5fd" />}
                        {showMACD && <Line type="monotone" dataKey="macd" dot={false} stroke="#f59e0b" />}
                        {showBollinger && (
                          <>
                            <Line type="monotone" dataKey="bollingerUpper" dot={false} stroke="#4ade80" strokeDasharray="5 5" />
                            <Line type="monotone" dataKey="bollingerMiddle" dot={false} stroke="#86efac" strokeDasharray="3 3" />
                            <Line type="monotone" dataKey="bollingerLower" dot={false} stroke="#4ade80" strokeDasharray="5 5" />
                          </>
                        )}
                        {showATR && <Line type="monotone" dataKey="atr" dot={false} stroke="#f87171" />}
                        {showStochastic && (
                          <>
                            <Line type="monotone" dataKey="stochasticK" dot={false} stroke="#22d3ee" />
                            <Line type="monotone" dataKey="stochasticD" dot={false} stroke="#06b6d4" />
                          </>
                        )}
                        {showROC && <Line type="monotone" dataKey="roc" dot={false} stroke="#fbbf24" />}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {chartType === "candlestick" && (
                <div className="chart-panel">
                  <div ref={chartContainerRef} className="chart-wrap" />
                </div>
              )}
            </>
          )}

          {!loading && !error && data.length === 0 && (
            <div className="empty-state">No market data available for {symbol}.</div>
          )}
                </div>
                </div>
              </>
            ) : (
              <div className="module-placeholder">
                <div className="module-kicker">Planned capability</div>
                <h2>{activeModule} is on the HedgeLab map.</h2>
                <p>
                  The navigation is intentionally ahead of implementation so the product has a coherent destination. This surface will only become active when its domain concepts, financial assumptions, API contract, and behavior are implemented and verified.
                </p>
                <div className="module-roadmap">
                  <span className="roadmap-chip">Domain model</span>
                  <span className="roadmap-chip">Financial concepts</span>
                  <span className="roadmap-chip">Calculation engine</span>
                  <span className="roadmap-chip">API contract</span>
                  <span className="roadmap-chip">Interactive workspace</span>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </>
  );
}

export default App;
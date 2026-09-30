import { useEffect, useRef, useState } from "react";
import {
  getHistory,
  getMetrics,
  searchCompanies,
  getApiErrorMessage,
  getSmaCrossoverSignals,
  getSmaCrossoverBacktest
} from "./api";

import {
  addIndicators
} from "./indicators";
import type {
  StockPrice,
  CompanySearchResult,
  MarketMetrics
} from "./api";
import type { SmaCrossoverBacktest } from "./api";
import type { CrossoverSignal } from "./signals";
import { MetricCard } from "./components/MetricCard";
import { LineChartWorkspace } from "./components/LineChartWorkspace";
import { CommandPalette } from "./components/CommandPalette";
import { BacktestSummary } from "./components/BacktestSummary";

import {
  createChart,
  CandlestickSeries,
  HistogramSeries
} from "lightweight-charts";
import { DesktopWindow } from "./components/DesktopWindow";
import { Taskbar } from "./components/Taskbar";
import { FuturisticGlobe } from "./components/Globe";
import { SimulationLedger } from "./components/SimulationLedger";
import { L2OrderBook } from "./components/L2OrderBook";
import { PortfolioManager } from "./components/PortfolioManager";
import { LayoutDashboard, LineChart as LineChartIcon, TestTube2, MapPin, Database, Activity, Briefcase } from "lucide-react";
import "./styles.css";

function App() {

  const [symbol, setSymbol] =
    useState("RELIANCE");

  const [query, setQuery] =
    useState("");

  const [companies, setCompanies] =
    useState<CompanySearchResult[]>([]);

  const [selectedListing, setSelectedListing] =
    useState<CompanySearchResult | null>(null);

  const [from, setFrom] =
    useState("2025-01-01");

  const [to, setTo] =
    useState("2026-01-01");

  const [data, setData] =
    useState<StockPrice[]>([]);

  const [metrics, setMetrics] =
    useState<MarketMetrics | null>(null);

  const [backendSignal, setBackendSignal] =
    useState<CrossoverSignal | null | undefined>(undefined);

  const [backendSignalHistory, setBackendSignalHistory] =
    useState<CrossoverSignal[]>([]);

  const [backtestResult, setBacktestResult] =
    useState<SmaCrossoverBacktest | null>(null);

  const [fastPeriod, setFastPeriod] = useState(20);
  const [slowPeriod, setSlowPeriod] = useState(50);
  const [transactionCost, setTransactionCost] = useState(0.001);

  const [loading, setLoading] =
    useState(false);

  const [searching, setSearching] =
    useState(false);

  const [error, setError] =
    useState("");

  const [chartType, setChartType] =
    useState<"line" | "candlestick">("line");

  const [selectedRange, setSelectedRange] =
    useState("1Y");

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

  const [showVolumeSMA, setShowVolumeSMA] =
    useState(false);

  const [showOBV, setShowOBV] =
    useState(false);

  const [showRollingVolatility, setShowRollingVolatility] =
    useState(false);

  const [commandOpen, setCommandOpen] =
    useState(false);

  const [selectedHub, setSelectedHub] = useState<any>(null);

  const [commandQuery, setCommandQuery] =
    useState("");

  const [activeWindows, setActiveWindows] = useState<string[]>(['market-explorer', 'strategy-lab']);
  const [focusedWindow, setFocusedWindow] = useState<string>('market-explorer');

  const bringToFront = (id: string) => setFocusedWindow(id);

  const toggleWindow = (id: string) => {
    if (activeWindows.includes(id)) {
      setActiveWindows(activeWindows.filter(w => w !== id));
    } else {
      setActiveWindows([...activeWindows, id]);
      setFocusedWindow(id);
    }
  };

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
      setError(getApiErrorMessage(err, "Company search is unavailable."));

    } finally {

      setSearching(false);
    }
  }

  async function loadData(
    selectedSymbol = symbol,
    selectedFrom = from,
    selectedTo = to,
    selectedFast = fastPeriod,
    selectedSlow = slowPeriod,
    selectedCost = transactionCost
  ) {

    try {

      setLoading(true);
      setError("");
      setData([]);
      setMetrics(null);
      setBackendSignal(undefined);
      setBackendSignalHistory([]);
      setBacktestResult(null);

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

      setData(result?.content || []);

      try {
        const signalResults = await getSmaCrossoverSignals(
          selectedSymbol,
          selectedFromIso,
          selectedToIso
        );

        const mappedSignals = Array.isArray(signalResults) ? signalResults.map((signal: any) => ({
          direction: signal.direction,
          timestamp: signal.timestamp,
          price: signal.price,
          fastValue: signal.fastValue,
          slowValue: signal.slowValue
        })) : [];

        setBackendSignalHistory(mappedSignals);
        setBackendSignal(mappedSignals.at(-1) ?? null);
      } catch (signalError) {
        console.warn("Signals failed to load; using local fallback:", signalError);
        setBackendSignal(undefined);
        setBackendSignalHistory([]);
      }

      try {
        const backtest = await getSmaCrossoverBacktest(
          selectedSymbol,
          selectedFromIso,
          selectedToIso,
          selectedFast,
          selectedSlow,
          selectedCost
        );
        setBacktestResult(backtest);
      } catch (backtestError) {
        console.warn("Backtest failed to load:", backtestError);
      }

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

      setError(getApiErrorMessage(err, "Failed to load market data."));

    } finally {

      setLoading(false);
    }
  }

  function selectCompany(
    company: CompanySearchResult
  ) {

    const selectedSymbol = company.symbol;

    setSelectedListing(company);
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
    setSelectedRange(range);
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

        .symbol-context {
          margin-top: 5px;
          color: #858ba0;
          font-size: 0.72rem;
        }

        .symbol-badges {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          flex-wrap: wrap;
          gap: 8px;
        }

        .listing-pill {
          padding: 8px 10px;
          border: 1px solid rgba(217,169,91,0.3);
          border-radius: 999px;
          background: rgba(217,169,91,0.08);
          color: #efd39e;
          font-size: 0.68rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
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

          .symbol-card {
            align-items: flex-start;
            flex-direction: column;
          }

          .symbol-badges {
            justify-content: flex-start;
          }
        }
      `}</style>

      {commandOpen && (
        <CommandPalette
          query={commandQuery}
          items={commandItems}
          onQueryChange={setCommandQuery}
          onSelect={() => {
            setCommandOpen(false);
            setCommandQuery("");
          }}
          onClose={() => setCommandOpen(false)}
        />
      )}

      <div className="os-desktop" style={{ width: '100vw', height: '100vh', position: 'fixed', inset: 0, overflow: 'hidden', background: '#020617' }}>
        <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
          <FuturisticGlobe onMarketSelect={(hub) => {
            setSelectedHub(hub);
            if (!activeWindows.includes('regional-intel')) {
              setActiveWindows([...activeWindows, 'regional-intel']);
            }
            setFocusedWindow('regional-intel');
          }} />
        </div>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at top left, rgba(59,130,246,0.1), transparent 50%), radial-gradient(circle at bottom right, rgba(168,85,247,0.1), transparent 50%)', pointerEvents: 'none', zIndex: 1 }} />

        <div style={{ position: 'absolute', top: 20, left: 24, display: 'flex', gap: 12, alignItems: 'center', zIndex: 50 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg, #0ea5e9, #a855f7)', boxShadow: '0 0 16px rgba(14,165,233,0.5)' }} />
          <span style={{ fontSize: '1.2rem', fontWeight: 800, letterSpacing: '-0.03em' }}>HedgeLab</span>
        </div>

        {activeWindows.includes('market-explorer') && (
          <DesktopWindow
            id="market-explorer"
            title="Market Explorer Terminal"
            icon={<LayoutDashboard size={14} />}
            isActive={focusedWindow === 'market-explorer'}
            onFocus={() => bringToFront('market-explorer')}
            onClose={() => toggleWindow('market-explorer')}
            width={800}
            height={660}
            defaultX={50}
            defaultY={80}
          >
            <div className="search-row" style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
              <div className="search-box" style={{ flex: 1, display: 'flex', background: 'rgba(15,23,42,0.9)', border: '1px solid rgba(148,163,184,0.2)', borderRadius: 12, padding: '8px 12px' }}>
                <input
                  style={{ background: 'transparent', border: 'none', color: '#fff', outline: 'none', width: '100%' }}
                  value={query}
                  placeholder="Search company symbol..."
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") search();
                  }}
                />
              </div>
              <button className="primary-btn" onClick={search} disabled={searching} style={{ padding: '8px 16px', borderRadius: 12, background: 'linear-gradient(135deg, #0ea5e9, #3b82f6)', color: 'white', border: 'none', fontWeight: 600 }}>
                {searching ? "..." : "Search"}
              </button>
            </div>

            {companies.length > 0 && (
              <div className="search-results" style={{ position: 'relative', background: 'rgba(15,23,42,0.95)', border: '1px solid rgba(148,163,184,0.2)', borderRadius: 12, marginBottom: 16 }}>
                {companies.map((company) => (
                  <div key={company.symbol} className="search-item" onClick={() => selectCompany(company)} style={{ padding: 12, cursor: 'pointer', borderBottom: '1px solid rgba(148,163,184,0.1)' }}>
                    <strong style={{ color: '#fff' }}>{company.symbol}</strong> <span style={{ color: '#94a3b8' }}>{company.name} · {company.exchange}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="range-row" style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              {["1M", "3M", "6M", "1Y", "5Y"].map((range) => (
                <button
                  key={range}
                  className={`range-btn ${selectedRange === range ? "is-active" : ""}`}
                  onClick={() => setRange(range as "1M" | "3M" | "6M" | "1Y" | "5Y")}
                >
                  {range}
                </button>
              ))}
            </div>

            {loading && <div style={{ padding: 20, color: '#94a3b8' }}>Syncing market data stream...</div>}
            {error && <div className="error-box" style={{ background: 'rgba(127,29,29,0.2)', border: '1px solid rgba(248,113,113,0.3)', padding: 12, borderRadius: 12, color: '#fca5a5' }}>{error}</div>}

            {!loading && !error && data.length > 0 && metrics && (
              <>
                <div className="symbol-card" style={{ background: 'linear-gradient(135deg, rgba(30,41,59,0.9), rgba(15,23,42,0.9))', borderRadius: 16, padding: 16, border: '1px solid rgba(148,163,184,0.15)', marginBottom: 16 }}>
                  <h2 style={{ margin: 0, fontSize: '2.5rem', fontWeight: 800 }}>{symbol}</h2>
                  <div style={{ color: '#94a3b8', fontSize: '1rem' }}>{selectedListing?.name || "Manual Mode"}</div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                    <span style={{ padding: '4px 8px', background: 'rgba(16,185,129,0.1)', color: '#34d399', borderRadius: 6, fontSize: '0.75rem', fontWeight: 600, border: '1px solid rgba(16,185,129,0.2)' }}>LIVE STREAM</span>
                    <span style={{ padding: '4px 8px', background: 'rgba(148,163,184,0.1)', color: '#cbd5e1', borderRadius: 6, fontSize: '0.75rem' }}>{data.length} periods</span>
                  </div>
                </div>

                <div className="metric-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                  <MetricCard label="Last" value={`$${metrics.lastPrice.toFixed(2)}`} accent />
                  <MetricCard label="Daily Return" value={formatPercent(metrics.dailyReturn)} />
                  <MetricCard label="Period Return" value={formatPercent(metrics.cumulativeReturn)} />
                  <MetricCard label="Volatility" value={formatPercent(metrics.volatility)} />
                  <MetricCard label="Ann. Vol." value={formatPercent(metrics.annualizedVolatility)} />
                  <MetricCard label="52W High" value={`$${metrics.periodHigh.toFixed(2)}`} />
                  <MetricCard label="52W Low" value={`$${metrics.periodLow.toFixed(2)}`} />
                  <MetricCard label="Avg Volume" value={formatCompact(metrics.averageVolume)} />
                </div>
              </>
            )}
          </DesktopWindow>
        )}

        {activeWindows.includes('charts') && (
          <DesktopWindow
            id="charts"
            title="Charts & Technical Analysis"
            icon={<LineChartIcon size={14} />}
            isActive={focusedWindow === 'charts'}
            onFocus={() => bringToFront('charts')}
            onClose={() => toggleWindow('charts')}
            width={860}
            height={640}
            defaultX={420}
            defaultY={120}
          >
            <div className="chart-type-toggle" style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <button className={`toggle-btn ${chartType === "line" ? "is-active" : ""}`} onClick={() => setChartType("line")}>Line & Studies</button>
              <button className={`toggle-btn ${chartType === "candlestick" ? "is-active" : ""}`} onClick={() => setChartType("candlestick")}>Candlestick WebGL</button>
            </div>

            {!loading && data.length > 0 ? (
              <>
                {chartType === "line" && (
                  <LineChartWorkspace
                    data={indicatorData}
                    showSMA20={showSMA20} showSMA50={showSMA50} showSMA200={showSMA200} showEMA20={showEMA20} showRSI={showRSI} showMACD={showMACD} showBollinger={showBollinger} showATR={showATR} showStochastic={showStochastic} showROC={showROC} showVolumeSMA={showVolumeSMA} showOBV={showOBV} showRollingVolatility={showRollingVolatility}
                    signal={backendSignal}
                    signalHistory={backendSignalHistory}
                    onToggle={{
                      sma20: () => setShowSMA20(!showSMA20), sma50: () => setShowSMA50(!showSMA50), sma200: () => setShowSMA200(!showSMA200), ema20: () => setShowEMA20(!showEMA20), rsi: () => setShowRSI(!showRSI), macd: () => setShowMACD(!showMACD), bollinger: () => setShowBollinger(!showBollinger), atr: () => setShowATR(!showATR), stochastic: () => setShowStochastic(!showStochastic), roc: () => setShowROC(!showROC), volumeSMA: () => setShowVolumeSMA(!showVolumeSMA), obv: () => setShowOBV(!showOBV), rollingVolatility: () => setShowRollingVolatility(!showRollingVolatility)
                    }}
                  />
                )}
                {chartType === "candlestick" && (
                  <div ref={chartContainerRef} style={{ width: '100%', height: 480, overflow: 'hidden', borderRadius: 12 }} />
                )}
              </>
            ) : (
              <div style={{ color: '#64748b', padding: 20 }}>Select a symbol in Market Explorer to view charts.</div>
            )}
          </DesktopWindow>
        )}

        {activeWindows.includes('strategy-lab') && (
          <DesktopWindow
            id="strategy-lab"
            title="Strategy Lab Lab / Inference"
            icon={<TestTube2 size={14} />}
            isActive={focusedWindow === 'strategy-lab'}
            onFocus={() => bringToFront('strategy-lab')}
            onClose={() => toggleWindow('strategy-lab')}
            width={700}
            height={780}
            defaultX={600}
            defaultY={50}
          >
            {!loading && backtestResult ? (
              <BacktestSummary
                result={backtestResult}
                fastPeriod={fastPeriod}
                slowPeriod={slowPeriod}
                transactionCostRate={transactionCost}
                onAssumptionsChange={(f, s, tc) => {
                  setFastPeriod(f);
                  setSlowPeriod(s);
                  setTransactionCost(tc);
                  loadData(symbol, from, to, f, s, tc);
                }}
              />
            ) : (
              <div style={{ color: '#64748b', padding: 20 }}>No strategy results available. Run a query in Market Explorer first.</div>
            )}
          </DesktopWindow>
        )}

        {activeWindows.includes('regional-intel') && selectedHub && (
          <DesktopWindow
            id="regional-intel"
            title={`Regional Intel: ${selectedHub.city}`}
            icon={<MapPin size={14} />}
            isActive={focusedWindow === 'regional-intel'}
            onFocus={() => bringToFront('regional-intel')}
            onClose={() => toggleWindow('regional-intel')}
            width={350}
            height={450}
            defaultX={50}
            defaultY={400}
          >
            <div style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: 16 }}>
              Top institutional equity flows for {selectedHub.city}. Click symbol to analyze.
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {selectedHub.symbols?.map((symInfo: any) => (
                <button
                  key={symInfo.ticker}
                  onClick={() => {
                    setQuery(symInfo.ticker);
                    setSymbol(symInfo.ticker);
                    setSelectedListing({ symbol: symInfo.ticker, name: symInfo.name, exchange: selectedHub.city, type: "Equity" });
                    if (!activeWindows.includes('market-explorer')) {
                      setActiveWindows([...activeWindows, 'market-explorer']);
                    }
                    setFocusedWindow('market-explorer');
                    loadData(symInfo.ticker);
                  }}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    background: 'rgba(15,23,42,0.8)',
                    border: '1px solid rgba(148,163,184,0.1)',
                    borderRadius: 8,
                    cursor: 'pointer',
                    color: '#eaf4ff',
                    fontWeight: 600,
                    letterSpacing: '0.05em'
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
                    <span>{symInfo.ticker}</span>
                    <span style={{ fontSize: '0.7rem', color: '#94a3b8', letterSpacing: 'normal' }}>{symInfo.name}</span>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: '#00ff9d', background: 'rgba(0,255,157,0.1)', padding: '2px 6px', borderRadius: 4 }}>ACTV</span>
                </button>
              ))}
            </div>
          </DesktopWindow>
        )}

        {activeWindows.includes('simulation-ledger') && (
          <SimulationLedger 
            symbol={symbol}
            isActive={focusedWindow === 'simulation-ledger'}
            onMouseDown={() => bringToFront('simulation-ledger')}
            onClose={() => toggleWindow('simulation-ledger')}
          />
        )}

        {activeWindows.includes('l2-data') && (
          <L2OrderBook 
            symbol={symbol}
            basePrice={metrics?.lastPrice || data.at(-1)?.close}
            isActive={focusedWindow === 'l2-data'}
            onMouseDown={() => bringToFront('l2-data')}
            onClose={() => toggleWindow('l2-data')}
          />
        )}

        {activeWindows.includes('portfolio') && (
          <PortfolioManager
            isActive={focusedWindow === 'portfolio'}
            onMouseDown={() => bringToFront('portfolio')}
            onClose={() => toggleWindow('portfolio')}
          />
        )}

        <Taskbar
          activeWindows={activeWindows}
          onIconClick={toggleWindow}
          icons={[
            { id: 'market-explorer', label: 'Terminal', icon: <LayoutDashboard size={22} /> },
            { id: 'charts', label: 'Charts', icon: <LineChartIcon size={22} /> },
            { id: 'strategy-lab', label: 'Strategy Lab', icon: <TestTube2 size={22} /> },
            { id: 'simulation-ledger', label: 'Ledger', icon: <Database size={22} /> },
            { id: 'l2-data', label: 'L2 Data', icon: <Activity size={22} /> },
            { id: 'portfolio', label: 'Portfolio', icon: <Briefcase size={22} /> },
            { id: 'regional-intel', label: 'Intel', icon: <MapPin size={22} /> }
          ]}
        />
      </div>
    </>
  );
}

export default App;
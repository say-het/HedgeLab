import { useEffect, useRef, useState } from "react";
import {
  getHistory,
  getMetrics,
  searchCompanies,
  getApiErrorMessage,
  getSmaCrossoverSignals,
  getSmaCrossoverBacktest
} from "../api";

import {
    addIndicators
} from "../indicators";
import type {
  StockPrice,
  CompanySearchResult,
  MarketMetrics
} from "../api";
import type { SmaCrossoverBacktest } from "../api";
import type { CrossoverSignal } from "../signals";
import { MetricCard } from "../components/MetricCard";
import { LineChartWorkspace } from "../components/LineChartWorkspace";
import { BacktestSummary } from "../components/BacktestSummary";

import {
  createChart,
  CandlestickSeries,
  HistogramSeries
} from "lightweight-charts";
import "../styles.css";

export function MarketExplorer() {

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
      selectedTo = to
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

      setData(result.content);

      try {
        const signalResults = await getSmaCrossoverSignals(
            selectedSymbol,
            selectedFromIso,
            selectedToIso
        );

        const mappedSignals = signalResults.map((signal) => ({
          direction: signal.direction,
          timestamp: signal.timestamp,
          price: signal.price,
          fastValue: signal.fastValue,
          slowValue: signal.slowValue
        }));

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
            selectedToIso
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

  function updateCustomDate(
      field: "from" | "to",
      value: string
  ) {
    if (field === "from") {
      setFrom(value);
    } else {
      setTo(value);
    }

    setSelectedRange("Custom");
  }

  function loadCustomRange() {
    if (!from || !to || from > to) {
      setError("Choose a valid date range where From is before To.");
      return;
    }

    loadData(symbol, from, to);
  }

  useEffect(() => {
    loadData();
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

    // omitted commandItems

  return (
    <div className="dashboard-shell">
                <div className="readiness-strip">
                  <span className="readiness-dot" />
                  <strong>Implemented</strong>
                  <span>Historical OHLCV, company search, metrics, charting, and indicator overlays are the current verified product surface.</span>
                </div>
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
                className={`range-btn ${selectedRange === range ? "is-active" : ""}`}
                onClick={() => setRange(range as "1M" | "3M" | "6M" | "1Y" | "5Y")}
              >
                {range}
              </button>
            ))}
          </div>

          <div className="date-row">
            <div className="date-field">
              <label>From</label>
              <input type="date" value={from} onChange={(e) => updateCustomDate("from", e.target.value)} />
            </div>

            <div className="date-field">
              <label>To</label>
              <input type="date" value={to} onChange={(e) => updateCustomDate("to", e.target.value)} />
            </div>

            <button className="secondary-btn" onClick={loadCustomRange} disabled={loading}>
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
                  <div className="symbol-subtitle">
                    {selectedListing?.symbol === symbol
                      ? `${selectedListing.name} · ${selectedListing.exchange}`
                      : "Manual symbol · exchange not resolved"}
                  </div>
                  <div className="symbol-context">{data.length} trading days · {selectedRange} research window</div>
                </div>
                <div className="symbol-badges">
                  <div className="listing-pill">
                    {selectedListing?.symbol === symbol ? selectedListing.type : "UNRESOLVED"}
                  </div>
                  <div className="pulse-pill">Live signal</div>
                </div>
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

              <BacktestSummary result={backtestResult} />

              {chartType === "line" && (
                <LineChartWorkspace
                  data={indicatorData}
                  showSMA20={showSMA20}
                  showSMA50={showSMA50}
                  showSMA200={showSMA200}
                  showEMA20={showEMA20}
                  showRSI={showRSI}
                  showMACD={showMACD}
                  showBollinger={showBollinger}
                  showATR={showATR}
                  showStochastic={showStochastic}
                  showROC={showROC}
                  showVolumeSMA={showVolumeSMA}
                  showOBV={showOBV}
                  showRollingVolatility={showRollingVolatility}
                  signal={backendSignal}
                  signalHistory={backendSignalHistory}
                  onToggle={{
                    sma20: () => setShowSMA20(!showSMA20),
                    sma50: () => setShowSMA50(!showSMA50),
                    sma200: () => setShowSMA200(!showSMA200),
                    ema20: () => setShowEMA20(!showEMA20),
                    rsi: () => setShowRSI(!showRSI),
                    macd: () => setShowMACD(!showMACD),
                    bollinger: () => setShowBollinger(!showBollinger),
                    atr: () => setShowATR(!showATR),
                    stochastic: () => setShowStochastic(!showStochastic),
                    roc: () => setShowROC(!showROC),
                    volumeSMA: () => setShowVolumeSMA(!showVolumeSMA),
                    obv: () => setShowOBV(!showOBV),
                    rollingVolatility: () => setShowRollingVolatility(!showRollingVolatility)
                  }}
                />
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
  );
}
import { useEffect, useRef, useState } from "react";
import {
  getHistory,
  searchCompanies
} from "./api";

import type {
  StockPrice,
  CompanySearchResult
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


  // =========================
  // SEARCH
  // =========================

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


  // =========================
  // LOAD DATA
  // =========================

  async function loadData(
      selectedSymbol = symbol,
      selectedFrom = from,
      selectedTo = to
  ) {

    try {

      setLoading(true);
      setError("");
      setData([]);

      const result =
          await getHistory(
              selectedSymbol,
              `${selectedFrom}T00:00:00Z`,
              `${selectedTo}T23:59:59Z`,
              0,
              1000
          );

      setData(result.content);

    } catch (err) {

      console.error(err);

      setError(
          "Failed to load market data."
      );

    } finally {

      setLoading(false);
    }
  }


  // =========================
  // SELECT COMPANY
  // =========================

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


  // =========================
  // DATE RANGE
  // =========================

  function setRange(
      range: "1M" | "3M" | "6M" | "1Y" | "5Y"
  ) {

    const end =
        new Date();

    const start =
        new Date(end);

    if (range === "1M") {
      start.setMonth(
          start.getMonth() - 1
      );
    }

    if (range === "3M") {
      start.setMonth(
          start.getMonth() - 3
      );
    }

    if (range === "6M") {
      start.setMonth(
          start.getMonth() - 6
      );
    }

    if (range === "1Y") {
      start.setFullYear(
          start.getFullYear() - 1
      );
    }

    if (range === "5Y") {
      start.setFullYear(
          start.getFullYear() - 5
      );
    }

    const startDate =
        start.toISOString().split("T")[0];

    const endDate =
        end.toISOString().split("T")[0];

    setFrom(startDate);
    setTo(endDate);

    loadData(
        symbol,
        startDate,
        endDate
    );
  }


  // =========================
  // INITIAL DATA
  // =========================

  useEffect(() => {

    loadData();

  }, []);


  // =========================
  // CANDLESTICK CHART
  // =========================

  useEffect(() => {

    if (
        chartType !== "candlestick" ||
        !chartContainerRef.current ||
        data.length === 0
    ) {
      return;
    }

    const container =
        chartContainerRef.current;

    const chart =
        createChart(
            container,
            {
              width: container.clientWidth,
              height: 500,

              layout: {
                background: {
                  color: "#ffffff"
                },
                textColor: "#222222"
              },

              grid: {
                vertLines: {
                  color: "#eeeeee"
                },
                horzLines: {
                  color: "#eeeeee"
                }
              }
            }
        );

    const candlestick =
        chart.addSeries(
            CandlestickSeries
        );

    candlestick.setData(
        data
            .map(item => ({
              time:
                  Math.floor(
                      new Date(
                          item.timestamp
                      ).getTime() / 1000
                  ) as any,

              open: item.open,
              high: item.high,
              low: item.low,
              close: item.close
            }))
            .sort(
                (a, b) =>
                    Number(a.time) -
                    Number(b.time)
            )
    );


    // =========================
    // VOLUME
    // =========================

    const volume =
        chart.addSeries(
            HistogramSeries,
            {
              priceFormat: {
                type: "volume"
              },

              priceScaleId: ""
            }
        );

    volume.priceScale().applyOptions({
      scaleMargins: {
        top: 0.8,
        bottom: 0
      }
    });

    volume.setData(
        data
            .map(item => ({
              time:
                  Math.floor(
                      new Date(
                          item.timestamp
                      ).getTime() / 1000
                  ) as any,

              value: item.volume
            }))
            .sort(
                (a, b) =>
                    Number(a.time) -
                    Number(b.time)
            )
    );


    chart.timeScale().fitContent();


    function handleResize() {

      if (!container) {
        return;
      }

      chart.applyOptions({
        width:
        container.clientWidth
      });
    }

    window.addEventListener(
        "resize",
        handleResize
    );

    return () => {

      window.removeEventListener(
          "resize",
          handleResize
      );

      chart.remove();
    };

  }, [data, chartType]);


  // =========================
  // UI
  // =========================

  return (

      <div
          style={{
            padding: "40px",
            maxWidth: "1200px",
            margin: "auto",
            fontFamily: "Arial, sans-serif"
          }}
      >

        <h1>
          HedgeLab
        </h1>

        <p>
          Market Explorer
        </p>


        {/* SEARCH */}

        <div
            style={{
              position: "relative",
              marginBottom: "25px"
            }}
        >

          <input
              value={query}

              placeholder="Search company..."

              onChange={(e) =>
                  setQuery(e.target.value)
              }

              onKeyDown={(e) => {

                if (e.key === "Enter") {
                  search();
                }

              }}

              style={{
                width: "400px",
                padding: "10px",
                fontSize: "16px"
              }}
          />


          <button
              onClick={search}
              disabled={searching}

              style={{
                marginLeft: "10px",
                padding: "10px 18px"
              }}
          >
            {searching
                ? "Searching..."
                : "Search"}
          </button>


          {/* SEARCH RESULTS */}

          {companies.length > 0 && (

              <div
                  style={{
                    position: "absolute",
                    top: "45px",
                    left: 0,
                    width: "500px",
                    background: "white",
                    border: "1px solid #ccc",
                    zIndex: 10
                  }}
              >

                {companies.map(
                    company => (

                        <div
                            key={company.symbol}

                            onClick={() =>
                                selectCompany(
                                    company
                                )
                            }

                            style={{
                              padding: "12px",
                              cursor: "pointer",
                              borderBottom:
                                  "1px solid #eee"
                            }}
                        >

                          <strong>
                            {company.symbol}
                          </strong>

                          <br />

                          <span>
                    {company.name}
                  </span>

                          <br />

                          <small>
                            {company.exchange}
                          </small>

                        </div>

                    )
                )}

              </div>
          )}

        </div>


        {/* RANGE BUTTONS */}

        <div
            style={{
              display: "flex",
              gap: "8px",
              marginBottom: "20px"
            }}
        >

          {[
            "1M",
            "3M",
            "6M",
            "1Y",
            "5Y"
          ].map(range => (

              <button
                  key={range}

                  onClick={() =>
                      setRange(
                          range as
                              | "1M"
                              | "3M"
                              | "6M"
                              | "1Y"
                              | "5Y"
                      )
                  }

                  style={{
                    padding:
                        "8px 16px"
                  }}
              >
                {range}
              </button>

          ))}

        </div>


        {/* CUSTOM DATES */}

        <div
            style={{
              display: "flex",
              gap: "12px",
              marginBottom: "20px",
              alignItems: "end"
            }}
        >

          <div>

            <label>
              From
            </label>

            <br />

            <input
                type="date"
                value={from}

                onChange={(e) =>
                    setFrom(
                        e.target.value
                    )
                }
            />

          </div>


          <div>

            <label>
              To
            </label>

            <br />

            <input
                type="date"
                value={to}

                onChange={(e) =>
                    setTo(
                        e.target.value
                    )
                }
            />

          </div>


          <button
              onClick={() =>
                  loadData()
              }

              disabled={loading}
          >
            {loading
                ? "Loading..."
                : "Load Data"}
          </button>

        </div>


        {/* CHART SWITCH */}

        <div
            style={{
              display: "flex",
              gap: "8px",
              marginBottom: "20px"
            }}
        >

          <button
              onClick={() =>
                  setChartType("line")
              }

              style={{
                padding:
                    "8px 18px",

                fontWeight:
                    chartType === "line"
                        ? "bold"
                        : "normal"
              }}
          >
            Line
          </button>


          <button
              onClick={() =>
                  setChartType(
                      "candlestick"
                  )
              }

              style={{
                padding:
                    "8px 18px",

                fontWeight:
                    chartType === "candlestick"
                        ? "bold"
                        : "normal"
              }}
          >
            Candlestick
          </button>

        </div>


        {/* STATUS */}

        {loading && (

            <p>
              Loading {symbol} market data...
            </p>

        )}


        {error && (

            <p>
              {error}
            </p>

        )}


        {/* DATA */}

        {!loading &&
            !error &&
            data.length > 0 && (

                <>

                  <h2>
                    {symbol}
                  </h2>

                  <p>
                    {data.length} trading days
                  </p>


                  {/* LINE */}

                  {chartType === "line" && (

                      <div
                          style={{
                            width: "100%",
                            height: 500
                          }}
                      >

                        <ResponsiveContainer>

                          <LineChart
                              data={data}
                          >

                            <CartesianGrid
                                strokeDasharray="3 3"
                            />

                            <XAxis
                                dataKey="timestamp"

                                tickFormatter={
                                  value =>
                                      new Date(
                                          value
                                      ).toLocaleDateString()
                                }
                            />

                            <YAxis />

                            <Tooltip />

                            <Line
                                type="monotone"
                                dataKey="close"
                                dot={false}
                            />

                          </LineChart>

                        </ResponsiveContainer>

                      </div>

                  )}


                  {/* CANDLESTICK */}

                  {chartType ===
                      "candlestick" && (

                          <div
                              ref={
                                chartContainerRef
                              }

                              style={{
                                width: "100%",
                                height: 500
                              }}
                          />

                      )}

                </>

            )}


        {!loading &&
            !error &&
            data.length === 0 && (

                <p>
                  No market data available
                  for {symbol}.
                </p>

            )}

      </div>
  );
}

export default App;
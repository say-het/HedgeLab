import { useEffect, useState } from "react";
import { getBacktestHistory, type BacktestHistory } from "../api";
import { DesktopWindow } from "./DesktopWindow";
import { Database, RefreshCw, AlertCircle } from "lucide-react";

interface SimulationLedgerProps {
    symbol: string;
    onClose: () => void;
    isActive: boolean;
    onMouseDown: () => void;
}

export function SimulationLedger({ symbol, onClose, isActive, onMouseDown }: SimulationLedgerProps) {
    const [history, setHistory] = useState<BacktestHistory[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const loadHistory = async () => {
        if (!symbol) return;
        setLoading(true);
        setError("");
        try {
            const data = await getBacktestHistory(symbol);
            setHistory(data);
        } catch (e: any) {
            setError(e.message || "Failed to load history.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadHistory();
    }, [symbol]);

    return (
        <DesktopWindow
            id="simulation-ledger"
            title={`Simulation Ledger: ${symbol}`}
            icon={<Database size={16} color="#38bdf8" />}
            onClose={onClose}
            isActive={isActive}
            onFocus={onMouseDown}
            width={900}
            height={500}
            defaultX={100}
            defaultY={150}
        >
            <div style={{ display: "flex", flexDirection: "column", height: "100%", padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                    <div>
                        <h2 style={{ margin: 0, fontSize: "1.1rem", color: "#eaf4ff", letterSpacing: "0.02em" }}>Historical Simulations</h2>
                        <p style={{ margin: "2px 0 0", fontSize: "0.80rem", color: "#94a3b8" }}>Quantitative performance ledger synced securely from PostgreSQL.</p>
                    </div>
                    <button 
                        onClick={loadHistory} 
                        style={{ 
                            background: "rgba(14,165,233,0.1)", 
                            border: "1px solid rgba(14,165,233,0.3)", 
                            color: "#38bdf8", 
                            padding: "6px 12px", 
                            borderRadius: 6,
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: 6
                        }}
                    >
                        <RefreshCw size={14} className={loading ? "spin" : ""} /> Refresh
                    </button>
                </div>

                {error && (
                    <div style={{ padding: 12, background: "rgba(244,63,94,0.1)", color: "#fb7185", borderRadius: 8, marginBottom: 16, display: "flex", alignItems: "center", gap: 8, fontSize: "0.85rem" }}>
                        <AlertCircle size={16} /> {error}
                    </div>
                )}

                <div style={{ flex: 1, overflow: "auto", border: "1px solid rgba(148,163,184,0.1)", borderRadius: 8 }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem", textAlign: "left", whiteSpace: "nowrap" }}>
                        <thead style={{ background: "rgba(15,23,42,0.9)", position: "sticky", top: 0, zIndex: 1 }}>
                            <tr>
                                <th style={{ padding: "12px 16px", color: "#94a3b8", fontWeight: 500 }}>ID</th>
                                <th style={{ padding: "12px 16px", color: "#94a3b8", fontWeight: 500 }}>Date run</th>
                                <th style={{ padding: "12px 16px", color: "#94a3b8", fontWeight: 500 }}>Strategy</th>
                                <th style={{ padding: "12px 16px", color: "#94a3b8", fontWeight: 500 }}>Total return</th>
                                <th style={{ padding: "12px 16px", color: "#94a3b8", fontWeight: 500 }}>Win rate</th>
                                <th style={{ padding: "12px 16px", color: "#94a3b8", fontWeight: 500 }}>Max drawdown</th>
                                <th style={{ padding: "12px 16px", color: "#94a3b8", fontWeight: 500 }}>Sharpe</th>
                                <th style={{ padding: "12px 16px", color: "#94a3b8", fontWeight: 500 }}>Parameters</th>
                            </tr>
                        </thead>
                        <tbody>
                            {!loading && history.length === 0 && (
                                <tr>
                                    <td colSpan={8} style={{ padding: 32, textAlign: "center", color: "#64748b" }}>
                                        No simulations run yet for {symbol}. Run a backtest in the Strategy Lab!
                                    </td>
                                </tr>
                            )}
                            {history.map((run, i) => (
                                <tr key={run.id} style={{ background: i % 2 === 0 ? "rgba(255,255,255,0.01)" : "transparent", borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                                    <td style={{ padding: "12px 16px", color: "#94a3b8" }}>#{run.id}</td>
                                    <td style={{ padding: "12px 16px", color: "#cbd5e1" }}>{new Date(run.createdAt).toLocaleString()}</td>
                                    <td style={{ padding: "12px 16px", color: "#cbd5e1", fontWeight: 500 }}>{run.strategy}</td>
                                    <td style={{ padding: "12px 16px", color: run.strategyReturn >= 0 ? "#4ade80" : "#fb7185", fontWeight: 600 }}>
                                        {(run.strategyReturn * 100).toFixed(2)}%
                                    </td>
                                    <td style={{ padding: "12px 16px", color: "#cbd5e1" }}>{(run.winRate * 100).toFixed(1)}%</td>
                                    <td style={{ padding: "12px 16px", color: "#fb7185" }}>{(run.maxDrawdown * 100).toFixed(1)}%</td>
                                    <td style={{ padding: "12px 16px", color: "#cbd5e1" }}>{run.sharpeRatio?.toFixed(2) || "N/A"}</td>
                                    <td style={{ padding: "12px 16px", color: "#64748b" }}>{run.parameters}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </DesktopWindow>
    );
}

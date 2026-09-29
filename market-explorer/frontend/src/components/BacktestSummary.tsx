import type { SmaCrossoverBacktest } from "../api";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from "recharts";

interface BacktestSummaryProps {
    result: SmaCrossoverBacktest | null;
    fastPeriod?: number;
    slowPeriod?: number;
    transactionCostRate?: number;
    onAssumptionsChange?: (fast: number, slow: number, costRate: number) => void;
}

function percent(value: number) {
    return `${(value * 100).toFixed(2)}%`;
}

function formatDate(value: string) {
    return new Date(value).toLocaleDateString();
}

const tooltipStyle = {
    background: "#07121d",
    border: "1px solid rgba(148,163,184,0.2)",
    borderRadius: 12,
    color: "#eaf4ff"
};

export function BacktestSummary({ 
    result, 
    fastPeriod = 20, 
    slowPeriod = 50, 
    transactionCostRate = 0.001,
    onAssumptionsChange 
}: BacktestSummaryProps) {
    if (!result) {
        return null;
    }

    const handleApply = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (onAssumptionsChange) {
            const formData = new FormData(e.currentTarget);
            onAssumptionsChange(
                Number(formData.get("fastPeriod")),
                Number(formData.get("slowPeriod")),
                Number(formData.get("transactionCostRate"))
            );
        }
    };

    return (
        <section className="backtest-summary">
            <div className="backtest-heading">
                <div>
                    <div className="module-kicker">Historical research run</div>
                    <h3>{result.strategy}</h3>
                </div>
                <span className="research-badge">NO LIVE ORDERS</span>
            </div>

            <form onSubmit={handleApply} className="strategy-assumptions" style={{ display: 'flex', gap: '16px', marginBottom: '24px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '0.75rem', color: '#858ba0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Fast Period</label>
                    <input name="fastPeriod" type="number" defaultValue={fastPeriod} min={1} style={{ background: 'rgba(15,23,42,0.9)', color: '#edf7ff', border: '1px solid rgba(148,163,184,0.2)', borderRadius: '8px', padding: '8px 12px', width: '90px' }} />
                </div>
                <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '0.75rem', color: '#858ba0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Slow Period</label>
                    <input name="slowPeriod" type="number" defaultValue={slowPeriod} min={1} style={{ background: 'rgba(15,23,42,0.9)', color: '#edf7ff', border: '1px solid rgba(148,163,184,0.2)', borderRadius: '8px', padding: '8px 12px', width: '90px' }} />
                </div>
                <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '0.75rem', color: '#858ba0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Cost Rate (ex: 0.001)</label>
                    <input name="transactionCostRate" type="number" step="0.0001" defaultValue={transactionCostRate} min={0} style={{ background: 'rgba(15,23,42,0.9)', color: '#edf7ff', border: '1px solid rgba(148,163,184,0.2)', borderRadius: '8px', padding: '8px 12px', width: '130px' }} />
                </div>
                <button type="submit" className="secondary-btn" style={{ padding: '8px 16px', borderRadius: '8px', height: '37px' }}>Run Backtest</button>
            </form>
            <div className="backtest-grid">
                <div><span>Total return</span><strong>{percent(result.strategyReturn)}</strong></div>
                <div><span>Buy &amp; hold</span><strong>{percent(result.buyAndHoldReturn)}</strong></div>
                <div><span>CAGR</span><strong>{percent(result.annualizedReturn)}</strong></div>
                <div><span>Max drawdown</span><strong>{percent(result.maxDrawdown)}</strong></div>
                <div><span>Ann. volatility</span><strong>{percent(result.annualizedVolatility)}</strong></div>
                <div><span>Sharpe</span><strong>{result.sharpeRatio.toFixed(2)}</strong></div>
                <div><span>Sortino</span><strong>{result.sortinoRatio.toFixed(2)}</strong></div>
                <div><span>Win rate</span><strong>{percent(result.winRate)}</strong></div>
                <div><span>Profit factor</span><strong>{result.profitFactor.toFixed(2)}</strong></div>
                <div><span>Trades</span><strong>{result.tradeCount}</strong></div>
                <div><span>Turnover</span><strong>{percent(result.turnover)}</strong></div>
                <div><span>Exposure</span><strong>{percent(result.exposure)}</strong></div>
            </div>
            <div className="backtest-footnote">
                {result.dataPoints} observations · {percent(result.transactionCostRate)} cost per position change · signals apply from the next interval
            </div>

            {result.equityCurve && result.equityCurve.length > 0 && (
                <div className="backtest-equity-chart" style={{ marginTop: '30px', height: '300px' }}>
                    <div className="module-kicker">Equity Curve</div>
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={result.equityCurve}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                            <XAxis 
                                dataKey="timestamp" 
                                tickFormatter={formatDate} 
                                stroke="#7789a6" 
                                minTickGap={30}
                            />
                            <YAxis 
                                stroke="#7789a6" 
                                domain={['dataMin', 'dataMax']}
                                tickFormatter={(val) => val.toFixed(2)}
                            />
                            <Tooltip 
                                contentStyle={tooltipStyle}
                                labelFormatter={(label: any) => label ? formatDate(String(label)) : ''}
                                formatter={(val: any) => typeof val === 'number' ? val.toFixed(3) : val}
                            />
                            <Line 
                                type="monotone" 
                                dataKey="equity" 
                                dot={false} 
                                stroke="#34d399" 
                                strokeWidth={2} 
                                name="Strategy"
                            />
                            <Line 
                                type="monotone" 
                                dataKey="buyAndHoldEquity" 
                                dot={false} 
                                stroke="#94a3b8" 
                                strokeDasharray="4 4"
                                strokeWidth={1.5}
                                name="Buy & Hold"
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            )}
            
            {result.tradeLedger && result.tradeLedger.length > 0 && (
                <div className="trade-ledger-preview" style={{ marginTop: '20px' }}>
                    <div className="module-kicker">Trade Ledger (Latest 5)</div>
                    <table style={{ width: '100%', fontSize: '0.8rem', marginTop: '10px', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ color: '#858ba0', borderBottom: '1px solid rgba(148,163,184,0.2)', textAlign: 'left' }}>
                                <th style={{ padding: '4px' }}>Entry</th>
                                <th style={{ padding: '4px' }}>Exit</th>
                                <th style={{ padding: '4px', textAlign: 'right' }}>Return</th>
                            </tr>
                        </thead>
                        <tbody>
                            {result.tradeLedger.slice(-5).reverse().map((t, i) => (
                                <tr key={i} style={{ borderBottom: '1px solid rgba(148,163,184,0.1)' }}>
                                    <td style={{ padding: '4px' }}>{new Date(t.entryTimestamp).toISOString().split('T')[0]} @ {t.entryPrice.toFixed(2)}</td>
                                    <td style={{ padding: '4px' }}>{new Date(t.exitTimestamp).toISOString().split('T')[0]} @ {t.exitPrice.toFixed(2)}</td>
                                    <td style={{ padding: '4px', textAlign: 'right', color: t.returnPercentage > 0 ? '#34d399' : '#f87171' }}>
                                        {t.returnPercentage > 0 ? '+' : ''}{percent(t.returnPercentage)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}
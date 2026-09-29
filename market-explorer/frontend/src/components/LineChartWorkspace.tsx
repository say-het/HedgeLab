import {
    Bar,
    CartesianGrid,
    ComposedChart,
    Line,
    LineChart,
    ReferenceLine,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from "recharts";
import type { IndicatorPoint } from "../indicators";
import type { CrossoverSignal } from "../signals";
import { findLatestSmaCrossover } from "../signals";
import { IndicatorToolbar } from "./IndicatorToolbar";
import { SignalPanel } from "./SignalPanel";

interface LineChartWorkspaceProps {
    data: IndicatorPoint[];
    showSMA20: boolean;
    showSMA50: boolean;
    showSMA200: boolean;
    showEMA20: boolean;
    showRSI: boolean;
    showMACD: boolean;
    showBollinger: boolean;
    showATR: boolean;
    showStochastic: boolean;
    showROC: boolean;
    showVolumeSMA: boolean;
    showOBV: boolean;
    showRollingVolatility: boolean;
    signal?: CrossoverSignal | null;
    signalHistory?: CrossoverSignal[];
    onToggle: {
        sma20: () => void;
        sma50: () => void;
        sma200: () => void;
        ema20: () => void;
        rsi: () => void;
        macd: () => void;
        bollinger: () => void;
        atr: () => void;
        stochastic: () => void;
        roc: () => void;
        volumeSMA: () => void;
        obv: () => void;
        rollingVolatility: () => void;
    };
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

export function LineChartWorkspace({
    data,
    showSMA20,
    showSMA50,
    showSMA200,
    showEMA20,
    showRSI,
    showMACD,
    showBollinger,
    showATR,
    showStochastic,
    showROC,
    showVolumeSMA,
    showOBV,
    showRollingVolatility,
    signal,
    signalHistory = [],
    onToggle
}: LineChartWorkspaceProps) {
    const latestCrossover = signal === undefined
        ? findLatestSmaCrossover(data)
        : signal;

    return (
        <div className="chart-panel">
            <SignalPanel signal={latestCrossover} history={signalHistory} />
            <IndicatorToolbar indicators={[
                { label: "SMA 20", active: showSMA20, onToggle: onToggle.sma20 },
                { label: "SMA 50", active: showSMA50, onToggle: onToggle.sma50 },
                { label: "SMA 200", active: showSMA200, onToggle: onToggle.sma200 },
                { label: "EMA 20", active: showEMA20, onToggle: onToggle.ema20 },
                { label: "RSI", active: showRSI, onToggle: onToggle.rsi },
                { label: "MACD", active: showMACD, onToggle: onToggle.macd },
                { label: "Bollinger", active: showBollinger, onToggle: onToggle.bollinger },
                { label: "ATR", active: showATR, onToggle: onToggle.atr },
                { label: "Stochastic", active: showStochastic, onToggle: onToggle.stochastic },
                { label: "ROC", active: showROC, onToggle: onToggle.roc },
                { label: "Volume SMA", active: showVolumeSMA, onToggle: onToggle.volumeSMA },
                { label: "OBV", active: showOBV, onToggle: onToggle.obv },
                { label: "Rolling Volatility", active: showRollingVolatility, onToggle: onToggle.rollingVolatility }
            ]} />

            <div className="chart-legend" aria-label="active chart studies">
                <span><i className="legend-swatch price" />Close</span>
                {(showSMA20 || showSMA50 || showSMA200 || showEMA20 || showBollinger) && <span><i className="legend-swatch trend" />Price overlays</span>}
                {(showRSI || showMACD || showStochastic || showROC || showATR || showOBV || showRollingVolatility) && <span><i className="legend-swatch study" />Lower studies</span>}
                <span><i className="legend-swatch volume" />Volume</span>
            </div>

            <div className="chart-wrap chart-wrap-price">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                        <XAxis dataKey="timestamp" tickFormatter={formatDate} stroke="#9db7d5" />
                        <YAxis stroke="#9db7d5" />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Line type="monotone" dataKey="close" dot={false} stroke="#a5f3fc" strokeWidth={2.2} />
                        {showSMA20 && <Line type="monotone" dataKey="sma20" dot={false} stroke="#38bdf8" />}
                        {showSMA50 && <Line type="monotone" dataKey="sma50" dot={false} stroke="#60a5fa" />}
                        {showSMA200 && <Line type="monotone" dataKey="sma200" dot={false} stroke="#93c5fd" />}
                        {showEMA20 && <Line type="monotone" dataKey="ema20" dot={false} stroke="#c084fc" />}
                        {showBollinger && (
                            <>
                                <Line type="monotone" dataKey="bollingerUpper" dot={false} stroke="#4ade80" strokeDasharray="5 5" />
                                <Line type="monotone" dataKey="bollingerMiddle" dot={false} stroke="#86efac" strokeDasharray="3 3" />
                                <Line type="monotone" dataKey="bollingerLower" dot={false} stroke="#4ade80" strokeDasharray="5 5" />
                            </>
                        )}
                    </LineChart>
                </ResponsiveContainer>
            </div>

            <div className="study-panel volume-panel">
                <div className="study-heading"><strong>Volume</strong><span>shares traded</span></div>
                <ResponsiveContainer width="100%" height={150}>
                    <ComposedChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                        <XAxis dataKey="timestamp" tickFormatter={formatDate} stroke="#7789a6" />
                        <YAxis tickFormatter={(value) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value)} stroke="#7789a6" />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Bar dataKey="volume" fill="#8b7cf6" opacity={0.72} />
                        {showVolumeSMA && <Line type="monotone" dataKey="volumeSma20" dot={false} stroke="#f0c674" strokeWidth={2} />}
                    </ComposedChart>
                </ResponsiveContainer>
            </div>

            {(showRSI || showStochastic) && (
                <div className="study-panel">
                    <div className="study-heading"><strong>Momentum oscillator</strong><span>0-100 scale</span></div>
                    <ResponsiveContainer width="100%" height={180}>
                        <LineChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                            <XAxis dataKey="timestamp" tickFormatter={formatDate} stroke="#7789a6" />
                            <YAxis domain={[0, 100]} stroke="#7789a6" />
                            <Tooltip contentStyle={tooltipStyle} />
                            <ReferenceLine y={70} stroke="#f59e0b" strokeDasharray="4 4" />
                            <ReferenceLine y={30} stroke="#60a5fa" strokeDasharray="4 4" />
                            {showRSI && <Line type="monotone" dataKey="rsi" dot={false} stroke="#c4b5fd" strokeWidth={2} />}
                            {showStochastic && <Line type="monotone" dataKey="stochasticK" dot={false} stroke="#22d3ee" />}
                            {showStochastic && <Line type="monotone" dataKey="stochasticD" dot={false} stroke="#06b6d4" />}
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            )}

            {(showMACD || showROC || showATR) && (
                <div className="study-panel">
                    <div className="study-heading"><strong>Momentum and volatility</strong><span>indicator values</span></div>
                    <ResponsiveContainer width="100%" height={180}>
                        <LineChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                            <XAxis dataKey="timestamp" tickFormatter={formatDate} stroke="#7789a6" />
                            <YAxis stroke="#7789a6" />
                            <Tooltip contentStyle={tooltipStyle} />
                            <ReferenceLine y={0} stroke="rgba(226,232,240,0.45)" />
                            {showMACD && <Line type="monotone" dataKey="macd" dot={false} stroke="#f59e0b" strokeWidth={2} />}
                            {showMACD && <Line type="monotone" dataKey="signal" dot={false} stroke="#fbbf24" strokeDasharray="4 4" />}
                            {showROC && <Line type="monotone" dataKey="roc" dot={false} stroke="#fbbf24" />}
                            {showATR && <Line type="monotone" dataKey="atr" dot={false} stroke="#f87171" />}
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            )}

            {showOBV && (
                <div className="study-panel">
                    <div className="study-heading"><strong>On-balance volume</strong><span>cumulative flow</span></div>
                    <ResponsiveContainer width="100%" height={180}>
                        <LineChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                            <XAxis dataKey="timestamp" tickFormatter={formatDate} stroke="#7789a6" />
                            <YAxis stroke="#7789a6" />
                            <Tooltip contentStyle={tooltipStyle} />
                            <ReferenceLine y={0} stroke="rgba(226,232,240,0.45)" />
                            <Line type="monotone" dataKey="obv" dot={false} stroke="#5ed39a" strokeWidth={2} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            )}

            {showRollingVolatility && (
                <div className="study-panel">
                    <div className="study-heading"><strong>Rolling volatility</strong><span>20-session daily risk</span></div>
                    <ResponsiveContainer width="100%" height={180}>
                        <LineChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                            <XAxis dataKey="timestamp" tickFormatter={formatDate} stroke="#7789a6" />
                            <YAxis tickFormatter={(value) => `${(value * 100).toFixed(1)}%`} stroke="#7789a6" />
                            <Tooltip
                                contentStyle={tooltipStyle}
                                formatter={(value) => value == null ? "-" : `${(Number(value) * 100).toFixed(2)}%`}
                            />
                            <Line type="monotone" dataKey="rollingVolatility" dot={false} stroke="#f87171" strokeWidth={2} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            )}
        </div>
    );
}

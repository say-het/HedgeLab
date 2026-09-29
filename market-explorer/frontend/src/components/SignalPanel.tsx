import type { CrossoverSignal } from "../signals";

interface SignalPanelProps {
    signal: CrossoverSignal | null;
    history?: CrossoverSignal[];
}

export function SignalPanel({ signal, history = [] }: SignalPanelProps) {
    return (
        <div className="signal-panel">
            <div>
                <div className="signal-kicker">Signal observation</div>
                <strong>SMA 20 / SMA 50 crossover</strong>
            </div>
            {signal ? (
                <div className={`signal-reading ${signal.direction === "BULLISH" ? "bullish" : "bearish"}`}>
                    <span className="signal-direction">{signal.direction}</span>
                    <span>{new Date(signal.timestamp).toLocaleDateString()} · ${signal.price.toFixed(2)}</span>
                </div>
            ) : (
                <div className="signal-reading neutral">
                    <span className="signal-direction">NO EVENT</span>
                    <span>Not enough crossover history in view</span>
                </div>
            )}
            <div className="signal-disclaimer">Historical observation only. This is not an order or investment recommendation.</div>
            {history.length > 0 && (
                <div className="signal-history">
                    <div className="signal-history-title">Recent crossover history</div>
                    {history.slice(-5).reverse().map((event) => (
                        <div className="signal-history-row" key={`${event.timestamp}-${event.direction}`}>
                            <span className={event.direction === "BULLISH" ? "history-bullish" : "history-bearish"}>
                                {event.direction}
                            </span>
                            <span>{new Date(event.timestamp).toLocaleDateString()}</span>
                            <span>${event.price.toFixed(2)}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

import { useState, useEffect } from "react";
import { DesktopWindow } from "./DesktopWindow";
import { Activity, ArrowDown, ArrowUp } from "lucide-react";

interface Order {
    price: string;
    size: number;
    total: number;
}

interface L2OrderBookProps {
    symbol: string;
    basePrice?: number;
    isActive: boolean;
    onMouseDown: () => void;
    onClose: () => void;
}

export function L2OrderBook({ symbol, basePrice = 150.0, isActive, onMouseDown, onClose }: L2OrderBookProps) {
    const [bids, setBids] = useState<Order[]>([]);
    const [asks, setAsks] = useState<Order[]>([]);
    const [lastTradeScore, setLastTradeScore] = useState<"buy" | "sell">("buy");
    const [dynamicPrice, setDynamicPrice] = useState(basePrice);

    // Simulate high-frequency trading data
    useEffect(() => {
        let isSimulating = true;
        
        // Initial setup based on basePrice prop update
        if (basePrice) {
           setDynamicPrice(basePrice);
        }

        const tick = () => {
            if (!isActive || !isSimulating) return;

            // Micro-volatility: change by -0.05% to +0.05%
            const drift = dynamicPrice * (Math.random() * 0.001 - 0.0005);
            const newPrice = Math.max(0.01, dynamicPrice + drift);
            setDynamicPrice(newPrice);
            setLastTradeScore(drift > 0 ? "buy" : "sell");

            const decimalPlaces = newPrice > 1000 ? 2 : (newPrice < 1 ? 4 : 2);
            
            // Generate deterministic-looking but changing asks (sell orders above price)
            const newAsks: Order[] = Array.from({ length: 14 }).map((_, i) => {
                const stepPrice = newPrice * (1 + (i + 1) * 0.0002 + Math.random() * 0.0001);
                const size = Math.floor(Math.random() * 800) + 10;
                return { price: stepPrice.toFixed(decimalPlaces), size, total: 0 };
            }).sort((a, b) => parseFloat(b.price) - parseFloat(a.price)); 
            
            // Cumulate ask totals from bottom to top (closest to spread first)
            let askTotal = 0;
            for (let i = newAsks.length - 1; i >= 0; i--) {
                askTotal += newAsks[i].size;
                newAsks[i].total = askTotal;
            }

            // Generate bids (buy orders below price)
            let bidTotal = 0;
            const newBids: Order[] = Array.from({ length: 14 }).map((_, i) => {
                const stepPrice = newPrice * (1 - (i + 1) * 0.0002 - Math.random() * 0.0001);
                const size = Math.floor(Math.random() * 1000) + 10;
                bidTotal += size;
                return { price: stepPrice.toFixed(decimalPlaces), size, total: bidTotal };
            });

            setAsks(newAsks);
            setBids(newBids);
        };

        // Hydrate immediately
        tick();

        // 300ms refresh rate for HFT illusion
        const interval = setInterval(tick, 300);
        return () => {
            isSimulating = false;
            clearInterval(interval);
        };
    }, [basePrice, isActive, dynamicPrice]);

    return (
        <DesktopWindow
            id="l2-order-book"
            title={`L2 Data: ${symbol}`}
            icon={<Activity size={16} color="#00ff9d" />}
            isActive={isActive}
            onClose={onClose}
            onFocus={onMouseDown}
            width={340}
            height={680}
            defaultX={1100}
            defaultY={80}
        >
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%', fontFamily: "var(--font-mono, monospace)", fontSize: "0.75rem", userSelect: "none" }}>
                
                {/* Header Row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: "8px 16px", background: "rgba(15,23,42,0.9)", color: "#64748b", fontWeight: 600, borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                    <div style={{ width: "33%" }}>Price</div>
                    <div style={{ width: "33%", textAlign: "right" }}>Size</div>
                    <div style={{ width: "33%", textAlign: "right" }}>Total</div>
                </div>

                {/* Asks (Sell Orders - Top Half, red) */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: "hidden", color: "#fb7185", paddingTop: 4 }}>
                    {asks.map((ask, i) => (
                        <div key={`ask-${i}`} style={{ display: 'flex', justifyContent: 'space-between', padding: "3px 16px", position: "relative" }}>
                            {/* Depth Bar */}
                            <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: `${Math.min(100, (ask.total / 8000) * 100)}%`, background: "rgba(251,113,133,0.1)", zIndex: 0 }} />
                            <div style={{ width: "33%", zIndex: 1 }}>{ask.price}</div>
                            <div style={{ width: "33%", textAlign: "right", zIndex: 1, color: "#cbd5e1" }}>{ask.size}</div>
                            <div style={{ width: "33%", textAlign: "right", zIndex: 1, color: "#64748b" }}>{ask.total}</div>
                        </div>
                    ))}
                </div>

                {/* Spread / Current Price Indicator */}
                <div style={{ padding: "12px 16px", background: "rgba(255,255,255,0.02)", borderTop: "1px solid rgba(255,255,255,0.1)", borderBottom: "1px solid rgba(255,255,255,0.1)", display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, margin: "4px 0" }}>
                    <span style={{ fontSize: "1.1rem", fontWeight: 700, color: lastTradeScore === "buy" ? "#00ff9d" : "#fb7185", display: "flex", alignItems: "center", gap: 6 }}>
                        {dynamicPrice.toFixed(2)}
                        {lastTradeScore === "buy" ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
                    </span>
                    <span style={{ color: "#64748b" }}>
                        Spread {(asks.length && bids.length ? (parseFloat(asks[asks.length-1].price) - parseFloat(bids[0].price)).toFixed(4) : "0.0000")}
                    </span>
                </div>

                {/* Bids (Buy Orders - Bottom Half, green) */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: "hidden", color: "#00ff9d", paddingBottom: 4 }}>
                    {bids.map((bid, i) => (
                        <div key={`bid-${i}`} style={{ display: 'flex', justifyContent: 'space-between', padding: "3px 16px", position: "relative" }}>
                            {/* Depth Bar */}
                            <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: `${Math.min(100, (bid.total / 8000) * 100)}%`, background: "rgba(0,255,157,0.1)", zIndex: 0 }} />
                            <div style={{ width: "33%", zIndex: 1 }}>{bid.price}</div>
                            <div style={{ width: "33%", textAlign: "right", zIndex: 1, color: "#cbd5e1" }}>{bid.size}</div>
                            <div style={{ width: "33%", textAlign: "right", zIndex: 1, color: "#64748b" }}>{bid.total}</div>
                        </div>
                    ))}
                </div>

            </div>
        </DesktopWindow>
    );
}

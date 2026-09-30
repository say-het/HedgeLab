import { useState } from "react";
import { DesktopWindow } from "./DesktopWindow";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Briefcase, Plus, X } from "lucide-react";

interface Allocation {
    symbol: string;
    weight: number;
}

const COLORS = ['#0ea5e9', '#00ff9d', '#6366f1', '#eab308', '#fb7185', '#a855f7'];

export function PortfolioManager({ isActive, onMouseDown, onClose }: { isActive: boolean, onMouseDown: () => void, onClose: () => void }) {
    const [capital, setCapital] = useState(1000000);
    const [allocations, setAllocations] = useState<Allocation[]>([
        { symbol: "BTC-USD", weight: 35 },
        { symbol: "AAPL", weight: 25 },
        { symbol: "RELIANCE.NS", weight: 20 },
        { symbol: "EURUSD=X", weight: 10 },
        { symbol: "CASH", weight: 10 }
    ]);
    const [newSymbol, setNewSymbol] = useState("");

    const addAllocation = () => {
        if (!newSymbol) return;
        const uniformWeight = Math.floor(100 / (allocations.length + 1));
        const updated = allocations.map(a => ({ ...a, weight: uniformWeight }));
        updated.push({ symbol: newSymbol.toUpperCase(), weight: 100 - (uniformWeight * allocations.length) });
        setAllocations(updated);
        setNewSymbol("");
    };

    const removeAllocation = (index: number) => {
        const updated = allocations.filter((_, i) => i !== index);
        if (updated.length > 0) {
            const uniformWeight = Math.floor(100 / updated.length);
            updated.forEach(a => a.weight = uniformWeight);
            updated[updated.length - 1].weight += 100 - (uniformWeight * updated.length); // assign remainder to last
        }
        setAllocations(updated);
    };

    return (
        <DesktopWindow
            id="portfolio-manager"
            title="Portfolio Architect"
            icon={<Briefcase size={16} color="#eab308" />}
            isActive={isActive}
            onClose={onClose}
            onFocus={onMouseDown}
            width={650}
            height={550}
            defaultX={250}
            defaultY={100}
        >
            <div style={{ padding: 24, display: 'flex', flexDirection: 'column', height: '100%', color: "#e2e8f0" }}>
                
                {/* Header Stats */}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24, padding: "16px", background: "rgba(255,255,255,0.03)", borderRadius: 12, border: "1px solid rgba(255,255,255,0.05)" }}>
                    <div>
                        <div style={{ fontSize: "0.85rem", color: "#64748b" }}>Total AUM (Simulated)</div>
                        <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "#fff", display: 'flex', alignItems: 'center', gap: 8 }}>
                            $ {capital.toLocaleString()}
                        </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: "0.85rem", color: "#64748b" }}>Expected Alpha</div>
                        <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "#00ff9d" }}>
                            +12.4%
                        </div>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: 24, flex: 1, minHeight: 0 }}>
                    {/* Pie Chart visualizer */}
                    <div style={{ flex: 1, position: 'relative' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={allocations}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={70}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="weight"
                                    nameKey="symbol"
                                    stroke="none"
                                >
                                    {allocations.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip 
                                    contentStyle={{ background: "rgba(15,23,42,0.9)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#fff" }}
                                    formatter={(value: number) => [`${value}%`, 'Allocation']}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", textAlign: "center" }}>
                            <div style={{ color: "#64748b", fontSize: "0.8rem" }}>ASSETS</div>
                            <div style={{ fontSize: "1.5rem", fontWeight: 700 }}>{allocations.length}</div>
                        </div>
                    </div>

                    {/* Editor List */}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12, overflowY: 'auto', paddingRight: 8 }}>
                        
                        <div style={{ display: 'flex', gap: 8 }}>
                            <input
                                value={newSymbol}
                                onChange={(e) => setNewSymbol(e.target.value)}
                                placeholder="Add Asset Symbol..."
                                style={{ flex: 1, background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff", padding: "8px 12px", borderRadius: 6, outline: "none" }}
                            />
                            <button 
                                onClick={addAllocation}
                                style={{ background: "#eab308", color: "#000", border: "none", borderRadius: 6, padding: "0 16px", display: 'flex', alignItems: 'center', cursor: 'pointer', fontWeight: 600 }}
                            >
                                <Plus size={18} />
                            </button>
                        </div>

                        {allocations.map((alloc, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: "12px", background: "rgba(255,255,255,0.02)", borderRadius: 8, borderLeft: `4px solid ${COLORS[i % COLORS.length]}` }}>
                                <div>
                                    <div style={{ fontWeight: 600 }}>{alloc.symbol}</div>
                                    <div style={{ fontSize: "0.8rem", color: "#64748b" }}>$ {((capital * alloc.weight) / 100).toLocaleString()}</div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                                    <div style={{ fontWeight: 700, color: COLORS[i % COLORS.length] }}>{alloc.weight}%</div>
                                    <button 
                                        onClick={() => removeAllocation(i)}
                                        style={{ background: "transparent", border: "none", color: "#fb7185", cursor: "pointer", padding: 4 }}
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </DesktopWindow>
    );
}

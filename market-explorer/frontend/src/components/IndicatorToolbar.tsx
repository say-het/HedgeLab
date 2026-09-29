interface IndicatorToolbarProps {
    indicators: {
        label: string;
        active: boolean;
        onToggle: () => void;
    }[];
}

export function IndicatorToolbar({ indicators }: IndicatorToolbarProps) {
    return (
        <div className="indicator-bar">
            {indicators.map((indicator) => (
                <button
                    key={indicator.label}
                    className={`indicator-pill ${indicator.active ? "active" : ""}`}
                    onClick={indicator.onToggle}
                >
                    {indicator.active ? "Hide" : "Show"} {indicator.label}
                </button>
            ))}
        </div>
    );
}

interface MetricCardProps {
    label: string;
    value: string;
    accent?: boolean;
}

export function MetricCard({
    label,
    value,
    accent = false
}: MetricCardProps) {
    return (
        <div className={accent ? "metric-card metric-card-accent" : "metric-card"}>
            <div className="metric-label">{label}</div>
            <div className="metric-value">{value}</div>
        </div>
    );
}

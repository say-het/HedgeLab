export function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="module-placeholder">
      <div className="module-kicker">Planned capability</div>
      <h2>{title} is on the HedgeLab map.</h2>
      <p>
        The navigation is intentionally ahead of implementation. This surface will become active when its domain concepts and verification workflow mature.
      </p>
      <div className="module-roadmap">
        <span className="roadmap-chip">Domain model</span>
        <span className="roadmap-chip">Financial concepts</span>
        <span className="roadmap-chip">Calculation engine</span>
        <span className="roadmap-chip">API contract</span>
        <span className="roadmap-chip">Interactive workspace</span>
      </div>
    </div>
  );
}

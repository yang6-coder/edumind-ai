export interface StatCardProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  color: string;
  hint?: string;
}

export function StatCard({ label, value, icon, color, hint }: StatCardProps) {
  return (
    <div className="stat-card">
      <div
        className="stat-icon"
        style={{ background: `color-mix(in srgb, ${color} 16%, transparent)`, color }}
      >
        {icon}
      </div>
      <div style={{ minWidth: 0 }}>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {hint ? <div className="stat-hint">{hint}</div> : null}
      </div>
    </div>
  );
}

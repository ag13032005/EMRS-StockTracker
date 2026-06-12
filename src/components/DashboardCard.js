'use client';

export default function DashboardCard({ icon, title, value, subtitle, color }) {
  const accentClass = color ? `accent-${color}` : '';

  return (
    <div className={`stat-card card-lift ${accentClass}`}>
      <div className="stat-card-icon">{icon}</div>
      <div className="stat-card-value">{value}</div>
      <div className="stat-card-title">{title}</div>
      {subtitle && <div className="stat-card-subtitle">{subtitle}</div>}
    </div>
  );
}

function StatCard({ title, value, subtitle, accent = 'indigo' }) {
  return (
    <div className={`stat-card accent-${accent}`}>
      <div className="stat-title">{title}</div>
      <div className="stat-value">{value}</div>
      {subtitle && <div className="stat-subtitle">{subtitle}</div>}
    </div>
  );
}

export default StatCard;

export function StatCard({ label, value, helper, styleClass }) {
  return (
    <article className={`stat-card ${styleClass ? `stat-card-${styleClass}` : ""}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      {helper && <small>{helper}</small>}
    </article>
  );
}

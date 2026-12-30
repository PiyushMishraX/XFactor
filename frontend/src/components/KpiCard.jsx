export default function KpiCard({ label, value, hint, tone = '', icon = null, iconTone = '' }) {
  const badgeTone = iconTone || tone || 'orange'
  return (
    <div className={`kpi ${tone ? `kpi--${tone}` : ''}`}>
      <div className="kpi__top">
        {icon && <span className={`kpi__icon kpi__icon--${badgeTone}`}>{icon}</span>}
        <div className="kpi__body">
          <span className="kpi__label">{label}</span>
          <strong className="kpi__value">{value}</strong>
        </div>
      </div>
      {hint && <span className="kpi__hint">{hint}</span>}
    </div>
  )
}

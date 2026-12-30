export function LoadingState({ label = 'Loading recorded data…' }) {
  return (
    <div className="skeleton-page" role="status" aria-label={label}>
      <div className="skeleton-header">
        <div className="skeleton-bar skeleton-bar--title skeleton-shimmer" />
        <div className="skeleton-bar skeleton-bar--sub skeleton-shimmer" />
      </div>
      <div className="skeleton-kpis">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton-card skeleton-shimmer" />
        ))}
      </div>
      <div className="skeleton-panel skeleton-shimmer" />
      <div className="skeleton-rows">
        <div className="skeleton-line skeleton-shimmer" />
        <div className="skeleton-line skeleton-line--short skeleton-shimmer" />
        <div className="skeleton-line skeleton-shimmer" />
      </div>
      <span className="sr-only">{label}</span>
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state-panel state-panel--error" role="alert">
      <div>
        <strong>Could not load this view.</strong>
        <p>{message}</p>
      </div>
      {onRetry && (
        <button type="button" className="button" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  )
}

export function EmptyState({ title, children, action }) {
  return (
    <div className="state-panel state-panel--empty">
      <div>
        <strong>{title}</strong>
        {children && <p>{children}</p>}
      </div>
      {action}
    </div>
  )
}

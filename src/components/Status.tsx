import { useStore } from '../store'

export function Loading() {
  return <p className="loading muted" role="status">Loading…</p>
}

/** Shows the last failed load or save. */
export function ErrorBanner() {
  const { error, clearError } = useStore()
  if (!error) return null
  return (
    <p className="note note-error error-banner" role="alert">
      {error}
      <button type="button" className="icon-btn" aria-label="Dismiss" onClick={clearError}>×</button>
    </p>
  )
}

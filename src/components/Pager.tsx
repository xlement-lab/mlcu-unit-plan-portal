/** "1–10 of 84" with previous and next buttons. Pages count from 0. */
export function Pager({ page, pageSize, total, onChange }: { page: number; pageSize: number; total: number; onChange: (page: number) => void }) {
  if (total <= pageSize) return null
  return (
    <nav className="pager" aria-label="Pages">
      <span className="muted small">{page * pageSize + 1}–{Math.min(total, (page + 1) * pageSize)} of {total}</span>
      <button type="button" className="btn btn-sm" disabled={page === 0} onClick={() => onChange(page - 1)}>Previous</button>
      <button type="button" className="btn btn-sm" disabled={(page + 1) * pageSize >= total} onClick={() => onChange(page + 1)}>Next</button>
    </nav>
  )
}

import { STATUS_LABELS } from '../constants'
import type { PlanStatus } from '../types'

export function StatusBadge({ status, published }: { status: PlanStatus; published?: boolean }) {
  return (
    <>
      <span className={`status status-${status}`}>{STATUS_LABELS[status]}</span>
      {published && <span className="status status-published">Published</span>}
    </>
  )
}

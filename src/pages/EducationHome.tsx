import { useState } from 'react'
import { PlansTable } from '../components/PlansTable'
import { STATUS_LABELS } from '../constants'
import { useStore } from '../store'
import type { PlanStatus } from '../types'

const TABS: PlanStatus[] = ['submitted', 'reverted', 'accepted']

export function EducationHome() {
  const { submittedPlans: plans } = useStore()
  const [tab, setTab] = useState<PlanStatus>('submitted')
  const shown = plans
    .filter((p) => p.status === tab)
    .sort((a, b) => (b.submittedAt ?? '').localeCompare(a.submittedAt ?? ''))

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Review queue</h1>
          <p className="muted">Open a plan to accept it or send it back for changes.</p>
        </div>
      </div>
      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={`tab ${tab === t ? 'on' : ''}`} onClick={() => setTab(t)}>
            {STATUS_LABELS[t]} <span className="count">{plans.filter((p) => p.status === t).length}</span>
          </button>
        ))}
      </div>
      <PlansTable plans={shown} actionLabel={tab === 'submitted' ? 'Review' : 'View'} />
    </>
  )
}

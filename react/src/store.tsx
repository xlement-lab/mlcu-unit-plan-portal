import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { DEFAULT_CATALOG, MOCK_PLANS } from './mockData'
import type { Catalog, PlanStatus, UnitPlan, User } from './types'

// In-memory stand-in for the Express API. Persisted to localStorage so a
// reviewer can click through the flow without losing state on refresh.

const STORAGE_KEY = 'unit-plan-dummy-v2'

interface Saved {
  user: User | null
  plans: UnitPlan[]
  catalog: Catalog
}

const fresh = (user: User | null = null): Saved => ({ user, plans: MOCK_PLANS, catalog: DEFAULT_CATALOG })

function load(): Saved {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as Saved
  } catch {
    // ignore and fall back to mock data
  }
  return fresh()
}

interface Store {
  user: User | null
  plans: UnitPlan[]
  catalog: Catalog
  login: (user: User) => void
  logout: () => void
  savePlan: (plan: UnitPlan) => void
  deletePlan: (id: string) => void
  changeStatus: (id: string, status: PlanStatus, note?: string) => void
  setPublished: (id: string, published: boolean) => void
  updateCatalog: (fn: (catalog: Catalog) => Catalog) => void
  resetDemo: () => void
}

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Saved>(load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // storage unavailable; keep working in memory
    }
  }, [state])

  const mapPlan = (id: string, fn: (p: UnitPlan) => UnitPlan) =>
    setState((s) => ({ ...s, plans: s.plans.map((p) => (p.id === id ? fn(p) : p)) }))

  const store: Store = {
    ...state,
    login: (user) => setState((s) => ({ ...s, user })),
    logout: () => setState((s) => ({ ...s, user: null })),
    savePlan: (plan) =>
      setState((s) => {
        const updated = { ...plan, updatedAt: new Date().toISOString() }
        const exists = s.plans.some((p) => p.id === plan.id)
        return {
          ...s,
          plans: exists
            ? s.plans.map((p) => (p.id === plan.id ? updated : p))
            : [updated, ...s.plans],
        }
      }),
    deletePlan: (id) => setState((s) => ({ ...s, plans: s.plans.filter((p) => p.id !== id) })),
    changeStatus: (id, status, note) => {
      const now = new Date().toISOString()
      const by = state.user?.name ?? 'Unknown'
      mapPlan(id, (p) => {
        const reviewed = status === 'accepted' || status === 'reverted'
        return {
          ...p,
          status,
          updatedAt: now,
          // Re-queueing an accepted plan keeps the faculty's original submission date.
          submittedAt: status === 'submitted' && p.status !== 'accepted' ? now : p.submittedAt,
          reviewedAt: reviewed ? now : p.reviewedAt,
          reviewNote: reviewed ? note : p.reviewNote,
          // Only accepted plans may stay public.
          publishedAt: status === 'accepted' ? p.publishedAt : undefined,
          history: [...p.history, { at: now, by, status, note }],
        }
      })
    },
    setPublished: (id, published) =>
      mapPlan(id, (p) =>
        p.status === 'accepted' ? { ...p, publishedAt: published ? new Date().toISOString() : undefined } : p,
      ),
    updateCatalog: (fn) => setState((s) => ({ ...s, catalog: fn(s.catalog) })),
    resetDemo: () => setState(fresh(state.user)),
  }

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}

export function useStore() {
  const store = useContext(StoreContext)
  if (!store) throw new Error('useStore must be used inside StoreProvider')
  return store
}

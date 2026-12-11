import { onAuthStateChanged } from 'firebase/auth'
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  onSnapshot,
  query,
  runTransaction,
  setDoc,
  where,
  type FirestoreError,
  type QueryConstraint,
} from 'firebase/firestore'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { UNIVERSITY_DOMAIN } from './constants'
import { auth, db } from './firebase'
import { DEFAULT_CATALOG } from './planDefaults'
import { toPublished } from './publish'
import { isManager } from './utils'
import { accountErrorMessage, closeSession, openGoogleSignIn, resolveUser, signInErrorMessage } from './session'
import type { Catalog, HistoryEntry, PlanStatus, Role, UnitPlan, User } from './types'

// All data access goes through here. firestore.rules decides what is allowed;
// the queries below must stay within what each role may read.

const canSeeSubmitted = (role: Role) => isManager(role) || role === 'overview'
const REVIEWABLE: PlanStatus[] = ['submitted', 'reverted', 'accepted']
const notAllowed = (email: string | null) =>
  `Unauthorized: ${email ?? 'this account'} is not a university account. Please sign in with your @${UNIVERSITY_DOMAIN} email.`

const planRef = (id: string) => doc(db, 'plans', id)
const publishedRef = (id: string) => doc(db, 'publishedPlans', id)
const catalogRef = doc(db, 'config', 'catalog')
const now = () => new Date().toISOString()

interface Store {
  user: User | null
  /** True while the sign-in state or the user's first data is still arriving. */
  loading: boolean
  /** Last failure to load or save, shown as a banner. */
  error: string
  clearError: () => void
  /** Plans the user wrote, including drafts. Every staff role can write plans. */
  myPlans: UnitPlan[]
  /** Everything submitted by anyone. Only loaded for Education, Portal Admin and Overview. */
  submittedPlans: UnitPlan[]
  catalog: Catalog
  signIn: () => Promise<User | null>
  signInError: string
  /** True while looking up what a newly signed-in account may do. */
  checkingAccount: boolean
  logout: () => void
  // Each of these resolves to false, and sets `error`, if the change was not saved.
  saveDraft: (plan: UnitPlan) => Promise<boolean>
  submitPlan: (plan: UnitPlan) => Promise<boolean>
  deletePlan: (id: string) => Promise<boolean>
  review: (id: string, status: PlanStatus, note?: string) => Promise<boolean>
  setPublished: (id: string, published: boolean) => Promise<boolean>
  updateCatalog: (fn: (catalog: Catalog) => Catalog) => Promise<boolean>
}

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  // undefined until Firebase has reported whether someone is signed in.
  const [user, setUser] = useState<User | null | undefined>(undefined)
  // null until the first load finishes.
  const [myPlans, setMyPlans] = useState<UnitPlan[] | null>(null)
  const [submittedPlans, setSubmittedPlans] = useState<UnitPlan[] | null>(null)
  const [catalog, setCatalog] = useState<Catalog | null>(null)
  const [error, setError] = useState('')
  const [signInError, setSignInError] = useState('')
  const [checkingAccount, setCheckingAccount] = useState(false)

  useEffect(() => {
    let latest = 0
    return onAuthStateChanged(auth, async (account) => {
      const turn = ++latest
      let found: User | null = null
      setCheckingAccount(!!account)
      if (account) {
        try {
          found = await resolveUser(account)
          if (!found) setSignInError(notAllowed(account.email))
        } catch (e) {
          console.error(e)
          setSignInError(accountErrorMessage(e))
        }
      }
      if (turn !== latest) return
      setCheckingAccount(false)
      setUser(found)
      if (account && !found) void closeSession()
    })
  }, [])

  const userId = user?.id
  const role = user?.role

  useEffect(() => {
    if (!userId || !role) return
    const failed = (e: FirestoreError) => {
      console.error(e)
      setError('Could not load the latest data. Refresh the page to try again.')
    }

    const stopCatalog = onSnapshot(
      catalogRef,
      (snap) => setCatalog(snap.exists() ? (snap.data() as Catalog) : DEFAULT_CATALOG),
      (e) => {
        setCatalog(DEFAULT_CATALOG)
        failed(e)
      },
    )
    const watchPlans = (filter: QueryConstraint, set: (plans: UnitPlan[]) => void) =>
      onSnapshot(
        query(collection(db, 'plans'), filter),
        (snap) => set(snap.docs.map((d) => d.data() as UnitPlan)),
        (e) => {
          set([])
          failed(e)
        },
      )
    const stopMine = role === 'viewer' ? undefined : watchPlans(where('facultyId', '==', userId), setMyPlans)
    const stopSubmitted = canSeeSubmitted(role) ? watchPlans(where('status', 'in', REVIEWABLE), setSubmittedPlans) : undefined

    return () => {
      stopCatalog()
      stopMine?.()
      stopSubmitted?.()
      setMyPlans(null)
      setSubmittedPlans(null)
      setCatalog(null)
      setError('')
    }
  }, [userId, role])

  const save = async (write: () => Promise<unknown>) => {
    setError('')
    try {
      await write()
      return true
    } catch (e) {
      console.error(e)
      setError('Your change was not saved. Check your connection and try again.')
      return false
    }
  }

  const entry = (status: PlanStatus, at: string, note?: string): HistoryEntry => ({
    at,
    by: user?.name ?? 'Unknown',
    status,
    ...(note && { note }),
  })

  const store: Store = {
    user: user ?? null,
    loading: user === undefined || (!!user && (!catalog || (user.role !== 'viewer' && !myPlans) || (canSeeSubmitted(user.role) && !submittedPlans))),
    error,
    clearError: () => setError(''),
    myPlans: myPlans ?? [],
    submittedPlans: submittedPlans ?? [],
    catalog: catalog ?? DEFAULT_CATALOG,
    signInError,
    checkingAccount,
    signIn: async () => {
      setSignInError('')
      try {
        const account = await openGoogleSignIn()
        // The listener above reports any problem with this lookup.
        return await resolveUser(account).catch(() => null)
      } catch (e) {
        console.error(e)
        setSignInError(signInErrorMessage(e))
        return null
      }
    },
    logout: () => {
      setSignInError('')
      void closeSession()
    },

    saveDraft: (plan) => save(() => setDoc(planRef(plan.id), { ...plan, updatedAt: now() })),
    submitPlan: (plan) =>
      save(() => {
        const at = now()
        return setDoc(planRef(plan.id), {
          ...plan,
          status: 'submitted',
          updatedAt: at,
          submittedAt: at,
          history: [...plan.history, entry('submitted', at)],
        })
      }),
    deletePlan: (id) => save(() => deleteDoc(planRef(id))),
    review: (id, status, note) =>
      save(() =>
        runTransaction(db, async (tx) => {
          const plan = (await tx.get(planRef(id))).data() as UnitPlan
          const at = now()
          tx.update(planRef(id), {
            status,
            updatedAt: at,
            history: [...plan.history, entry(status, at, note)],
            // Moving an accepted plan back to the queue keeps its previous review details.
            ...(status !== 'submitted' && { reviewedAt: at, reviewNote: note ?? deleteField() }),
            // Only accepted plans may stay published.
            ...(status !== 'accepted' && { publishedAt: deleteField() }),
          })
          if (status !== 'accepted') tx.delete(publishedRef(id))
        }),
      ),
    setPublished: (id, published) =>
      save(() =>
        runTransaction(db, async (tx) => {
          const plan = (await tx.get(planRef(id))).data() as UnitPlan
          const at = now()
          tx.update(planRef(id), { publishedAt: published ? at : deleteField() })
          if (published) tx.set(publishedRef(id), toPublished(plan, at))
          else tx.delete(publishedRef(id))
        }),
      ),
    updateCatalog: (fn) =>
      save(() =>
        runTransaction(db, async (tx) => {
          const snap = await tx.get(catalogRef)
          tx.set(catalogRef, fn(snap.exists() ? (snap.data() as Catalog) : DEFAULT_CATALOG))
        }),
      ),
  }

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}

export function useStore() {
  const store = useContext(StoreContext)
  if (!store) throw new Error('useStore must be used inside StoreProvider')
  return store
}

import { collection, limit, onSnapshot, orderBy, query } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { db } from './firebase'
import type { PublishedPlan, SignIn, StaffMember } from './types'

export const SIGN_INS_STEP = 200

/**
 * Live contents of a collection, read only while the calling page is open.
 * With `latestBy`, only the `count` most recent entries by that field.
 */
function useCollection<T>(name: string, idField: string, latestBy?: string, count = SIGN_INS_STEP) {
  const [items, setItems] = useState<T[] | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(
    () =>
      onSnapshot(
        latestBy
          ? query(collection(db, name), orderBy(latestBy, 'desc'), limit(count))
          : collection(db, name),
        (snap) => setItems(snap.docs.map((d) => ({ ...d.data(), [idField]: d.id }) as T)),
        (e) => {
          console.error(e)
          setFailed(true)
        },
      ),
    [name, idField, latestBy, count],
  )
  return { items: items ?? [], loading: !items && !failed, failed }
}

export const useStaff = () => useCollection<StaffMember>('staff', 'email')
export const usePublishedPlans = () => useCollection<PublishedPlan>('publishedPlans', 'id')
export const useRecentSignIns = (count: number) => useCollection<SignIn>('signIns', 'email', 'lastSignIn', count)

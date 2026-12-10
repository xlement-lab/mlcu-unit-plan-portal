import { collection, onSnapshot } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { db } from './firebase'
import type { PublishedPlan, StaffMember } from './types'

/** Live contents of a whole collection, read only while the calling page is open. */
function useCollection<T>(name: string, idField: string) {
  const [items, setItems] = useState<T[] | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(
    () =>
      onSnapshot(
        collection(db, name),
        (snap) => setItems(snap.docs.map((d) => ({ ...d.data(), [idField]: d.id }) as T)),
        (e) => {
          console.error(e)
          setFailed(true)
        },
      ),
    [name, idField],
  )
  return { items: items ?? [], loading: !items && !failed, failed }
}

export const useStaff = () => useCollection<StaffMember>('staff', 'email')
export const usePublishedPlans = () => useCollection<PublishedPlan>('publishedPlans', 'id')

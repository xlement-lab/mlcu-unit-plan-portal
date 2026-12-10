import { GoogleAuthProvider, signInWithPopup, signOut, type User as FirebaseUser } from 'firebase/auth'
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { UNIVERSITY_DOMAIN } from './constants'
import { auth, db } from './firebase'
import type { StaffMember, User } from './types'

/**
 * Works out who a Google account is: staff if on the staff list, otherwise a
 * viewer if it is a university account, otherwise nobody.
 */
export async function resolveUser(account: FirebaseUser): Promise<User | null> {
  const email = account.email?.toLowerCase()
  if (!email || !account.emailVerified) return null

  const staff = await getDoc(doc(db, 'staff', email))
  if (staff.exists()) {
    const { name, role } = staff.data() as Omit<StaffMember, 'email'>
    return { id: email, email, name, role }
  }
  if (!email.endsWith(`@${UNIVERSITY_DOMAIN}`)) return null
  const name = account.displayName ?? email
  recordSignIn(email, name)
  return { id: email, email, name, role: 'viewer' }
}

/** Adds the person to Education's "signed in" list, at most once a day per browser. */
function recordSignIn(email: string, name: string) {
  const key = `signed-in:${email}`
  const today = new Date().toDateString()
  if (localStorage.getItem(key) === today) return
  localStorage.setItem(key, today)
  // Not needed for browsing, so a failure must not stop the person signing in.
  setDoc(doc(db, 'signIns', email), { name, lastSignIn: serverTimestamp() }).catch((e) => {
    localStorage.removeItem(key)
    console.error(e)
  })
}

export async function openGoogleSignIn() {
  const provider = new GoogleAuthProvider()
  // Always show the account chooser: people often have a personal account signed in too.
  provider.setCustomParameters({ prompt: 'select_account' })
  return (await signInWithPopup(auth, provider)).user
}

export const closeSession = () => signOut(auth)

// Setup problems are explained in the console; visitors only see a short message.
const UNAVAILABLE = 'Sign-in is not available right now. Please try again later.'

/** A message to show, or '' when the person simply closed the Google window. */
export function signInErrorMessage(error: unknown): string {
  const code = (error as { code?: string }).code
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return ''
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in window. Allow pop-ups for this site and try again.'
    case 'auth/network-request-failed':
      return 'No connection. Check your internet and try again.'
    case 'auth/unauthorized-domain':
      console.error(`Add ${location.hostname} in Firebase under Authentication > Settings > Authorised domains.`)
      return UNAVAILABLE
    default:
      return 'Sign-in failed. Please try again.'
  }
}

/** Google accepted the person, but their role could not be read from Firestore. */
export function accountErrorMessage(error: unknown): string {
  if ((error as { code?: string }).code === 'permission-denied') {
    console.error('Firestore refused access. Check that firestore.rules has been published.')
    return UNAVAILABLE
  }
  console.error('Firestore could not be reached. Check the connection and that the database exists.')
  return 'Could not sign you in. Check your internet and try again.'
}

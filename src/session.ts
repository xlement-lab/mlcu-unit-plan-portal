import { GoogleAuthProvider, signInWithPopup, signOut, type User as FirebaseUser } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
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
  return { id: email, email, name: account.displayName ?? email, role: 'viewer' }
}

export async function openGoogleSignIn() {
  const provider = new GoogleAuthProvider()
  // Always show the account chooser: people often have a personal account signed in too.
  provider.setCustomParameters({ prompt: 'select_account' })
  return (await signInWithPopup(auth, provider)).user
}

export const closeSession = () => signOut(auth)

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
      return 'This web address is not allowed to use sign-in yet. Add it under Authorised domains in Firebase.'
    default:
      return 'Sign-in failed. Please try again.'
  }
}

/** Google accepted the person, but their role could not be read from Firestore. */
export function accountErrorMessage(error: unknown): string {
  return (error as { code?: string }).code === 'permission-denied'
    ? 'Google sign-in worked, but the database refused access. The security rules may not be published yet.'
    : 'Google sign-in worked, but the database could not be reached. Check your internet. If this is a new setup, check that the Firestore database has been created.'
}

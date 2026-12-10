// Fills the local emulator with sample accounts and plans. Run by `npm run dev:emulator`.
import { initializeTestEnvironment } from '@firebase/rules-unit-testing'
import { doc, setDoc } from 'firebase/firestore'
import { toPublished } from '../src/publish.ts'
import { MOCK_PLANS, STAFF } from './mockData.ts'

const ACCOUNTS = [
  ...STAFF,
  { name: 'Sample Student', email: 'student@mlcuniv.in' },
  { name: 'Outside Person', email: 'someone@gmail.com' },
]

// These then appear in the emulator's Google sign-in window.
for (const { name, email } of ACCOUNTS) {
  const idToken = JSON.stringify({ sub: email, email, email_verified: true, name })
  const res = await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=demo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      postBody: `id_token=${encodeURIComponent(idToken)}&providerId=google.com`,
      requestUri: 'http://localhost',
      returnSecureToken: true,
    }),
  })
  if (!res.ok) throw new Error(`Could not create ${email}: ${await res.text()}`)
}

const env = await initializeTestEnvironment({
  projectId: 'demo-unit-plan',
  firestore: { host: '127.0.0.1', port: 8080 },
})
await env.withSecurityRulesDisabled(async (context) => {
  const db = context.firestore()
  for (const { email, name, role } of STAFF) await setDoc(doc(db, 'staff', email), { name, role })
  for (const plan of MOCK_PLANS) {
    await setDoc(doc(db, 'plans', plan.id), plan)
    if (plan.publishedAt) await setDoc(doc(db, 'publishedPlans', plan.id), toPublished(plan, plan.publishedAt))
  }
})
await env.cleanup()
console.log('Sample data loaded.')
process.exit(0)

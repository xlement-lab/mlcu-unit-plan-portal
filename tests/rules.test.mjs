import { after, before, beforeEach, test } from 'node:test'
import { readFileSync } from 'node:fs'
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing'
import { collection, deleteDoc, deleteField, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where, writeBatch } from 'firebase/firestore'

const ok = assertSucceeds
const no = assertFails
let env

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-unit-plan-rules',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  })
})
after(() => env.cleanup())

const FAC = 'fac@mlcuniv.in'
const FAC2 = 'fac2@mlcuniv.in'
const EDU = 'edu@mlcuniv.in'
const OVR = 'ovr@mlcuniv.in'
const STUDENT = 'student@mlcuniv.in'

const as = (email, verified = true) =>
  env.authenticatedContext(email, { email, email_verified: verified }).firestore()
const anon = () => env.unauthenticatedContext().firestore()

const entry = (by, status) => ({ at: '2026-01-01', by, status })
const plan = (id, over = {}) => ({
  id, facultyId: FAC, facultyEmail: FAC, facultyName: 'Fac', title: 'Title', units: [], skills: {},
  status: 'draft', createdAt: 'x', updatedAt: 'x', history: [], ...over,
})
const sent = [entry('Fac', 'submitted')]
const done = [...sent, entry('Edu', 'accepted')]

beforeEach(async () => {
  await env.clearFirestore()
  await env.withSecurityRulesDisabled(async (c) => {
    const db = c.firestore()
    const put = (path, data) => setDoc(doc(db, path), data)
    await put(`staff/${FAC}`, { name: 'Fac', role: 'faculty' })
    await put(`staff/${FAC2}`, { name: 'Fac2', role: 'faculty' })
    await put(`staff/${EDU}`, { name: 'Edu', role: 'education' })
    await put(`staff/${OVR}`, { name: 'Ovr', role: 'overview' })
    await put('staff/outside@gmail.com', { name: 'Out', role: 'overview' })
    await put('config/catalog', { departments: [], semesters: [], levels: [] })
    await put('plans/draft', plan('draft'))
    await put('plans/sent', plan('sent', { status: 'submitted', history: sent }))
    await put('plans/back', plan('back', { status: 'reverted', reviewNote: 'fix', history: [...sent, entry('Edu', 'reverted')] }))
    await put('plans/acc', plan('acc', { status: 'accepted', history: done }))
    await put('plans/pub', plan('pub', { status: 'accepted', history: done, publishedAt: 'p' }))
    await put('publishedPlans/pub', { id: 'pub', title: 'Title', publishedAt: 'p' })
  })
})

const readPublished = (db) => getDocs(collection(db, 'publishedPlans'))

test('published plans need a verified university account', async () => {
  await ok(readPublished(as(STUDENT)))
  await ok(readPublished(as('Student@MLCUNIV.in')))
  await ok(readPublished(as('outside@gmail.com')))
  await no(readPublished(anon()))
  await no(readPublished(as(STUDENT, false)))
  for (const e of ['x@gmail.com', 'x@evil-mlcuniv.in', 'x@mlcuniv.in.evil.com', 'x@mlcunivxin', 'x@sub.mlcuniv.in']) {
    await no(readPublished(as(e)))
  }
})

test('students see nothing else', async () => {
  const db = as(STUDENT)
  for (const id of ['draft', 'sent', 'acc', 'pub']) await no(getDoc(doc(db, 'plans', id)))
  await no(getDocs(collection(db, 'staff')))
  await no(getDoc(doc(db, 'staff', FAC)))
  await ok(getDoc(doc(db, 'staff', STUDENT)))
  await no(setDoc(doc(db, 'staff', STUDENT), { name: 'Me', role: 'education' }))
  await no(setDoc(doc(db, 'plans/new'), plan('new', { facultyId: STUDENT, facultyEmail: STUDENT })))
  await ok(getDoc(doc(db, 'config/catalog')))
  await no(setDoc(doc(db, 'config/catalog'), { departments: [], semesters: [], levels: [] }))
  await no(setDoc(doc(db, 'publishedPlans/x'), { id: 'x', publishedAt: 'p' }))
})

test('who can list plans', async () => {
  const mine = (db, id) => getDocs(query(collection(db, 'plans'), where('facultyId', '==', id)))
  const submitted = (db) => getDocs(query(collection(db, 'plans'), where('status', 'in', ['submitted', 'reverted', 'accepted'])))
  await ok(mine(as(FAC), FAC))
  await no(mine(as(FAC2), FAC))
  await no(submitted(as(FAC)))
  await ok(submitted(as(EDU)))
  await ok(submitted(as(OVR)))
  await no(getDocs(collection(as(EDU), 'plans')))
  await no(getDoc(doc(as(EDU), 'plans/draft')))
  await no(submitted(anon()))
})

test('faculty create, edit, submit and delete only their own open plans', async () => {
  const db = as(FAC)
  await ok(setDoc(doc(db, 'plans/new'), plan('new')))
  await ok(setDoc(doc(db, 'plans/new2'), plan('new2', { status: 'submitted', history: sent })))
  await no(setDoc(doc(db, 'plans/n3'), plan('n3', { facultyId: FAC2, facultyEmail: FAC2 })))
  await no(setDoc(doc(db, 'plans/n4'), plan('n4', { status: 'accepted' })))
  await no(setDoc(doc(db, 'plans/n5'), plan('n5', { publishedAt: 'p' })))
  await no(setDoc(doc(db, 'plans/n6'), plan('n6', { facultyName: 'Someone else' })))

  await ok(updateDoc(doc(db, 'plans/draft'), { title: 'Better' }))
  await no(updateDoc(doc(as(FAC2), 'plans/draft'), { title: 'Mine now' }))
  await no(updateDoc(doc(db, 'plans/draft'), { status: 'accepted', history: [entry('Fac', 'accepted')] }))
  await no(updateDoc(doc(db, 'plans/draft'), { status: 'submitted' }))
  await no(updateDoc(doc(db, 'plans/draft'), { status: 'submitted', history: [entry('Edu', 'submitted')] }))
  await ok(updateDoc(doc(db, 'plans/draft'), { status: 'submitted', history: sent }))
  await no(updateDoc(doc(db, 'plans/draft'), { title: 'Too late' }))

  await no(updateDoc(doc(db, 'plans/back'), { reviewNote: 'looks great' }))
  await no(updateDoc(doc(db, 'plans/back'), { status: 'submitted', history: sent }))
  await no(updateDoc(doc(db, 'plans/acc'), { title: 'Changed' }))
  await no(deleteDoc(doc(db, 'plans/sent')))
  await no(deleteDoc(doc(as(FAC2), 'plans/back')))
  await ok(deleteDoc(doc(db, 'plans/back')))
})

test('only education reviews, without editing content', async () => {
  const accept = { status: 'accepted', reviewedAt: 'r', history: done }
  await no(updateDoc(doc(as(OVR), 'plans/sent'), { ...accept, history: [...sent, entry('Ovr', 'accepted')] }))
  await no(updateDoc(doc(as(FAC), 'plans/sent'), accept))
  await no(updateDoc(doc(as(EDU), 'plans/sent'), { ...accept, title: 'Edited' }))
  await no(updateDoc(doc(as(EDU), 'plans/sent'), { ...accept, history: [entry('Edu', 'accepted')] }))
  await ok(updateDoc(doc(as(EDU), 'plans/sent'), accept))
  await no(updateDoc(doc(as(EDU), 'plans/back'), accept))
  await no(deleteDoc(doc(as(EDU), 'plans/sent')))
})

test('the published copy always matches the plan', async () => {
  const db = as(EDU)
  const copy = { id: 'acc', title: 'Title', publishedAt: 'now' }
  const batch = (fn) => { const b = writeBatch(db); fn(b); return b.commit() }
  const at = (path) => doc(db, path)

  await no(updateDoc(at('plans/acc'), { publishedAt: 'now' }))
  await no(setDoc(at('publishedPlans/acc'), copy))
  await no(batch((b) => { b.update(at('plans/acc'), { publishedAt: 'now' }); b.set(at('publishedPlans/acc'), { ...copy, history: done }) }))
  await ok(batch((b) => { b.update(at('plans/acc'), { publishedAt: 'now' }); b.set(at('publishedPlans/acc'), copy) }))
  await no(batch((b) => { b.update(at('plans/sent'), { publishedAt: 'now' }); b.set(at('publishedPlans/sent'), { ...copy, id: 'sent' }) }))

  const withdraw = { status: 'reverted', publishedAt: deleteField(), history: [...done, entry('Edu', 'reverted')] }
  await no(updateDoc(at('plans/pub'), withdraw))
  await no(deleteDoc(at('publishedPlans/pub')))
  await ok(batch((b) => { b.update(at('plans/pub'), withdraw); b.delete(at('publishedPlans/pub')) }))
})

test('education manages staff but not itself', async () => {
  const db = as(EDU)
  await ok(setDoc(doc(db, 'staff/new@mlcuniv.in'), { name: 'New', role: 'faculty' }))
  await no(setDoc(doc(db, 'staff/New2@mlcuniv.in'), { name: 'New', role: 'faculty' }))
  await no(setDoc(doc(db, 'staff/n@mlcuniv.in'), { name: 'New', role: 'boss' }))
  await no(setDoc(doc(db, 'staff', EDU), { name: 'Edu', role: 'overview' }))
  await no(deleteDoc(doc(db, 'staff', EDU)))
  await ok(deleteDoc(doc(db, 'staff', FAC2)))
  await ok(getDocs(collection(as(OVR), 'staff')))
  for (const e of [FAC, OVR]) await no(setDoc(doc(as(e), 'staff', e), { name: 'X', role: 'education' }))
})

test('sign-ins: people record only themselves, only education reads them', async () => {
  const me = (email, name) => env.authenticatedContext(email, { email, email_verified: true, name }).firestore()
  const entryFor = (name) => ({ name, lastSignIn: serverTimestamp() })
  const db = me(STUDENT, 'Stu')
  await ok(setDoc(doc(db, 'signIns', STUDENT), entryFor('Stu')))
  await ok(setDoc(doc(db, 'signIns', STUDENT), entryFor('Stu')))
  await no(setDoc(doc(db, 'signIns', STUDENT), entryFor('The Dean')))
  await no(setDoc(doc(db, 'signIns', STUDENT), { ...entryFor('Stu'), role: 'education' }))
  await no(setDoc(doc(db, 'signIns', STUDENT), { name: 'Stu', lastSignIn: new Date(0) }))
  await no(setDoc(doc(db, 'signIns', 'other@mlcuniv.in'), entryFor('Stu')))
  await no(setDoc(doc(me('x@gmail.com', 'X'), 'signIns/x@gmail.com'), entryFor('X')))
  for (const reader of [db, as(FAC), as(OVR), anon()]) await no(getDocs(collection(reader, 'signIns')))
  await no(deleteDoc(doc(db, 'signIns', STUDENT)))
  await ok(getDocs(collection(as(EDU), 'signIns')))
  await ok(deleteDoc(doc(as(EDU), 'signIns', STUDENT)))
})

test('education and overview can write plans too', async () => {
  for (const [email, name] of [[EDU, 'Edu'], [OVR, 'Ovr']]) {
    const db = as(email)
    const id = `by-${name}`
    const mine = (over) => plan(id, { facultyId: email, facultyEmail: email, facultyName: name, ...over })
    await ok(setDoc(doc(db, 'plans', id), mine()))
    await ok(getDocs(query(collection(db, 'plans'), where('facultyId', '==', email))))
    await no(getDoc(doc(as(email === EDU ? OVR : EDU), 'plans', id)))
    await no(setDoc(doc(db, 'plans/forged'), plan('forged')))
    await no(updateDoc(doc(db, 'plans', id), { status: 'accepted', history: [entry(name, 'accepted')] }))
    await ok(setDoc(doc(db, 'plans', id), mine({ status: 'submitted', history: [entry(name, 'submitted')] })))
    await no(updateDoc(doc(db, 'plans/draft'), { title: 'Not mine' }))

    // Education may accept its own plan; Overview may not.
    const accept = { status: 'accepted', history: [entry(name, 'submitted'), entry(name, 'accepted')] }
    await (email === EDU ? ok : no)(updateDoc(doc(db, 'plans', id), accept))
  }
})

test('portal admin does what education does, and the admin role is never set from the app', async () => {
  const ADM = 'adm@mlcuniv.in'
  const ADM2 = 'adm2@mlcuniv.in'
  await env.withSecurityRulesDisabled(async (c) => {
    for (const e of [ADM, ADM2]) await setDoc(doc(c.firestore(), 'staff', e), { name: 'Adm', role: 'admin' })
  })
  const db = as(ADM)
  await ok(getDocs(query(collection(db, 'plans'), where('status', 'in', ['submitted', 'reverted', 'accepted']))))
  await no(getDoc(doc(db, 'plans/draft')))
  await ok(getDocs(collection(db, 'signIns')))
  await ok(setDoc(doc(db, 'config/catalog'), { departments: [], semesters: [], levels: [] }))
  await ok(updateDoc(doc(db, 'plans/sent'), { status: 'accepted', reviewedAt: 'r', history: [...sent, entry('Adm', 'accepted')] }))
  const b = writeBatch(db)
  b.update(doc(db, 'plans/acc'), { publishedAt: 'now' })
  b.set(doc(db, 'publishedPlans/acc'), { id: 'acc', title: 'Title', publishedAt: 'now' })
  await ok(b.commit())

  const edu = as(EDU)
  await no(setDoc(doc(edu, 'staff/new@mlcuniv.in'), { name: 'N', role: 'admin' }))
  await no(setDoc(doc(edu, 'staff', FAC), { name: 'Fac', role: 'admin' }))
  await no(setDoc(doc(edu, 'staff', ADM), { name: 'Adm', role: 'faculty' }))
  await no(deleteDoc(doc(edu, 'staff', ADM)))
  await no(setDoc(doc(db, 'staff', ADM), { name: 'Adm', role: 'faculty' }))
  await no(deleteDoc(doc(db, 'staff', ADM)))
  await no(setDoc(doc(db, 'staff', FAC), { name: 'Fac', role: 'admin' }))
  await no(setDoc(doc(db, 'staff/new@mlcuniv.in'), { name: 'N', role: 'admin' }))
  await no(setDoc(doc(db, 'staff', ADM2), { name: 'Adm', role: 'faculty' }))
  await no(deleteDoc(doc(db, 'staff', ADM2)))
  await ok(setDoc(doc(db, 'staff', EDU), { name: 'Edu', role: 'faculty' }))
  await ok(deleteDoc(doc(db, 'staff', FAC2)))
})

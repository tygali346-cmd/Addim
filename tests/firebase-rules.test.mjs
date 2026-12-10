import { after, before, beforeEach, test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { collection, doc, getDoc, getDocs, limit, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore';
import { ref, uploadString } from 'firebase/storage';

const projectId = 'demo-addim';
let env;
before(async () => {
  // Safety guard: this test suite is only valid with local emulators and synthetic records.
  if (!/^127\.0\.0\.1:\d+$/.test(process.env.FIRESTORE_EMULATOR_HOST ?? '') ||
      !/^127\.0\.0\.1:\d+$/.test(process.env.FIREBASE_STORAGE_EMULATOR_HOST ?? '')) {
    throw new Error('Run through the local Firebase emulators for demo-addim.');
  }
  env = await initializeTestEnvironment({
    projectId,
    firestore: { rules: await readFile(new URL('../firestore.rules', import.meta.url), 'utf8') },
    storage: { rules: await readFile(new URL('../storage.rules', import.meta.url), 'utf8') },
  });
});
beforeEach(async () => {
  await env.clearFirestore();
});
after(async () => { await env?.cleanup(); });

const user = (uid, extra = {}) => env.authenticatedContext(uid, {
  email: `${uid}@example.test`,
  ...extra,
}).firestore();

const createProfile = (uid) => ({
  uid, email: `${uid}@example.test`, displayName: 'Sample volunteer', createdAt: serverTimestamp(),
});

test('owners can create and update only their standard profile fields', async () => {
  const alice = user('alice');
  const bob = user('bob');
  const own = doc(alice, 'users/alice');
  await assertSucceeds(setDoc(own, createProfile('alice')));
  await assertSucceeds(getDoc(own));
  await assertFails(getDoc(doc(bob, 'users/alice')));
  await assertFails(getDocs(collection(alice, 'users')));
  await assertSucceeds(updateDoc(own, { bio: 'Working on a volunteer project', updatedAt: serverTimestamp() }));
  await assertSucceeds(updateDoc(own, { xp: 30, badges: ['first_verify'], verifiedCount: 1 }));
  await assertFails(updateDoc(own, { role: 'member' }));
  await assertFails(updateDoc(own, { email: 'another@example.test' }));
  await assertFails(setDoc(doc(bob, 'users/bob'), { ...createProfile('bob'), is2FAEnabled: true }));
});

test('only trusted moderation claims allow status transitions of private suggestions', async () => {
  const owner = user('alice'), other = user('bob'), moderator = user('reviewer', { admin: true });
  const path = 'suggested_locations/venue';
  await assertSucceeds(setDoc(doc(owner, path), {
    name: 'Test library', addr: 'Test street', features: ['rampa'],
    suggestedBy: 'alice', status: 'pending', createdAt: serverTimestamp(),
  }));
  await assertSucceeds(getDoc(doc(owner, path)));
  await assertFails(getDoc(doc(other, path)));
  await assertFails(updateDoc(doc(owner, path), { status: 'approved' }));
  await assertSucceeds(updateDoc(doc(moderator, path), { status: 'approved' }));
  await assertFails(updateDoc(doc(moderator, path), { name: 'Changed without provenance' }));
});

test('private feedback is owner-queryable and its author and creation time are immutable', async () => {
  const alice = user('alice'), bob = user('bob');
  const path = 'app_feedback/sample';
  await assertSucceeds(setDoc(doc(alice, path), {
    userId: 'alice', userName: 'Sample volunteer', type: 'positive',
    comment: 'A synthetic note', createdAt: serverTimestamp(),
  }));
  await assertSucceeds(getDocs(query(collection(alice, 'app_feedback'), where('userId', '==', 'alice'), limit(30))));
  await assertFails(getDocs(query(collection(alice, 'app_feedback'), limit(10))));
  await assertFails(getDoc(doc(bob, path)));
  await assertSucceeds(updateDoc(doc(alice, path), { comment: 'Edited synthetic note' }));
  await assertFails(updateDoc(doc(alice, path), { createdAt: serverTimestamp() }));
});

test('signed-in location reviews are bounded and ownership and score constraints persist', async () => {
  const alice = user('alice'), bob = user('bob'), guest = env.unauthenticatedContext().firestore();
  const path = 'location_reviews/review';
  await assertSucceeds(setDoc(doc(alice, path), {
    userId: 'alice', userName: 'Sample reviewer', locationId: 1, rating: 4,
    comment: 'Synthetic observation', createdAt: serverTimestamp(),
  }));
  await assertSucceeds(getDocs(query(collection(bob, 'location_reviews'), limit(100))));
  await assertFails(getDocs(query(collection(guest, 'location_reviews'), limit(100))));
  await assertFails(getDocs(collection(bob, 'location_reviews')));
  await assertFails(updateDoc(doc(bob, path), { rating: 5 }));
  await assertFails(updateDoc(doc(alice, path), { rating: 7 }));
  await assertSucceeds(updateDoc(doc(alice, path), { rating: 5 }));
});

test('Storage denies all uploads while the product has no uploader', async () => {
  const storage = env.authenticatedContext('alice').storage('gs://demo-addim.appspot.com');
  await assertFails(uploadString(ref(storage, 'test/sample.txt'), 'Synthetic sample'));
});

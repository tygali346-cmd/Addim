import { getFirestore } from 'firebase/firestore';
import { app, firestoreDatabaseId } from './firebase';

// Guests can browse the prototype map without downloading the database SDK.
export const db = getFirestore(app, firestoreDatabaseId);
export { addDoc, collection, doc, getDoc, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore';

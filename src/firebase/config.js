import { initializeApp } from 'firebase/app'
import { 
  getAuth, 
  setPersistence, 
  browserLocalPersistence
} from 'firebase/auth'

import { 
  getFirestore, 
  enableIndexedDbPersistence
} from 'firebase/firestore'

import { getStorage } from 'firebase/storage'
import { getAnalytics, isSupported } from 'firebase/analytics'

// CONFIG
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
}

// INIT APP
const app = initializeApp(firebaseConfig)

// AUTH
export const auth = getAuth(app)

// FIX: persistence properly handled
setPersistence(auth, browserLocalPersistence).catch((err) => {
  console.warn('Auth persistence error:', err)
})

// FIRESTORE
export const db = getFirestore(app)

// FIX: offline mode safe
if (import.meta.env.MODE === 'production') {
  enableIndexedDbPersistence(db).catch((err) => {
    if (err.code === 'failed-precondition') {
      console.warn('Firestore persistence blocked (multiple tabs open)')
    }
  })
}

// STORAGE
export const storage = getStorage(app)

// ANALYTICS
export let analytics = null
if (import.meta.env.MODE === 'production') {
  isSupported().then((yes) => {
    if (yes) analytics = getAnalytics(app)
  })
}

// ERROR HANDLER
export const getErrorMessage = (errorCode) => {
  const errors = {
    'auth/email-already-in-use': 'Email already exists',
    'auth/weak-password': 'Password must be at least 6 characters',
    'auth/invalid-email': 'Invalid email address',
    'auth/user-not-found': 'User not found',
    'auth/wrong-password': 'Wrong password'
  }

  return errors[errorCode] || 'Something went wrong'
}
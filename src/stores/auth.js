import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { auth, db, getErrorMessage } from '@/firebase/config'

import {
  signInWithEmailAndPassword,
  signOut,
  createUserWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
  onAuthStateChanged
} from 'firebase/auth'

import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { useToast } from 'vue-toastification'

export const useAuthStore = defineStore('auth', () => {
  const toast = useToast()

  const user = ref(null)
  const userData = ref(null)
  const loading = ref(false)
  const initialized = ref(false)

  // ✅ FIX: Single promise stored so initAuth() never creates duplicate listeners
  let _initPromise = null

  // AUTH STATE
  const isAuthenticated = computed(() => !!user.value)
  const isAdmin = computed(() => userData.value?.role === 'admin')

  const userName = computed(() =>
    user.value?.displayName ||
    userData.value?.name ||
    user.value?.email ||
    'User'
  )

  // ✅ FIX: initAuth only runs ONCE, subsequent calls return the same promise
  const initAuth = () => {
    if (_initPromise) return _initPromise

    _initPromise = new Promise((resolve) => {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        try {
          user.value = firebaseUser

          if (firebaseUser) {
            await fetchUserData(firebaseUser.uid)
            await updateLastLogin(firebaseUser.uid)
          } else {
            userData.value = null
          }
        } catch (err) {
          console.error('Auth init error:', err)
        } finally {
          initialized.value = true
          resolve(firebaseUser)
        }
      })

      // Store unsubscribe for cleanup if needed
      auth._unsubscribeAuthListener = unsubscribe
    })

    return _initPromise
  }

  // FETCH USER DATA
  const fetchUserData = async (uid) => {
    try {
      const snap = await getDoc(doc(db, 'users', uid))

      if (snap.exists()) {
        userData.value = snap.data()
      } else {
        await createUserDocument(uid)
      }
    } catch (error) {
      console.error('User load error:', error)
      userData.value = null
      toast.error('Failed to load user data')
    }
  }

  // CREATE USER DOCUMENT
  const createUserDocument = async (uid, extra = {}) => {
    const currentUser = auth.currentUser

    if (!currentUser) return

    const data = {
      uid,
      email: currentUser.email || '',
      name: currentUser.displayName || '',
      role: 'user',
      createdAt: serverTimestamp(),
      lastLogin: serverTimestamp(),
      ...extra
    }

    await setDoc(doc(db, 'users', uid), data)
    userData.value = data
  }

  // UPDATE LAST LOGIN
  const updateLastLogin = async (uid) => {
    try {
      await setDoc(
        doc(db, 'users', uid),
        { lastLogin: serverTimestamp() },
        { merge: true }
      )
    } catch (err) {
      console.warn('Last login update failed:', err)
    }
  }

  // LOGIN
  const login = async (email, password) => {
    loading.value = true
    try {
      const res = await signInWithEmailAndPassword(auth, email, password)

      await fetchUserData(res.user.uid)

      toast.success('Login successful')
      return { success: true }
    } catch (error) {
      const msg = getErrorMessage(error.code)
      toast.error(msg)
      return { success: false, error: msg }
    } finally {
      loading.value = false
    }
  }

  // REGISTER
  const register = async (email, password, name) => {
    loading.value = true
    try {
      const res = await createUserWithEmailAndPassword(auth, email, password)

      await updateProfile(res.user, { displayName: name })

      await createUserDocument(res.user.uid, { name })

      toast.success('Account created successfully')
      return { success: true }
    } catch (error) {
      const msg = getErrorMessage(error.code)
      toast.error(msg)
      return { success: false, error: msg }
    } finally {
      loading.value = false
    }
  }

  // LOGOUT
  const logout = async () => {
    loading.value = true
    try {
      await signOut(auth)

      user.value = null
      userData.value = null

      // ✅ FIX: Reset _initPromise on logout so next login re-initializes cleanly
      _initPromise = null
      initialized.value = false

      toast.info('Logged out')
      return { success: true }
    } catch (error) {
      toast.error('Logout failed')
      return { success: false }
    } finally {
      loading.value = false
    }
  }

  // RESET PASSWORD
  const resetPassword = async (email) => {
    try {
      await sendPasswordResetEmail(auth, email)
      toast.success('Password reset email sent')
      return { success: true }
    } catch (error) {
      toast.error(getErrorMessage(error.code))
      return { success: false }
    }
  }

  return {
    user,
    userData,
    loading,
    initialized,

    isAuthenticated,
    isAdmin,
    userName,

    initAuth,
    login,
    register,
    logout,
    resetPassword
  }
})
// src/main.js
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import Toast from 'vue-toastification'
import 'vue-toastification/dist/index.css'
import './assets/styles/main.css'

// ==================== TOAST CONFIGURATION ====================
const toastOptions = {
  position: 'top-right',
  timeout: 5000,
  closeOnClick: true,
  pauseOnFocusLoss: true,
  pauseOnHover: true,
  draggable: true,
  draggablePercent: 0.6,
  showCloseButtonOnHover: false,
  hideProgressBar: false,
  closeButton: 'button',
  icon: true,
  rtl: false,
  transition: 'Vue-Toastification__fade',
  maxToasts: 5,
  newestOnTop: true
}

// ==================== CREATE APP ====================
const app = createApp(App)
const pinia = createPinia()

// ==================== PLUGINS ====================
app.use(pinia)
app.use(router)
app.use(Toast, toastOptions)

// ==================== GLOBAL ERROR HANDLER ====================
app.config.errorHandler = (err, instance, info) => {
  console.error('Global error:', err)
  console.error('Error info:', info)
  
  // You can send error to your error tracking service here
  // Example: Sentry.captureException(err)
}

// ==================== MOUNT APP ====================
app.mount('#app')

// ==================== CONSOLE LOGS (Development only) ====================
if (import.meta.env.DEV) {
  console.log('🚀 App running in development mode')
  console.log('📦 Firebase config:', import.meta.env.VITE_FIREBASE_PROJECT_ID ? '✅ Loaded' : '❌ Missing')
}
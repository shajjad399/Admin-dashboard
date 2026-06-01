<template>
  <div class="settings-container">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h1 class="page-title">সেটিংস</h1>
        <p class="page-subtitle">আপনার অ্যাকাউন্ট ও অ্যাপ্লিকেশন সেটিংস ম্যানেজ করুন</p>
      </div>
    </div>

    <!-- Settings Layout -->
    <div class="settings-layout">
      <!-- Sidebar Navigation -->
      <div class="settings-sidebar">
        <div class="settings-nav">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            class="settings-nav-item"
            :class="{ active: activeTab === tab.id }"
            @click="activeTab = tab.id"
          >
            <component :is="tab.icon" :size="20" />
            <span>{{ tab.label }}</span>
            <div v-if="tab.badge" class="nav-badge">{{ tab.badge }}</div>
          </button>
        </div>
      </div>

      <!-- Settings Content -->
      <div class="settings-content">
        <!-- Profile Settings -->
        <div v-if="activeTab === 'profile'" class="settings-section">
          <h2 class="section-title">প্রোফাইল সেটিংস</h2>
          <p class="section-description">আপনার ব্যক্তিগত তথ্য আপডেট করুন</p>

          <form @submit.prevent="updateProfile" class="settings-form">
            <!-- Avatar Upload -->
            <div class="form-group">
              <label class="form-label">প্রোফাইল ছবি</label>
              <div class="avatar-upload">
                <div class="avatar-preview">
                  <img :src="avatarPreview" :alt="formData.name">
                  <div class="avatar-overlay" @click="triggerFileUpload">
                    <Camera :size="24" />
                    <span>ছবি পরিবর্তন করুন</span>
                  </div>
                </div>
                <input
                  ref="fileInput"
                  type="file"
                  accept="image/*"
                  style="display: none"
                  @change="handleImageUpload"
                >
              </div>
            </div>

            <!-- Name -->
            <div class="form-group">
              <label class="form-label">পূর্ণ নাম</label>
              <input
                v-model="formData.name"
                type="text"
                class="form-input"
                placeholder="আপনার নাম লিখুন"
                required
              >
            </div>

            <!-- Email -->
            <div class="form-group">
              <label class="form-label">ইমেইল ঠিকানা</label>
              <input
                v-model="formData.email"
                type="email"
                class="form-input"
                placeholder="আপনার ইমেইল লিখুন"
                required
                :disabled="true"
              >
              <p class="form-hint">ইমেইল পরিবর্তন করতে অ্যাডমিনকে যোগাযোগ করুন</p>
            </div>

            <!-- Phone -->
            <div class="form-group">
              <label class="form-label">ফোন নম্বর</label>
              <input
                v-model="formData.phone"
                type="tel"
                class="form-input"
                placeholder="+880 1XXX XXXXXX"
              >
            </div>

            <!-- Bio -->
            <div class="form-group">
              <label class="form-label">বায়ো</label>
              <textarea
                v-model="formData.bio"
                class="form-textarea"
                rows="4"
                placeholder="নিজের সম্পর্কে কিছু লিখুন..."
              ></textarea>
            </div>

            <!-- Save Button -->
            <div class="form-actions">
              <button type="submit" class="btn-primary" :disabled="saving">
                <Loader2 v-if="saving" :size="18" class="spinner" />
                <span>{{ saving ? 'সেভ হচ্ছে...' : 'পরিবর্তন সেভ করুন' }}</span>
              </button>
            </div>
          </form>
        </div>

        <!-- Security Settings -->
        <div v-if="activeTab === 'security'" class="settings-section">
          <h2 class="section-title">নিরাপত্তা সেটিংস</h2>
          <p class="section-description">আপনার অ্যাকাউন্টের নিরাপত্তা পরিচালনা করুন</p>

          <!-- Change Password -->
          <div class="security-card">
            <div class="card-header">
              <Lock :size="24" class="card-icon" />
              <div>
                <h3>পাসওয়ার্ড পরিবর্তন করুন</h3>
                <p>নিরাপত্তার জন্য নিয়মিত পাসওয়ার্ড পরিবর্তন করুন</p>
              </div>
            </div>

            <form @submit.prevent="changePassword" class="password-form">
              <div class="form-group">
                <label class="form-label">বর্তমান পাসওয়ার্ড</label>
                <input
                  v-model="passwordData.currentPassword"
                  :type="showCurrentPassword ? 'text' : 'password'"
                  class="form-input"
                  required
                >
                <button
                  type="button"
                  class="password-toggle"
                  @click="showCurrentPassword = !showCurrentPassword"
                >
                  <Eye v-if="!showCurrentPassword" :size="18" />
                  <EyeOff v-else :size="18" />
                </button>
              </div>

              <div class="form-group">
                <label class="form-label">নতুন পাসওয়ার্ড</label>
                <input
                  v-model="passwordData.newPassword"
                  :type="showNewPassword ? 'text' : 'password'"
                  class="form-input"
                  required
                >
                <button
                  type="button"
                  class="password-toggle"
                  @click="showNewPassword = !showNewPassword"
                >
                  <Eye v-if="!showNewPassword" :size="18" />
                  <EyeOff v-else :size="18" />
                </button>
                <div class="password-strength" v-if="passwordData.newPassword">
                  <div class="strength-bar" :class="passwordStrength"></div>
                  <span>{{ strengthText }}</span>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">নতুন পাসওয়ার্ড নিশ্চিত করুন</label>
                <input
                  v-model="passwordData.confirmPassword"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  class="form-input"
                  required
                >
                <button
                  type="button"
                  class="password-toggle"
                  @click="showConfirmPassword = !showConfirmPassword"
                >
                  <Eye v-if="!showConfirmPassword" :size="18" />
                  <EyeOff v-else :size="18" />
                </button>
              </div>

              <div class="form-actions">
                <button type="submit" class="btn-primary" :disabled="changingPassword">
                  <Loader2 v-if="changingPassword" :size="18" class="spinner" />
                  <span>{{ changingPassword ? 'পরিবর্তন হচ্ছে...' : 'পাসওয়ার্ড পরিবর্তন করুন' }}</span>
                </button>
              </div>
            </form>
          </div>

          <!-- Two Factor Authentication -->
          <div class="security-card">
            <div class="card-header">
              <Shield :size="24" class="card-icon" />
              <div>
                <h3>টু-ফ্যাক্টর অথেনটিকেশন (2FA)</h3>
                <p>অতিরিক্ত নিরাপত্তার জন্য 2FA চালু করুন</p>
              </div>
              <div class="card-action">
                <button
                  class="toggle-switch"
                  :class="{ active: twoFactorEnabled }"
                  @click="toggleTwoFactor"
                >
                  <span class="toggle-slider"></span>
                </button>
              </div>
            </div>
          </div>

          <!-- Active Sessions -->
          <div class="security-card">
            <div class="card-header">
              <Globe :size="24" class="card-icon" />
              <div>
                <h3>অ্যাকটিভ সেশনস</h3>
                <p>আপনার অ্যাকাউন্টে কোথায় লগইন করা আছে</p>
              </div>
            </div>

            <div class="sessions-list">
              <div v-for="session in activeSessions" :key="session.id" class="session-item">
                <div class="session-info">
                  <Monitor :size="20" />
                  <div>
                    <p class="session-device">{{ session.device }}</p>
                    <p class="session-details">{{ session.location }} • {{ session.lastActive }}</p>
                  </div>
                </div>
                <button
                  v-if="!session.isCurrent"
                  class="btn-secondary-small"
                  @click="revokeSession(session.id)"
                >
                  রিমুভ
                </button>
                <span v-else class="current-badge">বর্তমান সেশন</span>
              </div>
            </div>

            <div class="card-footer">
              <button class="btn-secondary" @click="revokeAllSessions">
                সব ডিভাইস থেকে লগআউট করুন
              </button>
            </div>
          </div>
        </div>

        <!-- Appearance Settings -->
        <div v-if="activeTab === 'appearance'" class="settings-section">
          <h2 class="section-title">অ্যাপিয়ারেন্স সেটিংস</h2>
          <p class="section-description">ড্যাশবোর্ডের চেহারা কাস্টমাইজ করুন</p>

          <!-- Theme Mode -->
          <div class="appearance-card">
            <h3>থিম মোড</h3>
            <div class="theme-options">
              <button
                class="theme-option"
                :class="{ active: themeMode === 'light' }"
                @click="setTheme('light')"
              >
                <Sun :size="32" />
                <span>লাইট মোড</span>
              </button>
              <button
                class="theme-option"
                :class="{ active: themeMode === 'dark' }"
                @click="setTheme('dark')"
              >
                <Moon :size="32" />
                <span>ডার্ক মোড</span>
              </button>
              <button
                class="theme-option"
                :class="{ active: themeMode === 'system' }"
                @click="setTheme('system')"
              >
                <Monitor :size="32" />
                <span>সিস্টেম ডিফল্ট</span>
              </button>
            </div>
          </div>

          <!-- Sidebar Behavior -->
          <div class="appearance-card">
            <h3>সাইডবার বিহেভিয়ার</h3>
            <div class="sidebar-options">
              <label class="checkbox-label">
                <input type="checkbox" v-model="sidebarCollapsed">
                <span>কোলাপ্সড সাইডবার (ডিফল্ট)</span>
              </label>
              <label class="checkbox-label">
                <input type="checkbox" v-model="sidebarHoverExpand">
                <span>হোভার করলে এক্সপান্ড হবে</span>
              </label>
            </div>
          </div>

          <!-- Font Size -->
          <div class="appearance-card">
            <h3>ফন্ট সাইজ</h3>
            <div class="font-size-control">
              <input
                type="range"
                v-model="fontSize"
                min="12"
                max="20"
                step="1"
              >
              <span class="font-size-value">{{ fontSize }}px</span>
            </div>
            <div class="font-preview">
              <p style="font-size: {{ fontSize }}px">
                এটি একটি প্রিভিউ টেক্সট। আপনার ফন্ট সাইজ এখানে দেখা যাবে।
              </p>
            </div>
          </div>

          <!-- Animation Preferences -->
          <div class="appearance-card">
            <h3>অ্যানিমেশন প্রেফারেন্স</h3>
            <label class="checkbox-label">
              <input type="checkbox" v-model="animationsEnabled">
              <span>অ্যানিমেশন সক্রিয় করুন</span>
            </label>
          </div>
        </div>

        <!-- Notifications -->
        <div v-if="activeTab === 'notifications'" class="settings-section">
          <h2 class="section-title">নোটিফিকেশন সেটিংস</h2>
          <p class="section-description">কোন ধরনের নোটিফিকেশন পাবেন তা নির্ধারণ করুন</p>

          <div class="notifications-list">
            <div
              v-for="notification in notificationSettings"
              :key="notification.id"
              class="notification-item"
            >
              <div class="notification-info">
                <component :is="notification.icon" :size="24" />
                <div>
                  <h4>{{ notification.title }}</h4>
                  <p>{{ notification.description }}</p>
                </div>
              </div>
              <label class="toggle-switch" :class="{ active: notification.enabled }">
                <input
                  type="checkbox"
                  v-model="notification.enabled"
                  class="toggle-input"
                >
                <span class="toggle-slider"></span>
              </label>
            </div>
          </div>

          <div class="notification-delivery">
            <h3>ডেলিভারি মেথড</h3>
            <label class="checkbox-label">
              <input type="checkbox" v-model="emailNotifications">
              <span>ইমেইল নোটিফিকেশন</span>
            </label>
            <label class="checkbox-label">
              <input type="checkbox" v-model="pushNotifications">
              <span>পুশ নোটিফিকেশন</span>
            </label>
            <label class="checkbox-label">
              <input type="checkbox" v-model="desktopNotifications">
              <span>ডেস্কটপ নোটিফিকেশন</span>
            </label>
          </div>
        </div>

        <!-- Data & Privacy -->
        <div v-if="activeTab === 'privacy'" class="settings-section">
          <h2 class="section-title">ডাটা ও প্রাইভেসি</h2>
          <p class="section-description">আপনার ডাটা ও গোপনীয়তা সেটিংস</p>

          <div class="privacy-card">
            <h3>ডাটা এক্সপোর্ট</h3>
            <p>আপনার সকল ডাটা ডাউনলোড করুন</p>
            <button class="btn-secondary" @click="exportData">
              <Download :size="18" />
              ডাটা এক্সপোর্ট করুন
            </button>
          </div>

          <div class="privacy-card danger">
            <h3>অ্যাকাউন্ট ডিলিট</h3>
            <p>আপনার অ্যাকাউন্ট স্থায়ীভাবে ডিলিট করুন। এই অ্যাকশন বাতিল করা যাবে না।</p>
            <button class="btn-danger" @click="showDeleteConfirm = true">
              <Trash2 :size="18" />
              অ্যাকাউন্ট ডিলিট করুন
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Account Confirmation Modal -->
    <div v-if="showDeleteConfirm" class="modal-overlay" @click="showDeleteConfirm = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <AlertTriangle :size="32" class="warning-icon" />
          <h2>অ্যাকাউন্ট ডিলিট করুন</h2>
        </div>
        <div class="modal-body">
          <p>আপনি কি নিশ্চিত যে আপনি আপনার অ্যাকাউন্ট ডিলিট করতে চান?</p>
          <p class="warning-text">এই অ্যাকশন বাতিল করা যাবে না! আপনার সকল ডাটা স্থায়ীভাবে মুছে ফেলা হবে।</p>
          <input
            v-model="deleteConfirmationText"
            type="text"
            placeholder="'DELETE' টাইপ করুন নিশ্চিত করতে"
            class="form-input"
          >
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="showDeleteConfirm = false">বাতিল করুন</button>
          <button
            class="btn-danger"
            :disabled="deleteConfirmationText !== 'DELETE'"
            @click="deleteAccount"
          >
            স্থায়ীভাবে ডিলিট করুন
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useAuthStore } from '@stores/auth'
import { useThemeStore } from '@stores/theme'
import { useToast } from 'vue-toastification'
import {
  User, Lock, Shield, Globe, Monitor, Sun, Moon,
  Bell, Database, Trash2, AlertTriangle, Camera,
  Eye, EyeOff, Loader2, Download, CheckCircle,
  MessageCircle, ShoppingBag, TrendingUp, Users
} from 'lucide-vue-next'
import { auth, db } from '@/firebase/config'
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth'
import { doc, updateDoc, deleteDoc } from 'firebase/firestore'

const toast = useToast()
const authStore = useAuthStore()
const themeStore = useThemeStore()

// State
const activeTab = ref('profile')
const saving = ref(false)
const changingPassword = ref(false)
const showDeleteConfirm = ref(false)
const deleteConfirmationText = ref('')

// Password visibility
const showCurrentPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)

// Form Data
const formData = reactive({
  name: '',
  email: '',
  phone: '',
  bio: '',
  avatar: ''
})

const avatarPreview = ref('')
const fileInput = ref(null)

// Password Data
const passwordData = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// Theme Settings
const themeMode = ref('light')
const sidebarCollapsed = ref(false)
const sidebarHoverExpand = ref(true)
const fontSize = ref(14)
const animationsEnabled = ref(true)

// Security Settings
const twoFactorEnabled = ref(false)
const activeSessions = ref([
  {
    id: 1,
    device: 'Chrome on Windows',
    location: 'Dhaka, Bangladesh',
    lastActive: 'Just now',
    isCurrent: true
  },
  {
    id: 2,
    device: 'Safari on iPhone',
    location: 'Chattogram, Bangladesh',
    lastActive: '2 hours ago',
    isCurrent: false
  }
])

// Notification Settings
const emailNotifications = ref(true)
const pushNotifications = ref(true)
const desktopNotifications = ref(false)

const notificationSettings = ref([
  {
    id: 'order',
    title: 'অর্ডার আপডেট',
    description: 'নতুন অর্ডার ও অর্ডার স্ট্যাটাস পরিবর্তন',
    icon: ShoppingBag,
    enabled: true
  },
  {
    id: 'message',
    title: 'মেসেজ',
    description: 'নতুন মেসেজ ও রিপ্লাই',
    icon: MessageCircle,
    enabled: true
  },
  {
    id: 'analytics',
    title: 'অ্যানালিটিক্স রিপোর্ট',
    description: 'সাপ্তাহিক ও মাসিক রিপোর্ট',
    icon: TrendingUp,
    enabled: false
  },
  {
    id: 'user',
    title: 'ইউজার অ্যাক্টিভিটি',
    description: 'নতুন ইউজার রেজিস্ট্রেশন ও অ্যাক্টিভিটি',
    icon: Users,
    enabled: true
  }
])

// Tabs
const tabs = [
  { id: 'profile', label: 'প্রোফাইল', icon: User },
  { id: 'security', label: 'নিরাপত্তা', icon: Lock },
  { id: 'appearance', label: 'অ্যাপিয়ারেন্স', icon: Monitor },
  { id: 'notifications', label: 'নোটিফিকেশন', icon: Bell },
  { id: 'privacy', label: 'ডাটা ও প্রাইভেসি', icon: Database }
]

// Computed
const passwordStrength = computed(() => {
  const pass = passwordData.newPassword
  if (!pass) return ''
  if (pass.length < 6) return 'weak'
  if (pass.length < 10) return 'medium'
  return 'strong'
})

const strengthText = computed(() => {
  const strength = passwordStrength.value
  if (strength === 'weak') return 'দুর্বল পাসওয়ার্ড'
  if (strength === 'medium') return 'মধ্যম পাসওয়ার্ড'
  if (strength === 'strong') return 'শক্তিশালী পাসওয়ার্ড'
  return ''
})

// Methods
const triggerFileUpload = () => {
  fileInput.value.click()
}

const handleImageUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      avatarPreview.value = e.target.result
      formData.avatar = e.target.result
    }
    reader.readAsDataURL(file)
    toast.success('ছবি আপলোড হয়েছে')
  }
}

const updateProfile = async () => {
  saving.value = true
  try {
    const userRef = doc(db, 'users', authStore.user.uid)
    await updateDoc(userRef, {
      name: formData.name,
      phone: formData.phone,
      bio: formData.bio,
      avatar: formData.avatar,
      updatedAt: new Date()
    })
    toast.success('প্রোফাইল আপডেট হয়েছে!')
  } catch (error) {
    toast.error('প্রোফাইল আপডেট করতে ব্যর্থ হয়েছে')
  } finally {
    saving.value = false
  }
}

const changePassword = async () => {
  if (passwordData.newPassword !== passwordData.confirmPassword) {
    toast.error('নতুন পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মিলছে না')
    return
  }

  if (passwordData.newPassword.length < 6) {
    toast.error('পাসওয়ার্ড কমপক্ষে ৬ ক্যারেক্টার হতে হবে')
    return
  }

  changingPassword.value = true
  try {
    const user = auth.currentUser
    const credential = EmailAuthProvider.credential(
      user.email,
      passwordData.currentPassword
    )
    await reauthenticateWithCredential(user, credential)
    await updatePassword(user, passwordData.newPassword)
    
    toast.success('পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে!')
    
    // Clear form
    passwordData.currentPassword = ''
    passwordData.newPassword = ''
    passwordData.confirmPassword = ''
  } catch (error) {
    if (error.code === 'auth/wrong-password') {
      toast.error('বর্তমান পাসওয়ার্ড ভুল')
    } else {
      toast.error('পাসওয়ার্ড পরিবর্তন করতে ব্যর্থ হয়েছে')
    }
  } finally {
    changingPassword.value = false
  }
}

const setTheme = (mode) => {
  themeMode.value = mode
  if (mode === 'dark') {
    document.documentElement.classList.add('dark')
    themeStore.isDark = true
  } else if (mode === 'light') {
    document.documentElement.classList.remove('dark')
    themeStore.isDark = false
  }
  localStorage.setItem('theme', mode)
  toast.success(`${mode === 'dark' ? 'ডার্ক' : 'লাইট'} থিম সক্রিয় হয়েছে`)
}

const toggleTwoFactor = () => {
  twoFactorEnabled.value = !twoFactorEnabled.value
  toast.info('2FA সেটিংস আপডেট হয়েছে')
}

const revokeSession = (sessionId) => {
  activeSessions.value = activeSessions.value.filter(s => s.id !== sessionId)
  toast.success('সেশন রিমুভ করা হয়েছে')
}

const revokeAllSessions = () => {
  activeSessions.value = activeSessions.value.filter(s => s.isCurrent)
  toast.success('সব সেশন রিমুভ করা হয়েছে')
}

const exportData = async () => {
  toast.info('ডাটা এক্সপোর্ট শুরু হয়েছে...')
  // Implement data export logic
  setTimeout(() => {
    toast.success('ডাটা সফলভাবে এক্সপোর্ট হয়েছে!')
  }, 2000)
}

const deleteAccount = async () => {
  try {
    const userRef = doc(db, 'users', authStore.user.uid)
    await deleteDoc(userRef)
    await auth.currentUser.delete()
    toast.success('অ্যাকাউন্ট ডিলিট করা হয়েছে')
    setTimeout(() => {
      authStore.logout()
    }, 1000)
  } catch (error) {
    toast.error('অ্যাকাউন্ট ডিলিট করতে ব্যর্থ হয়েছে')
  }
}

// Load user data
const loadUserData = () => {
  formData.name = authStore.userData?.name || authStore.user?.displayName || ''
  formData.email = authStore.user?.email || ''
  formData.phone = authStore.userData?.phone || ''
  formData.bio = authStore.userData?.bio || ''
  formData.avatar = authStore.userData?.avatar || ''
  avatarPreview.value = formData.avatar || `https://ui-avatars.com/api/?name=${formData.name}&background=4F46E5&color=fff`
}

// Load settings from localStorage
const loadSettings = () => {
  const savedTheme = localStorage.getItem('theme')
  themeMode.value = savedTheme || 'light'
  sidebarCollapsed.value = themeStore.sidebarCollapsed
}

onMounted(() => {
  loadUserData()
  loadSettings()
})
</script>

<style scoped>
.settings-container {
  max-width: 1200px;
  margin: 0 auto;
  animation: slideIn 0.3s ease-out;
}

.page-header {
  margin-bottom: 32px;
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.page-subtitle {
  color: var(--text-secondary);
  font-size: 14px;
}

.settings-layout {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 32px;
  background: var(--bg-primary);
  border-radius: 24px;
  overflow: hidden;
  min-height: 600px;
}

.settings-sidebar {
  background: var(--bg-secondary);
  border-right: 1px solid var(--border-color);
  padding: 24px 0;
}

.settings-nav {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.settings-nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 24px;
  background: transparent;
  border: none;
  cursor: pointer;
  width: 100%;
  text-align: left;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
  transition: all 0.2s;
  position: relative;
}

.settings-nav-item:hover {
  background: rgba(79, 70, 229, 0.08);
  color: #4F46E5;
}

.settings-nav-item.active {
  background: linear-gradient(90deg, rgba(79, 70, 229, 0.1) 0%, transparent 100%);
  color: #4F46E5;
  border-right: 3px solid #4F46E5;
}

.nav-badge {
  margin-left: auto;
  background: #EF4444;
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
}

.settings-content {
  padding: 32px;
  overflow-y: auto;
}

.settings-section {
  animation: fadeIn 0.3s ease-out;
}

.section-title {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--text-primary);
}

.section-description {
  color: var(--text-secondary);
  margin-bottom: 32px;
}

.settings-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
  max-width: 600px;
}

.form-group {
  position: relative;
}

.form-label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: var(--text-primary);
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  background: var(--bg-primary);
  color: var(--text-primary);
  transition: all 0.2s;
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: #4F46E5;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}

.form-hint {
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: 6px;
}

.avatar-upload {
  display: flex;
  justify-content: center;
}

.avatar-preview {
  position: relative;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  overflow: hidden;
  cursor: pointer;
}

.avatar-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: white;
  opacity: 0;
  transition: opacity 0.2s;
  cursor: pointer;
}

.avatar-preview:hover .avatar-overlay {
  opacity: 1;
}

.security-card,
.appearance-card,
.privacy-card {
  background: var(--bg-secondary);
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
}

.card-header {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 20px;
}

.card-icon {
  color: #4F46E5;
  flex-shrink: 0;
}

.card-header h3 {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 4px;
  color: var(--text-primary);
}

.card-header p {
  font-size: 14px;
  color: var(--text-secondary);
}

.card-action {
  margin-left: auto;
}

.password-form {
  position: relative;
}

.password-toggle {
  position: absolute;
  right: 12px;
  top: 38px;
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text-secondary);
}

.password-strength {
  margin-top: 8px;
}

.strength-bar {
  height: 4px;
  border-radius: 2px;
  margin-bottom: 4px;
  transition: all 0.2s;
}

.strength-bar.weak {
  width: 33%;
  background: #EF4444;
}

.strength-bar.medium {
  width: 66%;
  background: #F59E0B;
}

.strength-bar.strong {
  width: 100%;
  background: #10B981;
}

.theme-options {
  display: flex;
  gap: 16px;
  margin-top: 20px;
}

.theme-option {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 20px;
  background: var(--bg-primary);
  border: 2px solid var(--border-color);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  color: var(--text-secondary);
}

.theme-option:hover {
  border-color: #4F46E5;
  transform: translateY(-2px);
}

.theme-option.active {
  border-color: #4F46E5;
  background: rgba(79, 70, 229, 0.05);
  color: #4F46E5;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  padding: 12px 0;
  color: var(--text-primary);
}

.toggle-switch {
  position: relative;
  display: inline-block;
  width: 50px;
  height: 26px;
  background: #CBD5E0;
  border-radius: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.toggle-switch.active {
  background: #4F46E5;
}

.toggle-slider {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 22px;
  height: 22px;
  background: white;
  border-radius: 50%;
  transition: transform 0.2s;
}

.toggle-switch.active .toggle-slider {
  transform: translateX(24px);
}

.sessions-list {
  margin-top: 20px;
}

.session-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid var(--border-color);
}

.session-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.session-device {
  font-weight: 500;
  color: var(--text-primary);
}

.session-details {
  font-size: 12px;
  color: var(--text-secondary);
}

.current-badge {
  padding: 4px 12px;
  background: #10B981;
  color: white;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.btn-primary,
.btn-secondary,
.btn-danger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: 10px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.btn-primary {
  background: linear-gradient(135deg, #4F46E5, #7C3AED);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-secondary {
  background: var(--bg-primary);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
}

.btn-secondary:hover {
  background: var(--bg-secondary);
}

.btn-danger {
  background: #EF4444;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: #DC2626;
  transform: translateY(-2px);
}

.btn-secondary-small {
  padding: 6px 12px;
  background: transparent;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s;
}

.btn-secondary-small:hover {
  background: #EF4444;
  border-color: #EF4444;
  color: white;
}

.spinner {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: var(--bg-primary);
  border-radius: 24px;
  max-width: 500px;
  width: 90%;
  overflow: hidden;
  animation: slideIn 0.3s ease-out;
}

.modal-header {
  padding: 24px;
  text-align: center;
  border-bottom: 1px solid var(--border-color);
}

.warning-icon {
  color: #EF4444;
  margin-bottom: 16px;
}

.modal-body {
  padding: 24px;
}

.warning-text {
  color: #EF4444;
  font-size: 14px;
  margin: 16px 0;
  padding: 12px;
  background: rgba(239, 68, 68, 0.1);
  border-radius: 8px;
}

.modal-footer {
  padding: 16px 24px;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  border-top: 1px solid var(--border-color);
}

/* Responsive */
@media (max-width: 768px) {
  .settings-layout {
    grid-template-columns: 1fr;
  }
  
  .settings-sidebar {
    border-right: none;
    border-bottom: 1px solid var(--border-color);
  }
  
  .settings-nav {
    flex-direction: row;
    overflow-x: auto;
  }
  
  .settings-nav-item {
    white-space: nowrap;
  }
  
  .settings-content {
    padding: 20px;
  }
  
  .theme-options {
    flex-direction: column;
  }
  
  .page-title {
    font-size: 24px;
  }
}
</style>
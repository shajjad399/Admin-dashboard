<template>
  <nav class="navbar" :class="{ scrolled: isScrolled }">
    <div class="navbar-container">
      <!-- Left Section - Menu Toggle & Search -->
      <div class="navbar-left">
        <button class="menu-toggle" @click="toggleSidebar">
          <Menu :size="22" />
        </button>

        <div class="search-bar">
          <Search :size="18" class="search-icon" />
          <input 
            type="text" 
            v-model="searchQuery"
            placeholder="Search anything... (Ctrl+K)"
            @focus="showSearchModal = true"
            @keyup.enter="handleSearch"
          />
          <kbd class="search-shortcut">Ctrl+K</kbd>
        </div>
      </div>

      <!-- Right Section - Notifications, Messages, Profile -->
      <div class="navbar-right">
        <!-- Command Palette Button -->
        <button class="nav-btn" @click="showCommandPalette = true">
          <Command :size="20" />
        </button>

        <!-- Apps Dropdown -->
        <div class="dropdown" ref="appsDropdown">
          <button class="nav-btn" @click="toggleDropdown('apps')">
            <Grid :size="20" />
          </button>
          <transition name="dropdown">
            <div v-if="activeDropdown === 'apps'" class="dropdown-menu apps-menu">
              <div class="dropdown-header">
                <h4>Apps & Services</h4>
                <button @click="activeDropdown = null">✕</button>
              </div>
              <div class="apps-grid">
                <div class="app-item" v-for="app in apps" :key="app.name">
                  <div class="app-icon" :style="{ background: app.color }">
                    <component :is="app.icon" :size="20" />
                  </div>
                  <span>{{ app.name }}</span>
                </div>
              </div>
            </div>
          </transition>
        </div>

        <!-- Notifications -->
        <div class="dropdown" ref="notificationsDropdown">
          <button class="nav-btn notification-btn" @click="toggleDropdown('notifications')">
            <Bell :size="20" />
            <span v-if="unreadCount > 0" class="notification-badge">{{ unreadCount > 9 ? '9+' : unreadCount }}</span>
          </button>
          <transition name="dropdown">
            <div v-if="activeDropdown === 'notifications'" class="dropdown-menu notifications-menu">
              <div class="dropdown-header">
                <h4>Notifications</h4>
                <button @click="markAllAsRead" class="mark-all-btn">Mark all as read</button>
              </div>
              <div class="notifications-list">
                <div v-for="notif in notifications" :key="notif.id" class="notification-item" :class="{ unread: !notif.read }">
                  <div class="notif-icon" :class="notif.type">
                    <component :is="getNotifIcon(notif.type)" :size="16" />
                  </div>
                  <div class="notif-content">
                    <p class="notif-text">{{ notif.message }}</p>
                    <span class="notif-time">{{ formatTime(notif.time) }}</span>
                  </div>
                  <button class="notif-close" @click="removeNotification(notif.id)">✕</button>
                </div>
              </div>
              <div class="dropdown-footer">
                <button @click="viewAllNotifications">View all notifications</button>
              </div>
            </div>
          </transition>
        </div>

        <!-- Messages -->
        <div class="dropdown" ref="messagesDropdown">
          <button class="nav-btn" @click="toggleDropdown('messages')">
            <MessageCircle :size="20" />
            <span v-if="unreadMessages > 0" class="notification-badge">{{ unreadMessages }}</span>
          </button>
          <transition name="dropdown">
            <div v-if="activeDropdown === 'messages'" class="dropdown-menu messages-menu">
              <div class="dropdown-header">
                <h4>Messages</h4>
                <button @click="viewAllMessages">See all</button>
              </div>
              <div class="messages-list">
                <div v-for="msg in recentMessages" :key="msg.id" class="message-item" :class="{ unread: !msg.read }">
                  <img :src="msg.avatar" :alt="msg.sender" class="message-avatar">
                  <div class="message-content">
                    <div class="message-header">
                      <span class="message-sender">{{ msg.sender }}</span>
                      <span class="message-time">{{ formatTime(msg.time) }}</span>
                    </div>
                    <p class="message-preview">{{ msg.preview }}</p>
                  </div>
                </div>
              </div>
              <div class="dropdown-footer">
                <button @click="openMessageCenter">Go to Message Center</button>
              </div>
            </div>
          </transition>
        </div>

        <!-- User Profile -->
        <div class="dropdown" ref="profileDropdown">
          <button class="profile-btn" @click="toggleDropdown('profile')">
            <img :src="userAvatar" :alt="userName" class="profile-avatar">
            <div class="profile-info">
              <span class="profile-name">{{ userName }}</span>
              <span class="profile-role">{{ userRole }}</span>
            </div>
            <ChevronDown :size="16" class="chevron" />
          </button>
          <transition name="dropdown">
            <div v-if="activeDropdown === 'profile'" class="dropdown-menu profile-menu">
              <div class="profile-header">
                <img :src="userAvatar" :alt="userName" class="profile-avatar-large">
                <div class="profile-details">
                  <h4>{{ userName }}</h4>
                  <p>{{ userEmail }}</p>
                </div>
              </div>
              <div class="profile-menu-items">
                <router-link to="/profile" class="menu-item" @click="closeDropdown">
                  <User :size="16" />
                  <span>My Profile</span>
                </router-link>
                <router-link to="/settings" class="menu-item" @click="closeDropdown">
                  <Settings :size="16" />
                  <span>Settings</span>
                </router-link>
                <div class="menu-item" @click="toggleTheme">
                  <Sun v-if="isDark" :size="16" />
                  <Moon v-else :size="16" />
                  <span>{{ isDark ? 'Light Mode' : 'Dark Mode' }}</span>
                </div>
                <div class="divider"></div>
                <div class="menu-item" @click="handleLogout">
                  <LogOut :size="16" />
                  <span>Logout</span>
                </div>
              </div>
            </div>
          </transition>
        </div>
      </div>
    </div>

    <!-- Search Modal (Command Palette) -->
    <transition name="modal">
      <div v-if="showSearchModal" class="search-modal-overlay" @click="showSearchModal = false">
        <div class="search-modal" @click.stop>
          <div class="search-modal-header">
            <Search :size="20" class="modal-search-icon" />
            <input 
              type="text" 
              v-model="searchQuery"
              placeholder="Search pages, users, settings..."
              autofocus
              @keyup.esc="showSearchModal = false"
            />
            <button class="close-modal" @click="showSearchModal = false">Esc</button>
          </div>
          <div class="search-results" v-if="searchResults.length > 0">
            <div class="search-section">
              <div class="section-title">Pages</div>
              <div v-for="result in searchResults" :key="result.path" class="search-result-item" @click="navigateTo(result.path)">
                <component :is="result.icon" :size="16" />
                <span>{{ result.title }}</span>
              </div>
            </div>
          </div>
          <div class="search-placeholder" v-else>
            <Command :size="32" />
            <p>Search for anything...</p>
            <small>Try "dashboard", "users", or "settings"</small>
          </div>
        </div>
      </div>
    </transition>

    <!-- Command Palette -->
    <transition name="modal">
      <div v-if="showCommandPalette" class="command-palette-overlay" @click="showCommandPalette = false">
        <div class="command-palette" @click.stop>
          <div class="command-header">
            <Command :size="20" />
            <input 
              type="text" 
              v-model="commandQuery"
              placeholder="Type a command or search..."
              autofocus
            />
          </div>
          <div class="command-actions">
            <div class="command-group">
              <div class="group-title">Navigation</div>
              <div v-for="cmd in filteredCommands" :key="cmd.name" class="command-item" @click="executeCommand(cmd)">
                <component :is="cmd.icon" :size="16" />
                <span>{{ cmd.name }}</span>
                <kbd>{{ cmd.shortcut }}</kbd>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </nav>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@stores/auth'
import { useThemeStore } from '@stores/theme'
import { useToast } from 'vue-toastification'
import { 
  Menu, Search, Bell, MessageCircle, User, Settings, LogOut, 
  ChevronDown, Grid, Command, Sun, Moon, Home, Users, 
  BarChart3, FileText, Calendar, Mail, Star, ShoppingBag,
  Award, Activity, Shield, Zap,
  CheckSquare, AlertTriangle, XCircle
} from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()
const themeStore = useThemeStore()
const toast = useToast()

// Dropdown Refs — declared early so handleClickOutside can use them
const appsDropdown = ref(null)
const notificationsDropdown = ref(null)
const messagesDropdown = ref(null)
const profileDropdown = ref(null)

// State
const isScrolled = ref(false)
const searchQuery = ref('')
const showSearchModal = ref(false)
const showCommandPalette = ref(false)
const commandQuery = ref('')
const activeDropdown = ref(null)
const unreadCount = ref(3)
const unreadMessages = ref(2)
const isDark = computed(() => themeStore.isDark)

// User Data
const userName = computed(() => authStore.userName || 'Admin User')
const userEmail = computed(() => authStore.user?.email || 'admin@example.com')
const userRole = computed(() => authStore.userData?.role || 'Administrator')
const userAvatar = computed(() => authStore.userData?.avatar || `https://ui-avatars.com/api/?name=${userName.value}&background=4F46E5&color=fff`)

// Search Results
const searchResults = computed(() => {
  if (!searchQuery.value) return []
  const query = searchQuery.value.toLowerCase()
  const pages = [
    { title: 'Dashboard', path: '/dashboard', icon: Home },
    { title: 'Users', path: '/users', icon: Users },
    { title: 'Analytics', path: '/analytics', icon: BarChart3 },
    { title: 'Reports', path: '/reports', icon: FileText },
    { title: 'Calendar', path: '/calendar', icon: Calendar },
    { title: 'Messages', path: '/messages', icon: Mail },
    { title: 'Profile', path: '/profile', icon: User },
    { title: 'Settings', path: '/settings', icon: Settings }
  ]
  return pages.filter(page => page.title.toLowerCase().includes(query))
})

// Notifications
const notifications = ref([
  { id: 1, type: 'info', message: 'New user registered: John Doe', time: new Date(Date.now() - 1000 * 60 * 5), read: false },
  { id: 2, type: 'success', message: 'Payment received: $1,234', time: new Date(Date.now() - 1000 * 60 * 30), read: false },
  { id: 3, type: 'warning', message: 'Server load is high', time: new Date(Date.now() - 1000 * 60 * 60), read: false },
  { id: 4, type: 'info', message: 'System update completed', time: new Date(Date.now() - 1000 * 60 * 60 * 2), read: true }
])

// Recent Messages
const recentMessages = ref([
  { id: 1, sender: 'John Doe', avatar: 'https://ui-avatars.com/api/?name=John+Doe&background=4F46E5&color=fff', preview: 'Hey, can you check the latest report?', time: new Date(Date.now() - 1000 * 60 * 10), read: false },
  { id: 2, sender: 'Sarah Smith', avatar: 'https://ui-avatars.com/api/?name=Sarah+Smith&background=10B981&color=fff', preview: 'The meeting is scheduled for tomorrow', time: new Date(Date.now() - 1000 * 60 * 45), read: true },
  { id: 3, sender: 'Mike Johnson', avatar: 'https://ui-avatars.com/api/?name=Mike+Johnson&background=F59E0B&color=fff', preview: 'Ive uploaded the new design', time: new Date(Date.now() - 1000 * 60 * 120), read: false }
])

// Apps
const apps = ref([
  { name: 'Analytics', icon: BarChart3, color: '#4F46E5' },
  { name: 'Calendar', icon: Calendar, color: '#10B981' },
  { name: 'Messages', icon: Mail, color: '#F59E0B' },
  { name: 'Tasks', icon: CheckSquare, color: '#EF4444' },
  { name: 'Files', icon: FileText, color: '#8B5CF6' },
  { name: 'Settings', icon: Settings, color: '#6B7280' }
])

// Methods — declared BEFORE commands so they can be referenced safely
const toggleSidebar = () => {
  themeStore.toggleSidebar()
}

const toggleTheme = () => {
  themeStore.toggleTheme()
  toast.success(`${isDark.value ? 'Light' : 'Dark'} mode activated`)
}

const handleLogout = async () => {
  await authStore.logout()
  router.push('/login')
  toast.success('Logged out successfully')
}

const toggleDropdown = (dropdown) => {
  if (activeDropdown.value === dropdown) {
    activeDropdown.value = null
  } else {
    activeDropdown.value = dropdown
  }
}

const closeDropdown = () => {
  activeDropdown.value = null
}

const handleSearch = () => {
  if (searchQuery.value) {
    showSearchModal.value = true
  }
}

const navigateTo = (path) => {
  router.push(path)
  showSearchModal.value = false
  searchQuery.value = ''
}

const executeCommand = (cmd) => {
  cmd.action()
  showCommandPalette.value = false
  commandQuery.value = ''
}

const markAllAsRead = () => {
  notifications.value.forEach(n => n.read = true)
  unreadCount.value = 0
  toast.success('All notifications marked as read')
}

const removeNotification = (id) => {
  notifications.value = notifications.value.filter(n => n.id !== id)
  updateUnreadCount()
}

const updateUnreadCount = () => {
  unreadCount.value = notifications.value.filter(n => !n.read).length
}

const viewAllNotifications = () => {
  router.push('/notifications')
  activeDropdown.value = null
}

const viewAllMessages = () => {
  router.push('/messages')
  activeDropdown.value = null
}

const openMessageCenter = () => {
  router.push('/messages')
  activeDropdown.value = null
}

const getNotifIcon = (type) => {
  const icons = {
    info: Bell,
    success: Star,
    warning: AlertTriangle,
    error: XCircle
  }
  return icons[type] || Bell
}

const formatTime = (date) => {
  const now = new Date()
  const diff = now - date
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  return date.toLocaleDateString()
}

// Commands — declared AFTER toggleTheme & handleLogout to avoid hoisting error
const commands = ref([
  { name: 'Go to Dashboard', icon: Home, shortcut: 'G D', action: () => router.push('/dashboard') },
  { name: 'Go to Users', icon: Users, shortcut: 'G U', action: () => router.push('/users') },
  { name: 'Go to Analytics', icon: BarChart3, shortcut: 'G A', action: () => router.push('/analytics') },
  { name: 'Go to Settings', icon: Settings, shortcut: 'G S', action: () => router.push('/settings') },
  { name: 'Toggle Theme', icon: Sun, shortcut: 'T', action: toggleTheme },
  { name: 'Create New User', icon: User, shortcut: 'N U', action: () => toast.info('Create user modal') },
  { name: 'Export Data', icon: FileText, shortcut: 'E', action: () => toast.info('Export data') },
  { name: 'Logout', icon: LogOut, shortcut: 'L', action: handleLogout }
])

const filteredCommands = computed(() => {
  if (!commandQuery.value) return commands.value
  const query = commandQuery.value.toLowerCase()
  return commands.value.filter(cmd => cmd.name.toLowerCase().includes(query))
})

// Handle scroll
const handleScroll = () => {
  isScrolled.value = window.scrollY > 10
}

// Handle click outside — fixed: no eval(), uses refs directly
const handleClickOutside = (event) => {
  const dropdownRefs = [appsDropdown, notificationsDropdown, messagesDropdown, profileDropdown]
  const isInside = dropdownRefs.some(d => d.value?.contains(event.target))

  if (!isInside && activeDropdown.value) {
    activeDropdown.value = null
  }
}

// Keyboard shortcuts
const handleKeydown = (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
    event.preventDefault()
    showSearchModal.value = true
  }

  if ((event.ctrlKey || event.metaKey) && event.key === 'p') {
    event.preventDefault()
    showCommandPalette.value = true
  }

  if (event.key === 'Escape') {
    showSearchModal.value = false
    showCommandPalette.value = false
    activeDropdown.value = null
  }
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
  document.addEventListener('click', handleClickOutside)
  document.addEventListener('keydown', handleKeydown)
  updateUnreadCount()
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  document.removeEventListener('click', handleClickOutside)
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 100;
  background: var(--bg-primary);
  border-bottom: 1px solid var(--border-color);
  transition: all 0.3s ease;
}

.navbar.scrolled {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
}

.navbar-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  height: 70px;
  max-width: 100%;
}

/* Left Section */
.navbar-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.menu-toggle {
  background: transparent;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  transition: all 0.2s;
  padding: 8px;
  border-radius: 8px;
}

.menu-toggle:hover {
  background: var(--bg-secondary);
  color: #4F46E5;
}

.search-bar {
  position: relative;
  display: flex;
  align-items: center;
}

.search-bar input {
  width: 280px;
  padding: 8px 40px 8px 36px;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  background: var(--bg-secondary);
  color: var(--text-primary);
  font-size: 14px;
  transition: all 0.2s;
}

.search-bar input:focus {
  outline: none;
  border-color: #4F46E5;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
  width: 320px;
}

.search-icon {
  position: absolute;
  left: 12px;
  color: var(--text-secondary);
}

.search-shortcut {
  position: absolute;
  right: 12px;
  padding: 2px 6px;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 6px;
  font-size: 10px;
  font-weight: 600;
  color: var(--text-secondary);
}

/* Right Section */
.navbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-btn {
  position: relative;
  background: transparent;
  border: none;
  cursor: pointer;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  color: var(--text-secondary);
  transition: all 0.2s;
}

.nav-btn:hover {
  background: var(--bg-secondary);
  color: #4F46E5;
}

.notification-badge {
  position: absolute;
  top: 6px;
  right: 6px;
  background: #EF4444;
  color: white;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 5px;
  border-radius: 10px;
  min-width: 18px;
  text-align: center;
}

/* Profile Button */
.profile-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 12px 6px 8px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 40px;
  cursor: pointer;
  transition: all 0.2s;
}

.profile-btn:hover {
  border-color: #4F46E5;
  background: rgba(79, 70, 229, 0.05);
}

.profile-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
}

.profile-info {
  text-align: left;
}

.profile-name {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.profile-role {
  display: block;
  font-size: 10px;
  color: var(--text-secondary);
}

.chevron {
  color: var(--text-secondary);
}

/* Dropdown Menu */
.dropdown {
  position: relative;
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  width: 320px;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  overflow: hidden;
}

.dropdown-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid var(--border-color);
}

.dropdown-header h4 {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.mark-all-btn,
.dropdown-header button {
  background: transparent;
  border: none;
  font-size: 12px;
  color: #4F46E5;
  cursor: pointer;
}

/* Apps Menu */
.apps-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  padding: 20px;
}

.app-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.app-item:hover {
  transform: translateY(-4px);
}

.app-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.app-item span {
  font-size: 11px;
  color: var(--text-secondary);
}

/* Notifications Menu */
.notifications-list,
.messages-list {
  max-height: 400px;
  overflow-y: auto;
}

.notification-item,
.message-item {
  display: flex;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-color);
  transition: all 0.2s;
}

.notification-item:hover,
.message-item:hover {
  background: var(--bg-secondary);
}

.notification-item.unread,
.message-item.unread {
  background: rgba(79, 70, 229, 0.03);
}

.notif-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.notif-icon.info {
  background: rgba(59, 130, 246, 0.1);
  color: #3B82F6;
}

.notif-icon.success {
  background: rgba(16, 185, 129, 0.1);
  color: #10B981;
}

.notif-icon.warning {
  background: rgba(245, 158, 11, 0.1);
  color: #F59E0B;
}

.notif-content {
  flex: 1;
}

.notif-text {
  font-size: 13px;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.notif-time {
  font-size: 10px;
  color: var(--text-secondary);
}

.notif-close {
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--text-secondary);
  opacity: 0;
  transition: opacity 0.2s;
}

.notification-item:hover .notif-close {
  opacity: 1;
}

/* Messages Menu */
.message-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.message-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;
}

.message-sender {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.message-time {
  font-size: 10px;
  color: var(--text-secondary);
}

.message-preview {
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.4;
}

/* Profile Menu */
.profile-menu {
  width: 260px;
}

.profile-header {
  display: flex;
  gap: 12px;
  padding: 20px;
  border-bottom: 1px solid var(--border-color);
}

.profile-avatar-large {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
}

.profile-details h4 {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.profile-details p {
  font-size: 12px;
  color: var(--text-secondary);
}

.profile-menu-items {
  padding: 8px 0;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 20px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 13px;
  color: var(--text-primary);
  text-decoration: none;
}

.menu-item:hover {
  background: var(--bg-secondary);
  color: #4F46E5;
}

.divider {
  height: 1px;
  background: var(--border-color);
  margin: 8px 0;
}

/* Dropdown Animations */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* Search Modal */
.search-modal-overlay,
.command-palette-overlay {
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

.search-modal,
.command-palette {
  background: var(--bg-primary);
  border-radius: 20px;
  width: 600px;
  max-width: 90%;
  overflow: hidden;
  animation: slideDown 0.2s ease;
}

.search-modal-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-color);
}

.modal-search-icon {
  color: var(--text-secondary);
}

.search-modal-header input,
.command-header input {
  flex: 1;
  background: transparent;
  border: none;
  font-size: 16px;
  color: var(--text-primary);
  outline: none;
}

.close-modal {
  padding: 4px 8px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
}

.search-results {
  max-height: 400px;
  overflow-y: auto;
}

.search-section {
  padding: 16px;
}

.section-title {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  color: var(--text-secondary);
  margin-bottom: 12px;
}

.search-result-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
}

.search-result-item:hover {
  background: var(--bg-secondary);
}

.search-placeholder {
  text-align: center;
  padding: 60px 20px;
  color: var(--text-secondary);
}

.search-placeholder svg {
  margin-bottom: 16px;
  opacity: 0.5;
}

/* Command Palette */
.command-palette {
  width: 500px;
}

.command-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-color);
}

.command-actions {
  max-height: 400px;
  overflow-y: auto;
  padding: 16px;
}

.command-group {
  margin-bottom: 16px;
}

.group-title {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.command-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
}

.command-item:hover {
  background: var(--bg-secondary);
}

.command-item kbd {
  margin-left: auto;
  padding: 2px 6px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 6px;
  font-size: 10px;
  font-weight: 600;
  color: var(--text-secondary);
}

/* Modal Animation */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Responsive */
@media (max-width: 768px) {
  .navbar-container {
    padding: 0 16px;
  }
  
  .search-bar {
    display: none;
  }
  
  .profile-info {
    display: none;
  }
  
  .profile-btn {
    padding: 6px;
  }
  
  .nav-btn {
    width: 36px;
    height: 36px;
  }
  
  .dropdown-menu {
    width: 320px;
    right: -60px;
  }
  
  .search-modal,
  .command-palette {
    width: 95%;
    margin: 20px;
  }
}
</style>
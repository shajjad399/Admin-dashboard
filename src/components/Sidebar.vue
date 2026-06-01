<template>
  <aside
    class="sidebar"
    :class="{ collapsed: collapsed && !isHovered }"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <!-- Header -->
    <div class="sidebar-header">
      <div class="logo">
        <span class="logo-icon">⚡</span>
        <span class="logo-text" v-if="!collapsed || isHovered">AdminPro</span>
      </div>
      <button class="toggle-btn" @click="toggleSidebar">
        <ChevronLeft :size="20" :style="{ transform: collapsed && !isHovered ? 'rotate(180deg)' : 'none', transition: '0.3s' }" />
      </button>
    </div>

    <!-- Navigation -->
    <nav class="sidebar-nav">
      <router-link
        v-for="item in menuItems"
        :key="item.path"
        :to="item.path"
        class="nav-link"
        :class="{ active: isActive(item.path) }"
        @click="handleNavClick"
      >
        <component :is="getIcon(item.icon)" :size="20" />
        <span class="nav-label" v-if="!collapsed || isHovered">{{ item.title }}</span>
        <span
          v-if="item.badge && (!collapsed || isHovered)"
          class="nav-badge"
          :class="{ 'badge-number': typeof item.badge === 'number' }"
        >
          {{ item.badge }}
        </span>
      </router-link>
    </nav>

    <!-- Footer -->
    <div class="sidebar-footer">
      <button class="theme-toggle" @click="toggleTheme">
        <Sun v-if="isDark" :size="18" />
        <Moon v-else :size="18" />
        <span v-if="!collapsed || isHovered" style="margin-left: 8px;">
          {{ isDark ? 'Light Mode' : 'Dark Mode' }}
        </span>
      </button>

      <div class="user-info" v-if="!collapsed || isHovered">
        <div class="user-avatar">
          <img :src="userAvatar" :alt="userName" />
          <span class="status"></span>
        </div>
        <div class="user-details">
          <span class="user-name">{{ userName }}</span>
          <span class="user-role">{{ userRole }}</span>
        </div>
      </div>

      <div class="user-avatar-only" v-else>
        <img :src="userAvatar" :alt="userName" />
        <span class="status"></span>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useThemeStore } from '@stores/theme'
import { useAuthStore } from '@stores/auth'

import {
  LayoutDashboard,
  Users,
  TrendingUp,
  Settings,
  ChevronLeft,
  Sun,
  Moon,
  BarChart3,
  Mail
} from 'lucide-vue-next'

const route = useRoute()
const themeStore = useThemeStore()
const authStore = useAuthStore()

const isHovered = ref(false)

const collapsed = computed(() => themeStore.sidebarCollapsed)
const isDark = computed(() => themeStore.isDark)

const userName = computed(() => authStore.userName || 'User')
const userRole = computed(() => authStore.userData?.role || 'User')
const userAvatar = computed(() =>
  `https://ui-avatars.com/api/?name=${userName.value}&background=4F46E5&color=fff`
)

// ✅ FIX: Dashboard path is '/dashboard' to match router
const menuItems = [
  { path: '/dashboard', title: 'Dashboard', icon: 'LayoutDashboard' },
  { path: '/analytics', title: 'Analytics', icon: 'TrendingUp', badge: 'Pro' },
  { path: '/users', title: 'Users', icon: 'Users', badge: 'Admin' },
  { path: '/reports', title: 'Reports', icon: 'BarChart3' },
  { path: '/messages', title: 'Messages', icon: 'Mail', badge: 3 },
  { path: '/settings', title: 'Settings', icon: 'Settings' }
]

const iconMap = {
  LayoutDashboard,
  Users,
  TrendingUp,
  Settings,
  BarChart3,
  Mail
}

const getIcon = (name) => iconMap[name] || LayoutDashboard

// ✅ FIX: Dashboard active check — '/' exact match only, others startsWith
const isActive = (path) => {
  if (path === '/dashboard') return route.path === '/dashboard' || route.path === '/'
  return route.path === path || route.path.startsWith(path + '/')
}

const toggleSidebar = () => themeStore.toggleSidebar()
const toggleTheme = () => themeStore.toggleTheme()

const handleMouseEnter = () => {
  if (collapsed.value) isHovered.value = true
}

const handleMouseLeave = () => {
  if (collapsed.value) isHovered.value = false
}

const handleNavClick = () => {
  if (window.innerWidth < 768) {
    themeStore.toggleSidebar()
  }
}
</script>

<style scoped>
.sidebar {
  position: fixed;
  left: 0;
  top: 0;
  height: 100vh;
  width: 280px;
  background: var(--bg-primary);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;
  z-index: 50;
  overflow: hidden;
}

.sidebar.collapsed {
  width: 80px;
}

/* Header */
.sidebar-header {
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--border-color);
  min-height: 70px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  font-size: 16px;
  color: #4F46E5;
  white-space: nowrap;
  overflow: hidden;
}

.logo-icon {
  font-size: 20px;
  flex-shrink: 0;
}

.logo-text {
  transition: opacity 0.2s;
}

.toggle-btn {
  background: transparent;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  flex-shrink: 0;
  transition: all 0.2s;
}

.toggle-btn:hover {
  background: rgba(79, 70, 229, 0.1);
  color: #4F46E5;
  border-color: #4F46E5;
}

/* Nav */
.sidebar-nav {
  flex: 1;
  padding: 12px 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow-y: auto;
  overflow-x: hidden;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  text-decoration: none;
  color: var(--text-secondary);
  transition: all 0.2s;
  white-space: nowrap;
  overflow: hidden;
}

.nav-link:hover {
  background: rgba(79, 70, 229, 0.1);
  color: #4F46E5;
}

.nav-link.active {
  background: #4F46E5;
  color: white;
}

.nav-label {
  flex: 1;
  font-size: 14px;
  font-weight: 500;
}

.nav-badge {
  font-size: 11px;
  background: #10B981;
  color: white;
  padding: 2px 7px;
  border-radius: 20px;
  font-weight: 600;
  flex-shrink: 0;
}

.nav-badge.badge-number {
  background: #EF4444;
}

/* Footer */
.sidebar-footer {
  padding: 12px 10px;
  border-top: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.theme-toggle {
  width: 100%;
  padding: 10px 12px;
  border: none;
  background: rgba(79, 70, 229, 0.08);
  border-radius: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  color: var(--text-primary);
  font-size: 13px;
  font-weight: 500;
  transition: all 0.2s;
  white-space: nowrap;
  overflow: hidden;
}

.theme-toggle:hover {
  background: rgba(79, 70, 229, 0.15);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 4px;
}

.user-avatar {
  position: relative;
  flex-shrink: 0;
}

.user-avatar img {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: block;
}

.status {
  width: 10px;
  height: 10px;
  background: #10B981;
  border-radius: 50%;
  border: 2px solid var(--bg-primary);
  position: absolute;
  bottom: 0;
  right: 0;
}

.user-details {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.user-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-role {
  font-size: 11px;
  color: var(--text-secondary);
  text-transform: capitalize;
}

.user-avatar-only {
  position: relative;
  display: flex;
  justify-content: center;
  padding: 4px 0;
}

.user-avatar-only img {
  width: 36px;
  height: 36px;
  border-radius: 50%;
}
</style>
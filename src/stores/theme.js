import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useThemeStore = defineStore('theme', () => {
  const isDark = ref(false)
  const sidebarCollapsed = ref(false)
  const sidebarHovered = ref(false)

  const initTheme = () => {
    const savedTheme = localStorage.getItem('theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    
    isDark.value = savedTheme ? savedTheme === 'dark' : prefersDark
    applyTheme()
  }

  const toggleTheme = () => {
    isDark.value = !isDark.value
    applyTheme()
    localStorage.setItem('theme', isDark.value ? 'dark' : 'light')
  }

  const applyTheme = () => {
    if (isDark.value) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  const toggleSidebar = () => {
    sidebarCollapsed.value = !sidebarCollapsed.value
    localStorage.setItem('sidebarCollapsed', sidebarCollapsed.value)
  }

  const setSidebarHover = (hovered) => {
    sidebarHovered.value = hovered
  }

  // Watch sidebar state
  watch(sidebarCollapsed, (val) => {
    localStorage.setItem('sidebarCollapsed', val)
  })

  return {
    isDark,
    sidebarCollapsed,
    sidebarHovered,
    initTheme,
    toggleTheme,
    toggleSidebar,
    setSidebarHover
  }
})
<template>
  <div class="main-layout" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
    
    <Sidebar />

    <div class="main-container">
      <Navbar />

      <div class="content-wrapper">
        <router-view v-slot="{ Component }">
          <transition name="slide-fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </div>

  </div>
</template>

<script setup>
import { computed } from 'vue'
import Sidebar from '@components/Sidebar.vue'
import Navbar from '@components/Navbar.vue'
import { useThemeStore } from '@stores/theme'

const themeStore = useThemeStore()
const sidebarCollapsed = computed(() => themeStore.sidebarCollapsed)
</script>

<style scoped>
.main-layout {
  display: flex;
  min-height: 100vh;
  background: var(--bg-primary);
  transition: all 0.3s ease;
}

/* 🔥 MAIN FIX */
.main-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-left: 280px;
  transition: margin-left 0.3s ease;
}

/* 🔥 COLLAPSE FIX */
.main-layout.sidebar-collapsed .main-container {
  margin-left: 80px;
}

.content-wrapper {
  padding: 24px 32px;
  background: var(--bg-secondary);
  min-height: calc(100vh - 70px);
  overflow-y: auto;
}

/* Animation */
.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.3s ease;
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateX(20px);
  opacity: 0;
}

/* Theme */
:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f8f9fa;
  --text-primary: #2c3e50;
  --text-secondary: #6c757d;
  --border-color: #e9ecef;
}

.dark {
  --bg-primary: #1a1a2e;
  --bg-secondary: #16213e;
  --text-primary: #ffffff;
  --text-secondary: #a0aec0;
  --border-color: #2d3748;
}

@media (max-width: 768px) {
  .main-container {
    margin-left: 0; /* 🔥 mobile fix */
  }

  .content-wrapper {
    padding: 16px;
  }
}
</style>
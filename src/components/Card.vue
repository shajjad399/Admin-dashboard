<template>
  <div 
    class="card" 
    :class="[
      `card-${variant}`,
      { 
        'card-hoverable': hoverable,
        'card-clickable': clickable,
        'card-loading': loading,
        'card-selected': selected,
        'card-compact': compact,
        'card-bordered': bordered,
        'card-glow': glow
      }
    ]"
    @click="handleClick"
  >
    <!-- Card Loading Overlay -->
    <div v-if="loading" class="card-loading-overlay">
      <div class="loading-spinner">
        <Loader2 :size="32" class="spinning" />
      </div>
    </div>

    <!-- Card Header -->
    <div v-if="$slots.header || title || subtitle || actions" class="card-header">
      <div class="card-header-left">
        <div v-if="$slots.icon" class="card-icon">
          <slot name="icon" />
        </div>
        <div class="card-title-section">
          <h3 v-if="title" class="card-title">{{ title }}</h3>
          <p v-if="subtitle" class="card-subtitle">{{ subtitle }}</p>
          <slot name="title" />
        </div>
      </div>
      <div v-if="$slots.actions || actions" class="card-actions">
        <slot name="actions" />
        <template v-if="actions">
          <button 
            v-for="action in actions" 
            :key="action.label"
            class="card-action-btn"
            :class="action.variant"
            @click.stop="action.onClick"
          >
            <component :is="action.icon" v-if="action.icon" :size="16" />
            {{ action.label }}
          </button>
        </template>
      </div>
    </div>

    <!-- Card Image/Media -->
    <div v-if="$slots.media || image" class="card-media">
      <slot name="media">
        <img :src="image" :alt="title" class="card-image" />
      </slot>
      <div v-if="badge" class="card-badge">
        <span class="badge-text">{{ badge }}</span>
      </div>
    </div>

    <!-- Card Content -->
    <div class="card-content">
      <slot />
    </div>

    <!-- Card Footer -->
    <div v-if="$slots.footer || footer" class="card-footer">
      <slot name="footer" />
      <template v-if="footer">
        <div class="card-footer-content">
          {{ footer }}
        </div>
      </template>
    </div>

    <!-- Card Stats -->
    <div v-if="stats && stats.length" class="card-stats">
      <div v-for="stat in stats" :key="stat.label" class="stat-item">
        <div class="stat-value">{{ formatStatValue(stat.value, stat.type) }}</div>
        <div class="stat-label">{{ stat.label }}</div>
        <div v-if="stat.trend" class="stat-trend" :class="stat.trend > 0 ? 'positive' : 'negative'">
          <TrendingUp v-if="stat.trend > 0" :size="12" />
          <TrendingDown v-else :size="12" />
          {{ Math.abs(stat.trend) }}%
        </div>
      </div>
    </div>

    <!-- Selection Checkbox -->
    <div v-if="selectable" class="card-checkbox">
      <input 
        type="checkbox" 
        :checked="selected"
        @change="$emit('update:selected', $event.target.checked)"
        @click.stop
      />
    </div>

    <!-- Remove Button -->
    <button v-if="removable" class="card-remove" @click.stop="$emit('remove')">
      <X :size="16" />
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { 
  TrendingUp, TrendingDown, Loader2, X, 
  Eye, Edit2, Trash2, Copy, Star, Heart, Share2, MoreVertical 
} from 'lucide-vue-next'

const props = defineProps({
  // Content
  title: {
    type: String,
    default: ''
  },
  subtitle: {
    type: String,
    default: ''
  },
  image: {
    type: String,
    default: ''
  },
  badge: {
    type: String,
    default: ''
  },
  footer: {
    type: String,
    default: ''
  },
  
  // Variants
  variant: {
    type: String,
    default: 'default',
    validator: (value) => ['default', 'primary', 'success', 'danger', 'warning', 'info', 'gradient'].includes(value)
  },
  
  // Behaviors
  hoverable: {
    type: Boolean,
    default: false
  },
  clickable: {
    type: Boolean,
    default: false
  },
  loading: {
    type: Boolean,
    default: false
  },
  selected: {
    type: Boolean,
    default: false
  },
  selectable: {
    type: Boolean,
    default: false
  },
  removable: {
    type: Boolean,
    default: false
  },
  compact: {
    type: Boolean,
    default: false
  },
  bordered: {
    type: Boolean,
    default: true
  },
  glow: {
    type: Boolean,
    default: false
  },
  
  // Stats
  stats: {
    type: Array,
    default: () => []
  },
  
  // Actions
  actions: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['click', 'remove', 'update:selected'])

// Methods
const handleClick = () => {
  if (props.clickable && !props.loading) {
    emit('click')
  }
}

const formatStatValue = (value, type) => {
  if (type === 'currency') {
    return `$${formatNumber(value)}`
  }
  if (type === 'percentage') {
    return `${value}%`
  }
  if (type === 'number') {
    return formatNumber(value)
  }
  return value
}

const formatNumber = (num) => {
  if (!num) return '0'
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}
</script>

<style scoped>
.card {
  position: relative;
  background: var(--bg-primary);
  border-radius: 20px;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Variants */
.card-default {
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
}

.card-primary {
  background: linear-gradient(135deg, #4F46E5, #7C3AED);
  color: white;
}

.card-primary .card-subtitle,
.card-primary .stat-label,
.card-primary .card-footer-content {
  color: rgba(255, 255, 255, 0.8);
}

.card-success {
  background: linear-gradient(135deg, #10B981, #059669);
  color: white;
}

.card-danger {
  background: linear-gradient(135deg, #EF4444, #DC2626);
  color: white;
}

.card-warning {
  background: linear-gradient(135deg, #F59E0B, #D97706);
  color: white;
}

.card-info {
  background: linear-gradient(135deg, #3B82F6, #2563EB);
  color: white;
}

.card-gradient {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

/* Border */
.card-bordered {
  border: 1px solid var(--border-color);
}

/* Hover Effects */
.card-hoverable {
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.card-hoverable:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
}

.card-clickable {
  cursor: pointer;
}

.card-clickable:active {
  transform: scale(0.98);
}

.card-glow {
  position: relative;
}

.card-glow::before {
  content: '';
  position: absolute;
  inset: -2px;
  background: linear-gradient(135deg, #4F46E5, #7C3AED, #EC4899);
  border-radius: 22px;
  opacity: 0;
  transition: opacity 0.3s;
  z-index: -1;
}

.card-glow:hover::before {
  opacity: 1;
}

.card-selected {
  border: 2px solid #4F46E5;
  box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.1);
}

.card-compact {
  padding: 0;
}

.card-compact .card-content {
  padding: 12px 16px;
}

/* Loading Overlay */
.card-loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  border-radius: 20px;
}

.loading-spinner {
  color: white;
}

.spinning {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* Card Header */
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 20px;
  border-bottom: 1px solid var(--border-color);
}

.card-header-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.card-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(79, 70, 229, 0.1);
  border-radius: 12px;
  color: #4F46E5;
}

.card-title-section {
  flex: 1;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.card-subtitle {
  font-size: 13px;
  color: var(--text-secondary);
  margin-top: 4px;
}

.card-actions {
  display: flex;
  gap: 8px;
}

.card-action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s;
}

.card-action-btn:hover {
  background: var(--bg-primary);
  border-color: #4F46E5;
  color: #4F46E5;
}

.card-action-btn.danger:hover {
  border-color: #EF4444;
  color: #EF4444;
}

/* Card Media */
.card-media {
  position: relative;
  overflow: hidden;
}

.card-image {
  width: 100%;
  height: 200px;
  object-fit: cover;
  transition: transform 0.3s;
}

.card-hoverable:hover .card-image {
  transform: scale(1.05);
}

.card-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(10px);
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
  color: white;
}

/* Card Content */
.card-content {
  padding: 20px;
}

/* Card Footer */
.card-footer {
  padding: 16px 20px;
  border-top: 1px solid var(--border-color);
  background: var(--bg-secondary);
}

.card-footer-content {
  font-size: 13px;
  color: var(--text-secondary);
}

/* Card Stats */
.card-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: 16px;
  padding: 16px 20px;
  border-top: 1px solid var(--border-color);
  background: var(--bg-secondary);
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.stat-label {
  font-size: 11px;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
}

.stat-trend {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: 10px;
  font-weight: 600;
}

.stat-trend.positive {
  color: #10B981;
}

.stat-trend.negative {
  color: #EF4444;
}

/* Selection Checkbox */
.card-checkbox {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 5;
}

.card-checkbox input {
  width: 20px;
  height: 20px;
  cursor: pointer;
  accent-color: #4F46E5;
}

/* Remove Button */
.card-remove {
  position: absolute;
  top: 12px;
  right: 12px;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(10px);
  border: none;
  border-radius: 50%;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: white;
  transition: all 0.2s;
  z-index: 5;
}

.card-remove:hover {
  background: #EF4444;
  transform: scale(1.1);
}

/* Variant Specific Styles */
.card-primary .card-header,
.card-success .card-header,
.card-danger .card-header,
.card-warning .card-header,
.card-info .card-header,
.card-gradient .card-header {
  border-bottom-color: rgba(255, 255, 255, 0.2);
}

.card-primary .card-footer,
.card-success .card-footer,
.card-danger .card-footer,
.card-warning .card-footer,
.card-info .card-footer,
.card-gradient .card-footer {
  background: rgba(0, 0, 0, 0.1);
  border-top-color: rgba(255, 255, 255, 0.2);
}

.card-primary .card-stats,
.card-success .card-stats,
.card-danger .card-stats,
.card-warning .card-stats,
.card-info .card-stats,
.card-gradient .card-stats {
  background: rgba(0, 0, 0, 0.1);
  border-top-color: rgba(255, 255, 255, 0.2);
}

.card-primary .stat-value,
.card-success .stat-value,
.card-danger .stat-value,
.card-warning .stat-value,
.card-info .stat-value,
.card-gradient .stat-value {
  color: white;
}

/* Dark Mode Adjustments */
:root.dark .card {
  background: var(--bg-primary);
}

:root.dark .card-bordered {
  border-color: var(--border-color);
}

/* Responsive */
@media (max-width: 768px) {
  .card-title {
    font-size: 14px;
  }
  
  .card-subtitle {
    font-size: 11px;
  }
  
  .card-content {
    padding: 16px;
  }
  
  .card-stats {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .stat-value {
    font-size: 20px;
  }
  
  .card-image {
    height: 160px;
  }
}
</style>
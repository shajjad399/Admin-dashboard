<template>
  <div 
    class="stat-card" 
    :class="[
      `stat-card-${variant}`,
      {
        'stat-card-hoverable': hoverable,
        'stat-card-loading': loading,
        'stat-card-compact': compact,
        'stat-card-with-progress': showProgress,
        'stat-card-trend-up': trend > 0,
        'stat-card-trend-down': trend < 0
      }
    ]"
    @click="handleClick"
  >
    <!-- Loading Overlay -->
    <div v-if="loading" class="stat-card-loading">
      <div class="loading-spinner"></div>
    </div>

    <!-- Card Content -->
    <div class="stat-card-content">
      <!-- Left Section - Icon -->
      <div class="stat-card-icon-wrapper">
        <div class="stat-card-icon" :style="{ background: iconBgColor }">
          <component :is="icon" :size="iconSize" :stroke-width="1.5" />
        </div>
      </div>

      <!-- Right Section - Stats -->
      <div class="stat-card-info">
        <div class="stat-card-header">
          <h3 class="stat-card-title">{{ title }}</h3>
          <div v-if="trend !== undefined" class="stat-card-trend">
            <TrendingUp v-if="trend > 0" :size="14" />
            <TrendingDown v-else-if="trend < 0" :size="14" />
            <Minus v-else :size="14" />
            <span>{{ Math.abs(trend) }}%</span>
          </div>
        </div>

        <div class="stat-card-value-wrapper">
          <p class="stat-card-value">{{ formattedValue }}</p>
          <p v-if="comparison" class="stat-card-comparison">
            vs {{ comparison }}
          </p>
        </div>

        <p v-if="description" class="stat-card-description">
          {{ description }}
        </p>
      </div>
    </div>

    <!-- Progress Bar -->
    <div v-if="showProgress" class="stat-card-progress">
      <div class="progress-bar">
        <div 
          class="progress-fill" 
          :style="{ width: `${progressPercentage}%` }"
          :class="progressColorClass"
        ></div>
      </div>
      <div class="progress-labels">
        <span>{{ progressLabel || 'Progress' }}</span>
        <span>{{ progressPercentage }}%</span>
      </div>
    </div>

    <!-- Footer with Additional Info -->
    <div v-if="$slots.footer || footerText" class="stat-card-footer">
      <slot name="footer">
        <span v-if="footerText" class="footer-text">
          <component :is="footerIcon" v-if="footerIcon" :size="12" />
          {{ footerText }}
        </span>
      </slot>
    </div>

    <!-- Mini Chart (Sparkline) -->
    <div v-if="sparklineData && sparklineData.length" class="stat-card-sparkline">
      <canvas ref="sparklineCanvas" :width="200" :height="40"></canvas>
    </div>

    <!-- Tooltip -->
    <div v-if="tooltip" class="stat-card-tooltip">
      <Info :size="14" />
      <span class="tooltip-text">{{ tooltip }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, watch } from 'vue'
import {
  TrendingUp, TrendingDown, Minus, Info,
  DollarSign, Users, ShoppingBag, Eye, Activity,
  Clock, Calendar, Award, Target, Zap, Star
} from 'lucide-vue-next'

const props = defineProps({
  // Basic Props
  title: {
    type: String,
    required: true
  },
  value: {
    type: [Number, String],
    required: true
  },
  icon: {
    type: [Object, String],
    default: Activity
  },
  
  // Value Formatting
  prefix: {
    type: String,
    default: ''
  },
  suffix: {
    type: String,
    default: ''
  },
  format: {
    type: String,
    default: 'number', // number, currency, percentage, time, custom
    validator: (value) => ['number', 'currency', 'percentage', 'time', 'custom'].includes(value)
  },
  decimalPlaces: {
    type: Number,
    default: 0
  },
  
  // Trend
  trend: {
    type: Number,
    default: undefined
  },
  comparison: {
    type: String,
    default: ''
  },
  
  // Description
  description: {
    type: String,
    default: ''
  },
  
  // Variants
  variant: {
    type: String,
    default: 'default',
    validator: (value) => ['default', 'primary', 'success', 'danger', 'warning', 'info', 'purple', 'pink', 'indigo'].includes(value)
  },
  
  // Icon Color
  iconBgColor: {
    type: String,
    default: ''
  },
  
  // Progress Bar
  showProgress: {
    type: Boolean,
    default: false
  },
  progressPercentage: {
    type: Number,
    default: 0
  },
  progressLabel: {
    type: String,
    default: ''
  },
  progressColor: {
    type: String,
    default: 'primary'
  },
  
  // Sparkline Chart
  sparklineData: {
    type: Array,
    default: () => []
  },
  
  // Footer
  footerText: {
    type: String,
    default: ''
  },
  footerIcon: {
    type: [Object, String],
    default: null
  },
  
  // Behaviors
  hoverable: {
    type: Boolean,
    default: true
  },
  loading: {
    type: Boolean,
    default: false
  },
  compact: {
    type: Boolean,
    default: false
  },
  clickable: {
    type: Boolean,
    default: false
  },
  tooltip: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['click'])

// Refs
const sparklineCanvas = ref(null)
let sparklineChart = null

// Computed
const iconSize = computed(() => props.compact ? 24 : 32)

const formattedValue = computed(() => {
  let value = props.value
  
  // Handle different formats
  switch (props.format) {
    case 'currency':
      value = formatCurrency(value)
      break
    case 'percentage':
      value = `${value}%`
      break
    case 'time':
      value = formatTime(value)
      break
    case 'number':
      value = formatNumber(value)
      break
    default:
      value = value
  }
  
  return `${props.prefix}${value}${props.suffix}`
})

const progressColorClass = computed(() => {
  const colors = {
    primary: 'progress-primary',
    success: 'progress-success',
    danger: 'progress-danger',
    warning: 'progress-warning',
    info: 'progress-info'
  }
  return colors[props.progressColor] || 'progress-primary'
})

// Methods
const formatNumber = (num) => {
  if (num === null || num === undefined) return '0'
  
  const n = Number(num)
  if (isNaN(n)) return num
  
  if (props.decimalPlaces > 0) {
    return n.toFixed(props.decimalPlaces).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  }
  
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M'
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K'
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

const formatCurrency = (num) => {
  const n = Number(num)
  if (isNaN(n)) return num
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: props.decimalPlaces,
    maximumFractionDigits: props.decimalPlaces
  }).format(n)
}

const formatTime = (value) => {
  if (typeof value === 'number') {
    const hours = Math.floor(value)
    const minutes = Math.round((value - hours) * 60)
    return `${hours}h ${minutes}m`
  }
  return value
}

// Draw Sparkline
const drawSparkline = () => {
  if (!sparklineCanvas.value || !props.sparklineData.length) return
  
  const canvas = sparklineCanvas.value
  const ctx = canvas.getContext('2d')
  const width = canvas.width
  const height = canvas.height
  
  // Clear canvas
  ctx.clearRect(0, 0, width, height)
  
  // Find min and max for scaling
  const values = props.sparklineData
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min
  
  // Calculate points
  const points = values.map((value, index) => {
    const x = (index / (values.length - 1)) * width
    const y = height - ((value - min) / range) * height
    return { x, y }
  })
  
  // Draw line
  ctx.beginPath()
  ctx.moveTo(points[0].x, points[0].y)
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y)
  }
  
  // Set line style based on trend
  const trend = values[values.length - 1] - values[0]
  ctx.strokeStyle = trend >= 0 ? '#10B981' : '#EF4444'
  ctx.lineWidth = 2
  ctx.stroke()
  
  // Fill area under line
  ctx.lineTo(points[points.length - 1].x, height)
  ctx.lineTo(points[0].x, height)
  ctx.fillStyle = trend >= 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'
  ctx.fill()
}

const handleClick = () => {
  if (props.clickable) {
    emit('click')
  }
}

// Watch for sparkline data changes
watch(() => props.sparklineData, () => {
  drawSparkline()
}, { deep: true })

onMounted(() => {
  drawSparkline()
})
</script>

<style scoped>
.stat-card {
  position: relative;
  background: var(--bg-primary);
  border-radius: 20px;
  padding: 20px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  border: 1px solid var(--border-color);
}

/* Variants */
.stat-card-primary {
  background: linear-gradient(135deg, #4F46E5, #7C3AED);
  color: white;
}

.stat-card-primary .stat-card-title,
.stat-card-primary .stat-card-description,
.stat-card-primary .stat-card-comparison {
  color: rgba(255, 255, 255, 0.8);
}

.stat-card-primary .stat-card-value {
  color: white;
}

.stat-card-success {
  background: linear-gradient(135deg, #10B981, #059669);
  color: white;
}

.stat-card-danger {
  background: linear-gradient(135deg, #EF4444, #DC2626);
  color: white;
}

.stat-card-warning {
  background: linear-gradient(135deg, #F59E0B, #D97706);
  color: white;
}

.stat-card-info {
  background: linear-gradient(135deg, #3B82F6, #2563EB);
  color: white;
}

.stat-card-purple {
  background: linear-gradient(135deg, #8B5CF6, #7C3AED);
  color: white;
}

.stat-card-pink {
  background: linear-gradient(135deg, #EC4899, #DB2777);
  color: white;
}

.stat-card-indigo {
  background: linear-gradient(135deg, #6366F1, #4F46E5);
  color: white;
}

/* Hover Effect */
.stat-card-hoverable {
  cursor: pointer;
}

.stat-card-hoverable:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
}

/* Clickable */
.stat-card[clickable="true"] {
  cursor: pointer;
}

.stat-card[clickable="true"]:active {
  transform: scale(0.98);
}

/* Loading State */
.stat-card-loading {
  opacity: 0.6;
  pointer-events: none;
}

.stat-card-loading .loading-spinner {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 30px;
  height: 30px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: translate(-50%, -50%) rotate(360deg); }
}

/* Compact Mode */
.stat-card-compact {
  padding: 16px;
}

.stat-card-compact .stat-card-icon {
  width: 48px;
  height: 48px;
}

.stat-card-compact .stat-card-value {
  font-size: 24px;
}

/* Content Layout */
.stat-card-content {
  display: flex;
  gap: 16px;
  position: relative;
}

.stat-card-icon-wrapper {
  flex-shrink: 0;
}

.stat-card-icon {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(79, 70, 229, 0.1);
  color: #4F46E5;
}

.stat-card-primary .stat-card-icon,
.stat-card-success .stat-card-icon,
.stat-card-danger .stat-card-icon,
.stat-card-warning .stat-card-icon,
.stat-card-info .stat-card-icon,
.stat-card-purple .stat-card-icon,
.stat-card-pink .stat-card-icon,
.stat-card-indigo .stat-card-icon {
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

.stat-card-info {
  flex: 1;
}

.stat-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.stat-card-title {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
  margin: 0;
}

.stat-card-trend {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
}

.stat-card-trend-up .stat-card-trend {
  background: rgba(16, 185, 129, 0.1);
  color: #10B981;
}

.stat-card-trend-down .stat-card-trend {
  background: rgba(239, 68, 68, 0.1);
  color: #EF4444;
}

.stat-card-value-wrapper {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 4px;
  flex-wrap: wrap;
}

.stat-card-value {
  font-size: 32px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
}

.stat-card-comparison {
  font-size: 12px;
  color: var(--text-secondary);
}

.stat-card-description {
  font-size: 12px;
  color: var(--text-secondary);
  margin: 0;
}

/* Progress Bar */
.stat-card-progress {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--border-color);
}

.progress-bar {
  height: 6px;
  background: var(--bg-secondary);
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.3s ease;
}

.progress-primary {
  background: linear-gradient(90deg, #4F46E5, #7C3AED);
}

.progress-success {
  background: linear-gradient(90deg, #10B981, #059669);
}

.progress-danger {
  background: linear-gradient(90deg, #EF4444, #DC2626);
}

.progress-warning {
  background: linear-gradient(90deg, #F59E0B, #D97706);
}

.progress-info {
  background: linear-gradient(90deg, #3B82F6, #2563EB);
}

.progress-labels {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: var(--text-secondary);
}

/* Footer */
.stat-card-footer {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--border-color);
  font-size: 11px;
  color: var(--text-secondary);
}

.footer-text {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

/* Sparkline */
.stat-card-sparkline {
  margin-top: 16px;
  height: 40px;
}

.stat-card-sparkline canvas {
  width: 100%;
  height: 100%;
}

/* Tooltip */
.stat-card-tooltip {
  position: absolute;
  top: 16px;
  right: 16px;
  cursor: help;
  color: var(--text-secondary);
  transition: color 0.2s;
}

.stat-card-tooltip:hover {
  color: #4F46E5;
}

.tooltip-text {
  position: absolute;
  top: 100%;
  right: 0;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 11px;
  white-space: nowrap;
  opacity: 0;
  visibility: hidden;
  transition: all 0.2s;
  z-index: 10;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-card-tooltip:hover .tooltip-text {
  opacity: 1;
  visibility: visible;
}

/* Responsive */
@media (max-width: 768px) {
  .stat-card {
    padding: 16px;
  }
  
  .stat-card-icon {
    width: 48px;
    height: 48px;
  }
  
  .stat-card-value {
    font-size: 24px;
  }
  
  .stat-card-title {
    font-size: 12px;
  }
}
</style>
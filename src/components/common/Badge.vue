<template>
  <span 
    class="badge" 
    :class="[
      `badge-${variant}`,
      `badge-${size}`,
      {
        'badge-pill': pill,
        'badge-outline': outline,
        'badge-glow': glow,
        'badge-animated': animated,
        'badge-clickable': clickable,
        'badge-dot': dot,
        'badge-icon-only': iconOnly
      }
    ]"
    @click="handleClick"
  >
    <!-- Dot Indicator -->
    <span v-if="dot" class="badge-dot-indicator" :class="{ 'pulse': animated }"></span>
    
    <!-- Icon -->
    <component 
      v-if="icon" 
      :is="icon" 
      :size="iconSize" 
      class="badge-icon"
    />
    
    <!-- Content -->
    <slot>
      <span class="badge-text">{{ text }}</span>
    </slot>
    
    <!-- Close Button -->
    <button 
      v-if="closable" 
      class="badge-close" 
      @click.stop="$emit('close')"
    >
      <X :size="iconSize" />
    </button>
    
    <!-- Counter Badge -->
    <span v-if="count" class="badge-count">{{ count > 99 ? '99+' : count }}</span>
  </span>
</template>

<script setup>
import { computed } from 'vue'
import { X } from 'lucide-vue-next'

const props = defineProps({
  // Content
  text: {
    type: String,
    default: ''
  },
  icon: {
    type: [Object, String],
    default: null
  },
  count: {
    type: Number,
    default: null
  },
  
  // Variants
  variant: {
    type: String,
    default: 'default',
    validator: (value) => ['default', 'primary', 'success', 'danger', 'warning', 'info', 'purple', 'pink', 'indigo', 'cyan'].includes(value)
  },
  
  // Sizes
  size: {
    type: String,
    default: 'md',
    validator: (value) => ['sm', 'md', 'lg'].includes(value)
  },
  
  // Styles
  pill: {
    type: Boolean,
    default: false
  },
  outline: {
    type: Boolean,
    default: false
  },
  glow: {
    type: Boolean,
    default: false
  },
  dot: {
    type: Boolean,
    default: false
  },
  
  // Behaviors
  clickable: {
    type: Boolean,
    default: false
  },
  animated: {
    type: Boolean,
    default: false
  },
  closable: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['click', 'close'])

// Computed
const iconSize = computed(() => {
  switch (props.size) {
    case 'sm': return 12
    case 'lg': return 18
    default: return 14
  }
})

const iconOnly = computed(() => {
  return !props.text && !props.$slots.default && props.icon
})

// Methods
const handleClick = () => {
  if (props.clickable) {
    emit('click')
  }
}
</script>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-weight: 500;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
}

/* Variant Styles - Solid */
.badge-default {
  background: var(--bg-secondary);
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
}

.badge-primary {
  background: linear-gradient(135deg, #4F46E5, #7C3AED);
  color: white;
}

.badge-success {
  background: linear-gradient(135deg, #10B981, #059669);
  color: white;
}

.badge-danger {
  background: linear-gradient(135deg, #EF4444, #DC2626);
  color: white;
}

.badge-warning {
  background: linear-gradient(135deg, #F59E0B, #D97706);
  color: white;
}

.badge-info {
  background: linear-gradient(135deg, #3B82F6, #2563EB);
  color: white;
}

.badge-purple {
  background: linear-gradient(135deg, #8B5CF6, #7C3AED);
  color: white;
}

.badge-pink {
  background: linear-gradient(135deg, #EC4899, #DB2777);
  color: white;
}

.badge-indigo {
  background: linear-gradient(135deg, #6366F1, #4F46E5);
  color: white;
}

.badge-cyan {
  background: linear-gradient(135deg, #06B6D4, #0891B2);
  color: white;
}

/* Outline Variants */
.badge-outline {
  background: transparent;
  border-width: 1px;
  border-style: solid;
}

.badge-outline.badge-default {
  border-color: var(--border-color);
  color: var(--text-secondary);
}

.badge-outline.badge-primary {
  border-color: #4F46E5;
  color: #4F46E5;
}

.badge-outline.badge-success {
  border-color: #10B981;
  color: #10B981;
}

.badge-outline.badge-danger {
  border-color: #EF4444;
  color: #EF4444;
}

.badge-outline.badge-warning {
  border-color: #F59E0B;
  color: #F59E0B;
}

.badge-outline.badge-info {
  border-color: #3B82F6;
  color: #3B82F6;
}

.badge-outline.badge-purple {
  border-color: #8B5CF6;
  color: #8B5CF6;
}

/* Size Variants */
.badge-sm {
  padding: 2px 8px;
  font-size: 10px;
  border-radius: 4px;
}

.badge-md {
  padding: 4px 12px;
  font-size: 12px;
  border-radius: 6px;
}

.badge-lg {
  padding: 6px 16px;
  font-size: 14px;
  border-radius: 8px;
}

/* Pill Shape */
.badge-pill {
  border-radius: 9999px;
}

/* Glow Effect */
.badge-glow {
  box-shadow: 0 0 8px currentColor;
  animation: glow-pulse 2s infinite;
}

@keyframes glow-pulse {
  0%, 100% {
    box-shadow: 0 0 4px currentColor;
  }
  50% {
    box-shadow: 0 0 12px currentColor;
  }
}

/* Clickable Badge */
.badge-clickable {
  cursor: pointer;
  transition: all 0.2s;
}

.badge-clickable:hover {
  transform: translateY(-2px);
  filter: brightness(1.05);
}

.badge-clickable:active {
  transform: translateY(0);
}

/* Animated Badge */
.badge-animated {
  animation: badge-pulse 1.5s ease-in-out infinite;
}

@keyframes badge-pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.05);
    opacity: 0.9;
  }
}

/* Dot Badge */
.badge-dot {
  padding-left: 20px;
  position: relative;
}

.badge-dot-indicator {
  position: absolute;
  left: 8px;
  top: 50%;
  transform: translateY(-50%);
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.badge-dot-indicator.pulse {
  animation: dot-pulse 1.5s infinite;
}

@keyframes dot-pulse {
  0%, 100% {
    opacity: 1;
    transform: translateY(-50%) scale(1);
  }
  50% {
    opacity: 0.5;
    transform: translateY(-50%) scale(1.2);
  }
}

/* Icon Only Badge */
.badge-icon-only {
  padding: 0;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.badge-icon-only.badge-sm {
  width: 18px;
  height: 18px;
}

.badge-icon-only.badge-lg {
  width: 32px;
  height: 32px;
}

/* Badge Icon */
.badge-icon {
  flex-shrink: 0;
}

/* Close Button */
.badge-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 0;
  margin: 0;
  color: currentColor;
  opacity: 0.6;
  transition: opacity 0.2s;
  border-radius: 50%;
}

.badge-close:hover {
  opacity: 1;
}

/* Count Badge */
.badge-count {
  position: absolute;
  top: -8px;
  right: -8px;
  background: #EF4444;
  color: white;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 9999px;
  min-width: 18px;
  text-align: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

/* Hover Effects */
.badge:hover {
  filter: brightness(0.95);
}

.badge-outline:hover {
  background: currentColor;
  color: white;
}

/* Dark Mode Adjustments */
:root.dark .badge-default {
  background: var(--bg-secondary);
  color: var(--text-secondary);
}

/* Responsive */
@media (max-width: 768px) {
  .badge-lg {
    padding: 4px 12px;
    font-size: 12px;
  }
  
  .badge-md {
    padding: 3px 10px;
    font-size: 11px;
  }
}
</style>
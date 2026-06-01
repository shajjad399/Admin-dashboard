<template>
  <div class="analytics-container">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h1 class="page-title">Analytics Dashboard</h1>
        <p class="page-subtitle">Track your business performance with real-time insights</p>
      </div>
      <div class="header-actions">
        <div class="date-range-picker">
          <Calendar :size="18" />
          <select v-model="dateRange" @change="updateDateRange">
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="week">Last 7 Days</option>
            <option value="month">Last 30 Days</option>
            <option value="quarter">Last 90 Days</option>
            <option value="year">This Year</option>
          </select>
        </div>
        <button class="export-btn" @click="exportData">
          <Download :size="18" />
          Export Report
        </button>
      </div>
    </div>

    <!-- Key Metrics -->
    <div class="metrics-grid">
      <div class="metric-card" v-for="metric in metrics" :key="metric.title">
        <div class="metric-header">
          <div class="metric-icon" :class="metric.color">
            <component :is="metric.icon" :size="24" />
          </div>
          <span class="metric-trend" :class="metric.trend > 0 ? 'positive' : 'negative'">
            <TrendingUp v-if="metric.trend > 0" :size="14" />
            <TrendingDown v-else :size="14" />
            {{ Math.abs(metric.trend) }}%
          </span>
        </div>
        <div class="metric-body">
          <h3 class="metric-title">{{ metric.title }}</h3>
          <p class="metric-value">{{ formatValue(metric.value, metric.type) }}</p>
        </div>
        <div class="metric-footer">
          <span class="metric-compare">vs previous period</span>
        </div>
      </div>
    </div>

    <!-- Charts Row 1 -->
    <div class="charts-row">
      <!-- Revenue Chart -->
      <div class="chart-card large">
        <div class="chart-header">
          <div>
            <h3>Revenue Overview</h3>
            <p>Monthly revenue and transaction trends</p>
          </div>
          <div class="chart-actions">
            <button 
              v-for="chartType in ['line', 'bar']" 
              :key="chartType"
              :class="{ active: revenueChartType === chartType }"
              @click="revenueChartType = chartType"
            >
              <component :is="chartType === 'line' ? TrendingUp : BarChart3" :size="16" />
            </button>
          </div>
        </div>
        <div class="chart-wrapper">
          <canvas ref="revenueChart"></canvas>
        </div>
      </div>

      <!-- Traffic Sources -->
      <div class="chart-card">
        <div class="chart-header">
          <div>
            <h3>Traffic Sources</h3>
            <p>Where your visitors come from</p>
          </div>
        </div>
        <div class="chart-wrapper">
          <canvas ref="trafficChart"></canvas>
        </div>
        <div class="chart-legend">
          <div v-for="source in trafficSources" :key="source.name" class="legend-item">
            <span class="legend-color" :style="{ background: source.color }"></span>
            <span class="legend-name">{{ source.name }}</span>
            <span class="legend-value">{{ source.percentage }}%</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Charts Row 2 -->
    <div class="charts-row">
      <!-- User Growth -->
      <div class="chart-card">
        <div class="chart-header">
          <div>
            <h3>User Growth</h3>
            <p>New user registration trend</p>
          </div>
        </div>
        <div class="chart-wrapper">
          <canvas ref="userGrowthChart"></canvas>
        </div>
      </div>

      <!-- Top Products -->
      <div class="chart-card">
        <div class="chart-header">
          <div>
            <h3>Top Performing Products</h3>
            <p>Best selling items this month</p>
          </div>
        </div>
        <div class="top-products-list">
          <div v-for="(product, index) in topProducts" :key="product.id" class="product-item">
            <div class="product-rank">{{ index + 1 }}</div>
            <div class="product-info">
              <p class="product-name">{{ product.name }}</p>
              <p class="product-sales">{{ product.sales }} sales</p>
            </div>
            <div class="product-revenue">${{ formatNumber(product.revenue) }}</div>
            <div class="product-growth" :class="product.growth > 0 ? 'positive' : 'negative'">
              {{ product.growth > 0 ? '+' : '' }}{{ product.growth }}%
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Conversion Funnel -->
    <div class="full-width-card">
      <div class="chart-header">
        <div>
          <h3>Conversion Funnel</h3>
          <p>User journey from visit to purchase</p>
        </div>
      </div>
      <div class="funnel-container">
        <div class="funnel-steps">
          <div 
            v-for="(step, index) in funnelData" 
            :key="step.name"
            class="funnel-step"
            :style="{ width: `${step.percentage}%` }"
          >
            <div class="funnel-step-content">
              <span class="step-number">{{ index + 1 }}</span>
              <div class="step-info">
                <p class="step-name">{{ step.name }}</p>
                <p class="step-count">{{ formatNumber(step.count) }}</p>
              </div>
              <span class="step-percentage">{{ step.percentage }}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Detailed Stats Table -->
    <div class="full-width-card">
      <div class="chart-header">
        <div>
          <h3>Detailed Statistics</h3>
          <p>Daily breakdown of key metrics</p>
        </div>
        <button class="view-all-btn" @click="viewAllStats">View All →</button>
      </div>
      <div class="stats-table-container">
        <table class="stats-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Visitors</th>
              <th>Page Views</th>
              <th>Bounce Rate</th>
              <th>Conversions</th>
              <th>Revenue</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="stat in recentStats" :key="stat.date">
              <td>{{ formatDate(stat.date) }}</td>
              <td>{{ formatNumber(stat.visitors) }}</td>
              <td>{{ formatNumber(stat.pageViews) }}</td>
              <td>{{ stat.bounceRate }}%</td>
              <td>{{ stat.conversions }}%</td>
              <td>${{ formatNumber(stat.revenue) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Real-time Activity -->
    <div class="full-width-card">
      <div class="chart-header">
        <div>
          <h3>Real-time Activity</h3>
          <p>Live user actions on your platform</p>
        </div>
        <span class="live-badge">
          <span class="live-dot"></span>
          LIVE
        </span>
      </div>
      <div class="activity-feed">
        <div v-for="activity in recentActivities" :key="activity.id" class="activity-item">
          <div class="activity-icon" :class="activity.type">
            <component :is="getActivityIcon(activity.type)" :size="16" />
          </div>
          <div class="activity-content">
            <p class="activity-text">
              <strong>{{ activity.user }}</strong> {{ activity.action }}
              <span v-if="activity.target">"{{ activity.target }}"</span>
            </p>
            <span class="activity-time">{{ activity.time }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useToast } from 'vue-toastification'
import {
  TrendingUp, TrendingDown, Users, DollarSign, ShoppingBag, Eye,
  Calendar, Download, BarChart3, Activity, UserPlus, MousePointer,
  CheckCircle, Clock, Award, Globe, Target, Zap
} from 'lucide-vue-next'
import { Chart, registerables } from 'chart.js'
Chart.register(...registerables)

const toast = useToast()

// State
const dateRange = ref('month')
const revenueChartType = ref('line')
const revenueChart = ref(null)
const trafficChart = ref(null)
const userGrowthChart = ref(null)

// Metrics Data
const metrics = ref([
  {
    title: 'Total Revenue',
    value: 124589,
    type: 'currency',
    trend: 12.5,
    color: 'blue',
    icon: DollarSign
  },
  {
    title: 'Total Users',
    value: 2847,
    type: 'number',
    trend: 8.2,
    color: 'green',
    icon: Users
  },
  {
    title: 'Conversion Rate',
    value: 3.24,
    type: 'percentage',
    trend: -0.5,
    color: 'purple',
    icon: Target
  },
  {
    title: 'Avg. Session',
    value: '4:32',
    type: 'time',
    trend: 15.3,
    color: 'orange',
    icon: Clock
  }
])

// Traffic Sources
const trafficSources = ref([
  { name: 'Organic Search', percentage: 45, color: '#4F46E5' },
  { name: 'Direct', percentage: 25, color: '#10B981' },
  { name: 'Social Media', percentage: 18, color: '#F59E0B' },
  { name: 'Referral', percentage: 8, color: '#EF4444' },
  { name: 'Email', percentage: 4, color: '#8B5CF6' }
])

// Top Products
const topProducts = ref([
  { id: 1, name: 'Premium Plan', sales: 284, revenue: 28400, growth: 23 },
  { id: 2, name: 'Pro Dashboard', sales: 192, revenue: 19200, growth: 15 },
  { id: 3, name: 'Analytics Pro', sales: 156, revenue: 15600, growth: -5 },
  { id: 4, name: 'Team Bundle', sales: 98, revenue: 14700, growth: 32 },
  { id: 5, name: 'Enterprise', sales: 45, revenue: 22500, growth: 18 }
])

// Funnel Data
const funnelData = ref([
  { name: 'Visitors', count: 100000, percentage: 100 },
  { name: 'Product View', count: 45000, percentage: 45 },
  { name: 'Add to Cart', count: 22500, percentage: 22.5 },
  { name: 'Checkout', count: 11250, percentage: 11.25 },
  { name: 'Purchase', count: 6750, percentage: 6.75 }
])

// Recent Statistics
const recentStats = ref([
  { date: '2024-02-20', visitors: 12450, pageViews: 45678, bounceRate: 32.5, conversions: 3.8, revenue: 12450 },
  { date: '2024-02-19', visitors: 11890, pageViews: 43210, bounceRate: 33.2, conversions: 3.6, revenue: 11890 },
  { date: '2024-02-18', visitors: 11234, pageViews: 40987, bounceRate: 34.1, conversions: 3.4, revenue: 11234 },
  { date: '2024-02-17', visitors: 10987, pageViews: 39876, bounceRate: 34.8, conversions: 3.2, revenue: 10987 },
  { date: '2024-02-16', visitors: 11567, pageViews: 42345, bounceRate: 33.5, conversions: 3.5, revenue: 11567 }
])

// Recent Activities
const recentActivities = ref([
  { id: 1, user: 'John Doe', action: 'purchased', target: 'Premium Plan', type: 'purchase', time: 'Just now' },
  { id: 2, user: 'Sarah Smith', action: 'signed up', target: null, type: 'signup', time: '2 minutes ago' },
  { id: 3, user: 'Mike Johnson', action: 'viewed', target: 'Analytics Dashboard', type: 'view', time: '5 minutes ago' },
  { id: 4, user: 'Emma Wilson', action: 'completed', target: 'Level 3', type: 'achievement', time: '10 minutes ago' },
  { id: 5, user: 'Alex Brown', action: 'shared', target: 'Report', type: 'share', time: '15 minutes ago' }
])

// Chart Data
const revenueData = ref({
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  datasets: [
    {
      label: 'Revenue 2024',
      data: [32000, 45000, 38000, 52000, 58000, 62000, 68000, 72000, 75000, 82000, 89000, 95000],
      borderColor: '#4F46E5',
      backgroundColor: 'rgba(79, 70, 229, 0.1)',
      tension: 0.4,
      fill: true
    },
    {
      label: 'Revenue 2023',
      data: [28000, 35000, 32000, 42000, 48000, 52000, 58000, 62000, 65000, 70000, 75000, 80000],
      borderColor: '#10B981',
      backgroundColor: 'rgba(16, 185, 129, 0.05)',
      tension: 0.4,
      fill: true
    }
  ]
})

const trafficChartData = ref({
  labels: trafficSources.value.map(s => s.name),
  datasets: [{
    data: trafficSources.value.map(s => s.percentage),
    backgroundColor: trafficSources.value.map(s => s.color),
    borderWidth: 0
  }]
})

const userGrowthData = ref({
  labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
  datasets: [
    {
      label: 'New Users',
      data: [1240, 1580, 1920, 2150],
      backgroundColor: '#4F46E5',
      borderRadius: 8
    },
    {
      label: 'Active Users',
      data: [3420, 3980, 4520, 4890],
      backgroundColor: '#10B981',
      borderRadius: 8
    }
  ]
})

// Methods
const formatValue = (value, type) => {
  if (type === 'currency') {
    return `$${formatNumber(value)}`
  } else if (type === 'percentage') {
    return `${value}%`
  } else if (type === 'time') {
    return value
  } else {
    return formatNumber(value)
  }
}

const formatNumber = (num) => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

const getActivityIcon = (type) => {
  const icons = {
    purchase: ShoppingBag,
    signup: UserPlus,
    view: Eye,
    achievement: Award,
    share: Globe
  }
  return icons[type] || Activity
}

const updateDateRange = () => {
  toast.info(`Updating data for ${dateRange.value} range...`)
  // Fetch new data based on date range
}

const exportData = () => {
  toast.success('Report export started. Downloading...')
  // Implement export functionality
  setTimeout(() => {
    toast.success('Report exported successfully!')
  }, 1500)
}

const viewAllStats = () => {
  toast.info('Viewing all statistics...')
}

// Initialize Charts
const initRevenueChart = () => {
  const ctx = revenueChart.value.getContext('2d')
  new Chart(ctx, {
    type: revenueChartType.value,
    data: revenueData.value,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: { usePointStyle: true, boxWidth: 6 }
        },
        tooltip: {
          mode: 'index',
          intersect: false,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          titleColor: '#fff',
          bodyColor: '#fff'
        }
      },
      interaction: { mode: 'nearest', axis: 'x', intersect: false },
      scales: {
        y: { beginAtZero: true, grid: { color: 'rgba(0, 0, 0, 0.05)' } },
        x: { grid: { display: false } }
      }
    }
  })
}

const initTrafficChart = () => {
  const ctx = trafficChart.value.getContext('2d')
  new Chart(ctx, {
    type: 'doughnut',
    data: trafficChartData.value,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (ctx) => `${ctx.label}: ${ctx.raw}%` } }
      },
      cutout: '65%'
    }
  })
}

const initUserGrowthChart = () => {
  const ctx = userGrowthChart.value.getContext('2d')
  new Chart(ctx, {
    type: 'bar',
    data: userGrowthData.value,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top', labels: { usePointStyle: true, boxWidth: 6 } }
      },
      scales: {
        y: { beginAtZero: true, grid: { color: 'rgba(0, 0, 0, 0.05)' } },
        x: { grid: { display: false } }
      }
    }
  })
}

// Simulate real-time updates
let interval = null
const startRealTimeUpdates = () => {
  interval = setInterval(() => {
    // Add random activity
    const newActivity = {
      id: Date.now(),
      user: ['John', 'Sarah', 'Mike', 'Emma', 'Alex'][Math.floor(Math.random() * 5)],
      action: ['purchased', 'signed up', 'viewed', 'completed'][Math.floor(Math.random() * 4)],
      target: ['Premium Plan', 'Dashboard', 'Report', 'Analytics'][Math.floor(Math.random() * 4)],
      type: ['purchase', 'signup', 'view', 'achievement'][Math.floor(Math.random() * 4)],
      time: 'Just now'
    }
    recentActivities.value.unshift(newActivity)
    if (recentActivities.value.length > 10) recentActivities.value.pop()
  }, 10000)
}

onMounted(() => {
  initRevenueChart()
  initTrafficChart()
  initUserGrowthChart()
  startRealTimeUpdates()
})

onUnmounted(() => {
  if (interval) clearInterval(interval)
})
</script>

<style scoped>
.analytics-container {
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  flex-wrap: wrap;
  gap: 16px;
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

.header-actions {
  display: flex;
  gap: 12px;
}

.date-range-picker {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 12px;
}

.date-range-picker select {
  background: transparent;
  border: none;
  color: var(--text-primary);
  font-size: 14px;
  cursor: pointer;
}

.export-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 20px;
  background: linear-gradient(135deg, #4F46E5, #7C3AED);
  color: white;
  border: none;
  border-radius: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.export-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
}

/* Metrics Grid */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}

.metric-card {
  background: var(--bg-primary);
  border-radius: 20px;
  padding: 20px;
  transition: all 0.3s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.metric-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
}

.metric-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.metric-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.metric-icon.blue {
  background: rgba(79, 70, 229, 0.1);
  color: #4F46E5;
}

.metric-icon.green {
  background: rgba(16, 185, 129, 0.1);
  color: #10B981;
}

.metric-icon.purple {
  background: rgba(139, 92, 246, 0.1);
  color: #8B5CF6;
}

.metric-icon.orange {
  background: rgba(245, 158, 11, 0.1);
  color: #F59E0B;
}

.metric-trend {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.metric-trend.positive {
  background: rgba(16, 185, 129, 0.1);
  color: #10B981;
}

.metric-trend.negative {
  background: rgba(239, 68, 68, 0.1);
  color: #EF4444;
}

.metric-body {
  margin-bottom: 12px;
}

.metric-title {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.metric-value {
  font-size: 32px;
  font-weight: 700;
  color: var(--text-primary);
}

.metric-footer {
  padding-top: 12px;
  border-top: 1px solid var(--border-color);
}

.metric-compare {
  font-size: 11px;
  color: var(--text-secondary);
}

/* Charts */
.charts-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(450px, 1fr));
  gap: 24px;
  margin-bottom: 32px;
}

.chart-card {
  background: var(--bg-primary);
  border-radius: 20px;
  padding: 24px;
  transition: all 0.3s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.chart-card.large {
  grid-column: span 1;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 12px;
}

.chart-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.chart-header p {
  font-size: 13px;
  color: var(--text-secondary);
}

.chart-actions {
  display: flex;
  gap: 8px;
}

.chart-actions button {
  padding: 6px 10px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  color: var(--text-secondary);
}

.chart-actions button:hover,
.chart-actions button.active {
  background: #4F46E5;
  border-color: #4F46E5;
  color: white;
}

.chart-wrapper {
  position: relative;
  height: 300px;
}

.chart-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid var(--border-color);
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.legend-color {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.legend-name {
  font-size: 12px;
  color: var(--text-secondary);
}

.legend-value {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-primary);
}

/* Top Products */
.top-products-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.product-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: var(--bg-secondary);
  border-radius: 12px;
  transition: all 0.2s;
}

.product-item:hover {
  transform: translateX(4px);
  background: rgba(79, 70, 229, 0.05);
}

.product-rank {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #4F46E5, #7C3AED);
  color: white;
  border-radius: 10px;
  font-weight: 700;
  font-size: 14px;
}

.product-info {
  flex: 1;
}

.product-name {
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.product-sales {
  font-size: 12px;
  color: var(--text-secondary);
}

.product-revenue {
  font-weight: 700;
  color: #10B981;
}

.product-growth {
  padding: 4px 8px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.product-growth.positive {
  background: rgba(16, 185, 129, 0.1);
  color: #10B981;
}

.product-growth.negative {
  background: rgba(239, 68, 68, 0.1);
  color: #EF4444;
}

/* Full Width Card */
.full-width-card {
  background: var(--bg-primary);
  border-radius: 20px;
  padding: 24px;
  margin-bottom: 32px;
  transition: all 0.3s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

/* Funnel */
.funnel-container {
  padding: 20px 0;
}

.funnel-steps {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.funnel-step {
  background: linear-gradient(90deg, #4F46E5, #7C3AED);
  border-radius: 12px;
  transition: all 0.3s;
  cursor: pointer;
}

.funnel-step:hover {
  transform: scale(1.02);
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
}

.funnel-step-content {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  color: white;
}

.step-number {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  font-weight: 700;
}

.step-info {
  flex: 1;
}

.step-name {
  font-weight: 600;
  margin-bottom: 4px;
}

.step-count {
  font-size: 12px;
  opacity: 0.9;
}

.step-percentage {
  font-size: 20px;
  font-weight: 700;
}

/* Stats Table */
.stats-table-container {
  overflow-x: auto;
}

.stats-table {
  width: 100%;
  border-collapse: collapse;
}

.stats-table thead {
  background: var(--bg-secondary);
}

.stats-table th {
  padding: 12px 16px;
  text-align: left;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  border-bottom: 1px solid var(--border-color);
}

.stats-table td {
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-color);
  color: var(--text-primary);
  font-size: 13px;
}

.view-all-btn {
  padding: 6px 12px;
  background: transparent;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  color: var(--text-secondary);
  font-size: 12px;
}

.view-all-btn:hover {
  border-color: #4F46E5;
  color: #4F46E5;
}

/* Live Badge */
.live-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  background: rgba(239, 68, 68, 0.1);
  border-radius: 20px;
  color: #EF4444;
  font-size: 12px;
  font-weight: 600;
}

.live-dot {
  width: 8px;
  height: 8px;
  background: #EF4444;
  border-radius: 50%;
  animation: pulse 1.5s infinite;
}

/* Activity Feed */
.activity-feed {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: 400px;
  overflow-y: auto;
}

.activity-item {
  display: flex;
  gap: 12px;
  padding: 12px;
  background: var(--bg-secondary);
  border-radius: 12px;
  transition: all 0.2s;
}

.activity-item:hover {
  transform: translateX(4px);
  background: rgba(79, 70, 229, 0.05);
}

.activity-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.activity-icon.purchase {
  background: rgba(16, 185, 129, 0.1);
  color: #10B981;
}

.activity-icon.signup {
  background: rgba(79, 70, 229, 0.1);
  color: #4F46E5;
}

.activity-icon.view {
  background: rgba(245, 158, 11, 0.1);
  color: #F59E0B;
}

.activity-icon.achievement {
  background: rgba(139, 92, 246, 0.1);
  color: #8B5CF6;
}

.activity-content {
  flex: 1;
}

.activity-text {
  font-size: 13px;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.activity-text strong {
  color: #4F46E5;
}

.activity-time {
  font-size: 11px;
  color: var(--text-secondary);
}

/* Animations */
@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.5;
    transform: scale(1.2);
  }
}

/* Responsive */
@media (max-width: 1024px) {
  .charts-row {
    grid-template-columns: 1fr;
  }
  
  .chart-card.large {
    grid-column: span 1;
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .metrics-grid {
    grid-template-columns: 1fr;
  }
  
  .metric-value {
    font-size: 24px;
  }
  
  .funnel-step-content {
    padding: 12px 16px;
  }
  
  .step-percentage {
    font-size: 14px;
  }
  
  .stats-table {
    font-size: 12px;
  }
}
</style>
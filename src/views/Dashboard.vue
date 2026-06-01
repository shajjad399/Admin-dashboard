<!-- src/views/Dashboard.vue -->
<template>
  <div class="dashboard">
    <!-- Header Section -->
    <div class="dashboard-header">
      <div>
        <h1 class="dashboard-title">Dashboard</h1>
        <p class="dashboard-subtitle">Welcome back, {{ userName }}! 👋</p>
      </div>
      <div class="date-badge">
        <Calendar :size="16" />
        <span>{{ currentDate }}</span>
      </div>
    </div>

    <!-- Stats Cards Row -->
    <div class="stats-row">
      <div class="stat-box">
        <div class="stat-box-icon purple">
          <DollarSign :size="24" />
        </div>
        <div class="stat-box-info">
          <span class="stat-box-label">Total Revenue</span>
          <span class="stat-box-value">$54,239</span>
          <span class="stat-box-trend up">↑ 12.5%</span>
        </div>
      </div>

      <div class="stat-box">
        <div class="stat-box-icon blue">
          <Users :size="24" />
        </div>
        <div class="stat-box-info">
          <span class="stat-box-label">Total Users</span>
          <span class="stat-box-value">12,847</span>
          <span class="stat-box-trend up">↑ 8.2%</span>
        </div>
      </div>

      <div class="stat-box">
        <div class="stat-box-icon orange">
          <ShoppingBag :size="24" />
        </div>
        <div class="stat-box-info">
          <span class="stat-box-label">Active Orders</span>
          <span class="stat-box-value">1,284</span>
          <span class="stat-box-trend up">↑ 3.1%</span>
        </div>
      </div>

      <div class="stat-box">
        <div class="stat-box-icon green">
          <TrendingUp :size="24" />
        </div>
        <div class="stat-box-info">
          <span class="stat-box-label">Conversion Rate</span>
          <span class="stat-box-value">3.24%</span>
          <span class="stat-box-trend down">↓ 0.5%</span>
        </div>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="charts-row">
      <!-- Revenue Chart -->
      <div class="chart-card">
        <div class="chart-card-header">
          <div>
            <h3>Revenue Overview</h3>
            <p>Monthly revenue trends for 2024</p>
          </div>
          <div class="chart-periods">
            <button class="period-btn active">Month</button>
            <button class="period-btn">Week</button>
            <button class="period-btn">Year</button>
          </div>
        </div>
        <div class="chart-wrapper">
          <canvas ref="revenueChartCanvas"></canvas>
        </div>
      </div>

      <!-- User Analytics Chart -->
      <div class="chart-card">
        <div class="chart-card-header">
          <div>
            <h3>User Analytics</h3>
            <p>User growth metrics overview</p>
          </div>
          <div class="chart-periods">
            <button class="period-btn active">Month</button>
            <button class="period-btn">Week</button>
            <button class="period-btn">Year</button>
          </div>
        </div>
        <div class="chart-wrapper">
          <canvas ref="userChartCanvas"></canvas>
        </div>
      </div>
    </div>

    <!-- Recent Activity Row -->
    <div class="activity-row">
      <!-- Recent Orders -->
      <div class="activity-card">
        <div class="activity-card-header">
          <h3>Recent Orders</h3>
          <button class="view-all">View All →</button>
        </div>
        <div class="orders-list">
          <div class="order-item" v-for="order in recentOrders" :key="order.id">
            <div class="order-info">
              <span class="order-id">#{{ order.id }}</span>
              <span class="order-customer">{{ order.customer }}</span>
            </div>
            <div class="order-amount">${{ order.amount }}</div>
            <div class="order-status" :class="order.status">{{ order.status }}</div>
          </div>
        </div>
      </div>

      <!-- Top Products -->
      <div class="activity-card">
        <div class="activity-card-header">
          <h3>Top Products</h3>
          <button class="view-all">View All →</button>
        </div>
        <div class="products-list">
          <div class="product-item" v-for="product in topProducts" :key="product.id">
            <div class="product-rank">{{ product.rank }}</div>
            <div class="product-info">
              <span class="product-name">{{ product.name }}</span>
              <span class="product-sales">{{ product.sales }} sales</span>
            </div>
            <div class="product-revenue">${{ product.revenue }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { 
  Calendar, DollarSign, Users, ShoppingBag, TrendingUp 
} from 'lucide-vue-next'
import { format } from 'date-fns'
import { Chart, registerables } from 'chart.js'
Chart.register(...registerables)

// Store
const authStore = useAuthStore()
const userName = ref(authStore.userName || 'Admin')
const currentDate = ref(format(new Date(), 'EEEE, MMMM do, yyyy'))

// Chart refs
const revenueChartCanvas = ref(null)
const userChartCanvas = ref(null)

// Mock data
const recentOrders = ref([
  { id: 'ORD-001', customer: 'John Doe', amount: '299.00', status: 'completed' },
  { id: 'ORD-002', customer: 'Jane Smith', amount: '499.00', status: 'pending' },
  { id: 'ORD-003', customer: 'Mike Johnson', amount: '149.00', status: 'completed' },
  { id: 'ORD-004', customer: 'Sarah Wilson', amount: '899.00', status: 'processing' },
  { id: 'ORD-005', customer: 'Alex Brown', amount: '249.00', status: 'completed' }
])

const topProducts = ref([
  { id: 1, rank: '#1', name: 'Premium Plan', sales: 284, revenue: '28,400' },
  { id: 2, rank: '#2', name: 'Pro Dashboard', sales: 192, revenue: '19,200' },
  { id: 3, rank: '#3', name: 'Analytics Pro', sales: 156, revenue: '15,600' },
  { id: 4, rank: '#4', name: 'Team Bundle', sales: 98, revenue: '14,700' },
  { id: 5, rank: '#5', name: 'Enterprise', sales: 45, revenue: '22,500' }
])

// Initialize Charts
onMounted(() => {
  // Revenue Line Chart
  if (revenueChartCanvas.value) {
    new Chart(revenueChartCanvas.value, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        datasets: [{
          label: 'Revenue 2024',
          data: [32000, 45000, 38000, 52000, 58000, 62000, 68000, 72000, 75000, 82000, 89000, 95000],
          borderColor: '#4F46E5',
          backgroundColor: 'rgba(79, 70, 229, 0.05)',
          tension: 0.4,
          fill: true,
          pointBackgroundColor: '#4F46E5',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { 
            backgroundColor: '#1f2937',
            titleColor: '#fff',
            bodyColor: '#9ca3af',
            padding: 10,
            cornerRadius: 8
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(0, 0, 0, 0.05)' },
            ticks: { callback: (val) => '$' + val.toLocaleString() }
          },
          x: { grid: { display: false } }
        }
      }
    })
  }

  // User Analytics Bar Chart
  if (userChartCanvas.value) {
    new Chart(userChartCanvas.value, {
      type: 'bar',
      data: {
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
        datasets: [
          {
            label: 'New Users',
            data: [1240, 1580, 1920, 2150],
            backgroundColor: '#4F46E5',
            borderRadius: 8,
            barPercentage: 0.6,
            categoryPercentage: 0.8
          },
          {
            label: 'Active Users',
            data: [3420, 3980, 4520, 4890],
            backgroundColor: '#10B981',
            borderRadius: 8,
            barPercentage: 0.6,
            categoryPercentage: 0.8
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { 
            position: 'top',
            labels: { usePointStyle: true, boxWidth: 6 }
          },
          tooltip: { 
            backgroundColor: '#1f2937',
            cornerRadius: 8
          }
        },
        scales: {
          y: { 
            beginAtZero: true,
            grid: { color: 'rgba(0, 0, 0, 0.05)' }
          },
          x: { grid: { display: false } }
        }
      }
    })
  }
})
</script>

<style scoped>
.dashboard {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0;
}

/* Header */
.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  flex-wrap: wrap;
  gap: 16px;
}

.dashboard-title {
  font-size: 28px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.dashboard-subtitle {
  font-size: 14px;
  color: var(--text-secondary);
}

.date-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  font-size: 14px;
  color: var(--text-secondary);
}

/* Stats Row */
.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  margin-bottom: 32px;
}

.stat-box {
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 20px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  transition: all 0.3s;
}

.stat-box:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
}

.stat-box-icon {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-box-icon.purple {
  background: rgba(139, 92, 246, 0.1);
  color: #8B5CF6;
}

.stat-box-icon.blue {
  background: rgba(59, 130, 246, 0.1);
  color: #3B82F6;
}

.stat-box-icon.orange {
  background: rgba(245, 158, 11, 0.1);
  color: #F59E0B;
}

.stat-box-icon.green {
  background: rgba(16, 185, 129, 0.1);
  color: #10B981;
}

.stat-box-info {
  flex: 1;
}

.stat-box-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
  display: block;
  margin-bottom: 4px;
}

.stat-box-value {
  font-size: 28px;
  font-weight: 700;
  color: var(--text-primary);
  display: block;
  margin-bottom: 4px;
}

.stat-box-trend {
  font-size: 12px;
  font-weight: 600;
}

.stat-box-trend.up {
  color: #10B981;
}

.stat-box-trend.down {
  color: #EF4444;
}

/* Charts Row */
.charts-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  margin-bottom: 32px;
}

.chart-card {
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 20px;
  padding: 24px;
}

.chart-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 12px;
}

.chart-card-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.chart-card-header p {
  font-size: 13px;
  color: var(--text-secondary);
}

.chart-periods {
  display: flex;
  gap: 8px;
}

.period-btn {
  padding: 6px 14px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  color: var(--text-secondary);
}

.period-btn:hover,
.period-btn.active {
  background: #4F46E5;
  border-color: #4F46E5;
  color: white;
}

.chart-wrapper {
  position: relative;
  height: 320px;
  width: 100%;
}

/* Activity Row */
.activity-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}

.activity-card {
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 20px;
  padding: 24px;
}

.activity-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.activity-card-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
}

.view-all {
  background: none;
  border: none;
  color: #4F46E5;
  font-size: 13px;
  cursor: pointer;
  transition: opacity 0.2s;
}

.view-all:hover {
  opacity: 0.8;
}

/* Orders List */
.orders-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.order-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: var(--bg-secondary);
  border-radius: 12px;
  transition: all 0.2s;
}

.order-item:hover {
  transform: translateX(4px);
  background: rgba(79, 70, 229, 0.05);
}

.order-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.order-id {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.order-customer {
  font-size: 11px;
  color: var(--text-secondary);
}

.order-amount {
  font-weight: 600;
  color: #10B981;
}

.order-status {
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 500;
  text-transform: capitalize;
}

.order-status.completed {
  background: rgba(16, 185, 129, 0.1);
  color: #10B981;
}

.order-status.pending {
  background: rgba(245, 158, 11, 0.1);
  color: #F59E0B;
}

.order-status.processing {
  background: rgba(59, 130, 246, 0.1);
  color: #3B82F6;
}

/* Products List */
.products-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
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
  font-size: 13px;
}

.product-info {
  flex: 1;
}

.product-name {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  display: block;
  margin-bottom: 4px;
}

.product-sales {
  font-size: 11px;
  color: var(--text-secondary);
}

.product-revenue {
  font-weight: 600;
  color: #10B981;
  font-size: 14px;
}

/* Responsive */
@media (max-width: 1200px) {
  .stats-row {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .stats-row {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .charts-row {
    grid-template-columns: 1fr;
  }
  
  .activity-row {
    grid-template-columns: 1fr;
  }
  
  .dashboard-title {
    font-size: 24px;
  }
  
  .stat-box-value {
    font-size: 22px;
  }
  
  .chart-wrapper {
    height: 250px;
  }
}
</style>
<!-- src/views/Reports.vue -->
<template>
  <div class="reports-container">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h1 class="page-title">Reports</h1>
        <p class="page-subtitle">Generate and download detailed business reports</p>
      </div>
      <div class="header-actions">
        <button class="btn-secondary" @click="openScheduleModal">
          <Clock :size="18" />
          Schedule Report
        </button>
        <button class="btn-primary" @click="generateReport">
          <FileText :size="18" />
          Generate Report
        </button>
      </div>
    </div>

    <!-- Report Types Grid -->
    <div class="report-types">
      <h2 class="section-title">Report Types</h2>
      <div class="reports-grid">
        <div 
          v-for="report in reportTypes" 
          :key="report.id"
          class="report-card"
          :class="{ active: selectedReportType === report.id }"
          @click="selectReportType(report.id)"
        >
          <div class="report-icon" :style="{ background: report.color }">
            <component :is="report.icon" :size="24" />
          </div>
          <div class="report-info">
            <h3>{{ report.name }}</h3>
            <p>{{ report.description }}</p>
          </div>
          <ChevronRight v-if="selectedReportType === report.id" :size="20" class="check-icon" />
        </div>
      </div>
    </div>

    <!-- Filter Section -->
    <div class="filter-section">
      <div class="filter-header">
        <h2>Filter Options</h2>
        <button @click="resetFilters" class="reset-btn">Reset All</button>
      </div>
      
      <div class="filters-grid">
        <!-- Date Range -->
        <div class="filter-group">
          <label>Date Range</label>
          <div class="date-range">
            <input type="date" v-model="filters.startDate" class="filter-input" />
            <span>to</span>
            <input type="date" v-model="filters.endDate" class="filter-input" />
          </div>
        </div>

        <!-- Quick Date Select -->
        <div class="filter-group">
          <label>Quick Select</label>
          <select v-model="quickDate" @change="applyQuickDate" class="filter-select">
            <option value="">Custom Range</option>
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="week">Last 7 Days</option>
            <option value="month">Last 30 Days</option>
            <option value="quarter">Last 90 Days</option>
            <option value="year">This Year</option>
          </select>
        </div>

        <!-- Report Format -->
        <div class="filter-group">
          <label>Export Format</label>
          <select v-model="filters.format" class="filter-select">
            <option value="pdf">PDF Document</option>
            <option value="excel">Excel Spreadsheet</option>
            <option value="csv">CSV File</option>
            <option value="json">JSON Data</option>
          </select>
        </div>

        <!-- Include Charts -->
        <div class="filter-group">
          <label>Include</label>
          <div class="checkbox-group">
            <label class="checkbox-label">
              <input type="checkbox" v-model="filters.includeCharts" />
              <span>Charts & Graphs</span>
            </label>
            <label class="checkbox-label">
              <input type="checkbox" v-model="filters.includeSummary" />
              <span>Summary Statistics</span>
            </label>
            <label class="checkbox-label">
              <input type="checkbox" v-model="filters.includeRawData" />
              <span>Raw Data Tables</span>
            </label>
          </div>
        </div>
      </div>
    </div>

    <!-- Report Preview Section -->
    <div class="preview-section" v-if="showPreview">
      <div class="preview-header">
        <h2>Report Preview</h2>
        <div class="preview-actions">
          <button @click="downloadReport" class="btn-primary">
            <Download :size="18" />
            Download Report
          </button>
          <button @click="printReport" class="btn-secondary">
            <Printer :size="18" />
            Print
          </button>
          <button @click="shareReport" class="btn-secondary">
            <Share2 :size="18" />
            Share
          </button>
        </div>
      </div>

      <div class="report-preview" ref="reportPreview">
        <!-- Report Header -->
        <div class="report-header">
          <div class="report-logo">
            <LayoutDashboard :size="32" />
            <h2>Premium Dashboard</h2>
          </div>
          <div class="report-meta">
            <p><strong>Report Type:</strong> {{ currentReportName }}</p>
            <p><strong>Generated:</strong> {{ formattedDate }}</p>
            <p><strong>Period:</strong> {{ formatDateRange }}</p>
          </div>
        </div>

        <!-- Executive Summary -->
        <div class="executive-summary">
          <h3>Executive Summary</h3>
          <div class="summary-stats">
            <div class="summary-stat">
              <span class="stat-label">Total Revenue</span>
              <span class="stat-value">${{ formatNumber(summaryData.totalRevenue) }}</span>
              <span class="stat-trend positive">↑ {{ summaryData.revenueGrowth }}%</span>
            </div>
            <div class="summary-stat">
              <span class="stat-label">Total Users</span>
              <span class="stat-value">{{ formatNumber(summaryData.totalUsers) }}</span>
              <span class="stat-trend positive">↑ {{ summaryData.userGrowth }}%</span>
            </div>
            <div class="summary-stat">
              <span class="stat-label">Conversion Rate</span>
              <span class="stat-value">{{ summaryData.conversionRate }}%</span>
              <span class="stat-trend positive">↑ {{ summaryData.conversionGrowth }}%</span>
            </div>
            <div class="summary-stat">
              <span class="stat-label">Avg. Order Value</span>
              <span class="stat-value">${{ formatNumber(summaryData.avgOrderValue) }}</span>
              <span class="stat-trend positive">↑ {{ summaryData.aovGrowth }}%</span>
            </div>
          </div>
        </div>

        <!-- Revenue Chart -->
        <div class="chart-section">
          <h3>Revenue Trends</h3>
          <canvas ref="previewChart"></canvas>
        </div>

        <!-- Data Table -->
        <div class="data-table-section" v-if="filters.includeRawData">
          <h3>Detailed Data</h3>
          <table class="report-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Revenue</th>
                <th>Users</th>
                <th>Orders</th>
                <th>Conversion</th>
               </tr>
            </thead>
            <tbody>
              <tr v-for="row in reportData" :key="row.date">
                <td>{{ row.date }}</td>
                <td>${{ formatNumber(row.revenue) }}</td>
                <td>{{ formatNumber(row.users) }}</td>
                <td>{{ formatNumber(row.orders) }}</td>
                <td>{{ row.conversion }}%</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Report Footer -->
        <div class="report-footer">
          <p>Generated by Premium Dashboard System</p>
          <p>*This report is automatically generated and may contain confidential information</p>
        </div>
      </div>
    </div>

    <!-- Saved Reports Section -->
    <div class="saved-reports">
      <div class="saved-header">
        <h2>Saved Reports</h2>
        <button @click="showSavedReports = !showSavedReports" class="toggle-btn">
          {{ showSavedReports ? 'Hide' : 'Show' }}
        </button>
      </div>
      
      <div v-if="showSavedReports" class="saved-list">
        <div v-for="report in savedReports" :key="report.id" class="saved-item">
          <div class="saved-info">
            <FileText :size="20" />
            <div>
              <p class="saved-name">{{ report.name }}</p>
              <p class="saved-date">{{ formatDate(report.createdAt) }}</p>
            </div>
          </div>
          <div class="saved-actions">
            <button @click="loadSavedReport(report)" title="Load">
              <FolderOpen :size="16" />
            </button>
            <button @click="downloadSavedReport(report)" title="Download">
              <Download :size="16" />
            </button>
            <button @click="deleteSavedReport(report.id)" title="Delete">
              <Trash2 :size="16" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Schedule Report Modal -->
    <div v-if="showScheduleModal" class="modal-overlay" @click="showScheduleModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>Schedule Report</h2>
          <button class="close-btn" @click="showScheduleModal = false">✕</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>Report Name</label>
            <input v-model="schedule.name" type="text" class="form-input" placeholder="Monthly Sales Report" />
          </div>
          <div class="form-group">
            <label>Frequency</label>
            <select v-model="schedule.frequency" class="form-select">
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
            </select>
          </div>
          <div class="form-group">
            <label>Recipients (Email)</label>
            <input v-model="schedule.recipients" type="email" class="form-input" placeholder="email@example.com, multiple@example.com" />
            <p class="form-hint">Separate multiple emails with commas</p>
          </div>
          <div class="form-group">
            <label>Format</label>
            <select v-model="schedule.format" class="form-select">
              <option value="pdf">PDF</option>
              <option value="excel">Excel</option>
              <option value="csv">CSV</option>
            </select>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="showScheduleModal = false">Cancel</button>
          <button class="btn-primary" @click="saveSchedule">Schedule Report</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { format } from 'date-fns'
import { Chart, registerables } from 'chart.js'
Chart.register(...registerables)

import {
  FileText, Download, Printer, Share2, Clock, ChevronRight,
  LayoutDashboard, FolderOpen, Trash2, TrendingUp, Users,
  ShoppingBag, DollarSign, Calendar, Filter, Eye
} from 'lucide-vue-next'

const toast = useToast()

// State
const selectedReportType = ref('sales')
const showPreview = ref(false)
const showSavedReports = ref(true)
const showScheduleModal = ref(false)
const quickDate = ref('')
const previewChart = ref(null)

// Report Types
const reportTypes = ref([
  {
    id: 'sales',
    name: 'Sales Report',
    description: 'Detailed sales analysis with revenue trends',
    icon: DollarSign,
    color: '#4F46E5'
  },
  {
    id: 'users',
    name: 'User Report',
    description: 'User acquisition and engagement metrics',
    icon: Users,
    color: '#10B981'
  },
  {
    id: 'analytics',
    name: 'Analytics Report',
    description: 'Traffic, conversion and behavior analysis',
    icon: TrendingUp,
    color: '#F59E0B'
  },
  {
    id: 'inventory',
    name: 'Inventory Report',
    description: 'Stock levels and product performance',
    icon: ShoppingBag,
    color: '#EF4444'
  }
])

// Filters
const filters = ref({
  startDate: '',
  endDate: '',
  format: 'pdf',
  includeCharts: true,
  includeSummary: true,
  includeRawData: true
})

// Schedule
const schedule = ref({
  name: '',
  frequency: 'weekly',
  recipients: '',
  format: 'pdf'
})

// Summary Data
const summaryData = ref({
  totalRevenue: 54239,
  revenueGrowth: 12.5,
  totalUsers: 12847,
  userGrowth: 8.2,
  conversionRate: 3.24,
  conversionGrowth: 0.5,
  avgOrderValue: 42.50,
  aovGrowth: 5.3
})

// Report Data
const reportData = ref([
  { date: '2024-01', revenue: 32000, users: 1240, orders: 845, conversion: 2.8 },
  { date: '2024-02', revenue: 45000, users: 1580, orders: 1120, conversion: 3.2 },
  { date: '2024-03', revenue: 38000, users: 1920, orders: 980, conversion: 3.0 },
  { date: '2024-04', revenue: 52000, users: 2150, orders: 1340, conversion: 3.5 },
  { date: '2024-05', revenue: 48000, users: 2380, orders: 1250, conversion: 3.3 },
  { date: '2024-06', revenue: 58000, users: 2650, orders: 1520, conversion: 3.6 }
])

// Saved Reports
const savedReports = ref([
  { id: 1, name: 'Q1 Sales Report', createdAt: '2024-04-01', data: {} },
  { id: 2, name: 'Monthly User Analytics', createdAt: '2024-05-01', data: {} },
  { id: 3, name: 'Annual Performance 2023', createdAt: '2024-01-15', data: {} }
])

// Computed
const currentReportName = computed(() => {
  const report = reportTypes.value.find(r => r.id === selectedReportType.value)
  return report ? report.name : 'Report'
})

const formattedDate = computed(() => {
  return format(new Date(), 'MMMM dd, yyyy hh:mm a')
})

const formatDateRange = computed(() => {
  if (filters.value.startDate && filters.value.endDate) {
    return `${format(new Date(filters.value.startDate), 'MMM dd, yyyy')} - ${format(new Date(filters.value.endDate), 'MMM dd, yyyy')}`
  }
  return 'All Time'
})

// Methods
const selectReportType = (id) => {
  selectedReportType.value = id
  generatePreview()
}

const generateReport = () => {
  showPreview.value = true
  generatePreview()
  toast.success('Report generated successfully')
}

const generatePreview = () => {
  setTimeout(() => {
    if (previewChart.value) {
      const ctx = previewChart.value.getContext('2d')
      new Chart(ctx, {
        type: 'line',
        data: {
          labels: reportData.value.map(d => d.date),
          datasets: [{
            label: 'Revenue',
            data: reportData.value.map(d => d.revenue),
            borderColor: '#4F46E5',
            backgroundColor: 'rgba(79, 70, 229, 0.1)',
            tension: 0.4,
            fill: true
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'top' } }
        }
      })
    }
  }, 100)
}

const downloadReport = () => {
  toast.success(`Report downloaded as ${filters.value.format.toUpperCase()}`)
}

const printReport = () => {
  window.print()
}

const shareReport = () => {
  toast.info('Share link copied to clipboard')
}

const resetFilters = () => {
  filters.value = {
    startDate: '',
    endDate: '',
    format: 'pdf',
    includeCharts: true,
    includeSummary: true,
    includeRawData: true
  }
  quickDate.value = ''
  toast.info('Filters reset')
}

const applyQuickDate = () => {
  const today = new Date()
  const endDate = format(today, 'yyyy-MM-dd')
  let startDate = ''
  
  switch (quickDate.value) {
    case 'today':
      startDate = endDate
      break
    case 'yesterday':
      const yesterday = new Date(today.setDate(today.getDate() - 1))
      startDate = format(yesterday, 'yyyy-MM-dd')
      break
    case 'week':
      const weekAgo = new Date(today.setDate(today.getDate() - 7))
      startDate = format(weekAgo, 'yyyy-MM-dd')
      break
    case 'month':
      const monthAgo = new Date(today.setMonth(today.getMonth() - 1))
      startDate = format(monthAgo, 'yyyy-MM-dd')
      break
    case 'quarter':
      const quarterAgo = new Date(today.setMonth(today.getMonth() - 3))
      startDate = format(quarterAgo, 'yyyy-MM-dd')
      break
    case 'year':
      const yearAgo = new Date(today.setFullYear(today.getFullYear() - 1))
      startDate = format(yearAgo, 'yyyy-MM-dd')
      break
  }
  
  filters.value.startDate = startDate
  filters.value.endDate = endDate
}

const openScheduleModal = () => {
  showScheduleModal.value = true
}

const saveSchedule = () => {
  if (!schedule.value.name) {
    toast.warning('Please enter report name')
    return
  }
  toast.success(`Report "${schedule.value.name}" scheduled ${schedule.value.frequency}`)
  showScheduleModal.value = false
  schedule.value = { name: '', frequency: 'weekly', recipients: '', format: 'pdf' }
}

const loadSavedReport = (report) => {
  toast.info(`Loading ${report.name}`)
  showPreview.value = true
}

const downloadSavedReport = (report) => {
  toast.success(`Downloading ${report.name}`)
}

const deleteSavedReport = (id) => {
  savedReports.value = savedReports.value.filter(r => r.id !== id)
  toast.success('Report deleted')
}

const formatNumber = (num) => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

const formatDate = (date) => {
  return format(new Date(date), 'MMM dd, yyyy')
}

onMounted(() => {
  // Set default date range (last 30 days)
  const endDate = new Date()
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - 30)
  filters.value.startDate = format(startDate, 'yyyy-MM-dd')
  filters.value.endDate = format(endDate, 'yyyy-MM-dd')
})
</script>

<style scoped>
.reports-container {
  max-width: 1400px;
  margin: 0 auto;
}

/* Page Header */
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

/* Report Types */
.report-types {
  margin-bottom: 32px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 20px;
  color: var(--text-primary);
}

.reports-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.report-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.3s;
}

.report-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}

.report-card.active {
  border-color: #4F46E5;
  background: rgba(79, 70, 229, 0.05);
}

.report-icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.report-info {
  flex: 1;
}

.report-info h3 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 4px;
  color: var(--text-primary);
}

.report-info p {
  font-size: 12px;
  color: var(--text-secondary);
}

.check-icon {
  color: #4F46E5;
}

/* Filter Section */
.filter-section {
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 20px;
  padding: 24px;
  margin-bottom: 32px;
}

.filter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.filter-header h2 {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
}

.reset-btn {
  background: none;
  border: none;
  color: #4F46E5;
  cursor: pointer;
  font-size: 13px;
}

.filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}

.filter-group label {
  display: block;
  font-size: 13px;
  font-weight: 500;
  margin-bottom: 8px;
  color: var(--text-primary);
}

.date-range {
  display: flex;
  align-items: center;
  gap: 12px;
}

.date-range span {
  color: var(--text-secondary);
}

.filter-input,
.filter-select {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: 13px;
}

.filter-input:focus,
.filter-select:focus {
  outline: none;
  border-color: #4F46E5;
}

.checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  font-size: 13px;
  color: var(--text-primary);
}

/* Preview Section */
.preview-section {
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 20px;
  padding: 24px;
  margin-bottom: 32px;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--border-color);
}

.preview-header h2 {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
}

.preview-actions {
  display: flex;
  gap: 12px;
}

/* Report Preview */
.report-preview {
  padding: 20px;
  background: white;
  border-radius: 12px;
}

.report-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 2px solid #e5e7eb;
}

.report-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #4F46E5;
}

.report-logo h2 {
  font-size: 20px;
  font-weight: 700;
  color: #1f2937;
}

.report-meta p {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 4px;
}

/* Executive Summary */
.executive-summary {
  margin-bottom: 30px;
}

.executive-summary h3 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #1f2937;
}

.summary-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.summary-stat {
  padding: 16px;
  background: #f9fafb;
  border-radius: 12px;
  text-align: center;
}

.stat-label {
  display: block;
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 8px;
}

.stat-value {
  display: block;
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 8px;
}

.stat-trend {
  font-size: 12px;
  font-weight: 600;
}

.stat-trend.positive {
  color: #10B981;
}

/* Chart Section */
.chart-section {
  margin-bottom: 30px;
}

.chart-section h3 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #1f2937;
}

.chart-section canvas {
  height: 300px;
}

/* Data Table */
.data-table-section {
  margin-bottom: 30px;
}

.data-table-section h3 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #1f2937;
}

.report-table {
  width: 100%;
  border-collapse: collapse;
}

.report-table th,
.report-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

.report-table th {
  background: #f9fafb;
  font-weight: 600;
  color: #374151;
}

/* Report Footer */
.report-footer {
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid #e5e7eb;
  font-size: 11px;
  color: #9ca3af;
}

/* Saved Reports */
.saved-reports {
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 20px;
  padding: 24px;
}

.saved-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.saved-header h2 {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
}

.toggle-btn {
  background: none;
  border: none;
  color: #4F46E5;
  cursor: pointer;
}

.saved-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.saved-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  background: var(--bg-secondary);
  border-radius: 12px;
}

.saved-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.saved-name {
  font-weight: 500;
  color: var(--text-primary);
}

.saved-date {
  font-size: 11px;
  color: var(--text-secondary);
}

.saved-actions {
  display: flex;
  gap: 8px;
}

.saved-actions button {
  padding: 6px;
  background: transparent;
  border: none;
  cursor: pointer;
  border-radius: 6px;
  color: var(--text-secondary);
}

.saved-actions button:hover {
  background: var(--bg-primary);
  color: #4F46E5;
}

/* Buttons */
.btn-primary,
.btn-secondary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.btn-primary {
  background: linear-gradient(135deg, #4F46E5, #7C3AED);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
}

.btn-secondary {
  background: var(--bg-secondary);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
}

.btn-secondary:hover {
  background: var(--bg-primary);
  border-color: #4F46E5;
  color: #4F46E5;
}

/* Modal */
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
  width: 500px;
  max-width: 90%;
  animation: slideUp 0.3s ease;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid var(--border-color);
}

.modal-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
}

.close-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: var(--text-secondary);
}

.modal-body {
  padding: 24px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: var(--text-primary);
}

.form-input,
.form-select {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  background: var(--bg-primary);
  color: var(--text-primary);
}

.form-hint {
  font-size: 11px;
  color: var(--text-secondary);
  margin-top: 4px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid var(--border-color);
}

/* Animations */
@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Responsive */
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .reports-grid {
    grid-template-columns: 1fr;
  }
  
  .filters-grid {
    grid-template-columns: 1fr;
  }
  
  .preview-actions {
    flex-wrap: wrap;
  }
  
  .summary-stats {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .report-header {
    flex-direction: column;
    gap: 16px;
  }
}

@media print {
  .page-header,
  .report-types,
  .filter-section,
  .preview-actions,
  .saved-reports,
  .header-actions {
    display: none;
  }
  
  .preview-section {
    padding: 0;
    margin: 0;
  }
  
  .report-preview {
    padding: 0;
  }
}
</style>
<template>
  <div class="data-table-container">
    <!-- Table Header with Toolbar -->
    <div class="table-toolbar">
      <div class="toolbar-left">
        <div class="selection-info" v-if="selectedRows.length > 0">
          <CheckCircle :size="16" />
          <span>{{ selectedRows.length }} selected</span>
          <button @click="clearSelection" class="clear-selection">✕</button>
        </div>
        <div class="bulk-actions" v-if="selectedRows.length > 0">
          <button @click="bulkDelete" class="bulk-btn danger">
            <Trash2 :size="14" />
            Delete
          </button>
          <button @click="bulkExport" class="bulk-btn">
            <Download :size="14" />
            Export
          </button>
          <button @click="bulkStatus" class="bulk-btn">
            <Edit2 :size="14" />
            Change Status
          </button>
        </div>
      </div>

      <div class="toolbar-right">
        <!-- Search -->
        <div class="search-wrapper">
          <Search :size="16" class="search-icon" />
          <input 
            v-model="searchTerm" 
            type="text" 
            :placeholder="searchPlaceholder"
            class="search-input"
            @input="onSearch"
          />
          <button v-if="searchTerm" @click="clearSearch" class="clear-search">✕</button>
        </div>

        <!-- Filters -->
        <button class="toolbar-btn" @click="showFilters = !showFilters">
          <Filter :size="16" />
          Filters
          <span v-if="activeFiltersCount > 0" class="filter-badge">{{ activeFiltersCount }}</span>
        </button>

        <!-- Columns -->
        <div class="dropdown" ref="columnsDropdown">
          <button class="toolbar-btn" @click="toggleColumnsDropdown">
            <Columns :size="16" />
            Columns
          </button>
          <transition name="dropdown">
            <div v-if="showColumnsDropdown" class="dropdown-menu columns-menu">
              <div class="dropdown-header">
                <h4>Toggle Columns</h4>
                <button @click="resetColumns">Reset</button>
              </div>
              <div class="columns-list">
                <label v-for="col in allColumns" :key="col.key" class="column-checkbox">
                  <input type="checkbox" v-model="visibleColumns" :value="col.key">
                  <span>{{ col.label }}</span>
                </label>
              </div>
            </div>
          </transition>
        </div>

        <!-- Export -->
        <div class="dropdown" ref="exportDropdown">
          <button class="toolbar-btn" @click="toggleExportDropdown">
            <Download :size="16" />
            Export
          </button>
          <transition name="dropdown">
            <div v-if="showExportDropdown" class="dropdown-menu export-menu">
              <button @click="exportCSV">Export as CSV</button>
              <button @click="exportExcel">Export as Excel</button>
              <button @click="exportPDF">Export as PDF</button>
              <button @click="printTable">Print</button>
            </div>
          </transition>
        </div>

        <!-- Refresh -->
        <button class="toolbar-btn" @click="refreshData" :class="{ spinning: refreshing }">
          <RefreshCw :size="16" />
        </button>
      </div>
    </div>

    <!-- Advanced Filters Panel -->
    <transition name="slide">
      <div v-if="showFilters" class="filters-panel">
        <div class="filters-header">
          <h4>Advanced Filters</h4>
          <button @click="clearAllFilters" class="clear-filters">Clear all</button>
        </div>
        <div class="filters-grid">
          <div v-for="column in filterableColumns" :key="column.key" class="filter-item">
            <label>{{ column.label }}</label>
            <select v-model="filters[column.key].operator" class="filter-select">
              <option value="contains">Contains</option>
              <option value="equals">Equals</option>
              <option value="startsWith">Starts with</option>
              <option value="endsWith">Ends with</option>
              <option value="greaterThan">Greater than</option>
              <option value="lessThan">Less than</option>
              <option value="between">Between</option>
            </select>
            <input 
              v-model="filters[column.key].value" 
              type="text" 
              :placeholder="`Filter by ${column.label}`"
              class="filter-input"
            />
          </div>
        </div>
        <div class="filters-footer">
          <button @click="applyFilters" class="btn-primary">Apply Filters</button>
          <button @click="showFilters = false" class="btn-secondary">Cancel</button>
        </div>
      </div>
    </transition>

    <!-- Table -->
    <div class="table-wrapper">
      <table class="data-table" :class="{ 'loading': loading }">
        <thead>
          <tr>
            <th class="checkbox-cell" v-if="selectable">
              <input 
                type="checkbox" 
                :checked="isAllSelected" 
                @change="toggleSelectAll"
              />
            </th>
            <th 
              v-for="col in visibleColumnsData" 
              :key="col.key"
              :class="{
                'sortable': col.sortable,
                'sorted': sortColumn === col.key
              }"
              @click="col.sortable ? sort(col.key) : null"
            >
              <div class="th-content">
                {{ col.label }}
                <span v-if="col.sortable" class="sort-icon">
                  <ArrowUp v-if="sortColumn === col.key && sortDirection === 'asc'" :size="14" />
                  <ArrowDown v-else-if="sortColumn === col.key && sortDirection === 'desc'" :size="14" />
                  <ArrowUpDown v-else :size="14" />
                </span>
              </div>
            </th>
            <th v-if="hasActions" class="actions-cell">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in paginatedData" :key="index" @click="rowClick(row)">
            <td class="checkbox-cell" v-if="selectable" @click.stop>
              <input type="checkbox" v-model="selectedRows" :value="row" />
            </td>
            <td v-for="col in visibleColumnsData" :key="col.key">
              <slot :name="`column-${col.key}`" :row="row" :value="row[col.key]">
                <div v-if="col.type === 'image'" class="image-cell">
                  <img :src="row[col.key]" :alt="row.name" class="table-image">
                </div>
                <div v-else-if="col.type === 'badge'" class="badge-cell">
                  <span :class="getBadgeClass(row[col.key], col.badges)">
                    {{ row[col.key] }}
                  </span>
                </div>
                <div v-else-if="col.type === 'progress'" class="progress-cell">
                  <div class="progress-bar">
                    <div class="progress-fill" :style="{ width: `${row[col.key]}%` }"></div>
                  </div>
                  <span class="progress-value">{{ row[col.key] }}%</span>
                </div>
                <div v-else-if="col.type === 'date'" class="date-cell">
                  {{ formatDate(row[col.key]) }}
                </div>
                <div v-else-if="col.type === 'currency'" class="currency-cell">
                  ${{ formatNumber(row[col.key]) }}
                </div>
                <div v-else>
                  {{ row[col.key] }}
                </div>
              </slot>
            </td>
            <td v-if="hasActions" class="actions-cell">
              <div class="action-buttons">
                <button v-for="action in actions" :key="action.name" 
                  class="action-btn" :class="action.class"
                  @click.stop="action.handler(row)"
                  :title="action.name">
                  <component :is="action.icon" :size="16" />
                </button>
                <button class="action-btn more" @click.stop="toggleRowMenu(index)">
                  <MoreVertical :size="16" />
                </button>
                <div v-if="activeRowMenu === index" class="row-menu">
                  <button @click.stop="viewDetails(row)">View Details</button>
                  <button @click.stop="editRow(row)">Edit</button>
                  <button @click.stop="deleteRow(row)" class="danger">Delete</button>
                </div>
              </div>
            </td>
           </tr>
          <tr v-if="filteredData.length === 0 && !loading">
            <td :colspan="columnCount" class="empty-state">
              <Database :size="48" />
              <p>No data available</p>
              <button @click="resetFilters" class="btn-secondary">Reset Filters</button>
            </td>
           </tr>
          <tr v-if="loading">
            <td :colspan="columnCount" class="loading-state">
              <Loader2 :size="32" class="spinning" />
              <p>Loading data...</p>
            </td>
           </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div v-if="filteredData.length > 0" class="pagination-wrapper">
      <div class="pagination-info">
        Showing {{ startIndex + 1 }} to {{ endIndex }} of {{ filteredData.length }} entries
      </div>
      <div class="pagination-controls">
        <button @click="firstPage" :disabled="currentPage === 1" class="page-btn">
          <ChevronsLeft :size="16" />
        </button>
        <button @click="prevPage" :disabled="currentPage === 1" class="page-btn">
          <ChevronLeft :size="16" />
        </button>
        <div class="page-numbers">
          <button 
            v-for="page in displayedPages" 
            :key="page"
            @click="currentPage = page"
            class="page-btn"
            :class="{ active: currentPage === page }"
          >
            {{ page }}
          </button>
        </div>
        <button @click="nextPage" :disabled="currentPage === totalPages" class="page-btn">
          <ChevronRight :size="16" />
        </button>
        <button @click="lastPage" :disabled="currentPage === totalPages" class="page-btn">
          <ChevronsRight :size="16" />
        </button>
        
        <select v-model="itemsPerPage" class="per-page-select">
          <option :value="10">10 per page</option>
          <option :value="25">25 per page</option>
          <option :value="50">50 per page</option>
          <option :value="100">100 per page</option>
        </select>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="modal-overlay" @click="showDeleteModal = false">
      <div class="modal-content confirm-modal" @click.stop>
        <div class="modal-header">
          <AlertTriangle :size="32" class="warning-icon" />
          <h2>Confirm Delete</h2>
        </div>
        <div class="modal-body">
          <p>Are you sure you want to delete {{ deleteTarget?.name || 'this item' }}?</p>
          <p class="warning-text">This action cannot be undone.</p>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="showDeleteModal = false">Cancel</button>
          <button class="btn-danger" @click="confirmDelete">Delete</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useToast } from 'vue-toastification'
import {
  Search,
  Filter,
  Columns,
  Download,
  RefreshCw,
  Trash2,
  Edit2,
  CheckCircle,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Database,
  Loader2,
  AlertTriangle
} from 'lucide-vue-next'

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  columns: {
    type: Array,
    required: true
  },
  selectable: {
    type: Boolean,
    default: true
  },
  searchable: {
    type: Boolean,
    default: true
  },
  searchPlaceholder: {
    type: String,
    default: 'Search...'
  },
  searchKeys: {
    type: Array,
    default: () => []
  },
  sortable: {
    type: Boolean,
    default: true
  },
  defaultSortColumn: {
    type: String,
    default: ''
  },
  defaultSortDirection: {
    type: String,
    default: 'asc'
  },
  itemsPerPageOptions: {
    type: Array,
    default: () => [10, 25, 50, 100]
  },
  defaultItemsPerPage: {
    type: Number,
    default: 10
  },
  actions: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  },
  rowClick: {
    type: Function,
    default: null
  }
})

const emit = defineEmits([
  'update:data', 'row-click', 'delete', 'edit', 'view', 
  'bulk-delete', 'bulk-export', 'refresh'
])

const toast = useToast()

// State
const searchTerm = ref('')
const sortColumn = ref(props.defaultSortColumn)
const sortDirection = ref(props.defaultSortDirection)
const currentPage = ref(1)
const itemsPerPage = ref(props.defaultItemsPerPage)
const selectedRows = ref([])
const showFilters = ref(false)
const showColumnsDropdown = ref(false)
const showExportDropdown = ref(false)
const activeRowMenu = ref(null)
const showDeleteModal = ref(false)
const deleteTarget = ref(null)
const refreshing = ref(false)
const visibleColumns = ref(props.columns.map(c => c.key))

// Filters
const filters = ref({})
const filterableColumns = computed(() => props.columns.filter(c => c.filterable !== false))

// Initialize filters
props.columns.forEach(col => {
  if (!filters.value[col.key]) {
    filters.value[col.key] = { operator: 'contains', value: '' }
  }
})

// Computed
const allColumns = computed(() => props.columns)
const visibleColumnsData = computed(() => 
  props.columns.filter(col => visibleColumns.value.includes(col.key))
)

const hasActions = computed(() => props.actions.length > 0)

const columnCount = computed(() => {
  let count = visibleColumnsData.value.length
  if (props.selectable) count++
  if (hasActions.value) count++
  return count
})

// Filtered Data
const filteredData = computed(() => {
  let data = [...props.data]
  
  // Global search
  if (searchTerm.value && props.searchable) {
    const searchKeys = props.searchKeys.length > 0 
      ? props.searchKeys 
      : props.columns.map(c => c.key)
    
    data = data.filter(row => {
      return searchKeys.some(key => {
        const value = String(row[key] || '').toLowerCase()
        return value.includes(searchTerm.value.toLowerCase())
      })
    })
  }
  
  // Advanced filters
  Object.keys(filters.value).forEach(key => {
    const filter = filters.value[key]
    if (filter.value) {
      data = data.filter(row => {
        const cellValue = String(row[key] || '').toLowerCase()
        const filterValue = String(filter.value).toLowerCase()
        
        switch (filter.operator) {
          case 'contains':
            return cellValue.includes(filterValue)
          case 'equals':
            return cellValue === filterValue
          case 'startsWith':
            return cellValue.startsWith(filterValue)
          case 'endsWith':
            return cellValue.endsWith(filterValue)
          case 'greaterThan':
            return Number(cellValue) > Number(filterValue)
          case 'lessThan':
            return Number(cellValue) < Number(filterValue)
          default:
            return true
        }
      })
    }
  })
  
  // Sorting
  if (sortColumn.value) {
    data.sort((a, b) => {
      let aVal = a[sortColumn.value]
      let bVal = b[sortColumn.value]
      
      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase()
        bVal = bVal.toLowerCase()
      }
      
      if (sortDirection.value === 'asc') {
        return aVal > bVal ? 1 : -1
      } else {
        return aVal < bVal ? 1 : -1
      }
    })
  }
  
  return data
})

// Pagination
const totalPages = computed(() => Math.ceil(filteredData.value.length / itemsPerPage.value))
const startIndex = computed(() => (currentPage.value - 1) * itemsPerPage.value)
const endIndex = computed(() => Math.min(startIndex.value + itemsPerPage.value, filteredData.value.length))
const paginatedData = computed(() => filteredData.value.slice(startIndex.value, endIndex.value))

const displayedPages = computed(() => {
  const pages = []
  const maxPages = 5
  let startPage = Math.max(1, currentPage.value - Math.floor(maxPages / 2))
  let endPage = Math.min(totalPages.value, startPage + maxPages - 1)
  
  if (endPage - startPage + 1 < maxPages) {
    startPage = Math.max(1, endPage - maxPages + 1)
  }
  
  for (let i = startPage; i <= endPage; i++) {
    pages.push(i)
  }
  return pages
})

// Selection
const isAllSelected = computed(() => {
  return paginatedData.value.length > 0 && 
         selectedRows.value.length === paginatedData.value.length
})

const activeFiltersCount = computed(() => {
  return Object.values(filters.value).filter(f => f.value).length
})

// Methods
const sort = (column) => {
  if (!props.sortable) return
  if (sortColumn.value === column) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortColumn.value = column
    sortDirection.value = 'asc'
  }
}

const onSearch = () => {
  currentPage.value = 1
}

const clearSearch = () => {
  searchTerm.value = ''
  onSearch()
}

const toggleSelectAll = () => {
  if (isAllSelected.value) {
    selectedRows.value = selectedRows.value.filter(
      row => !paginatedData.value.includes(row)
    )
  } else {
    const newSelected = [...selectedRows.value]
    paginatedData.value.forEach(row => {
      if (!newSelected.includes(row)) {
        newSelected.push(row)
      }
    })
    selectedRows.value = newSelected
  }
}

const clearSelection = () => {
  selectedRows.value = []
}

const applyFilters = () => {
  showFilters.value = false
  currentPage.value = 1
  toast.success('Filters applied')
}

const clearAllFilters = () => {
  Object.keys(filters.value).forEach(key => {
    filters.value[key] = { operator: 'contains', value: '' }
  })
  searchTerm.value = ''
  currentPage.value = 1
  toast.success('All filters cleared')
}

const resetFilters = () => {
  clearAllFilters()
}

const refreshData = async () => {
  refreshing.value = true
  emit('refresh')
  setTimeout(() => {
    refreshing.value = false
    toast.success('Data refreshed')
  }, 500)
}

const toggleColumnsDropdown = () => {
  showColumnsDropdown.value = !showColumnsDropdown.value
  showExportDropdown.value = false
}

const toggleExportDropdown = () => {
  showExportDropdown.value = !showExportDropdown.value
  showColumnsDropdown.value = false
}

const resetColumns = () => {
  visibleColumns.value = props.columns.map(c => c.key)
  toast.success('Columns reset')
}

const toggleRowMenu = (index) => {
  activeRowMenu.value = activeRowMenu.value === index ? null : index
}

const rowClick = (row) => {
  if (props.rowClick) {
    props.rowClick(row)
  }
  emit('row-click', row)
}

const viewDetails = (row) => {
  emit('view', row)
  activeRowMenu.value = null
}

const editRow = (row) => {
  emit('edit', row)
  activeRowMenu.value = null
}

const deleteRow = (row) => {
  deleteTarget.value = row
  showDeleteModal.value = true
  activeRowMenu.value = null
}

const confirmDelete = () => {
  emit('delete', deleteTarget.value)
  showDeleteModal.value = false
  deleteTarget.value = null
  toast.success('Item deleted')
}

const bulkDelete = () => {
  if (selectedRows.value.length === 0) return
  emit('bulk-delete', selectedRows.value)
  const count = selectedRows.value.length
  clearSelection()
  toast.success(`${count} items deleted`)
}

const bulkExport = () => {
  if (selectedRows.value.length === 0) return
  emit('bulk-export', selectedRows.value)
  toast.success(`${selectedRows.value.length} items exported`)
}

const bulkStatus = () => {
  toast.info('Bulk status change feature coming soon')
}

// Export functions
const exportCSV = () => {
  const headers = visibleColumnsData.value.map(col => col.label)
  const rows = filteredData.value.map(row => 
    visibleColumnsData.value.map(col => row[col.key])
  )
  
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n')
  
  const blob = new Blob([csvContent], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `export-${Date.now()}.csv`
  a.click()
  URL.revokeObjectURL(url)
  
  toast.success('CSV exported successfully')
  showExportDropdown.value = false
}

const exportExcel = () => {
  toast.info('Excel export coming soon')
}

const exportPDF = () => {
  toast.info('PDF export coming soon')
}

const printTable = () => {
  window.print()
  showExportDropdown.value = false
}

// Pagination methods
const firstPage = () => { currentPage.value = 1 }
const lastPage = () => { currentPage.value = totalPages.value }
const prevPage = () => { if (currentPage.value > 1) currentPage.value-- }
const nextPage = () => { if (currentPage.value < totalPages.value) currentPage.value++ }

// Helper functions
const formatDate = (date) => {
  if (!date) return 'N/A'
  const d = new Date(date)
  return d.toLocaleDateString()
}

const formatNumber = (num) => {
  if (!num && num !== 0) return '0'
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

const getBadgeClass = (value, badges) => {
  if (badges && badges[value]) {
    return `badge ${badges[value]}`
  }
  return 'badge'
}

// Watch for items per page change
watch(itemsPerPage, () => {
  currentPage.value = 1
})

// Watch for data changes
watch(() => props.data, () => {
  currentPage.value = 1
  selectedRows.value = []
}, { deep: true })

// Close dropdowns on click outside
const handleClickOutside = (event) => {
  const dropdowns = document.querySelectorAll('.dropdown')
  let isInside = false
  
  dropdowns.forEach(dropdown => {
    if (dropdown.contains(event.target)) {
      isInside = true
    }
  })
  
  if (!isInside) {
    showColumnsDropdown.value = false
    showExportDropdown.value = false
  }
  
  if (!event.target.closest('.action-buttons')) {
    activeRowMenu.value = null
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.data-table-container {
  background: var(--bg-primary);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

/* Toolbar */
.table-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-color);
  flex-wrap: wrap;
  gap: 16px;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.selection-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  background: rgba(79, 70, 229, 0.1);
  border-radius: 20px;
  font-size: 13px;
  color: #4F46E5;
}

.clear-selection {
  background: none;
  border: none;
  cursor: pointer;
  color: inherit;
  font-size: 14px;
}

.bulk-actions {
  display: flex;
  gap: 8px;
}

.bulk-btn {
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

.bulk-btn.danger:hover {
  background: rgba(239, 68, 68, 0.1);
  border-color: #EF4444;
  color: #EF4444;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.search-wrapper {
  position: relative;
}

.search-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-secondary);
}

.search-input {
  padding: 8px 30px 8px 34px;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  background: var(--bg-secondary);
  color: var(--text-primary);
  font-size: 13px;
  width: 220px;
}

.search-input:focus {
  outline: none;
  border-color: #4F46E5;
}

.clear-search {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text-secondary);
}

.toolbar-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s;
  position: relative;
}

.toolbar-btn:hover {
  border-color: #4F46E5;
  color: #4F46E5;
}

.filter-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  background: #4F46E5;
  color: white;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 10px;
}

.spinning {
  animation: spin 1s linear infinite;
}

/* Filters Panel */
.filters-panel {
  padding: 20px;
  border-bottom: 1px solid var(--border-color);
  background: var(--bg-secondary);
}

.filters-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.filters-header h4 {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.clear-filters {
  background: none;
  border: none;
  color: #4F46E5;
  cursor: pointer;
  font-size: 12px;
}

.filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.filter-item label {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
}

.filter-select,
.filter-input {
  padding: 8px 12px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: 13px;
}

.filters-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

/* Dropdown */
.dropdown {
  position: relative;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 8px;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  z-index: 100;
  min-width: 200px;
}

.columns-menu {
  padding: 12px;
}

.columns-list {
  max-height: 300px;
  overflow-y: auto;
}

.column-checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  cursor: pointer;
  font-size: 13px;
  color: var(--text-primary);
}

.column-checkbox:hover {
  background: var(--bg-secondary);
}

.export-menu button {
  display: block;
  width: 100%;
  padding: 10px 16px;
  text-align: left;
  background: none;
  border: none;
  cursor: pointer;
  transition: background 0.2s;
  font-size: 13px;
  color: var(--text-primary);
}

.export-menu button:hover {
  background: var(--bg-secondary);
}

/* Table */
.table-wrapper {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table.loading {
  opacity: 0.6;
  pointer-events: none;
}

.data-table th {
  padding: 14px 16px;
  background: var(--bg-secondary);
  text-align: left;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  border-bottom: 1px solid var(--border-color);
}

.data-table td {
  padding: 14px 16px;
  border-bottom: 1px solid var(--border-color);
  color: var(--text-primary);
  font-size: 13px;
}

.checkbox-cell {
  width: 40px;
  text-align: center;
}

.th-content {
  display: flex;
  align-items: center;
  gap: 6px;
}

.sortable {
  cursor: pointer;
  user-select: none;
}

.sortable:hover {
  color: #4F46E5;
}

.sort-icon {
  display: inline-flex;
}

/* Cell Types */
.image-cell img {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  object-fit: cover;
}

.badge-cell .badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 500;
}

.progress-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.progress-bar {
  flex: 1;
  height: 6px;
  background: var(--bg-secondary);
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #4F46E5, #7C3AED);
  border-radius: 3px;
  transition: width 0.3s;
}

.progress-value {
  font-size: 11px;
  font-weight: 600;
  color: var(--text-primary);
}

.currency-cell {
  font-weight: 600;
  color: #10B981;
}

.date-cell {
  white-space: nowrap;
}

/* Actions */
.actions-cell {
  width: 80px;
  text-align: center;
}

.action-buttons {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  position: relative;
}

.action-btn {
  padding: 6px;
  background: transparent;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  color: var(--text-secondary);
}

.action-btn:hover {
  background: var(--bg-secondary);
  color: #4F46E5;
}

.action-btn.danger:hover {
  background: rgba(239, 68, 68, 0.1);
  color: #EF4444;
}

.row-menu {
  position: absolute;
  top: 100%;
  right: 0;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 100;
  min-width: 140px;
}

.row-menu button {
  display: block;
  width: 100%;
  padding: 8px 16px;
  text-align: left;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 12px;
  transition: background 0.2s;
  color: var(--text-primary);
}

.row-menu button:hover {
  background: var(--bg-secondary);
}

.row-menu button.danger:hover {
  background: rgba(239, 68, 68, 0.1);
  color: #EF4444;
}

/* Empty & Loading States */
.empty-state,
.loading-state {
  text-align: center;
  padding: 60px;
  color: var(--text-secondary);
}

.empty-state svg {
  margin-bottom: 16px;
  opacity: 0.5;
}

/* Pagination */
.pagination-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-top: 1px solid var(--border-color);
  flex-wrap: wrap;
  gap: 16px;
}

.pagination-info {
  font-size: 13px;
  color: var(--text-secondary);
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.page-btn {
  min-width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border-color);
  background: var(--bg-primary);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  color: var(--text-primary);
}

.page-btn:hover:not(:disabled) {
  border-color: #4F46E5;
  color: #4F46E5;
}

.page-btn.active {
  background: #4F46E5;
  border-color: #4F46E5;
  color: white;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-numbers {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.per-page-select {
  padding: 6px 10px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: var(--bg-primary);
  color: var(--text-primary);
  cursor: pointer;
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
  border-radius: 20px;
  width: 400px;
  max-width: 90%;
  animation: slideUp 0.2s ease;
}

.confirm-modal {
  text-align: center;
}

.warning-icon {
  color: #EF4444;
  margin-bottom: 16px;
}

.warning-text {
  color: #EF4444;
  font-size: 12px;
  margin-top: 12px;
}

.modal-header,
.modal-body,
.modal-footer {
  padding: 20px;
}

.modal-footer {
  display: flex;
  justify-content: center;
  gap: 12px;
  border-top: 1px solid var(--border-color);
}

.btn-primary,
.btn-secondary,
.btn-danger {
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 13px;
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
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
}

.btn-secondary {
  background: var(--bg-secondary);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
}

.btn-secondary:hover {
  background: var(--bg-primary);
}

.btn-danger {
  background: #EF4444;
  color: white;
}

.btn-danger:hover {
  background: #DC2626;
}

/* Animations */
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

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

.dropdown-enter-active,
.dropdown-leave-active,
.slide-enter-active,
.slide-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

/* Responsive */
@media (max-width: 768px) {
  .table-toolbar {
    flex-direction: column;
    align-items: stretch;
  }
  
  .toolbar-left,
  .toolbar-right {
    justify-content: space-between;
  }
  
  .filters-grid {
    grid-template-columns: 1fr;
  }
  
  .pagination-wrapper {
    flex-direction: column;
  }
  
  .data-table {
    font-size: 12px;
  }
  
  .data-table th,
  .data-table td {
    padding: 10px 12px;
  }
  
  .search-input {
    width: 180px;
  }
}
</style>
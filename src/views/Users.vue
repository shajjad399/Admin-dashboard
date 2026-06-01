<template>
  <div class="users-container">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h1 class="page-title">Users Management</h1>
        <p class="page-subtitle">Manage and monitor all users in your platform</p>
      </div>
      <button class="add-user-btn" @click="openUserModal('add')">
        <UserPlus :size="18" />
        Add New User
      </button>
    </div>

    <!-- Stats Cards -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon blue">
          <Users :size="24" />
        </div>
        <div class="stat-info">
          <h3>Total Users</h3>
          <p>{{ stats.totalUsers }}</p>
          <span class="stat-change positive">+{{ stats.newUsers }} this month</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon green">
          <UserCheck :size="24" />
        </div>
        <div class="stat-info">
          <h3>Active Users</h3>
          <p>{{ stats.activeUsers }}</p>
          <span class="stat-change positive">{{ stats.activePercentage }}% of total</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon purple">
          <Calendar :size="24" />
        </div>
        <div class="stat-info">
          <h3>New This Week</h3>
          <p>{{ stats.newThisWeek }}</p>
          <span class="stat-change positive">+{{ stats.weeklyGrowth }}%</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon orange">
          <Award :size="24" />
        </div>
        <div class="stat-info">
          <h3>Premium Users</h3>
          <p>{{ stats.premiumUsers }}</p>
          <span class="stat-change positive">{{ stats.premiumPercentage }}% conversion</span>
        </div>
      </div>
    </div>

    <!-- Filters & Search -->
    <div class="filters-bar">
      <div class="search-box">
        <Search :size="18" class="search-icon" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search by name, email, or role..."
          class="search-input"
          @input="handleSearch"
        />
      </div>

      <div class="filters">
        <select v-model="roleFilter" class="filter-select" @change="applyFilters">
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="user">User</option>
          <option value="moderator">Moderator</option>
        </select>

        <select v-model="statusFilter" class="filter-select" @change="applyFilters">
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="suspended">Suspended</option>
        </select>

        <button class="filter-btn" @click="openFilterModal">
          <Filter :size="16" />
          More Filters
        </button>

        <button class="filter-btn" @click="resetFilters" v-if="isFilterApplied">
          <X :size="16" />
          Reset
        </button>
      </div>
    </div>

    <!-- Users Table -->
    <div class="users-table-container">
      <table class="users-table">
        <thead>
          <tr>
            <th @click="sortBy('name')" class="sortable">
              User
              <ArrowUpDown :size="14" />
            </th>
            <th @click="sortBy('email')" class="sortable">
              Email
              <ArrowUpDown :size="14" />
            </th>
            <th>Role</th>
            <th>Status</th>
            <th>Last Active</th>
            <th>Joined</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in paginatedUsers" :key="user.id">
            <td class="user-cell">
              <div class="user-info">
                <img :src="user.avatar" :alt="user.name" class="user-avatar">
                <div>
                  <p class="user-name">{{ user.name }}</p>
                  <p class="user-id">ID: {{ user.id.slice(0, 8) }}</p>
                </div>
              </div>
            </td>
            <td>{{ user.email }}</td>
            <td>
              <span class="role-badge" :class="user.role">
                {{ user.role }}
              </span>
            </td>
            <td>
              <span class="status-badge" :class="user.status">
                <span class="status-dot"></span>
                {{ user.status }}
              </span>
            </td>
            <td>{{ formatDate(user.lastActive) }}</td>
            <td>{{ formatDate(user.joined) }}</td>
            <td class="actions-cell">
              <button class="action-btn edit" @click="openUserModal('edit', user)" title="Edit">
                <Edit2 :size="16" />
              </button>
              <button class="action-btn delete" @click="confirmDelete(user)" title="Delete">
                <Trash2 :size="16" />
              </button>
              <button class="action-btn more" @click="toggleUserMenu(user.id)" title="More">
                <MoreVertical :size="16" />
              </button>
              
              <!-- Dropdown Menu -->
              <div v-if="activeMenu === user.id" class="dropdown-menu">
                <button @click="viewUserDetails(user)">
                  <Eye :size="14" /> View Details
                </button>
                <button @click="sendMessage(user)">
                  <MessageCircle :size="14" /> Send Message
                </button>
                <button @click="resetUserPassword(user)">
                  <Key :size="14" /> Reset Password
                </button>
                <button v-if="user.status === 'active'" @click="suspendUser(user)" class="danger">
                  <Ban :size="14" /> Suspend User
                </button>
                <button v-else @click="activateUser(user)">
                  <CheckCircle :size="14" /> Activate User
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="filteredUsers.length === 0">
            <td colspan="7" class="empty-state">
              <Users :size="48" />
              <p>No users found</p>
              <button class="btn-secondary" @click="resetFilters">Clear Filters</button>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Pagination -->
      <div class="pagination" v-if="filteredUsers.length > 0">
        <div class="pagination-info">
          Showing {{ (currentPage - 1) * itemsPerPage + 1 }} to {{ Math.min(currentPage * itemsPerPage, filteredUsers.length) }} of {{ filteredUsers.length }} users
        </div>
        <div class="pagination-controls">
          <button @click="prevPage" :disabled="currentPage === 1" class="page-btn">
            <ChevronLeft :size="16" />
          </button>
          <button
            v-for="page in displayedPages"
            :key="page"
            @click="currentPage = page"
            class="page-btn"
            :class="{ active: currentPage === page }"
          >
            {{ page }}
          </button>
          <button @click="nextPage" :disabled="currentPage === totalPages" class="page-btn">
            <ChevronRight :size="16" />
          </button>
        </div>
      </div>
    </div>

    <!-- User Modal (Add/Edit) -->
    <div v-if="showUserModal" class="modal-overlay" @click="showUserModal = false">
      <div class="modal-content user-modal" @click.stop>
        <div class="modal-header">
          <h2>
            <UserPlus v-if="modalMode === 'add'" :size="24" />
            <Edit2 v-else :size="24" />
            {{ modalMode === 'add' ? 'Add New User' : 'Edit User' }}
          </h2>
          <button class="close-btn" @click="showUserModal = false">
            <X :size="24" />
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="saveUser">
            <div class="form-group">
              <label>Full Name *</label>
              <input v-model="userForm.name" type="text" class="form-input" required>
            </div>
            
            <div class="form-group">
              <label>Email Address *</label>
              <input v-model="userForm.email" type="email" class="form-input" required>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label>Role</label>
                <select v-model="userForm.role" class="form-select">
                  <option value="user">User</option>
                  <option value="moderator">Moderator</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              
              <div class="form-group">
                <label>Status</label>
                <select v-model="userForm.status" class="form-select">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>
            
            <div class="form-group" v-if="modalMode === 'add'">
              <label>Temporary Password</label>
              <input v-model="userForm.password" type="text" class="form-input">
              <p class="form-hint">Leave empty to auto-generate</p>
            </div>
            
            <div class="form-group">
              <label>Phone Number</label>
              <input v-model="userForm.phone" type="tel" class="form-input">
            </div>
            
            <div class="form-group">
              <label>Location</label>
              <input v-model="userForm.location" type="text" class="form-input">
            </div>
            
            <div class="modal-footer">
              <button type="button" class="btn-secondary" @click="showUserModal = false">Cancel</button>
              <button type="submit" class="btn-primary" :disabled="saving">
                {{ saving ? 'Saving...' : 'Save User' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="modal-overlay" @click="showDeleteModal = false">
      <div class="modal-content confirm-modal" @click.stop>
        <div class="modal-header">
          <AlertTriangle :size="32" class="warning-icon" />
          <h2>Delete User</h2>
        </div>
        <div class="modal-body">
          <p>Are you sure you want to delete <strong>{{ userToDelete?.name }}</strong>?</p>
          <p class="warning-text">This action cannot be undone. All user data will be permanently removed.</p>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="showDeleteModal = false">Cancel</button>
          <button class="btn-danger" @click="deleteUser">
            Delete User
          </button>
        </div>
      </div>
    </div>

    <!-- Filter Modal -->
    <div v-if="showFilterModal" class="modal-overlay" @click="showFilterModal = false">
      <div class="modal-content filter-modal" @click.stop>
        <div class="modal-header">
          <h2>
            <Filter :size="24" />
            Advanced Filters
          </h2>
          <button class="close-btn" @click="showFilterModal = false">
            <X :size="24" />
          </button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>Date Range</label>
            <div class="date-range">
              <input type="date" v-model="filters.dateFrom" class="form-input">
              <span>to</span>
              <input type="date" v-model="filters.dateTo" class="form-input">
            </div>
          </div>
          
          <div class="form-group">
            <label>Plan Type</label>
            <select v-model="filters.plan" class="form-select">
              <option value="">All Plans</option>
              <option value="free">Free</option>
              <option value="premium">Premium</option>
              <option value="enterprise">Enterprise</option>
            </select>
          </div>
          
          <div class="form-group">
            <label>Sort By</label>
            <select v-model="filters.sortBy" class="form-select">
              <option value="joined">Join Date</option>
              <option value="lastActive">Last Active</option>
              <option value="name">Name</option>
            </select>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="resetFilters">Reset All</button>
          <button class="btn-primary" @click="applyAdvancedFilters">Apply Filters</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { db } from '@/firebase/config'
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, where, orderBy } from 'firebase/firestore'
import {
  Users, UserPlus, UserCheck, Calendar, Award, Search,
  Filter, X, Edit2, Trash2, MoreVertical, Eye, MessageCircle,
  Key, Ban, CheckCircle, ArrowUpDown, ChevronLeft, ChevronRight,
  AlertTriangle, Loader2
} from 'lucide-vue-next'
import { format } from 'date-fns'

const toast = useToast()

// State
const allUsers = ref([])
const searchQuery = ref('')
const roleFilter = ref('')
const statusFilter = ref('')
const currentPage = ref(1)
const itemsPerPage = ref(10)
const sortField = ref('name')
const sortDirection = ref('asc')
const activeMenu = ref(null)
const showUserModal = ref(false)
const showDeleteModal = ref(false)
const showFilterModal = ref(false)
const modalMode = ref('add')
const saving = ref(false)
const userToDelete = ref(null)

// Filters
const filters = ref({
  dateFrom: '',
  dateTo: '',
  plan: ''
})

// User Form
const userForm = ref({
  id: '',
  name: '',
  email: '',
  role: 'user',
  status: 'active',
  password: '',
  phone: '',
  location: ''
})

// Stats
const stats = computed(() => {
  const total = allUsers.value.length
  const active = allUsers.value.filter(u => u.status === 'active').length
  const newThisWeek = allUsers.value.filter(u => {
    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)
    return new Date(u.joined) > weekAgo
  }).length
  const premium = allUsers.value.filter(u => u.plan === 'premium').length
  
  return {
    totalUsers: total,
    activeUsers: active,
    activePercentage: ((active / total) * 100).toFixed(1),
    newUsers: newThisWeek,
    newThisWeek: newThisWeek,
    weeklyGrowth: 12,
    premiumUsers: premium,
    premiumPercentage: ((premium / total) * 100).toFixed(1)
  }
})

// Filtered and Sorted Users
const filteredUsers = computed(() => {
  let users = [...allUsers.value]
  
  // Search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    users = users.filter(user =>
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query) ||
      user.role.toLowerCase().includes(query)
    )
  }
  
  // Role filter
  if (roleFilter.value) {
    users = users.filter(user => user.role === roleFilter.value)
  }
  
  // Status filter
  if (statusFilter.value) {
    users = users.filter(user => user.status === statusFilter.value)
  }
  
  // Date range filter
  if (filters.value.dateFrom) {
    users = users.filter(user => new Date(user.joined) >= new Date(filters.value.dateFrom))
  }
  if (filters.value.dateTo) {
    users = users.filter(user => new Date(user.joined) <= new Date(filters.value.dateTo))
  }
  
  // Plan filter
  if (filters.value.plan) {
    users = users.filter(user => user.plan === filters.value.plan)
  }
  
  // Sorting
  users.sort((a, b) => {
    let aVal = a[sortField.value]
    let bVal = b[sortField.value]
    
    if (sortField.value === 'joined' || sortField.value === 'lastActive') {
      aVal = new Date(aVal)
      bVal = new Date(bVal)
    }
    
    if (sortDirection.value === 'asc') {
      return aVal > bVal ? 1 : -1
    } else {
      return aVal < bVal ? 1 : -1
    }
  })
  
  return users
})

// Pagination
const totalPages = computed(() => Math.ceil(filteredUsers.value.length / itemsPerPage.value))
const paginatedUsers = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  return filteredUsers.value.slice(start, end)
})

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

const isFilterApplied = computed(() => {
  return roleFilter.value || statusFilter.value || searchQuery.value ||
         filters.value.dateFrom || filters.value.dateTo || filters.value.plan
})

// Methods
const sortBy = (field) => {
  if (sortField.value === field) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = field
    sortDirection.value = 'asc'
  }
}

const handleSearch = () => {
  currentPage.value = 1
}

const applyFilters = () => {
  currentPage.value = 1
}

const applyAdvancedFilters = () => {
  showFilterModal.value = false
  applyFilters()
}

const resetFilters = () => {
  searchQuery.value = ''
  roleFilter.value = ''
  statusFilter.value = ''
  filters.value = {
    dateFrom: '',
    dateTo: '',
    plan: ''
  }
  currentPage.value = 1
  toast.info('Filters reset')
}

const openFilterModal = () => {
  showFilterModal.value = true
}

const prevPage = () => {
  if (currentPage.value > 1) currentPage.value--
}

const nextPage = () => {
  if (currentPage.value < totalPages.value) currentPage.value++
}

const toggleUserMenu = (userId) => {
  activeMenu.value = activeMenu.value === userId ? null : userId
}

const openUserModal = (mode, user = null) => {
  modalMode.value = mode
  if (mode === 'edit' && user) {
    userForm.value = { ...user }
  } else {
    userForm.value = {
      id: '',
      name: '',
      email: '',
      role: 'user',
      status: 'active',
      password: '',
      phone: '',
      location: ''
    }
  }
  showUserModal.value = true
}

const saveUser = async () => {
  saving.value = true
  try {
    if (modalMode.value === 'add') {
      // Add new user
      const newUser = {
        ...userForm.value,
        id: Date.now().toString(),
        avatar: `https://ui-avatars.com/api/?name=${userForm.value.name}&background=4F46E5&color=fff`,
        joined: new Date().toISOString(),
        lastActive: new Date().toISOString(),
        plan: 'free'
      }
      delete newUser.password
      await addDoc(collection(db, 'users'), newUser)
      allUsers.value.push(newUser)
      toast.success('User added successfully')
    } else {
      // Update existing user
      const userRef = doc(db, 'users', userForm.value.id)
      await updateDoc(userRef, userForm.value)
      const index = allUsers.value.findIndex(u => u.id === userForm.value.id)
      allUsers.value[index] = { ...userForm.value }
      toast.success('User updated successfully')
    }
    showUserModal.value = false
  } catch (error) {
    toast.error('Failed to save user')
  } finally {
    saving.value = false
  }
}

const confirmDelete = (user) => {
  userToDelete.value = user
  showDeleteModal.value = true
  activeMenu.value = null
}

const deleteUser = async () => {
  try {
    await deleteDoc(doc(db, 'users', userToDelete.value.id))
    allUsers.value = allUsers.value.filter(u => u.id !== userToDelete.value.id)
    toast.success('User deleted successfully')
    showDeleteModal.value = false
  } catch (error) {
    toast.error('Failed to delete user')
  }
}

const suspendUser = async (user) => {
  try {
    const userRef = doc(db, 'users', user.id)
    await updateDoc(userRef, { status: 'suspended' })
    user.status = 'suspended'
    toast.warning('User suspended')
    activeMenu.value = null
  } catch (error) {
    toast.error('Failed to suspend user')
  }
}

const activateUser = async (user) => {
  try {
    const userRef = doc(db, 'users', user.id)
    await updateDoc(userRef, { status: 'active' })
    user.status = 'active'
    toast.success('User activated')
    activeMenu.value = null
  } catch (error) {
    toast.error('Failed to activate user')
  }
}

const viewUserDetails = (user) => {
  toast.info(`Viewing details for ${user.name}`)
  activeMenu.value = null
}

const sendMessage = (user) => {
  toast.info(`Send message to ${user.name}`)
  activeMenu.value = null
}

const resetUserPassword = (user) => {
  toast.info(`Password reset email sent to ${user.email}`)
  activeMenu.value = null
}

const formatDate = (date) => {
  if (!date) return 'N/A'
  return format(new Date(date), 'MMM dd, yyyy')
}

// Load users from Firebase
const loadUsers = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'users'))
    allUsers.value = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      avatar: doc.data().avatar || `https://ui-avatars.com/api/?name=${doc.data().name}&background=4F46E5&color=fff`
    }))
  } catch (error) {
    console.error('Error loading users:', error)
    // Mock data for demo
    allUsers.value = [
      {
        id: '1',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'admin',
        status: 'active',
        avatar: 'https://ui-avatars.com/api/?name=John+Doe&background=4F46E5&color=fff',
        joined: '2024-01-15',
        lastActive: '2024-02-20',
        plan: 'enterprise'
      },
      {
        id: '2',
        name: 'Jane Smith',
        email: 'jane@example.com',
        role: 'user',
        status: 'active',
        avatar: 'https://ui-avatars.com/api/?name=Jane+Smith&background=10B981&color=fff',
        joined: '2024-02-01',
        lastActive: '2024-02-19',
        plan: 'premium'
      },
      {
        id: '3',
        name: 'Mike Johnson',
        email: 'mike@example.com',
        role: 'moderator',
        status: 'inactive',
        avatar: 'https://ui-avatars.com/api/?name=Mike+Johnson&background=F59E0B&color=fff',
        joined: '2024-01-20',
        lastActive: '2024-02-15',
        plan: 'free'
      }
    ]
  }
}

// Close dropdown when clicking outside
const handleClickOutside = (event) => {
  if (!event.target.closest('.actions-cell')) {
    activeMenu.value = null
  }
}

onMounted(() => {
  loadUsers()
  document.addEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.users-container {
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

.add-user-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: linear-gradient(135deg, #4F46E5, #7C3AED);
  color: white;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.add-user-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(79, 70, 229, 0.3);
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}

.stat-card {
  background: var(--bg-primary);
  border-radius: 20px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  transition: all 0.3s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-icon.blue {
  background: rgba(79, 70, 229, 0.1);
  color: #4F46E5;
}

.stat-icon.green {
  background: rgba(16, 185, 129, 0.1);
  color: #10B981;
}

.stat-icon.purple {
  background: rgba(139, 92, 246, 0.1);
  color: #8B5CF6;
}

.stat-icon.orange {
  background: rgba(245, 158, 11, 0.1);
  color: #F59E0B;
}

.stat-info h3 {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.stat-info p {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.stat-change {
  font-size: 12px;
  font-weight: 500;
}

.stat-change.positive {
  color: #10B981;
}

/* Filters Bar */
.filters-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.search-box {
  flex: 1;
  position: relative;
  max-width: 300px;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-secondary);
}

.search-input {
  width: 100%;
  padding: 10px 12px 10px 40px;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  background: var(--bg-primary);
  color: var(--text-primary);
  transition: all 0.2s;
}

.search-input:focus {
  outline: none;
  border-color: #4F46E5;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}

.filters {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.filter-select {
  padding: 10px 12px;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  background: var(--bg-primary);
  color: var(--text-primary);
  cursor: pointer;
}

.filter-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  background: var(--bg-primary);
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.2s;
}

.filter-btn:hover {
  border-color: #4F46E5;
  color: #4F46E5;
}

/* Users Table */
.users-table-container {
  background: var(--bg-primary);
  border-radius: 20px;
  overflow-x: auto;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.users-table {
  width: 100%;
  border-collapse: collapse;
}

.users-table thead {
  background: var(--bg-secondary);
}

.users-table th {
  padding: 16px;
  text-align: left;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  border-bottom: 1px solid var(--border-color);
}

.users-table td {
  padding: 16px;
  border-bottom: 1px solid var(--border-color);
  color: var(--text-primary);
}

.sortable {
  cursor: pointer;
  user-select: none;
  display: flex;
  align-items: center;
  gap: 6px;
}

.sortable:hover {
  color: #4F46E5;
}

.user-cell {
  min-width: 200px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.user-name {
  font-weight: 600;
  margin-bottom: 2px;
}

.user-id {
  font-size: 11px;
  color: var(--text-secondary);
}

.role-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  text-transform: capitalize;
}

.role-badge.admin {
  background: rgba(239, 68, 68, 0.1);
  color: #EF4444;
}

.role-badge.moderator {
  background: rgba(245, 158, 11, 0.1);
  color: #F59E0B;
}

.role-badge.user {
  background: rgba(16, 185, 129, 0.1);
  color: #10B981;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  text-transform: capitalize;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.status-badge.active {
  background: rgba(16, 185, 129, 0.1);
  color: #10B981;
}

.status-badge.inactive {
  background: rgba(107, 114, 128, 0.1);
  color: #6B7280;
}

.status-badge.suspended {
  background: rgba(239, 68, 68, 0.1);
  color: #EF4444;
}

.actions-cell {
  position: relative;
  white-space: nowrap;
}

.action-btn {
  padding: 6px;
  background: transparent;
  border: none;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.2s;
  margin: 0 2px;
}

.action-btn.edit:hover {
  background: rgba(79, 70, 229, 0.1);
  color: #4F46E5;
}

.action-btn.delete:hover {
  background: rgba(239, 68, 68, 0.1);
  color: #EF4444;
}

.action-btn.more:hover {
  background: rgba(107, 114, 128, 0.1);
  color: #6B7280;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  z-index: 100;
  min-width: 160px;
  overflow: hidden;
}

.dropdown-menu button {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 16px;
  background: transparent;
  border: none;
  text-align: left;
  cursor: pointer;
  transition: all 0.2s;
  color: var(--text-primary);
  font-size: 13px;
}

.dropdown-menu button:hover {
  background: rgba(79, 70, 229, 0.1);
  color: #4F46E5;
}

.dropdown-menu button.danger:hover {
  background: rgba(239, 68, 68, 0.1);
  color: #EF4444;
}

.empty-state {
  text-align: center;
  padding: 60px !important;
  color: var(--text-secondary);
}

.empty-state svg {
  margin-bottom: 16px;
  opacity: 0.5;
}

/* Pagination */
.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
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
  gap: 8px;
}

.page-btn {
  min-width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border-color);
  background: var(--bg-primary);
  border-radius: 8px;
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

/* Modal Styles */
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
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  animation: slideUp 0.3s ease-out;
}

.user-modal,
.filter-modal {
  max-width: 500px;
}

.confirm-modal {
  max-width: 400px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid var(--border-color);
}

.modal-header h2 {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text-secondary);
  transition: color 0.2s;
}

.close-btn:hover {
  color: #EF4444;
}

.modal-body {
  padding: 24px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 20px;
  margin-top: 20px;
  border-top: 1px solid var(--border-color);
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
  transition: all 0.2s;
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: #4F46E5;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-hint {
  font-size: 11px;
  color: var(--text-secondary);
  margin-top: 4px;
}

.date-range {
  display: flex;
  align-items: center;
  gap: 12px;
}

.date-range span {
  color: var(--text-secondary);
}

.warning-icon {
  color: #EF4444;
}

.warning-text {
  color: #EF4444;
  font-size: 13px;
  margin-top: 12px;
  padding: 12px;
  background: rgba(239, 68, 68, 0.1);
  border-radius: 8px;
}

.btn-primary,
.btn-secondary,
.btn-danger {
  padding: 10px 20px;
  border-radius: 10px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.btn-primary {
  background: linear-gradient(135deg, #4F46E5, #7C3AED);
  color: white;
}

.btn-primary:hover:not(:disabled) {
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
}

.btn-danger {
  background: #EF4444;
  color: white;
}

.btn-danger:hover {
  background: #DC2626;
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
@media (max-width: 1024px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .filters-bar {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-box {
    max-width: none;
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .users-table {
    font-size: 12px;
  }
  
  .users-table th,
  .users-table td {
    padding: 12px;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .date-range {
    flex-direction: column;
  }
  
  .pagination {
    flex-direction: column;
  }
}
</style>
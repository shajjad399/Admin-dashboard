<template>
  <div class="profile-container">
    <!-- Cover Image -->
    <div class="profile-cover">
      <div class="cover-image" :style="{ backgroundImage: `url(${coverImage})` }">
        <button class="edit-cover-btn" @click="triggerCoverUpload">
          <Camera :size="16" />
          কভার পরিবর্তন করুন
        </button>
        <input
          ref="coverInput"
          type="file"
          accept="image/*"
          style="display: none"
          @change="handleCoverUpload"
        >
      </div>
    </div>

    <!-- Profile Content -->
    <div class="profile-content">
      <!-- Avatar Section -->
      <div class="avatar-section">
        <div class="avatar-wrapper">
          <img :src="avatarImage" :alt="userData.name" class="profile-avatar">
          <button class="edit-avatar-btn" @click="triggerAvatarUpload">
            <Camera :size="14" />
          </button>
          <input
            ref="avatarInput"
            type="file"
            accept="image/*"
            style="display: none"
            @change="handleAvatarUpload"
          >
        </div>
        <h1 class="profile-name">{{ userData.name }}</h1>
        <p class="profile-role">{{ userData.role || 'Admin User' }}</p>
        <div class="profile-badges">
          <span class="badge verified" v-if="userData.verified">
            <CheckCircle :size="14" />
            Verified Account
          </span>
          <span class="badge premium" v-if="userData.premium">
            <Star :size="14" />
            Premium Member
          </span>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon blue">
            <Users :size="24" />
          </div>
          <div class="stat-info">
            <h3>Total Projects</h3>
            <p>{{ stats.projects }}</p>
            <span class="stat-change positive">+{{ stats.projectsGrowth }}%</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon green">
            <Award :size="24" />
          </div>
          <div class="stat-info">
            <h3>Achievements</h3>
            <p>{{ stats.achievements }}</p>
            <span class="stat-change positive">+{{ stats.achievementsGrowth }}%</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon purple">
            <Clock :size="24" />
          </div>
          <div class="stat-info">
            <h3>Hours Learned</h3>
            <p>{{ stats.hoursLearned }}</p>
            <span class="stat-change positive">{{ stats.hoursGrowth }}%</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon orange">
            <Trophy :size="24" />
          </div>
          <div class="stat-info">
            <h3>Rank</h3>
            <p>#{{ stats.rank }}</p>
            <span class="stat-change positive">Top {{ stats.topPercent }}%</span>
          </div>
        </div>
      </div>

      <!-- Main Info Tabs -->
      <div class="profile-tabs">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          class="tab-btn"
          :class="{ active: activeTab === tab.id }"
          @click="activeTab = tab.id"
        >
          <component :is="tab.icon" :size="18" />
          {{ tab.label }}
        </button>
      </div>

      <!-- About Tab -->
      <div v-if="activeTab === 'about'" class="tab-content">
        <div class="info-grid">
          <!-- Personal Info -->
          <div class="info-card">
            <h3 class="card-title">
              <User :size="18" />
              Personal Information
            </h3>
            <div class="info-list">
              <div class="info-item">
                <span class="info-label">Full Name:</span>
                <span class="info-value">{{ userData.name }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Email Address:</span>
                <span class="info-value">{{ userData.email }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Phone Number:</span>
                <span class="info-value">{{ userData.phone || '+880 1XXX XXXXXX' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Location:</span>
                <span class="info-value">{{ userData.location || 'Dhaka, Bangladesh' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Member Since:</span>
                <span class="info-value">{{ formattedDate }}</span>
              </div>
            </div>
          </div>

          <!-- Bio -->
          <div class="info-card">
            <h3 class="card-title">
              <FileText :size="18" />
              Bio
            </h3>
            <p class="bio-text">{{ userData.bio || 'No bio added yet. Click edit to add your bio.' }}</p>
          </div>

          <!-- Social Links -->
          <div class="info-card">
            <h3 class="card-title">
              <Share2 :size="18" />
              Social Links
            </h3>
            <div class="social-links">
              <a :href="userData.github" target="_blank" class="social-link">
                <Github :size="20" />
                <span>GitHub</span>
              </a>
              <a :href="userData.linkedin" target="_blank" class="social-link">
                <Linkedin :size="20" />
                <span>LinkedIn</span>
              </a>
              <a :href="userData.twitter" target="_blank" class="social-link">
                <Twitter :size="20" />
                <span>Twitter</span>
              </a>
            </div>
          </div>

          <!-- Skills -->
          <div class="info-card">
            <h3 class="card-title">
              <Code :size="18" />
              Skills & Expertise
            </h3>
            <div class="skills-list">
              <span v-for="skill in userData.skills" :key="skill" class="skill-tag">
                {{ skill }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Activity Tab -->
      <div v-if="activeTab === 'activity'" class="tab-content">
        <div class="activity-timeline">
          <div v-for="activity in activities" :key="activity.id" class="activity-item">
            <div class="activity-icon" :class="activity.type">
              <component :is="getActivityIcon(activity.type)" :size="20" />
            </div>
            <div class="activity-details">
              <p class="activity-title">{{ activity.title }}</p>
              <p class="activity-description">{{ activity.description }}</p>
              <span class="activity-time">{{ activity.time }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Projects Tab -->
      <div v-if="activeTab === 'projects'" class="tab-content">
        <div class="projects-grid">
          <div v-for="project in projects" :key="project.id" class="project-card">
            <div class="project-header">
              <div class="project-icon" :style="{ background: project.color }">
                <component :is="project.icon" :size="24" />
              </div>
              <div class="project-menu">
                <button @click="toggleProjectMenu(project.id)">
                  <MoreHorizontal :size="20" />
                </button>
              </div>
            </div>
            <h3 class="project-title">{{ project.title }}</h3>
            <p class="project-description">{{ project.description }}</p>
            <div class="project-progress">
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: `${project.progress}%` }"></div>
              </div>
              <span class="progress-text">{{ project.progress }}% Complete</span>
            </div>
            <div class="project-footer">
              <div class="project-tags">
                <span v-for="tag in project.tags" :key="tag" class="project-tag">{{ tag }}</span>
              </div>
              <div class="project-date">{{ project.date }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Edit Profile Modal -->
      <div v-if="showEditModal" class="modal-overlay" @click="showEditModal = false">
        <div class="modal-content" @click.stop>
          <div class="modal-header">
            <h2>Edit Profile</h2>
            <button class="close-btn" @click="showEditModal = false">
              <X :size="24" />
            </button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="updateProfile">
              <div class="form-group">
                <label>Full Name</label>
                <input v-model="editForm.name" type="text" class="form-input" required>
              </div>
              <div class="form-group">
                <label>Email</label>
                <input v-model="editForm.email" type="email" class="form-input" disabled>
              </div>
              <div class="form-group">
                <label>Phone Number</label>
                <input v-model="editForm.phone" type="tel" class="form-input">
              </div>
              <div class="form-group">
                <label>Location</label>
                <input v-model="editForm.location" type="text" class="form-input">
              </div>
              <div class="form-group">
                <label>Bio</label>
                <textarea v-model="editForm.bio" rows="4" class="form-textarea"></textarea>
              </div>
              <div class="form-group">
                <label>Skills (comma separated)</label>
                <input v-model="editForm.skills" type="text" class="form-input" placeholder="Vue, React, Node.js">
              </div>
              <div class="form-group">
                <label>GitHub URL</label>
                <input v-model="editForm.github" type="url" class="form-input">
              </div>
              <div class="form-group">
                <label>LinkedIn URL</label>
                <input v-model="editForm.linkedin" type="url" class="form-input">
              </div>
              <div class="form-group">
                <label>Twitter URL</label>
                <input v-model="editForm.twitter" type="url" class="form-input">
              </div>
              <div class="modal-footer">
                <button type="button" class="btn-secondary" @click="showEditModal = false">Cancel</button>
                <button type="submit" class="btn-primary" :disabled="saving">
                  {{ saving ? 'Saving...' : 'Save Changes' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- Edit Button -->
      <button class="edit-profile-btn" @click="openEditModal">
        <Edit2 :size="18" />
        Edit Profile
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useAuthStore } from '@stores/auth'
import { useToast } from 'vue-toastification'
import { format } from 'date-fns'
import { db, storage } from '@/firebase/config'
import { doc, updateDoc, getDoc } from 'firebase/firestore'
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage'
import {
  User, Camera, CheckCircle, Star, Users, Award, Clock, Trophy,
  FileText, Share2, Github, Linkedin, Twitter, Code, Edit2, X,
  Activity, ShoppingBag, MessageCircle, Zap, MoreHorizontal,
  FolderGit2, BookOpen, TrendingUp, Layout
} from 'lucide-vue-next'

const toast = useToast()
const authStore = useAuthStore()

// State
const activeTab = ref('about')
const showEditModal = ref(false)
const saving = ref(false)
const coverImage = ref('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200')
const avatarImage = ref('')

// User Data
const userData = reactive({
  name: '',
  email: '',
  role: '',
  phone: '',
  location: '',
  bio: '',
  skills: [],
  github: '',
  linkedin: '',
  twitter: '',
  verified: true,
  premium: true,
  createdAt: null
})

// Stats
const stats = reactive({
  projects: 24,
  projectsGrowth: 12,
  achievements: 18,
  achievementsGrowth: 8,
  hoursLearned: '1,284',
  hoursGrowth: 23,
  rank: 42,
  topPercent: 5
})

// Edit Form
const editForm = reactive({
  name: '',
  email: '',
  phone: '',
  location: '',
  bio: '',
  skills: '',
  github: '',
  linkedin: '',
  twitter: ''
})

// Activities Data
const activities = ref([
  {
    id: 1,
    type: 'project',
    title: 'New Project Created',
    description: 'Created "E-Commerce Dashboard" project',
    time: '2 hours ago'
  },
  {
    id: 2,
    type: 'achievement',
    title: 'Achievement Unlocked',
    description: 'Completed 10 projects milestone',
    time: '1 day ago'
  },
  {
    id: 3,
    type: 'learning',
    title: 'Course Completed',
    description: 'Finished "Advanced Vue.js" course',
    time: '3 days ago'
  },
  {
    id: 4,
    type: 'social',
    title: 'Shared on LinkedIn',
    description: 'Shared your recent project',
    time: '5 days ago'
  }
])

// Projects Data
const projects = ref([
  {
    id: 1,
    title: 'Admin Dashboard',
    description: 'Premium admin dashboard with Vue.js and Firebase',
    progress: 95,
    tags: ['Vue', 'Firebase', 'Tailwind'],
    date: 'Updated 2 days ago',
    icon: Layout,
    color: '#4F46E5'
  },
  {
    id: 2,
    title: 'E-Commerce Platform',
    description: 'Full-stack e-commerce solution',
    progress: 75,
    tags: ['React', 'Node.js', 'MongoDB'],
    date: 'Updated 5 days ago',
    icon: ShoppingBag,
    color: '#10B981'
  },
  {
    id: 3,
    title: 'Mobile App',
    description: 'React Native mobile application',
    progress: 45,
    tags: ['React Native', 'Firebase'],
    date: 'Updated 1 week ago',
    icon: BookOpen,
    color: '#F59E0B'
  },
  {
    id: 4,
    title: 'Analytics Tool',
    description: 'Real-time analytics dashboard',
    progress: 60,
    tags: ['Vue', 'D3.js', 'Express'],
    date: 'Updated 3 days ago',
    icon: TrendingUp,
    color: '#EF4444'
  }
])

// Tabs
const tabs = [
  { id: 'about', label: 'About', icon: User },
  { id: 'activity', label: 'Activity', icon: Activity },
  { id: 'projects', label: 'Projects', icon: FolderGit2 }
]

// Computed
const formattedDate = computed(() => {
  if (userData.createdAt) {
    return format(new Date(userData.createdAt), 'MMMM dd, yyyy')
  }
  return 'January 01, 2024'
})

// File inputs
const coverInput = ref(null)
const avatarInput = ref(null)

// Methods
const getActivityIcon = (type) => {
  const icons = {
    project: FolderGit2,
    achievement: Award,
    learning: BookOpen,
    social: Share2
  }
  return icons[type] || Activity
}

const triggerCoverUpload = () => {
  coverInput.value.click()
}

const triggerAvatarUpload = () => {
  avatarInput.value.click()
}

const handleCoverUpload = async (event) => {
  const file = event.target.files[0]
  if (file) {
    try {
      const storageRef_path = storageRef(storage, `covers/${authStore.user.uid}`)
      await uploadBytes(storageRef_path, file)
      const url = await getDownloadURL(storageRef_path)
      coverImage.value = url
      
      // Save to Firestore
      const userRef = doc(db, 'users', authStore.user.uid)
      await updateDoc(userRef, { coverImage: url })
      
      toast.success('Cover image updated successfully!')
    } catch (error) {
      toast.error('Failed to upload cover image')
    }
  }
}

const handleAvatarUpload = async (event) => {
  const file = event.target.files[0]
  if (file) {
    try {
      const storageRef_path = storageRef(storage, `avatars/${authStore.user.uid}`)
      await uploadBytes(storageRef_path, file)
      const url = await getDownloadURL(storageRef_path)
      avatarImage.value = url
      
      // Save to Firestore
      const userRef = doc(db, 'users', authStore.user.uid)
      await updateDoc(userRef, { avatar: url })
      
      toast.success('Profile picture updated successfully!')
    } catch (error) {
      toast.error('Failed to upload profile picture')
    }
  }
}

const openEditModal = () => {
  editForm.name = userData.name
  editForm.email = userData.email
  editForm.phone = userData.phone || ''
  editForm.location = userData.location || ''
  editForm.bio = userData.bio || ''
  editForm.skills = userData.skills?.join(', ') || ''
  editForm.github = userData.github || ''
  editForm.linkedin = userData.linkedin || ''
  editForm.twitter = userData.twitter || ''
  showEditModal.value = true
}

const updateProfile = async () => {
  saving.value = true
  try {
    const userRef = doc(db, 'users', authStore.user.uid)
    const updateData = {
      name: editForm.name,
      phone: editForm.phone,
      location: editForm.location,
      bio: editForm.bio,
      skills: editForm.skills.split(',').map(s => s.trim()),
      github: editForm.github,
      linkedin: editForm.linkedin,
      twitter: editForm.twitter,
      updatedAt: new Date()
    }
    
    await updateDoc(userRef, updateData)
    
    // Update local data
    Object.assign(userData, updateData)
    userData.skills = updateData.skills
    
    toast.success('Profile updated successfully!')
    showEditModal.value = false
  } catch (error) {
    toast.error('Failed to update profile')
  } finally {
    saving.value = false
  }
}

const toggleProjectMenu = (projectId) => {
  // Implement project menu
  toast.info('Project options coming soon')
}

// Load user data from Firebase
const loadUserData = async () => {
  try {
    const userRef = doc(db, 'users', authStore.user.uid)
    const userDoc = await getDoc(userRef)
    
    if (userDoc.exists()) {
      const data = userDoc.data()
      userData.name = data.name || authStore.user.displayName || ''
      userData.email = authStore.user.email || ''
      userData.role = data.role || 'Admin User'
      userData.phone = data.phone || ''
      userData.location = data.location || ''
      userData.bio = data.bio || ''
      userData.skills = data.skills || ['Vue.js', 'Firebase', 'Tailwind CSS']
      userData.github = data.github || 'https://github.com/'
      userData.linkedin = data.linkedin || 'https://linkedin.com/in/'
      userData.twitter = data.twitter || 'https://twitter.com/'
      userData.createdAt = data.createdAt?.toDate() || new Date()
      
      // Load images
      if (data.avatar) {
        avatarImage.value = data.avatar
      } else {
        avatarImage.value = `https://ui-avatars.com/api/?name=${userData.name}&background=4F46E5&color=fff`
      }
      
      if (data.coverImage) {
        coverImage.value = data.coverImage
      }
    }
  } catch (error) {
    console.error('Error loading user data:', error)
    // Set default avatar
    avatarImage.value = `https://ui-avatars.com/api/?name=${userData.name || 'User'}&background=4F46E5&color=fff`
  }
}

onMounted(() => {
  loadUserData()
})
</script>

<style scoped>
.profile-container {
  position: relative;
  background: var(--bg-secondary);
  min-height: 100vh;
}

.profile-cover {
  position: relative;
  height: 300px;
  border-radius: 0 0 24px 24px;
  overflow: hidden;
}

.cover-image {
  position: relative;
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

.cover-image::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.1) 100%);
}

.edit-cover-btn {
  position: absolute;
  bottom: 20px;
  right: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  z-index: 1;
}

.edit-cover-btn:hover {
  background: white;
  transform: translateY(-2px);
}

.profile-content {
  position: relative;
  max-width: 1200px;
  margin: -80px auto 0;
  padding: 0 32px 32px;
}

.avatar-section {
  text-align: center;
  margin-bottom: 32px;
}

.avatar-wrapper {
  position: relative;
  display: inline-block;
}

.profile-avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  border: 4px solid white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  object-fit: cover;
}

.edit-avatar-btn {
  position: absolute;
  bottom: 4px;
  right: 4px;
  width: 32px;
  height: 32px;
  background: #4F46E5;
  border: 2px solid white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  color: white;
}

.edit-avatar-btn:hover {
  background: #7C3AED;
  transform: scale(1.1);
}

.profile-name {
  font-size: 28px;
  font-weight: 700;
  margin-top: 16px;
  margin-bottom: 4px;
  color: var(--text-primary);
}

.profile-role {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 16px;
}

.profile-badges {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-bottom: 32px;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.badge.verified {
  background: rgba(16, 185, 129, 0.1);
  color: #10B981;
}

.badge.premium {
  background: rgba(245, 158, 11, 0.1);
  color: #F59E0B;
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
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

/* Tabs */
.profile-tabs {
  display: flex;
  gap: 8px;
  border-bottom: 2px solid var(--border-color);
  margin-bottom: 32px;
  overflow-x: auto;
}

.tab-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: transparent;
  border: none;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.tab-btn:hover {
  color: #4F46E5;
}

.tab-btn.active {
  color: #4F46E5;
  border-bottom: 2px solid #4F46E5;
  margin-bottom: -2px;
}

/* Info Grid */
.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
}

.info-card {
  background: var(--bg-primary);
  border-radius: 20px;
  padding: 24px;
  transition: all 0.3s;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 20px;
  color: var(--text-primary);
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid var(--border-color);
}

.info-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
}

.info-value {
  font-size: 14px;
  color: var(--text-primary);
  font-weight: 500;
}

.bio-text {
  line-height: 1.6;
  color: var(--text-secondary);
}

/* Social Links */
.social-links {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.social-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: var(--bg-secondary);
  border-radius: 12px;
  text-decoration: none;
  color: var(--text-primary);
  transition: all 0.2s;
}

.social-link:hover {
  background: rgba(79, 70, 229, 0.1);
  transform: translateX(4px);
  color: #4F46E5;
}

/* Skills */
.skills-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.skill-tag {
  padding: 6px 14px;
  background: linear-gradient(135deg, #4F46E5, #7C3AED);
  color: white;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

/* Activity Timeline */
.activity-timeline {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.activity-item {
  display: flex;
  gap: 16px;
  padding: 20px;
  background: var(--bg-primary);
  border-radius: 16px;
  transition: all 0.2s;
}

.activity-item:hover {
  transform: translateX(4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.activity-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.activity-icon.project {
  background: rgba(79, 70, 229, 0.1);
  color: #4F46E5;
}

.activity-icon.achievement {
  background: rgba(16, 185, 129, 0.1);
  color: #10B981;
}

.activity-icon.learning {
  background: rgba(245, 158, 11, 0.1);
  color: #F59E0B;
}

.activity-icon.social {
  background: rgba(59, 130, 246, 0.1);
  color: #3B82F6;
}

.activity-details {
  flex: 1;
}

.activity-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.activity-description {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 6px;
}

.activity-time {
  font-size: 11px;
  color: var(--text-secondary);
}

/* Projects Grid */
.projects-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
}

.project-card {
  background: var(--bg-primary);
  border-radius: 20px;
  padding: 20px;
  transition: all 0.3s;
}

.project-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
}

.project-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.project-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.project-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--text-primary);
}

.project-description {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 16px;
  line-height: 1.5;
}

.project-progress {
  margin-bottom: 16px;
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
  background: linear-gradient(90deg, #4F46E5, #7C3AED);
  border-radius: 3px;
  transition: width 0.3s;
}

.progress-text {
  font-size: 12px;
  color: var(--text-secondary);
}

.project-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid var(--border-color);
}

.project-tags {
  display: flex;
  gap: 8px;
}

.project-tag {
  padding: 2px 8px;
  background: var(--bg-secondary);
  border-radius: 6px;
  font-size: 10px;
  font-weight: 500;
  color: var(--text-secondary);
}

.project-date {
  font-size: 11px;
  color: var(--text-secondary);
}

/* Edit Button */
.edit-profile-btn {
  position: fixed;
  bottom: 32px;
  right: 32px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: linear-gradient(135deg, #4F46E5, #7C3AED);
  color: white;
  border: none;
  border-radius: 40px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
  z-index: 100;
}

.edit-profile-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(79, 70, 229, 0.4);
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
  max-width: 600px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  animation: slideUp 0.3s ease-out;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid var(--border-color);
}

.modal-header h2 {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary);
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text-secondary);
  transition: all 0.2s;
}

.close-btn:hover {
  color: #EF4444;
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
.form-textarea {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  background: var(--bg-primary);
  color: var(--text-primary);
  transition: all 0.2s;
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: #4F46E5;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 20px;
  margin-top: 20px;
  border-top: 1px solid var(--border-color);
}

.btn-primary,
.btn-secondary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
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
  .profile-content {
    padding: 0 16px 16px;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .projects-grid {
    grid-template-columns: 1fr;
  }
  
  .profile-name {
    font-size: 24px;
  }
  
  .edit-profile-btn {
    bottom: 16px;
    right: 16px;
    padding: 10px 20px;
  }
}
</style>
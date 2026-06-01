<template>
  <div class="not-found-container">
    <!-- Animated Background -->
    <div class="animated-bg">
      <div class="gradient-sphere"></div>
      <div class="gradient-sphere-2"></div>
      <div class="gradient-sphere-3"></div>
    </div>

    <!-- Main Content -->
    <div class="content-wrapper">
      <!-- 404 Animation -->
      <div class="error-animation">
        <div class="error-code">
          <span class="digit">4</span>
          <div class="zero-wrapper">
            <div class="zero-ring"></div>
            <span class="digit zero">0</span>
          </div>
          <span class="digit">4</span>
        </div>
        
        <!-- Floating Elements -->
        <div class="floating-elements">
          <div class="floating-icon icon-1">
            <AlertCircle :size="32" />
          </div>
          <div class="floating-icon icon-2">
            <Compass :size="28" />
          </div>
          <div class="floating-icon icon-3">
            <MapPin :size="24" />
          </div>
          <div class="floating-icon icon-4">
            <Search :size="30" />
          </div>
        </div>
      </div>

      <!-- Error Message -->
      <div class="error-message">
        <h1 class="glitch-text" data-text="Page Not Found">Page Not Found</h1>
        <p class="error-description">
          Oops! The page you're looking for seems to have wandered off into the digital wilderness.
        </p>
        <p class="error-hint">
          Don't worry, even the best explorers get lost sometimes.
        </p>
      </div>

      <!-- Action Buttons -->
      <div class="action-buttons">
        <button @click="goBack" class="btn-secondary">
          <ArrowLeft :size="18" />
          Go Back
        </button>
        <button @click="goHome" class="btn-primary">
          <Home :size="18" />
          Back to Dashboard
        </button>
      </div>

      <!-- Helpful Links -->
      <div class="helpful-links">
        <p class="links-title">Try these helpful links instead:</p>
        <div class="links-grid">
          <router-link to="/dashboard" class="help-link">
            <LayoutDashboard :size="16" />
            Dashboard
          </router-link>
          <router-link to="/analytics" class="help-link">
            <TrendingUp :size="16" />
            Analytics
          </router-link>
          <router-link to="/users" class="help-link">
            <Users :size="16" />
            Users
          </router-link>
          <router-link to="/settings" class="help-link">
            <Settings :size="16" />
            Settings
          </router-link>
        </div>
      </div>

      <!-- Search Box -->
      <div class="search-box">
        <div class="search-container">
          <Search :size="20" class="search-icon" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search for anything..."
            @keyup.enter="handleSearch"
            class="search-input"
          />
          <button @click="handleSearch" class="search-btn">Search</button>
        </div>
      </div>

      <!-- Fun Fact -->
      <div class="fun-fact">
        <div class="fact-card">
          <Lightbulb :size="20" class="fact-icon" />
          <div class="fact-content">
            <span class="fact-label">Fun Fact:</span>
            <span class="fact-text">{{ currentFact }}</span>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="footer">
        <p>&copy; 2024 Premium Dashboard. All rights reserved.</p>
        <div class="footer-links">
          <a href="#" @click.prevent="showSupport">Need Help?</a>
          <span class="separator">•</span>
          <a href="#" @click.prevent="reportIssue">Report Issue</a>
        </div>
      </div>
    </div>

    <!-- Support Modal -->
    <div v-if="showSupportModal" class="modal-overlay" @click="showSupportModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>
            <HelpCircle :size="24" />
            Need Help?
          </h2>
          <button class="close-btn" @click="showSupportModal = false">
            <X :size="24" />
          </button>
        </div>
        <div class="modal-body">
          <p class="modal-description">
            If you're having trouble finding a page, here are some options:
          </p>
          <div class="support-options">
            <div class="support-option">
              <Mail :size="20" />
              <div>
                <h4>Email Support</h4>
                <p>support@premiumdashboard.com</p>
              </div>
            </div>
            <div class="support-option">
              <MessageCircle :size="20" />
              <div>
                <h4>Live Chat</h4>
                <p>Available 24/7</p>
              </div>
            </div>
            <div class="support-option">
              <FileText :size="20" />
              <div>
                <h4>Documentation</h4>
                <p>Read our documentation</p>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-primary" @click="showSupportModal = false">
            Got it
          </button>
        </div>
      </div>
    </div>

    <!-- Report Issue Modal -->
    <div v-if="showReportModal" class="modal-overlay" @click="showReportModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>
            <AlertTriangle :size="24" />
            Report Issue
          </h2>
          <button class="close-btn" @click="showReportModal = false">
            <X :size="24" />
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="submitReport">
            <div class="form-group">
              <label>Issue Type</label>
              <select v-model="reportData.type" class="form-select">
                <option value="broken-link">Broken Link</option>
                <option value="page-error">Page Error</option>
                <option value="content-issue">Content Issue</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div class="form-group">
              <label>Description</label>
              <textarea
                v-model="reportData.description"
                rows="4"
                class="form-textarea"
                placeholder="Please describe the issue..."
                required
              ></textarea>
            </div>
            <div class="form-group">
              <label>Your Email</label>
              <input
                v-model="reportData.email"
                type="email"
                class="form-input"
                placeholder="So we can follow up"
                required
              />
            </div>
            <div class="modal-footer">
              <button type="button" class="btn-secondary" @click="showReportModal = false">
                Cancel
              </button>
              <button type="submit" class="btn-primary" :disabled="submitting">
                {{ submitting ? 'Submitting...' : 'Submit Report' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import {
  AlertCircle, Compass, MapPin, Search, ArrowLeft, Home,
  LayoutDashboard, TrendingUp, Users, Settings, Lightbulb,
  HelpCircle, X, Mail, MessageCircle, FileText, AlertTriangle
} from 'lucide-vue-next'

const router = useRouter()
const toast = useToast()

// State
const searchQuery = ref('')
const currentFact = ref('')
const factIndex = ref(0)
const showSupportModal = ref(false)
const showReportModal = ref(false)
const submitting = ref(false)

// Report Data
const reportData = ref({
  type: 'broken-link',
  description: '',
  email: ''
})

// Fun Facts Array
const funFacts = [
  "The first 404 error was introduced in 1992 by Tim Berners-Lee.",
  "404 pages are visited more than any other page on average websites.",
  "Google's 404 page features a broken robot named 'Chrome Dino'.",
  "Some companies turn their 404 pages into job recruitment tools.",
  "Amazon's 404 page features a dog named Rufus (Amazon's first employee).",
  "The number 404 is actually a HTTP status code meaning 'Not Found'.",
  "Creative 404 pages can reduce bounce rates by up to 30%."
]

// Auto-rotate fun facts
let factInterval = null

const rotateFact = () => {
  factIndex.value = (factIndex.value + 1) % funFacts.length
  currentFact.value = funFacts[factIndex.value]
}

// Methods
const goBack = () => {
  router.go(-1)
}

const goHome = () => {
  router.push('/dashboard')
}

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    toast.info(`Searching for "${searchQuery.value}"...`)
    // Implement search logic
    searchQuery.value = ''
  } else {
    toast.warning('Please enter something to search')
  }
}

const showSupport = () => {
  showSupportModal.value = true
}

const reportIssue = () => {
  showReportModal.value = true
}

const submitReport = async () => {
  submitting.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500))
    toast.success('Issue reported successfully! We\'ll look into it.')
    showReportModal.value = false
    reportData.value = {
      type: 'broken-link',
      description: '',
      email: ''
    }
  } catch (error) {
    toast.error('Failed to submit report. Please try again.')
  } finally {
    submitting.value = false
  }
}

// Track page view
const trackNotFound = () => {
  // You can send analytics here
  console.log('404 Error tracked:', router.currentRoute.value.fullPath)
}

// Animate numbers
const animateNumbers = () => {
  const digits = document.querySelectorAll('.digit')
  digits.forEach(digit => {
    digit.style.animation = 'none'
    digit.offsetHeight // Trigger reflow
    digit.style.animation = 'bounce 0.5s ease'
  })
}

onMounted(() => {
  trackNotFound()
  currentFact.value = funFacts[0]
  factInterval = setInterval(rotateFact, 8000)
  animateNumbers()
})

onUnmounted(() => {
  if (factInterval) {
    clearInterval(factInterval)
  }
})
</script>

<style scoped>
.not-found-container {
  position: relative;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Animated Background */
.animated-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
}

.gradient-sphere {
  position: absolute;
  width: 500px;
  height: 500px;
  background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 70%);
  border-radius: 50%;
  top: -250px;
  right: -250px;
  animation: float 20s ease-in-out infinite;
}

.gradient-sphere-2 {
  position: absolute;
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 70%);
  border-radius: 50%;
  bottom: -200px;
  left: -200px;
  animation: float 25s ease-in-out infinite reverse;
}

.gradient-sphere-3 {
  position: absolute;
  width: 300px;
  height: 300px;
  background: radial-gradient(circle, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 70%);
  border-radius: 50%;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  animation: pulse 15s ease-in-out infinite;
}

/* Content Wrapper */
.content-wrapper {
  position: relative;
  z-index: 2;
  text-align: center;
  padding: 40px 20px;
  max-width: 800px;
  width: 100%;
  animation: fadeInUp 0.8s ease-out;
}

/* Error Animation */
.error-animation {
  position: relative;
  margin-bottom: 40px;
}

.error-code {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  font-size: 120px;
  font-weight: 800;
  color: white;
  text-shadow: 4px 4px 0 rgba(0, 0, 0, 0.1);
  margin-bottom: 30px;
}

.digit {
  display: inline-block;
  animation: bounce 0.5s ease;
}

.zero-wrapper {
  position: relative;
  display: inline-block;
}

.zero-ring {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 120px;
  height: 120px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  animation: rotate 3s linear infinite;
}

.zero {
  animation: spin 2s ease-in-out infinite;
  display: inline-block;
}

/* Floating Elements */
.floating-elements {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.floating-icon {
  position: absolute;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  padding: 12px;
  border-radius: 50%;
  color: white;
  animation: float 6s ease-in-out infinite;
}

.icon-1 {
  top: -30px;
  left: 10%;
  animation-delay: 0s;
}

.icon-2 {
  top: 20%;
  right: -20px;
  animation-delay: 1s;
}

.icon-3 {
  bottom: 10%;
  left: 5%;
  animation-delay: 2s;
}

.icon-4 {
  bottom: -30px;
  right: 15%;
  animation-delay: 1.5s;
}

/* Error Message */
.error-message {
  margin-bottom: 40px;
}

.glitch-text {
  font-size: 48px;
  font-weight: 800;
  color: white;
  position: relative;
  margin-bottom: 20px;
  text-shadow: 0.05em 0 0 rgba(255, 0, 0, 0.75), -0.05em -0.05em 0 rgba(0, 255, 0, 0.75);
  animation: glitch 0.3s infinite;
}

.glitch-text::before,
.glitch-text::after {
  content: attr(data-text);
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.glitch-text::before {
  animation: glitch-effect 0.3s infinite;
  color: rgba(255, 0, 0, 0.8);
  z-index: -1;
}

.glitch-text::after {
  animation: glitch-effect 0.3s infinite reverse;
  color: rgba(0, 255, 0, 0.8);
  z-index: -2;
}

.error-description {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 12px;
  line-height: 1.6;
}

.error-hint {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 16px;
  justify-content: center;
  margin-bottom: 48px;
}

.btn-primary,
.btn-secondary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  border: none;
  font-size: 14px;
}

.btn-primary {
  background: white;
  color: #667eea;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
}

/* Helpful Links */
.helpful-links {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 24px;
  margin-bottom: 32px;
}

.links-title {
  color: white;
  font-size: 14px;
  margin-bottom: 16px;
  opacity: 0.9;
}

.links-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
}

.help-link {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  color: white;
  text-decoration: none;
  transition: all 0.2s;
  font-size: 14px;
}

.help-link:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateX(4px);
}

/* Search Box */
.search-box {
  margin-bottom: 32px;
}

.search-container {
  position: relative;
  max-width: 400px;
  margin: 0 auto;
}

.search-icon {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  color: rgba(255, 255, 255, 0.6);
}

.search-input {
  width: 100%;
  padding: 14px 100px 14px 48px;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 12px;
  color: white;
  font-size: 14px;
  transition: all 0.2s;
}

.search-input::placeholder {
  color: rgba(255, 255, 255, 0.6);
}

.search-input:focus {
  outline: none;
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.5);
}

.search-btn {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  padding: 6px 16px;
  background: white;
  color: #667eea;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.search-btn:hover {
  background: #f0f0f0;
}

/* Fun Fact */
.fun-fact {
  margin-bottom: 32px;
}

.fact-card {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 16px 24px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  max-width: 500px;
  margin: 0 auto;
}

.fact-icon {
  color: #FFD700;
  flex-shrink: 0;
}

.fact-content {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
}

.fact-label {
  font-weight: 600;
  color: #FFD700;
}

.fact-text {
  color: white;
  font-size: 13px;
}

/* Footer */
.footer {
  text-align: center;
  padding-top: 32px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.footer p {
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
  margin-bottom: 8px;
}

.footer-links {
  display: flex;
  gap: 12px;
  justify-content: center;
  font-size: 12px;
}

.footer-links a {
  color: rgba(255, 255, 255, 0.7);
  text-decoration: none;
  transition: color 0.2s;
  cursor: pointer;
}

.footer-links a:hover {
  color: white;
}

.separator {
  color: rgba(255, 255, 255, 0.5);
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.2s ease-out;
}

.modal-content {
  background: var(--bg-primary);
  border-radius: 24px;
  max-width: 500px;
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

.modal-description {
  margin-bottom: 20px;
  color: var(--text-secondary);
}

.support-options {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.support-option {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: var(--bg-secondary);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.support-option:hover {
  background: rgba(79, 70, 229, 0.1);
  transform: translateX(4px);
}

.support-option h4 {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 4px;
  color: var(--text-primary);
}

.support-option p {
  font-size: 12px;
  color: var(--text-secondary);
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
.form-textarea,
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
.form-textarea:focus,
.form-select:focus {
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

/* Animations */
@keyframes float {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-20px) rotate(180deg);
  }
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-30px);
  }
}

@keyframes rotate {
  from {
    transform: translate(-50%, -50%) rotate(0deg);
  }
  to {
    transform: translate(-50%, -50%) rotate(360deg);
  }
}

@keyframes pulse {
  0%, 100% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0.5;
  }
  50% {
    transform: translate(-50%, -50%) scale(1.5);
    opacity: 0.1;
  }
}

@keyframes glitch {
  0% {
    text-shadow: 0.05em 0 0 rgba(255, 0, 0, 0.75), -0.05em -0.05em 0 rgba(0, 255, 0, 0.75);
  }
  25% {
    text-shadow: -0.05em -0.05em 0 rgba(255, 0, 0, 0.75), 0.05em 0.05em 0 rgba(0, 255, 0, 0.75);
  }
  50% {
    text-shadow: 0.05em 0.05em 0 rgba(255, 0, 0, 0.75), -0.05em -0.05em 0 rgba(0, 255, 0, 0.75);
  }
  75% {
    text-shadow: -0.05em 0 0 rgba(255, 0, 0, 0.75), 0.05em 0 0 rgba(0, 255, 0, 0.75);
  }
  100% {
    text-shadow: 0.05em 0 0 rgba(255, 0, 0, 0.75), -0.05em -0.05em 0 rgba(0, 255, 0, 0.75);
  }
}

@keyframes glitch-effect {
  0% {
    clip-path: inset(20% 0 30% 0);
    transform: translate(-2px, 2px);
  }
  25% {
    clip-path: inset(60% 0 10% 0);
    transform: translate(2px, -2px);
  }
  50% {
    clip-path: inset(10% 0 50% 0);
    transform: translate(-2px, -2px);
  }
  75% {
    clip-path: inset(40% 0 20% 0);
    transform: translate(2px, 2px);
  }
  100% {
    clip-path: inset(20% 0 30% 0);
    transform: translate(0, 0);
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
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

/* Responsive */
@media (max-width: 768px) {
  .error-code {
    font-size: 70px;
    gap: 10px;
  }
  
  .zero-ring {
    width: 70px;
    height: 70px;
  }
  
  .glitch-text {
    font-size: 32px;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .links-grid {
    grid-template-columns: 1fr;
  }
  
  .floating-icon {
    display: none;
  }
  
  .fact-card {
    margin: 0 20px;
  }
}
</style>
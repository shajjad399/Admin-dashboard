<template>
  <div class="login-container">
    <!-- Animated Background -->
    <div class="animated-bg">
      <div class="gradient-sphere"></div>
      <div class="gradient-sphere-2"></div>
      <div class="gradient-sphere-3"></div>
      <div class="particles">
        <div v-for="i in 50" :key="i" class="particle" :style="getParticleStyle(i)"></div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="login-wrapper">
      <!-- Left Side - Brand Section -->
      <div class="brand-section">
        <div class="brand-content">
          <div class="logo-container">
            <div class="logo-icon">
              <LayoutDashboard :size="32" />
            </div>
            <h1 class="logo-text">Premium<span>Dashboard</span></h1>
          </div>
          
          <div class="brand-message">
            <h2>Welcome Back! 👋</h2>
            <p>Sign in to your account to continue managing your business</p>
          </div>

          <div class="features-list">
            <div class="feature">
              <CheckCircle :size="20" />
              <span>Real-time Analytics Dashboard</span>
            </div>
            <div class="feature">
              <CheckCircle :size="20" />
              <span>Advanced User Management</span>
            </div>
            <div class="feature">
              <CheckCircle :size="20" />
              <span>Powerful Reporting Tools</span>
            </div>
            <div class="feature">
              <CheckCircle :size="20" />
              <span>24/7 Premium Support</span>
            </div>
          </div>

          <div class="testimonial">
            <div class="quote-icon">
              <Quote :size="24" />
            </div>
            <p class="quote-text">"Best dashboard I've ever used! The analytics features are incredible and the UI is super smooth."</p>
            <div class="author">
              <img src="https://ui-avatars.com/api/?name=Sarah+Johnson&background=4F46E5&color=fff" alt="Sarah Johnson">
              <div>
                <p class="author-name">Shajjad Islam</p>
                <p class="author-title">Product Manager</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Side - Login Form -->
      <div class="form-section">
        <div class="form-container">
          <!-- Toggle Buttons -->
          <div class="auth-tabs">
            <button 
              class="tab-btn" 
              :class="{ active: authMode === 'login' }"
              @click="authMode = 'login'"
            >
              Sign In
            </button>
            <button 
              class="tab-btn" 
              :class="{ active: authMode === 'register' }"
              @click="authMode = 'register'"
            >
              Sign Up
            </button>
          </div>

          <!-- Login Form -->
          <form v-if="authMode === 'login'" @submit.prevent="handleLogin" class="auth-form">
            <div class="form-header">
              <h3>Sign In to Your Account</h3>
              <p>Enter your credentials to access your dashboard</p>
            </div>

            <div class="form-group">
              <label>
                <Mail :size="18" />
                Email Address
              </label>
              <input 
                v-model="loginForm.email"
                type="email"
                placeholder="admin@example.com"
                required
                class="form-input"
                :class="{ error: loginErrors.email }"
              >
              <span v-if="loginErrors.email" class="error-message">{{ loginErrors.email }}</span>
            </div>

            <div class="form-group">
              <label>
                <Lock :size="18" />
                Password
              </label>
              <div class="password-input-wrapper">
                <input 
                  v-model="loginForm.password"
                    :type="showLoginPassword ? 'text' : 'password'"
                  placeholder="••••••••"
                  required
                  class="form-input"
                  :class="{ error: loginErrors.password }"
                >
                <button 
                  type="button"
                  class="password-toggle"
                  @click="showLoginPassword = !showLoginPassword"
                >
                  <Eye v-if="!showLoginPassword" :size="18" />
                  <EyeOff v-else :size="18" />
                </button>
              </div>
              <span v-if="loginErrors.password" class="error-message">{{ loginErrors.password }}</span>
            </div>

            <div class="form-options">
              <label class="checkbox-label">
                <input type="checkbox" v-model="rememberMe">
                <span>Remember me</span>
              </label>
              <button type="button" class="forgot-password" @click="showForgotPassword = true">
                Forgot Password?
              </button>
            </div>

            <button type="submit" class="submit-btn" :disabled="loading">
              <Loader2 v-if="loading" :size="20" class="spinner" />
              <span v-else>Sign In</span>
            </button>

            <div class="divider">
              <span>Or continue with</span>
            </div>

            <div class="social-login">
              <button type="button" class="social-btn google" @click="socialLogin('google')">
                <img src="https://www.google.com/favicon.ico" alt="Google" width="20">
                Google
              </button>
              <button type="button" class="social-btn github" @click="socialLogin('github')">
                <Github :size="20" />
                GitHub
              </button>
            </div>
          </form>

          <!-- Register Form -->
          <form v-else @submit.prevent="handleRegister" class="auth-form">
            <div class="form-header">
              <h3>Create an Account</h3>
              <p>Join us and start your journey</p>
            </div>

            <div class="form-group">
              <label>
                <User :size="18" />
                Full Name
              </label>
              <input 
                v-model="registerForm.name"
                type="text"
                placeholder="John Doe"
                required
                class="form-input"
                :class="{ error: registerErrors.name }"
              >
              <span v-if="registerErrors.name" class="error-message">{{ registerErrors.name }}</span>
            </div>

            <div class="form-group">
              <label>
                <Mail :size="18" />
                Email Address
              </label>
              <input 
                v-model="registerForm.email"
                type="email"
                placeholder="john@example.com"
                required
                class="form-input"
                :class="{ error: registerErrors.email }"
              >
              <span v-if="registerErrors.email" class="error-message">{{ registerErrors.email }}</span>
            </div>

            <div class="form-group">
              <label>
                <Lock :size="18" />
                Password
              </label>
              <div class="password-input-wrapper">
                <input 
                  v-model="registerForm.password"
                  :type="showRegisterPassword ? 'text' : 'password'"
                  placeholder="••••••••"
                  required
                  class="form-input"
                  :class="{ error: registerErrors.password }"
                  @input="checkPasswordStrength"
                >
                <button 
                  type="button"
                  class="password-toggle"
                  @click="showRegisterPassword = !showRegisterPassword"
                >
                  <Eye v-if="!showRegisterPassword" :size="18" />
                  <EyeOff v-else :size="18" />
                </button>
              </div>
              <div v-if="registerForm.password" class="password-strength">
                <div class="strength-bar" :class="passwordStrength.class"></div>
                <span class="strength-text">{{ passwordStrength.text }}</span>
              </div>
              <span v-if="registerErrors.password" class="error-message">{{ registerErrors.password }}</span>
            </div>

            <div class="form-group">
              <label>
                <Lock :size="18" />
                Confirm Password
              </label>
              <div class="password-input-wrapper">
                <input 
                  v-model="registerForm.confirmPassword"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  placeholder="••••••••"
                  required
                  class="form-input"
                  :class="{ error: registerErrors.confirmPassword }"
                >
                <button 
                  type="button"
                  class="password-toggle"
                  @click="showConfirmPassword = !showConfirmPassword"
                >
                  <Eye v-if="!showConfirmPassword" :size="18" />
                  <EyeOff v-else :size="18" />
                </button>
              </div>
              <span v-if="registerErrors.confirmPassword" class="error-message">{{ registerErrors.confirmPassword }}</span>
            </div>

            <div class="form-options">
              <label class="checkbox-label">
                <input type="checkbox" v-model="agreeToTerms" required>
                <span>I agree to the <a href="#" @click.prevent="showTerms">Terms of Service</a> and <a href="#" @click.prevent="showPrivacy">Privacy Policy</a></span>
              </label>
            </div>

            <button type="submit" class="submit-btn" :disabled="loading">
              <Loader2 v-if="loading" :size="20" class="spinner" />
              <span v-else>Create Account</span>
            </button>

            <div class="divider">
              <span>Or sign up with</span>
            </div>

            <div class="social-login">
              <button type="button" class="social-btn google" @click="socialLogin('google')">
                <img src="https://www.google.com/favicon.ico" alt="Google" width="20">
                Google
              </button>
              <button type="button" class="social-btn github" @click="socialLogin('github')">
                <Github :size="20" />
                GitHub
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Forgot Password Modal -->
    <div v-if="showForgotPassword" class="modal-overlay" @click="showForgotPassword = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>Reset Password</h2>
          <button class="close-btn" @click="showForgotPassword = false">
            <X :size="24" />
          </button>
        </div>
        <div class="modal-body">
          <p>Enter your email address and we'll send you a link to reset your password.</p>
          <div class="form-group">
            <label>Email Address</label>
            <input v-model="resetEmail" type="email" class="form-input" placeholder="your@email.com">
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="showForgotPassword = false">Cancel</button>
          <button class="btn-primary" @click="resetPassword" :disabled="resetLoading">
            {{ resetLoading ? 'Sending...' : 'Send Reset Link' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Terms Modal -->
    <div v-if="showTermsModal" class="modal-overlay" @click="showTermsModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>Terms of Service</h2>
          <button class="close-btn" @click="showTermsModal = false">
            <X :size="24" />
          </button>
        </div>
        <div class="modal-body terms-body">
          <h3>1. Acceptance of Terms</h3>
          <p>By accessing and using this dashboard, you accept and agree to be bound by the terms and provision of this agreement.</p>
          
          <h3>2. Use License</h3>
          <p>Permission is granted to temporarily use the dashboard for personal, non-commercial transitory viewing only.</p>
          
          <h3>3. Disclaimer</h3>
          <p>The materials on this dashboard are provided on an 'as is' basis. We make no warranties, expressed or implied.</p>
          
          <h3>4. Limitations</h3>
          <p>In no event shall we be liable for any damages arising out of the use or inability to use the materials on this dashboard.</p>
        </div>
        <div class="modal-footer">
          <button class="btn-primary" @click="showTermsModal = false">I Understand</button>
        </div>
      </div>
    </div>

    <!-- Privacy Modal -->
    <div v-if="showPrivacyModal" class="modal-overlay" @click="showPrivacyModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>Privacy Policy</h2>
          <button class="close-btn" @click="showPrivacyModal = false">
            <X :size="24" />
          </button>
        </div>
        <div class="modal-body terms-body">
          <h3>Information We Collect</h3>
          <p>We collect information you provide directly to us, such as name, email address, and payment information.</p>
          
          <h3>How We Use Your Information</h3>
          <p>We use the information to provide, maintain, and improve our services, and to communicate with you.</p>
          
          <h3>Data Security</h3>
          <p>We implement appropriate technical and organizational measures to protect your personal information.</p>
          
          <h3>Your Rights</h3>
          <p>You have the right to access, correct, or delete your personal information at any time.</p>
        </div>
        <div class="modal-footer">
          <button class="btn-primary" @click="showPrivacyModal = false">I Understand</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@stores/auth'
import { useToast } from 'vue-toastification'
import {
  LayoutDashboard, CheckCircle, Mail, Lock, User, Eye, EyeOff,
  Loader2, Github, Quote, X
} from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()
const toast = useToast()
const authStore = useAuthStore()

// State
const authMode = ref('login')
const loading = ref(false)
const resetLoading = ref(false)
const rememberMe = ref(false)
const agreeToTerms = ref(false)
const showLoginPassword = ref(false)
const showRegisterPassword = ref(false)
const showConfirmPassword = ref(false)
const showForgotPassword = ref(false)
const showTermsModal = ref(false)
const showPrivacyModal = ref(false)
const resetEmail = ref('')

// Login Form
const loginForm = reactive({
  email: '',
  password: ''
})

const loginErrors = reactive({
  email: '',
  password: ''
})

// Register Form
const registerForm = reactive({
  name: '',
  email: '',
  password: '',
  confirmPassword: ''
})

const registerErrors = reactive({
  name: '',
  email: '',
  password: '',
  confirmPassword: ''
})

// Password Strength
const passwordStrength = computed(() => {
  const pass = registerForm.password
  if (!pass) return { class: '', text: '' }
  
  let strength = 0
  if (pass.length >= 8) strength++
  if (pass.match(/[a-z]/)) strength++
  if (pass.match(/[A-Z]/)) strength++
  if (pass.match(/[0-9]/)) strength++
  if (pass.match(/[^a-zA-Z0-9]/)) strength++
  
  if (strength <= 2) return { class: 'weak', text: 'Weak Password' }
  if (strength <= 4) return { class: 'medium', text: 'Medium Password' }
  return { class: 'strong', text: 'Strong Password' }
})

// Particles Animation
const getParticleStyle = (i) => {
  return {
    left: `${Math.random() * 100}%`,
    animationDuration: `${5 + Math.random() * 10}s`,
    animationDelay: `${Math.random() * 5}s`,
    width: `${2 + Math.random() * 4}px`,
    height: `${2 + Math.random() * 4}px`
  }
}

// Validation Functions
const validateLogin = () => {
  let isValid = true
  loginErrors.email = ''
  loginErrors.password = ''
  
  if (!loginForm.email) {
    loginErrors.email = 'Email is required'
    isValid = false
  } else if (!/\S+@\S+\.\S+/.test(loginForm.email)) {
    loginErrors.email = 'Email is invalid'
    isValid = false
  }
  
  if (!loginForm.password) {
    loginErrors.password = 'Password is required'
    isValid = false
  } else if (loginForm.password.length < 6) {
    loginErrors.password = 'Password must be at least 6 characters'
    isValid = false
  }
  
  return isValid
}

const validateRegister = () => {
  let isValid = true
  registerErrors.name = ''
  registerErrors.email = ''
  registerErrors.password = ''
  registerErrors.confirmPassword = ''
  
  if (!registerForm.name) {
    registerErrors.name = 'Name is required'
    isValid = false
  }
  
  if (!registerForm.email) {
    registerErrors.email = 'Email is required'
    isValid = false
  } else if (!/\S+@\S+\.\S+/.test(registerForm.email)) {
    registerErrors.email = 'Email is invalid'
    isValid = false
  }
  
  if (!registerForm.password) {
    registerErrors.password = 'Password is required'
    isValid = false
  } else if (registerForm.password.length < 6) {
    registerErrors.password = 'Password must be at least 6 characters'
    isValid = false
  }
  
  if (registerForm.password !== registerForm.confirmPassword) {
    registerErrors.confirmPassword = 'Passwords do not match'
    isValid = false
  }
  
  if (!agreeToTerms.value) {
    toast.warning('Please agree to the Terms of Service')
    isValid = false
  }
  
  return isValid
}

const checkPasswordStrength = () => {
  // Trigger re-computation of password strength
}

// Handle Login
const handleLogin = async () => {
  if (!validateLogin()) return
  
  loading.value = true
  try {
    const result = await authStore.login(loginForm.email, loginForm.password)
    
    if (result.success) {
      toast.success('Login successful! Redirecting...')
      const redirect = route.query.redirect || '/dashboard'
      router.push(redirect)
    }
  } catch (error) {
    toast.error('Login failed. Please check your credentials.')
  } finally {
    loading.value = false
  }
}

// Handle Register
const handleRegister = async () => {
  if (!validateRegister()) return
  
  loading.value = true
  try {
    const result = await authStore.register(
      registerForm.email,
      registerForm.password,
      registerForm.name
    )
    
    if (result.success) {
      toast.success('Account created successfully! Redirecting...')
      router.push('/dashboard')
    }
  } catch (error) {
    toast.error('Registration failed. Please try again.')
  } finally {
    loading.value = false
  }
}

// Social Login
const socialLogin = (provider) => {
  toast.info(`${provider} login coming soon!`)
  // Implement social login with Firebase
}

// Reset Password
const resetPassword = async () => {
  if (!resetEmail.value) {
    toast.warning('Please enter your email address')
    return
  }
  
  resetLoading.value = true
  try {
    await authStore.resetPassword(resetEmail.value)
    toast.success('Password reset email sent! Check your inbox.')
    showForgotPassword.value = false
    resetEmail.value = ''
  } catch (error) {
    toast.error('Failed to send reset email. Please try again.')
  } finally {
    resetLoading.value = false
  }
}

// Show Terms
const showTerms = () => {
  showTermsModal.value = true
}

// Show Privacy
const showPrivacy = () => {
  showPrivacyModal.value = true
}
</script>

<style scoped>
.login-container {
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
  background: radial-gradient(circle, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0) 70%);
  border-radius: 50%;
  top: -250px;
  right: -250px;
  animation: float 20s ease-in-out infinite;
}

.gradient-sphere-2 {
  position: absolute;
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 70%);
  border-radius: 50%;
  bottom: -200px;
  left: -200px;
  animation: float 25s ease-in-out infinite reverse;
}

.gradient-sphere-3 {
  position: absolute;
  width: 300px;
  height: 300px;
  background: radial-gradient(circle, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 70%);
  border-radius: 50%;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  animation: pulse 15s ease-in-out infinite;
}

.particles {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
}

.particle {
  position: absolute;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  animation: floatParticle linear infinite;
}

/* Login Wrapper */
.login-wrapper {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: 1fr 1fr;
  max-width: 1200px;
  width: 90%;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  border-radius: 32px;
  overflow: hidden;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
}

/* Brand Section */
.brand-section {
  background: linear-gradient(135deg, rgba(79, 70, 229, 0.9), rgba(124, 58, 237, 0.9));
  padding: 48px;
  color: white;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.logo-container {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 48px;
}

.logo-icon {
  background: rgba(255, 255, 255, 0.2);
  padding: 10px;
  border-radius: 16px;
}

.logo-text {
  font-size: 24px;
  font-weight: 700;
}

.logo-text span {
  font-weight: 400;
  opacity: 0.9;
}

.brand-message {
  margin-bottom: 40px;
}

.brand-message h2 {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 12px;
}

.brand-message p {
  font-size: 16px;
  opacity: 0.9;
  line-height: 1.5;
}

.features-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 48px;
}

.feature {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
}

.testimonial {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  padding: 24px;
}

.quote-icon {
  margin-bottom: 16px;
  opacity: 0.6;
}

.quote-text {
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 20px;
  font-style: italic;
}

.author {
  display: flex;
  align-items: center;
  gap: 12px;
}

.author img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
}

.author-name {
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 2px;
}

.author-title {
  font-size: 12px;
  opacity: 0.7;
}

/* Form Section */
.form-section {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px;
}

.form-container {
  width: 100%;
  max-width: 400px;
}

.auth-tabs {
  display: flex;
  gap: 12px;
  margin-bottom: 32px;
  background: #f3f4f6;
  padding: 6px;
  border-radius: 60px;
}

.tab-btn {
  flex: 1;
  padding: 10px 24px;
  border: none;
  background: transparent;
  border-radius: 60px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  color: #6b7280;
}

.tab-btn.active {
  background: white;
  color: #4F46E5;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.auth-form {
  animation: fadeIn 0.3s ease-out;
}

.form-header {
  text-align: center;
  margin-bottom: 32px;
}

.form-header h3 {
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 8px;
}

.form-header p {
  font-size: 14px;
  color: #6b7280;
}

.form-group {
  margin-bottom: 24px;
}

.form-group label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 8px;
}

.form-input {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  font-size: 14px;
  transition: all 0.2s;
  background: white;
}

.form-input:focus {
  outline: none;
  border-color: #4F46E5;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}

.form-input.error {
  border-color: #ef4444;
}

.error-message {
  font-size: 12px;
  color: #ef4444;
  margin-top: 6px;
  display: block;
}

.password-input-wrapper {
  position: relative;
}

.password-toggle {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  color: #9ca3af;
  transition: color 0.2s;
}

.password-toggle:hover {
  color: #4F46E5;
}

.password-strength {
  margin-top: 8px;
}

.strength-bar {
  height: 4px;
  border-radius: 2px;
  margin-bottom: 4px;
  transition: all 0.2s;
}

.strength-bar.weak {
  width: 33%;
  background: #ef4444;
}

.strength-bar.medium {
  width: 66%;
  background: #f59e0b;
}

.strength-bar.strong {
  width: 100%;
  background: #10b981;
}

.strength-text {
  font-size: 11px;
  color: #6b7280;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #6b7280;
  cursor: pointer;
}

.checkbox-label input {
  cursor: pointer;
}

.forgot-password {
  background: none;
  border: none;
  font-size: 13px;
  color: #4F46E5;
  cursor: pointer;
  transition: color 0.2s;
}

.forgot-password:hover {
  color: #7C3AED;
}

.submit-btn {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #4F46E5, #7C3AED);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(79, 70, 229, 0.3);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.divider {
  text-align: center;
  margin: 24px 0;
  position: relative;
}

.divider::before,
.divider::after {
  content: '';
  position: absolute;
  top: 50%;
  width: calc(50% - 60px);
  height: 1px;
  background: #e5e7eb;
}

.divider::before {
  left: 0;
}

.divider::after {
  right: 0;
}

.divider span {
  background: white;
  padding: 0 16px;
  font-size: 12px;
  color: #9ca3af;
}

.social-login {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.social-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  background: white;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.social-btn:hover {
  border-color: #4F46E5;
  background: #f9fafb;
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
  background: white;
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
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: #9ca3af;
  transition: color 0.2s;
}

.close-btn:hover {
  color: #ef4444;
}

.modal-body {
  padding: 24px;
}

.terms-body {
  max-height: 400px;
  overflow-y: auto;
}

.terms-body h3 {
  font-size: 16px;
  font-weight: 600;
  margin: 20px 0 10px;
  color: #1f2937;
}

.terms-body p {
  font-size: 14px;
  color: #6b7280;
  line-height: 1.6;
  margin-bottom: 16px;
}

.modal-footer {
  padding: 16px 24px;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  border-top: 1px solid #e5e7eb;
}

.btn-primary,
.btn-secondary {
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

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
}

.btn-secondary {
  background: #f3f4f6;
  color: #374151;
}

.btn-secondary:hover {
  background: #e5e7eb;
}

.spinner {
  animation: spin 1s linear infinite;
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

@keyframes floatParticle {
  0% {
    transform: translateY(100vh) rotate(0deg);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    transform: translateY(-100vh) rotate(360deg);
    opacity: 0;
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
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

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* Responsive */
@media (max-width: 968px) {
  .login-wrapper {
    grid-template-columns: 1fr;
    width: 95%;
  }
  
  .brand-section {
    padding: 32px;
  }
  
  .form-section {
    padding: 32px;
  }
  
  .brand-message h2 {
    font-size: 28px;
  }
}

@media (max-width: 480px) {
  .form-section {
    padding: 24px;
  }
  
  .social-login {
    grid-template-columns: 1fr;
  }
  
  .form-options {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
}
</style>
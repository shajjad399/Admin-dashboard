<!-- src/views/Messages.vue -->
<template>
  <div class="messages-container">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h1 class="page-title">Messages</h1>
        <p class="page-subtitle">Manage your conversations and messages</p>
      </div>
      <button class="new-message-btn" @click="openComposeModal">
        <PenSquare :size="18" />
        New Message
      </button>
    </div>

    <!-- Messages Layout -->
    <div class="messages-layout">
      <!-- Sidebar - Conversation List -->
      <div class="conversations-sidebar">
        <!-- Search -->
        <div class="search-box">
          <Search :size="18" class="search-icon" />
          <input 
            v-model="searchQuery" 
            type="text" 
            placeholder="Search conversations..."
            class="search-input"
          />
        </div>

        <!-- Filters -->
        <div class="filters">
          <button 
            v-for="filter in filters" 
            :key="filter.value"
            class="filter-btn"
            :class="{ active: activeFilter === filter.value }"
            @click="activeFilter = filter.value"
          >
            {{ filter.label }}
            <span v-if="filter.count" class="filter-count">{{ filter.count }}</span>
          </button>
        </div>

        <!-- Conversation List -->
        <div class="conversations-list">
          <div 
            v-for="conversation in filteredConversations" 
            :key="conversation.id"
            class="conversation-item"
            :class="{ 
              active: selectedConversation?.id === conversation.id,
              unread: !conversation.read 
            }"
            @click="selectConversation(conversation)"
          >
            <div class="conversation-avatar">
              <img :src="conversation.avatar" :alt="conversation.name">
              <span class="online-status" :class="{ online: conversation.online }"></span>
            </div>
            <div class="conversation-info">
              <div class="conversation-header">
                <span class="conversation-name">{{ conversation.name }}</span>
                <span class="conversation-time">{{ formatTime(conversation.lastMessageTime) }}</span>
              </div>
              <div class="conversation-preview">
                <p class="message-preview">{{ conversation.lastMessage }}</p>
                <span v-if="conversation.unreadCount" class="unread-badge">
                  {{ conversation.unreadCount }}
                </span>
              </div>
            </div>
          </div>

          <!-- Empty State -->
          <div v-if="filteredConversations.length === 0" class="empty-state">
            <MessageCircle :size="48" />
            <p>No conversations found</p>
          </div>
        </div>
      </div>

      <!-- Main Chat Area -->
      <div class="chat-area">
        <!-- Chat Header -->
        <div v-if="selectedConversation" class="chat-header">
          <div class="chat-user-info">
            <img :src="selectedConversation.avatar" :alt="selectedConversation.name" class="chat-avatar">
            <div>
              <h3>{{ selectedConversation.name }}</h3>
              <p class="user-status" :class="{ online: selectedConversation.online }">
                {{ selectedConversation.online ? 'Online' : 'Offline' }}
              </p>
            </div>
          </div>
          <div class="chat-actions">
            <button class="action-btn" @click="openUserProfile(selectedConversation)" title="View Profile">
              <User :size="18" />
            </button>
            <button class="action-btn" @click="searchInChat" title="Search">
              <Search :size="18" />
            </button>
            <button class="action-btn" @click="openChatMenu" title="More">
              <MoreVertical :size="18" />
            </button>
          </div>
        </div>

        <!-- Messages Area -->
        <div v-if="selectedConversation" class="messages-area" ref="messagesArea">
          <div class="messages-list">
            <div 
              v-for="message in messages" 
              :key="message.id"
              class="message-item"
              :class="{ 
                sent: message.sender === 'me',
                received: message.sender !== 'me'
              }"
            >
              <div class="message-bubble">
                <p class="message-text">{{ message.text }}</p>
                <span class="message-time">{{ formatMessageTime(message.timestamp) }}</span>
                <span v-if="message.read && message.sender === 'me'" class="read-receipt">
                  <CheckCheck :size="14" />
                </span>
              </div>
            </div>

            <!-- Typing Indicator -->
            <div v-if="isTyping" class="typing-indicator">
              <div class="typing-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
              <span>{{ selectedConversation.name }} is typing...</span>
            </div>
          </div>
        </div>

        <!-- Chat Input Area -->
        <div v-if="selectedConversation" class="chat-input-area">
          <div class="input-actions">
            <button class="input-action-btn" @click="attachFile" title="Attach file">
              <Paperclip :size="18" />
            </button>
            <button class="input-action-btn" @click="openEmojiPicker" title="Add emoji">
              <Smile :size="18" />
            </button>
          </div>
          <div class="message-input-wrapper">
            <input 
              v-model="newMessage"
              type="text"
              placeholder="Type a message..."
              @keyup.enter="sendMessage"
              class="message-input"
            />
            <button class="send-btn" @click="sendMessage" :disabled="!newMessage.trim()">
              <Send :size="18" />
            </button>
          </div>
        </div>

        <!-- No Conversation Selected -->
        <div v-else class="no-conversation">
          <MessageCircle :size="64" />
          <h3>Select a conversation</h3>
          <p>Choose a conversation to start messaging</p>
        </div>
      </div>
    </div>

    <!-- Compose Message Modal -->
    <div v-if="showComposeModal" class="modal-overlay" @click="showComposeModal = false">
      <div class="modal-content compose-modal" @click.stop>
        <div class="modal-header">
          <h2>New Message</h2>
          <button class="close-btn" @click="showComposeModal = false">✕</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>To</label>
            <input v-model="composeData.to" type="text" class="form-input" placeholder="Search or select recipient" />
          </div>
          <div class="form-group">
            <label>Subject</label>
            <input v-model="composeData.subject" type="text" class="form-input" placeholder="Message subject" />
          </div>
          <div class="form-group">
            <label>Message</label>
            <textarea v-model="composeData.message" rows="6" class="form-textarea" placeholder="Write your message..."></textarea>
          </div>
          <div class="form-group">
            <label>Attachments</label>
            <div class="attachment-area">
              <button class="attach-btn" @click="triggerFileUpload">
                <Paperclip :size="16" />
                Add Attachment
              </button>
              <input type="file" ref="fileInput" style="display: none" @change="handleFileUpload" />
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="showComposeModal = false">Cancel</button>
          <button class="btn-primary" @click="sendNewMessage">Send Message</button>
        </div>
      </div>
    </div>

    <!-- User Profile Modal -->
    <div v-if="showProfileModal" class="modal-overlay" @click="showProfileModal = false">
      <div class="modal-content profile-modal" @click.stop>
        <div class="profile-header">
          <img :src="selectedUser?.avatar" :alt="selectedUser?.name" class="profile-avatar">
          <h2>{{ selectedUser?.name }}</h2>
          <p class="user-email">{{ selectedUser?.email }}</p>
        </div>
        <div class="profile-info">
          <div class="info-row">
            <span class="info-label">Status</span>
            <span class="info-value" :class="{ online: selectedUser?.online }">
              {{ selectedUser?.online ? 'Online' : 'Offline' }}
            </span>
          </div>
          <div class="info-row">
            <span class="info-label">Role</span>
            <span class="info-value">{{ selectedUser?.role || 'User' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Joined</span>
            <span class="info-value">{{ selectedUser?.joined }}</span>
          </div>
        </div>
        <div class="profile-actions">
          <button class="btn-primary" @click="startVideoCall">
            <Video :size="16" /> Video Call
          </button>
          <button class="btn-secondary" @click="startAudioCall">
            <Phone :size="16" /> Audio Call
          </button>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="showProfileModal = false">Close</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
import { useToast } from 'vue-toastification'
import { format, formatDistanceToNow } from 'date-fns'
import {
  Search, PenSquare, MessageCircle, User, MoreVertical, Paperclip,
  Smile, Send, CheckCheck, Video, Phone, X, Trash2, Archive,
  Star, Bell, Flag, Clock, CheckCircle, AlertCircle
} from 'lucide-vue-next'

const toast = useToast()

// State
const searchQuery = ref('')
const activeFilter = ref('all')
const selectedConversation = ref(null)
const newMessage = ref('')
const isTyping = ref(false)
const showComposeModal = ref(false)
const showProfileModal = ref(false)
const selectedUser = ref(null)
const messagesArea = ref(null)
const fileInput = ref(null)

// Compose Data
const composeData = ref({
  to: '',
  subject: '',
  message: '',
  attachments: []
})

// Filters
const filters = ref([
  { label: 'All', value: 'all', count: null },
  { label: 'Unread', value: 'unread', count: 3 },
  { label: 'Starred', value: 'starred', count: 2 },
  { label: 'Archived', value: 'archived', count: 5 }
])

// Conversations Data
const conversations = ref([
  {
    id: 1,
    name: 'Shajjad islam',
    email: 'shajjadm39@gmail.com',
    avatar: 'https://ui-avatars.com/api/?name=Shajjad+Islam&background=4F46E5&color=fff',
    online: true,
    role: 'Product Manager',
    joined: 'Jan 2024',
    lastMessage: 'Hey, can you check the latest report?',
    lastMessageTime: new Date(Date.now() - 1000 * 60 * 5),
    read: false,
    unreadCount: 2,
    starred: true,
    archived: false
  },
  {
    id: 2,
    name: ' Rakib Hasan',
    email: 'mike@example.com',
    avatar: 'https://ui-avatars.com/api/?name=Rakib+Hasan&background=10B981&color=fff',
    online: false,
    role: 'Developer',
    joined: 'Mar 2024',
    lastMessage: 'The deployment is complete',
    lastMessageTime: new Date(Date.now() - 1000 * 60 * 30),
    read: true,
    unreadCount: 0,
    starred: false,
    archived: false
  },
  {
    id: 3,
    name: 'Asif Hasan',
    email: 'emma@example.com',
    avatar: 'https://ui-avatars.com/api/?name=Asif+Hasan&background=F59E0B&color=fff',
    online: true,
    role: 'UX Designer',
    joined: 'Feb 2024',
    lastMessage: 'I love the new design!',
    lastMessageTime: new Date(Date.now() - 1000 * 60 * 60 * 2),
    read: false,
    unreadCount: 1,
    starred: true,
    archived: false
  },
  {
    id: 4,
    name: 'David Brown',
    email: 'david@example.com',
    avatar: 'https://ui-avatars.com/api/?name=David+Brown&background=EF4444&color=fff',
    online: false,
    role: 'Sales Director',
    joined: 'Nov 2023',
    lastMessage: 'Meeting rescheduled to 3 PM',
    lastMessageTime: new Date(Date.now() - 1000 * 60 * 60 * 5),
    read: true,
    unreadCount: 0,
    starred: false,
    archived: true
  }
])

// Messages Data
const messages = ref([
  {
    id: 1,
    conversationId: 1,
    text: 'Hey Sarah, how are you?',
    sender: 'me',
    timestamp: new Date(Date.now() - 1000 * 60 * 60),
    read: true
  },
  {
    id: 2,
    conversationId: 1,
    text: "I'm good! Just finished the report.",
    sender: 'other',
    timestamp: new Date(Date.now() - 1000 * 60 * 30),
    read: true
  },
  {
    id: 3,
    conversationId: 1,
    text: 'Can you check the latest numbers?',
    sender: 'other',
    timestamp: new Date(Date.now() - 1000 * 60 * 5),
    read: false
  }
])

// Computed
const filteredConversations = computed(() => {
  let result = [...conversations.value]
  
  // Search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(c => 
      c.name.toLowerCase().includes(query) ||
      c.email.toLowerCase().includes(query)
    )
  }
  
  // Status filter
  switch (activeFilter.value) {
    case 'unread':
      result = result.filter(c => c.unreadCount > 0)
      break
    case 'starred':
      result = result.filter(c => c.starred)
      break
    case 'archived':
      result = result.filter(c => c.archived)
      break
    default:
      result = result.filter(c => !c.archived)
  }
  
  // Sort by last message time
  result.sort((a, b) => b.lastMessageTime - a.lastMessageTime)
  
  return result
})

// Methods
const selectConversation = (conversation) => {
  selectedConversation.value = conversation
  
  // Mark as read
  if (conversation.unreadCount > 0) {
    conversation.read = true
    conversation.unreadCount = 0
    updateFilterCounts()
  }
  
  // Load messages for this conversation
  loadMessages(conversation.id)
}

const loadMessages = (conversationId) => {
  // Filter messages for selected conversation
  const conversationMessages = messages.value.filter(m => m.conversationId === conversationId)
  // In a real app, you would fetch from API
}

const sendMessage = () => {
  if (!newMessage.value.trim()) return
  
  const newMsg = {
    id: Date.now(),
    conversationId: selectedConversation.value.id,
    text: newMessage.value,
    sender: 'me',
    timestamp: new Date(),
    read: false
  }
  
  messages.value.push(newMsg)
  newMessage.value = ''
  
  // Update last message in conversation
  selectedConversation.value.lastMessage = newMsg.text
  selectedConversation.value.lastMessageTime = newMsg.timestamp
  
  // Scroll to bottom
  nextTick(() => {
    if (messagesArea.value) {
      messagesArea.value.scrollTop = messagesArea.value.scrollHeight
    }
  })
  
  // Simulate reply after 2 seconds
  setTimeout(() => {
    simulateReply()
  }, 2000)
}

const simulateReply = () => {
  const replies = [
    "Thanks for the update!",
    "I'll check it right away",
    "Sounds good 👍",
    "Let me get back to you on that",
    "Perfect, thank you!"
  ]
  
  const randomReply = replies[Math.floor(Math.random() * replies.length)]
  
  const replyMsg = {
    id: Date.now(),
    conversationId: selectedConversation.value.id,
    text: randomReply,
    sender: 'other',
    timestamp: new Date(),
    read: false
  }
  
  messages.value.push(replyMsg)
  
  // Update conversation
  selectedConversation.value.lastMessage = randomReply
  selectedConversation.value.lastMessageTime = new Date()
  selectedConversation.value.unreadCount = (selectedConversation.value.unreadCount || 0) + 1
  selectedConversation.value.read = false
  
  updateFilterCounts()
  
  // Scroll to bottom
  nextTick(() => {
    if (messagesArea.value) {
      messagesArea.value.scrollTop = messagesArea.value.scrollHeight
    }
  })
}

const openComposeModal = () => {
  showComposeModal.value = true
}

const sendNewMessage = () => {
  if (!composeData.value.to || !composeData.value.message) {
    toast.warning('Please fill required fields')
    return
  }
  
  toast.success('Message sent successfully')
  showComposeModal.value = false
  
  // Reset compose data
  composeData.value = {
    to: '',
    subject: '',
    message: '',
    attachments: []
  }
}

const openUserProfile = (user) => {
  selectedUser.value = user
  showProfileModal.value = true
}

const openChatMenu = () => {
  toast.info('Chat menu options')
}

const searchInChat = () => {
  toast.info('Search in chat feature')
}

const attachFile = () => {
  toast.info('File attachment feature')
}

const openEmojiPicker = () => {
  toast.info('Emoji picker feature')
}

const startVideoCall = () => {
  toast.info('Starting video call...')
}

const startAudioCall = () => {
  toast.info('Starting audio call...')
}

const triggerFileUpload = () => {
  fileInput.value.click()
}

const handleFileUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    composeData.value.attachments.push(file.name)
    toast.success(`File "${file.name}" attached`)
  }
}

const updateFilterCounts = () => {
  filters.value[1].count = conversations.value.filter(c => c.unreadCount > 0).length
  filters.value[2].count = conversations.value.filter(c => c.starred).length
  filters.value[3].count = conversations.value.filter(c => c.archived).length
}

const formatTime = (date) => {
  return formatDistanceToNow(date, { addSuffix: true })
}

const formatMessageTime = (date) => {
  const now = new Date()
  const yesterday = new Date(now.setDate(now.getDate() - 1))
  
  if (date.toDateString() === new Date().toDateString()) {
    return format(date, 'hh:mm a')
  } else if (date > yesterday) {
    return 'Yesterday'
  } else {
    return format(date, 'MMM dd')
  }
}

// Simulate typing indicator
let typingTimeout = null

const startTyping = () => {
  if (typingTimeout) clearTimeout(typingTimeout)
  isTyping.value = true
  typingTimeout = setTimeout(() => {
    isTyping.value = false
  }, 3000)
}

// Watch for typing
// In a real app, you would emit typing event

onMounted(() => {
  updateFilterCounts()
})
</script>

<style scoped>
.messages-container {
  max-width: 1400px;
  margin: 0 auto;
}

/* Page Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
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

.new-message-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: linear-gradient(135deg, #4F46E5, #7C3AED);
  color: white;
  border: none;
  border-radius: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.new-message-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
}

/* Messages Layout */
.messages-layout {
  display: grid;
  grid-template-columns: 340px 1fr;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 20px;
  overflow: hidden;
  height: calc(100vh - 160px);
  min-height: 500px;
}

/* Conversations Sidebar */
.conversations-sidebar {
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.search-box {
  padding: 16px;
  position: relative;
}

.search-icon {
  position: absolute;
  left: 28px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-secondary);
}

.search-input {
  width: 100%;
  padding: 10px 12px 10px 36px;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  background: var(--bg-secondary);
  color: var(--text-primary);
  font-size: 13px;
}

.search-input:focus {
  outline: none;
  border-color: #4F46E5;
}

.filters {
  display: flex;
  gap: 8px;
  padding: 0 16px 16px;
  flex-wrap: wrap;
}

.filter-btn {
  padding: 6px 12px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 20px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
  color: var(--text-secondary);
  position: relative;
}

.filter-btn.active {
  background: #4F46E5;
  border-color: #4F46E5;
  color: white;
}

.filter-count {
  margin-left: 4px;
  padding: 0 4px;
  background: rgba(0, 0, 0, 0.1);
  border-radius: 10px;
  font-size: 10px;
}

.conversations-list {
  flex: 1;
  overflow-y: auto;
}

.conversation-item {
  display: flex;
  gap: 12px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s;
  border-bottom: 1px solid var(--border-color);
}

.conversation-item:hover {
  background: var(--bg-secondary);
}

.conversation-item.active {
  background: rgba(79, 70, 229, 0.08);
}

.conversation-item.unread {
  background: rgba(79, 70, 229, 0.03);
}

.conversation-avatar {
  position: relative;
  flex-shrink: 0;
}

.conversation-avatar img {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
}

.online-status {
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid var(--bg-primary);
}

.online-status.online {
  background: #10B981;
}

.conversation-info {
  flex: 1;
  min-width: 0;
}

.conversation-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;
}

.conversation-name {
  font-weight: 600;
  color: var(--text-primary);
}

.conversation-time {
  font-size: 11px;
  color: var(--text-secondary);
}

.conversation-preview {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.message-preview {
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.unread-badge {
  padding: 2px 6px;
  background: #4F46E5;
  color: white;
  border-radius: 10px;
  font-size: 10px;
  font-weight: 600;
}

/* Chat Area */
.chat-area {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-color);
}

.chat-user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.chat-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
}

.chat-user-info h3 {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.user-status {
  font-size: 12px;
  color: var(--text-secondary);
}

.user-status.online {
  color: #10B981;
}

.chat-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  padding: 8px;
  background: transparent;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  color: var(--text-secondary);
  transition: all 0.2s;
}

.action-btn:hover {
  background: var(--bg-secondary);
  color: #4F46E5;
}

/* Messages Area */
.messages-area {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

.messages-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.message-item {
  display: flex;
}

.message-item.sent {
  justify-content: flex-end;
}

.message-item.received {
  justify-content: flex-start;
}

.message-bubble {
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 20px;
  position: relative;
}

.message-item.sent .message-bubble {
  background: linear-gradient(135deg, #4F46E5, #7C3AED);
  color: white;
  border-bottom-right-radius: 4px;
}

.message-item.received .message-bubble {
  background: var(--bg-secondary);
  color: var(--text-primary);
  border-bottom-left-radius: 4px;
}

.message-text {
  font-size: 14px;
  line-height: 1.4;
  margin-bottom: 4px;
}

.message-time {
  font-size: 10px;
  opacity: 0.7;
}

.read-receipt {
  margin-left: 4px;
  vertical-align: middle;
}

/* Typing Indicator */
.typing-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: var(--bg-secondary);
  border-radius: 20px;
  width: fit-content;
}

.typing-dots {
  display: flex;
  gap: 4px;
}

.typing-dots span {
  width: 6px;
  height: 6px;
  background: var(--text-secondary);
  border-radius: 50%;
  animation: typing 1.4s infinite;
}

.typing-dots span:nth-child(2) {
  animation-delay: 0.2s;
}

.typing-dots span:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes typing {
  0%, 60%, 100% {
    transform: translateY(0);
    opacity: 0.4;
  }
  30% {
    transform: translateY(-4px);
    opacity: 1;
  }
}

/* Chat Input Area */
.chat-input-area {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  border-top: 1px solid var(--border-color);
}

.input-actions {
  display: flex;
  gap: 8px;
}

.input-action-btn {
  padding: 8px;
  background: transparent;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  color: var(--text-secondary);
}

.input-action-btn:hover {
  background: var(--bg-secondary);
  color: #4F46E5;
}

.message-input-wrapper {
  flex: 1;
  display: flex;
  gap: 12px;
}

.message-input {
  flex: 1;
  padding: 10px 16px;
  border: 1px solid var(--border-color);
  border-radius: 24px;
  background: var(--bg-secondary);
  color: var(--text-primary);
  font-size: 14px;
}

.message-input:focus {
  outline: none;
  border-color: #4F46E5;
}

.send-btn {
  padding: 8px 16px;
  background: #4F46E5;
  color: white;
  border: none;
  border-radius: 24px;
  cursor: pointer;
  transition: all 0.2s;
}

.send-btn:hover:not(:disabled) {
  background: #7C3AED;
  transform: translateY(-1px);
}

.send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* No Conversation */
.no-conversation {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--text-secondary);
  text-align: center;
  gap: 16px;
}

.no-conversation svg {
  opacity: 0.5;
}

.no-conversation h3 {
  font-size: 18px;
  color: var(--text-primary);
}

/* Modals */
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
  width: 550px;
  max-width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  animation: slideUp 0.3s ease;
}

.compose-modal,
.profile-modal {
  width: 550px;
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

.profile-header {
  text-align: center;
  padding: 24px;
  border-bottom: 1px solid var(--border-color);
}

.profile-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  margin-bottom: 16px;
}

.profile-header h2 {
  font-size: 20px;
  margin-bottom: 4px;
}

.user-email {
  color: var(--text-secondary);
  font-size: 13px;
}

.profile-info {
  padding: 20px 24px;
  border-bottom: 1px solid var(--border-color);
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
}

.info-label {
  font-weight: 500;
  color: var(--text-secondary);
}

.info-value.online {
  color: #10B981;
}

.profile-actions {
  display: flex;
  gap: 12px;
  padding: 20px 24px;
  border-bottom: 1px solid var(--border-color);
}

.profile-actions .btn-primary,
.profile-actions .btn-secondary {
  flex: 1;
  justify-content: center;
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
}

.form-textarea {
  resize: vertical;
}

.attachment-area {
  border: 2px dashed var(--border-color);
  border-radius: 12px;
  padding: 20px;
  text-align: center;
}

.attach-btn {
  padding: 8px 16px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 24px;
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

/* Empty State */
.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: var(--text-secondary);
}

.empty-state svg {
  margin-bottom: 16px;
  opacity: 0.5;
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
  .messages-layout {
    grid-template-columns: 1fr;
    height: calc(100vh - 140px);
  }
  
  .conversations-sidebar {
    display: none;
  }
  
  .conversations-sidebar.mobile-open {
    display: flex;
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: var(--bg-primary);
    z-index: 100;
  }
  
  .page-title {
    font-size: 24px;
  }
  
  .message-bubble {
    max-width: 85%;
  }
}
</style>
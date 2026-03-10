# Zustand State Management Stores

This directory contains all Zustand state management stores for the ExamGPT application.

## Available Stores

### 1. authStore.js
Manages authentication state and user sessions.

**State:**
- `user` - Current user object
- `isAuthenticated` - Authentication status
- `isLoading` - Loading state for auth operations
- `error` - Error messages
- `token` - JWT token

**Actions:**
- `login(credentials)` - Authenticate user
- `logout()` - Clear authentication
- `register(userData)` - Register new user
- `updateUser(userData)` - Update user profile
- `checkAuth()` - Verify token validity
- `clearError()` - Clear error state

**Persistence:** Yes (user, token, isAuthenticated)

---

### 2. paperStore.js
Manages exam papers, uploads, and paper-related operations.

**State:**
- `papers` - Array of papers
- `currentPaper` - Currently selected paper
- `isLoading` - Loading state
- `isUploading` - Upload state
- `error` - Error messages
- `filters` - Filter options (subject, year, examType, searchQuery)
- `pagination` - Pagination state

**Actions:**
- `fetchPapers(params)` - Get all papers with filters
- `fetchPaperById(paperId)` - Get specific paper
- `uploadPaper(formData)` - Upload new paper
- `deletePaper(paperId)` - Remove paper
- `setCurrentPaper(paper)` - Set active paper
- `updateFilters(filters)` - Update filter criteria
- `clearFilters()` - Reset all filters
- `setPage(page)` - Navigate pagination
- `clearError()` - Clear error state

**Persistence:** No

---

### 3. analysisStore.js
Manages paper analysis, insights, and comparison data.

**State:**
- `analyses` - Array of analyses
- `currentAnalysis` - Currently selected analysis
- `isLoading` - Loading state
- `isAnalyzing` - Analysis in progress
- `error` - Error messages
- `filters` - Analysis filters
- `insights` - Topic distribution, difficulty, trends
- `comparisonData` - Multi-analysis comparison

**Actions:**
- `fetchAnalyses(params)` - Get all analyses
- `fetchAnalysisById(analysisId)` - Get specific analysis
- `analyzePaper(paperId, options)` - Analyze a paper
- `fetchInsights(paperId)` - Get paper insights
- `compareAnalyses(analysisIds)` - Compare multiple analyses
- `deleteAnalysis(analysisId)` - Remove analysis
- `updateFilters(filters)` - Update filter criteria
- `clearFilters()` - Reset filters
- `clearError()` - Clear error state

**Persistence:** No

---

### 4. practiceStore.js
Manages practice sessions, questions, answers, and progress tracking.

**State:**
- `sessions` - Array of practice sessions
- `currentSession` - Active session
- `questions` - Questions for current session
- `currentQuestionIndex` - Current question position
- `answers` - User answers object
- `isLoading` - Loading state
- `isSubmitting` - Submission state
- `sessionStats` - Score, time, progress metrics
- `timer` - Session timer state

**Actions:**
- `createSession(config)` - Start new practice session
- `fetchSessions()` - Get all sessions
- `loadSession(sessionId)` - Resume existing session
- `submitAnswer(questionId, answer)` - Save answer
- `nextQuestion()` - Navigate to next question
- `previousQuestion()` - Navigate to previous question
- `goToQuestion(index)` - Jump to specific question
- `submitSession()` - Complete and grade session
- `startTimer()` - Start session timer
- `stopTimer()` - Stop session timer
- `pauseTimer()` - Pause timer
- `resumeTimer()` - Resume timer
- `clearSession()` - Reset session state
- `clearError()` - Clear error state

**Persistence:** No

---

### 5. chatStore.js
Manages AI chat conversations and messages.

**State:**
- `conversations` - Array of conversations
- `currentConversation` - Active conversation
- `messages` - Messages in current conversation
- `isLoading` - Loading state
- `isSending` - Message sending state
- `error` - Error messages
- `typingIndicator` - AI typing status
- `chatContext` - Context (paperId, analysisId, sessionId)

**Actions:**
- `fetchConversations()` - Get all conversations
- `createConversation(title, context)` - Start new conversation
- `loadConversation(conversationId)` - Open existing conversation
- `sendMessage(content, attachments)` - Send message to AI
- `deleteMessage(messageId)` - Remove message
- `deleteConversation(conversationId)` - Remove conversation
- `updateConversationTitle(conversationId, title)` - Rename conversation
- `setChatContext(context)` - Set conversation context
- `clearChatContext()` - Reset context
- `clearCurrentConversation()` - Clear active conversation
- `setTypingIndicator(isTyping)` - Toggle typing indicator
- `clearError()` - Clear error state

**Persistence:** Yes (conversations, currentConversation)

---

### 6. uiStore.js
Manages UI state including sidebar, modals, theme, and notifications.

**State:**
- `sidebar` - Sidebar state (isOpen, isPinned, activeSection)
- `theme` - Theme preference (light/dark/system)
- `modals` - Modal visibility states
- `notifications` - Notification array
- `toast` - Toast message
- `isFullscreen` - Fullscreen mode
- `layout` - Layout type (default/compact/wide)
- `breadcrumbs` - Navigation breadcrumbs

**Actions:**

**Sidebar:**
- `toggleSidebar()` - Toggle sidebar visibility
- `openSidebar()` - Open sidebar
- `closeSidebar()` - Close sidebar
- `toggleSidebarPin()` - Pin/unpin sidebar
- `setActiveSidebarSection(section)` - Set active section

**Theme:**
- `setTheme(theme)` - Change theme
- `toggleTheme()` - Switch between light/dark

**Modals:**
- `openModal(modalName)` - Open specific modal
- `closeModal(modalName)` - Close specific modal
- `closeAllModals()` - Close all modals

**Notifications:**
- `addNotification(notification)` - Add notification
- `markNotificationAsRead(id)` - Mark as read
- `markAllNotificationsAsRead()` - Mark all as read
- `removeNotification(id)` - Remove notification
- `clearNotifications()` - Clear all notifications

**Toast:**
- `showToast(message, type, duration)` - Show toast message
- `hideToast()` - Hide toast

**Layout:**
- `toggleFullscreen()` - Toggle fullscreen mode
- `setLayout(layout)` - Change layout type

**Breadcrumbs:**
- `setBreadcrumbs(breadcrumbs)` - Set breadcrumb trail
- `addBreadcrumb(breadcrumb)` - Add single breadcrumb
- `clearBreadcrumbs()` - Clear breadcrumbs

**Persistence:** Yes (sidebar, theme, layout)

---

## Usage

### Import stores

```javascript
// Individual imports
import useAuthStore from '@/store/authStore';
import usePaperStore from '@/store/paperStore';

// Or use the index file for cleaner imports
import { useAuthStore, usePaperStore, useUIStore } from '@/store';
```

### Using in components

```javascript
import { useAuthStore } from '@/store';

function MyComponent() {
  // Select specific state
  const user = useAuthStore((state) => state.user);
  const login = useAuthStore((state) => state.login);

  // Or destructure multiple values
  const { user, isAuthenticated, login, logout } = useAuthStore();

  // Use actions
  const handleLogin = async () => {
    const result = await login({ email, password });
    if (result.success) {
      // Handle success
    }
  };
}
```

### Best Practices

1. **Select only what you need** - Use selectors to prevent unnecessary re-renders
   ```javascript
   const user = useAuthStore((state) => state.user);
   ```

2. **Use shallow equality for objects**
   ```javascript
   import { shallow } from 'zustand/shallow';
   const { user, isAuthenticated } = useAuthStore(
     (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
     shallow
   );
   ```

3. **Actions should be async when needed** - All API calls are async
   ```javascript
   const result = await login(credentials);
   ```

4. **Handle errors** - Check error state after operations
   ```javascript
   const error = useAuthStore((state) => state.error);
   ```

5. **Clear state when needed** - Use clear functions to reset state
   ```javascript
   clearError();
   clearSession();
   ```

## Dependencies

Make sure to install Zustand:

```bash
npm install zustand
# or
yarn add zustand
```

## Notes

- All stores use Zustand's `create` function
- Some stores use `persist` middleware for localStorage persistence
- All API calls are marked with TODO comments - replace with actual endpoints
- Stores are TypeScript-compatible (can be converted to .ts files)
- Error handling is built into all async actions

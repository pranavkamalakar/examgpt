# ExamGPT Custom React Hooks

This directory contains all custom React hooks for the ExamGPT application. These hooks handle authentication, data management, Firebase operations, and utility functions.

## Table of Contents

- [Authentication & User Management](#authentication--user-management)
- [Data Management](#data-management)
- [Features](#features)
- [Utilities](#utilities)

---

## Authentication & User Management

### useAuth

Manages Firebase authentication including login, signup, logout, and password reset.

**Usage:**
```javascript
import { useAuth } from '@/hooks';

function Component() {
  const {
    user,
    loading,
    error,
    signup,
    login,
    loginWithGoogle,
    logout,
    resetPassword,
    updateUserProfile,
    updateUserEmail,
    updateUserPassword,
  } = useAuth();

  // Example: Login
  const handleLogin = async () => {
    try {
      await login('user@example.com', 'password');
    } catch (error) {
      console.error(error);
    }
  };
}
```

**API:**
- `user`: Current authenticated user object
- `loading`: Authentication state loading
- `error`: Error message if any
- `signup(email, password, displayName)`: Create new account
- `login(email, password)`: Sign in with email/password
- `loginWithGoogle()`: Sign in with Google
- `logout()`: Sign out current user
- `resetPassword(email)`: Send password reset email
- `updateUserProfile(updates)`: Update user profile
- `updateUserEmail(newEmail)`: Update user email
- `updateUserPassword(newPassword)`: Update user password

---

### useUser

Manages user profile data in Firestore with real-time updates.

**Usage:**
```javascript
import { useUser } from '@/hooks';

function Component() {
  const {
    userData,
    loading,
    error,
    createUserProfile,
    updateUserProfile,
    getUserProfile,
  } = useUser();
}
```

**API:**
- `userData`: Current user's profile data
- `loading`: Loading state
- `error`: Error message if any
- `createUserProfile(profileData)`: Create or update user profile
- `updateUserProfile(updates)`: Update user profile
- `getUserProfile(userId)`: Get any user's profile by ID

---

## Data Management

### usePapers

Manages question papers including upload, retrieval, and deletion.

**Usage:**
```javascript
import { usePapers } from '@/hooks';

function Component() {
  const {
    papers,
    loading,
    error,
    uploadProgress,
    uploadPaper,
    getPaper,
    updatePaper,
    deletePaper,
    getPapersBySubject,
    getPapersByYear,
  } = usePapers();

  // Example: Upload paper
  const handleUpload = async (file) => {
    const metadata = {
      subject: 'Mathematics',
      year: 2024,
      exam: 'Final'
    };
    await uploadPaper(file, metadata);
  };
}
```

**API:**
- `papers`: Array of user's papers
- `loading`: Loading state
- `error`: Error message
- `uploadProgress`: Upload progress (0-100)
- `uploadPaper(file, metadata)`: Upload paper file to Firebase Storage
- `getPaper(paperId)`: Get single paper
- `updatePaper(paperId, updates)`: Update paper metadata
- `deletePaper(paperId)`: Delete paper and file
- `getPapersBySubject(subject)`: Get papers by subject
- `getPapersByYear(year)`: Get papers by year

---

### useQuestions

Manages questions from papers with filtering and bulk operations.

**Usage:**
```javascript
import { useQuestions } from '@/hooks';

function Component() {
  const {
    questions,
    loading,
    error,
    addQuestion,
    addQuestionsBulk,
    getQuestion,
    updateQuestion,
    deleteQuestion,
    getQuestionsByTopic,
    getQuestionsByDifficulty,
    getRecentQuestions,
  } = useQuestions(paperId); // Optional paperId parameter
}
```

**API:**
- `questions`: Array of questions
- `loading`: Loading state
- `error`: Error message
- `addQuestion(questionData)`: Add single question
- `addQuestionsBulk(questionsArray)`: Add multiple questions
- `getQuestion(questionId)`: Get single question
- `updateQuestion(questionId, updates)`: Update question
- `deleteQuestion(questionId)`: Delete question
- `getQuestionsByTopic(paperId, topic)`: Filter by topic
- `getQuestionsByDifficulty(paperId, difficulty)`: Filter by difficulty
- `getRecentQuestions(limit)`: Get recent questions

---

### useAnalysis

Generates and manages paper analysis data.

**Usage:**
```javascript
import { useAnalysis } from '@/hooks';

function Component() {
  const {
    analyses,
    currentAnalysis,
    loading,
    error,
    generating,
    generateAnalysis,
    getAnalysis,
    updateAnalysis,
    getTopicDistribution,
    getDifficultyDistribution,
    getYearlyTrends,
    getAnalyticsSummary,
  } = useAnalysis(paperId); // Optional paperId
}
```

**API:**
- `analyses`: Array of analyses
- `currentAnalysis`: Current paper's analysis
- `loading`: Loading state
- `generating`: Analysis generation state
- `error`: Error message
- `generateAnalysis(paperId, analysisData)`: Generate new analysis
- `getAnalysis(analysisId)`: Get single analysis
- `updateAnalysis(analysisId, updates)`: Update analysis
- `getTopicDistribution(paperId)`: Get topic distribution
- `getDifficultyDistribution(paperId)`: Get difficulty distribution
- `getYearlyTrends(subject)`: Get trends across years
- `getAnalyticsSummary(paperId)`: Get complete analytics summary

---

### usePredictions

Manages exam predictions based on paper analysis.

**Usage:**
```javascript
import { usePredictions } from '@/hooks';

function Component() {
  const {
    predictions,
    loading,
    error,
    generating,
    generatePredictions,
    getPrediction,
    getLatestPrediction,
    getHighProbabilityTopics,
    getPredictedQuestions,
    getTopicTrends,
    ratePrediction,
  } = usePredictions(subject); // Optional subject
}
```

**API:**
- `predictions`: Array of predictions
- `loading`: Loading state
- `generating`: Prediction generation state
- `error`: Error message
- `generatePredictions(predictionData)`: Generate new predictions
- `getPrediction(predictionId)`: Get single prediction
- `getLatestPrediction(subject)`: Get latest prediction for subject
- `getHighProbabilityTopics(subject, minProbability)`: Get high-probability topics
- `getPredictedQuestions(subject)`: Get predicted questions
- `getTopicTrends(subject, topic)`: Get topic trends over time
- `ratePrediction(predictionId, rating, feedback)`: Rate prediction accuracy

---

## Features

### usePractice

Manages practice sessions including answers, scoring, and progress tracking.

**Usage:**
```javascript
import { usePractice } from '@/hooks';

function Component() {
  const {
    sessions,
    currentSession,
    loading,
    error,
    sessionActive,
    startSession,
    endSession,
    pauseSession,
    resumeSession,
    submitAnswer,
    updateSessionProgress,
    updateSessionScore,
    getSession,
    getSessionsBySubject,
    getRecentSessions,
    getSessionStats,
  } = usePractice();

  // Example: Start practice session
  const handleStartSession = async () => {
    const sessionData = {
      subject: 'Mathematics',
      paperId: 'paper123',
      totalQuestions: 50,
      timeLimit: 3600 // seconds
    };
    await startSession(sessionData);
  };
}
```

**API:**
- `sessions`: Array of practice sessions
- `currentSession`: Active practice session
- `loading`: Loading state
- `sessionActive`: Whether a session is active
- `error`: Error message
- `startSession(sessionData)`: Start new practice session
- `endSession(sessionId, finalData)`: End session with final data
- `pauseSession(sessionId)`: Pause active session
- `resumeSession(sessionId)`: Resume paused session
- `submitAnswer(sessionId, questionId, answer)`: Submit answer
- `updateSessionProgress(sessionId, progress)`: Update progress
- `updateSessionScore(sessionId, score, correct, incorrect)`: Update score
- `getSession(sessionId)`: Get session details
- `getSessionsBySubject(subject)`: Get sessions by subject
- `getRecentSessions(limit)`: Get recent sessions
- `getSessionStats(sessionId)`: Get session statistics

---

### useStudyPlan

Manages personalized study plans with tasks and progress tracking.

**Usage:**
```javascript
import { useStudyPlan } from '@/hooks';

function Component() {
  const {
    studyPlans,
    activeStudyPlan,
    loading,
    error,
    createStudyPlan,
    getStudyPlan,
    updateStudyPlan,
    deleteStudyPlan,
    completeTask,
    uncompleteTask,
    addTask,
    removeTask,
    setActivePlan,
    getPlanProgress,
    getTodaysTasks,
  } = useStudyPlan();

  // Example: Create study plan
  const handleCreatePlan = async () => {
    const planData = {
      title: 'Mathematics Exam Prep',
      subject: 'Mathematics',
      examDate: '2024-06-15',
      tasks: [
        { id: 'task1', title: 'Review Chapter 1', dueDate: '2024-06-01' },
        { id: 'task2', title: 'Practice Questions', dueDate: '2024-06-05' }
      ]
    };
    await createStudyPlan(planData);
  };
}
```

**API:**
- `studyPlans`: Array of study plans
- `activeStudyPlan`: Currently active plan
- `loading`: Loading state
- `error`: Error message
- `createStudyPlan(planData)`: Create new study plan
- `getStudyPlan(planId)`: Get plan details
- `updateStudyPlan(planId, updates)`: Update plan
- `deleteStudyPlan(planId)`: Delete plan
- `completeTask(planId, taskId)`: Mark task as complete
- `uncompleteTask(planId, taskId)`: Mark task as incomplete
- `addTask(planId, task)`: Add new task
- `removeTask(planId, taskId)`: Remove task
- `setActivePlan(planId)`: Set active plan
- `getPlanProgress(planId)`: Get plan progress
- `getTodaysTasks(planId)`: Get today's tasks

---

### useChat

Manages chat conversations with AI for study assistance.

**Usage:**
```javascript
import { useChat } from '@/hooks';

function Component() {
  const {
    conversations,
    messages,
    currentConversation,
    loading,
    error,
    sending,
    createConversation,
    getConversation,
    sendMessage,
    sendMessageWithResponse,
    updateConversation,
    deleteConversation,
    clearMessages,
    getRecentConversations,
    searchConversations,
  } = useChat(conversationId); // Optional conversationId

  // Example: Send message with AI response
  const handleSendMessage = async (userMessage) => {
    const aiCallback = async (message, history) => {
      // Call your AI API here
      return "AI response";
    };
    await sendMessageWithResponse(conversationId, userMessage, aiCallback);
  };
}
```

**API:**
- `conversations`: Array of conversations
- `messages`: Messages in current conversation
- `currentConversation`: Current conversation details
- `loading`: Loading state
- `sending`: Message sending state
- `error`: Error message
- `createConversation(title, context)`: Create new conversation
- `getConversation(conversationId)`: Get conversation details
- `sendMessage(conversationId, content, role)`: Send message
- `sendMessageWithResponse(conversationId, message, aiCallback)`: Send with AI response
- `updateConversation(conversationId, updates)`: Update conversation
- `deleteConversation(conversationId)`: Delete conversation
- `clearMessages(conversationId)`: Clear all messages
- `getRecentConversations(limit)`: Get recent conversations
- `searchConversations(searchTerm)`: Search conversations

---

## Utilities

### useTimer

Timer utility for practice sessions with countdown and stopwatch modes.

**Usage:**
```javascript
import { useTimer, useCountdown, useStopwatch } from '@/hooks';

function Component() {
  // Generic timer
  const {
    time,
    isRunning,
    isPaused,
    mode,
    start,
    pause,
    resume,
    stop,
    reset,
    setTimer,
    setMode,
    formatTime,
    formattedTime,
    elapsedTime,
    progress,
  } = useTimer(3600, 'countdown'); // 1 hour countdown

  // Or use specialized timers
  const countdown = useCountdown(300); // 5 minute countdown
  const stopwatch = useStopwatch(0); // Stopwatch starting at 0

  return (
    <div>
      <p>Time: {formattedTime}</p>
      <button onClick={start}>Start</button>
      <button onClick={pause}>Pause</button>
      <button onClick={resume}>Resume</button>
      <button onClick={stop}>Stop</button>
      <button onClick={reset}>Reset</button>
    </div>
  );
}
```

**API:**
- `time`: Current time in seconds
- `isRunning`: Whether timer is running
- `isPaused`: Whether timer is paused
- `mode`: Timer mode ('countup' or 'countdown')
- `start()`: Start timer
- `pause()`: Pause timer
- `resume()`: Resume paused timer
- `stop()`: Stop timer
- `reset()`: Reset to initial time
- `setTimer(seconds)`: Set new time
- `setMode(mode)`: Change mode
- `formatTime(seconds)`: Format seconds to HH:MM:SS
- `formattedTime`: Pre-formatted current time
- `elapsedTime`: Elapsed time in seconds
- `progress`: Progress percentage (for countdown)

---

### useLocalStorage

Persistent state management with localStorage sync across tabs.

**Usage:**
```javascript
import {
  useLocalStorage,
  useLocalStorageObject,
  useLocalStorageArray
} from '@/hooks';

function Component() {
  // Generic localStorage
  const [value, setValue, removeValue, clearAll, error] = useLocalStorage('key', 'default');

  // Specialized hooks
  const [settings, setSettings] = useLocalStorageObject('settings', {});
  const [items, setItems] = useLocalStorageArray('items', []);
  const [count, setCount] = useLocalStorageNumber('count', 0);
  const [enabled, setEnabled] = useLocalStorageBoolean('enabled', false);
  const [name, setName] = useLocalStorageString('name', '');

  return (
    <div>
      <input value={value} onChange={(e) => setValue(e.target.value)} />
      <button onClick={removeValue}>Clear</button>
    </div>
  );
}
```

**API:**
- `[value, setValue, removeValue, clearAll, error]`: Hook return value
- `value`: Current stored value
- `setValue(newValue)`: Update value (supports function updater)
- `removeValue()`: Remove value from storage
- `clearAll()`: Clear all localStorage
- `error`: Error message if any

**Specialized Hooks:**
- `useLocalStorageObject(key, initialObject)`: For objects
- `useLocalStorageArray(key, initialArray)`: For arrays
- `useLocalStorageBoolean(key, initialBoolean)`: For booleans
- `useLocalStorageNumber(key, initialNumber)`: For numbers
- `useLocalStorageString(key, initialString)`: For strings

---

## Import Examples

```javascript
// Import specific hooks
import { useAuth, useUser } from '@/hooks';

// Import all hooks
import * as hooks from '@/hooks';

// Import utilities
import { useTimer, useLocalStorage } from '@/hooks';
```

## Error Handling

All hooks follow a consistent error handling pattern:

```javascript
const { data, loading, error, someAction } = useHook();

// Check loading state
if (loading) return <Spinner />;

// Check error state
if (error) return <Error message={error} />;

// Try-catch for actions
try {
  await someAction(params);
} catch (error) {
  console.error(error);
}
```

## Real-time Updates

Hooks using Firestore (`usePapers`, `useQuestions`, `useAnalysis`, etc.) provide real-time updates through `onSnapshot` listeners. Data automatically syncs across all components and browser tabs.

## Best Practices

1. **Call hooks at top level**: Don't call hooks inside loops, conditions, or nested functions
2. **Handle loading states**: Always show loading indicators
3. **Handle errors**: Display error messages to users
4. **Clean up**: Hooks automatically clean up listeners on unmount
5. **Type safety**: Consider adding TypeScript types for better DX
6. **Performance**: Use hooks conditionally with parameters (e.g., `useQuestions(paperId)`)

## License

ISC

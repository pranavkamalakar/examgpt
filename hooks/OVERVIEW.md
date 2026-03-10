# ExamGPT Hooks Overview

## Summary

This directory contains 11 custom React hooks plus utility exports for the ExamGPT application. All hooks are production-ready with proper error handling, loading states, and real-time synchronization where applicable.

## Quick Reference

### Authentication & User Management
- **useAuth.js** - Firebase authentication (login, signup, Google auth, password reset)
- **useUser.js** - User profile management with Firestore real-time sync

### Data Management
- **usePapers.js** - Question paper uploads, storage, and management
- **useQuestions.js** - Question CRUD operations with filtering
- **useAnalysis.js** - Paper analysis generation and retrieval
- **usePredictions.js** - Exam predictions based on historical data

### Features
- **usePractice.js** - Practice session management with scoring
- **useStudyPlan.js** - Personalized study plans with task tracking
- **useChat.js** - AI chat conversations with history

### Utilities
- **useTimer.js** - Timer/stopwatch for practice sessions
- **useLocalStorage.js** - Persistent state management

### Exports
- **index.js** - Centralized exports for all hooks
- **README.md** - Comprehensive documentation
- **OVERVIEW.md** - This file

## Features

### All Hooks Include:
- Loading states
- Error handling
- Clean APIs
- TypeScript-ready (can add types)
- Client-side only ('use client' directive)
- Proper cleanup on unmount

### Firebase Integration:
- Real-time data synchronization
- Automatic listener cleanup
- Optimistic updates
- Offline support (Firestore default)

### Best Practices:
- Consistent error handling pattern
- Standardized return values
- Proper dependency arrays
- Memory leak prevention
- Tab synchronization (localStorage)

## File Structure

```
/home/pranav/examgpt/hooks/
├── index.js                 # Central exports
├── README.md                # Full documentation
├── OVERVIEW.md              # This file
├── useAuth.js              # 147 lines - Authentication
├── useUser.js              # 94 lines - User profiles
├── usePapers.js            # 179 lines - Papers management
├── useQuestions.js         # 194 lines - Questions management
├── useAnalysis.js          # 201 lines - Analysis generation
├── usePredictions.js       # 209 lines - Predictions
├── usePractice.js          # 280 lines - Practice sessions
├── useStudyPlan.js         # 271 lines - Study plans
├── useChat.js              # 294 lines - Chat functionality
├── useTimer.js             # 128 lines - Timer utilities
└── useLocalStorage.js      # 136 lines - Storage utilities
```

## Usage Pattern

All hooks follow this pattern:

```javascript
import { useHookName } from '@/hooks';

function Component() {
  const {
    data,           // Main data
    loading,        // Loading state
    error,          // Error message
    someAction,     // Action function
  } = useHookName(optionalParam);

  // Use in component
}
```

## Integration with Firebase

The hooks are configured to work with the Firebase setup in `/home/pranav/examgpt/lib/firebase.js`:

- **Authentication**: Firebase Auth
- **Database**: Firestore
- **Storage**: Firebase Storage

## Firestore Collections Used

- `users` - User profiles
- `papers` - Uploaded question papers
- `questions` - Extracted questions
- `analyses` - Paper analyses
- `predictions` - Exam predictions
- `practiceSessions` - Practice session data
- `studyPlans` - Study plans
- `conversations` - Chat conversations
  - `conversations/{id}/messages` - Chat messages (subcollection)

## Next Steps

1. Add TypeScript types for better IDE support
2. Add unit tests for each hook
3. Add integration tests with Firebase emulator
4. Consider adding custom error classes
5. Add analytics tracking to hook actions
6. Implement caching strategies for performance
7. Add rate limiting for API calls

## Notes

- All hooks use 'use client' directive for Next.js App Router compatibility
- Firestore queries include proper indexing requirements
- Storage operations handle file cleanup automatically
- Real-time listeners clean up on component unmount
- localStorage hooks sync across browser tabs
- Timer hooks use requestAnimationFrame for better performance

## Support

For questions or issues:
1. Check the README.md for detailed documentation
2. Review the code comments in each hook file
3. Test with Firebase emulator for development
4. Monitor Firebase console for quota and errors

## License

ISC

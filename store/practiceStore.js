import { create } from 'zustand';

/**
 * Practice Store
 * Manages practice sessions, questions, answers, and progress tracking
 */
const usePracticeStore = create((set, get) => ({
  // State
  sessions: [],
  currentSession: null,
  questions: [],
  currentQuestionIndex: 0,
  answers: {},
  isLoading: false,
  isSubmitting: false,
  error: null,
  sessionStats: {
    totalQuestions: 0,
    answeredQuestions: 0,
    correctAnswers: 0,
    timeSpent: 0,
    score: 0,
  },
  timer: {
    isRunning: false,
    startTime: null,
    elapsedTime: 0,
  },

  // Actions
  createSession: async (config) => {
    set({ isLoading: true, error: null });
    try {
      // TODO: Replace with actual API call
      const response = await fetch('/api/practice/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });

      if (!response.ok) {
        throw new Error('Failed to create practice session');
      }

      const data = await response.json();

      set({
        currentSession: data.session,
        questions: data.questions,
        currentQuestionIndex: 0,
        answers: {},
        sessionStats: {
          totalQuestions: data.questions.length,
          answeredQuestions: 0,
          correctAnswers: 0,
          timeSpent: 0,
          score: 0,
        },
        isLoading: false,
      });

      return { success: true, session: data.session };
    } catch (error) {
      set({
        error: error.message,
        isLoading: false,
      });
      return { success: false, error: error.message };
    }
  },

  fetchSessions: async () => {
    set({ isLoading: true, error: null });
    try {
      // TODO: Replace with actual API call
      const response = await fetch('/api/practice/sessions');

      if (!response.ok) {
        throw new Error('Failed to fetch sessions');
      }

      const data = await response.json();

      set({
        sessions: data.sessions,
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error.message,
        isLoading: false,
      });
    }
  },

  loadSession: async (sessionId) => {
    set({ isLoading: true, error: null });
    try {
      // TODO: Replace with actual API call
      const response = await fetch(`/api/practice/sessions/${sessionId}`);

      if (!response.ok) {
        throw new Error('Failed to load session');
      }

      const data = await response.json();

      set({
        currentSession: data.session,
        questions: data.questions,
        answers: data.answers || {},
        currentQuestionIndex: data.currentQuestionIndex || 0,
        sessionStats: data.stats,
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error.message,
        isLoading: false,
      });
    }
  },

  submitAnswer: async (questionId, answer) => {
    const { currentSession } = get();
    if (!currentSession) return;

    set((state) => ({
      answers: {
        ...state.answers,
        [questionId]: {
          answer,
          timestamp: Date.now(),
        },
      },
      sessionStats: {
        ...state.sessionStats,
        answeredQuestions: Object.keys({ ...state.answers, [questionId]: answer }).length,
      },
    }));

    // Save answer to backend
    try {
      // TODO: Replace with actual API call
      await fetch(`/api/practice/sessions/${currentSession.id}/answers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId, answer }),
      });
    } catch (error) {
      console.error('Failed to save answer:', error);
    }
  },

  nextQuestion: () => {
    set((state) => ({
      currentQuestionIndex: Math.min(
        state.currentQuestionIndex + 1,
        state.questions.length - 1
      ),
    }));
  },

  previousQuestion: () => {
    set((state) => ({
      currentQuestionIndex: Math.max(state.currentQuestionIndex - 1, 0),
    }));
  },

  goToQuestion: (index) => {
    set((state) => ({
      currentQuestionIndex: Math.max(0, Math.min(index, state.questions.length - 1)),
    }));
  },

  submitSession: async () => {
    const { currentSession, answers } = get();
    if (!currentSession) return;

    set({ isSubmitting: true, error: null });
    try {
      // TODO: Replace with actual API call
      const response = await fetch(`/api/practice/sessions/${currentSession.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit session');
      }

      const data = await response.json();

      set({
        sessionStats: data.stats,
        currentSession: { ...currentSession, completed: true },
        isSubmitting: false,
      });

      get().stopTimer();

      return { success: true, results: data };
    } catch (error) {
      set({
        error: error.message,
        isSubmitting: false,
      });
      return { success: false, error: error.message };
    }
  },

  startTimer: () => {
    set({
      timer: {
        isRunning: true,
        startTime: Date.now(),
        elapsedTime: 0,
      },
    });
  },

  stopTimer: () => {
    const { timer } = get();
    if (timer.isRunning && timer.startTime) {
      const elapsedTime = Date.now() - timer.startTime;
      set((state) => ({
        timer: {
          isRunning: false,
          startTime: null,
          elapsedTime: state.timer.elapsedTime + elapsedTime,
        },
        sessionStats: {
          ...state.sessionStats,
          timeSpent: state.timer.elapsedTime + elapsedTime,
        },
      }));
    }
  },

  pauseTimer: () => {
    const { timer } = get();
    if (timer.isRunning && timer.startTime) {
      const elapsedTime = Date.now() - timer.startTime;
      set((state) => ({
        timer: {
          isRunning: false,
          startTime: null,
          elapsedTime: state.timer.elapsedTime + elapsedTime,
        },
      }));
    }
  },

  resumeTimer: () => {
    set((state) => ({
      timer: {
        ...state.timer,
        isRunning: true,
        startTime: Date.now(),
      },
    }));
  },

  clearSession: () => {
    set({
      currentSession: null,
      questions: [],
      currentQuestionIndex: 0,
      answers: {},
      sessionStats: {
        totalQuestions: 0,
        answeredQuestions: 0,
        correctAnswers: 0,
        timeSpent: 0,
        score: 0,
      },
      timer: {
        isRunning: false,
        startTime: null,
        elapsedTime: 0,
      },
    });
  },

  clearError: () => {
    set({ error: null });
  },
}));

export default usePracticeStore;

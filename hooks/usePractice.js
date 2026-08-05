'use client';

import { useState, useEffect } from 'react';
import {
  getUserPracticeSessions as fetchUserPracticeSessions,
  getDocuments,
  getDocument,
  createDocument,
  updateDocument,
  where,
  orderBy,
  limit,
  COLLECTIONS
} from '@/lib/firestore';
import { useAuth } from './useAuth';

export function usePractice() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sessionActive, setSessionActive] = useState(false);

  const userId = user?.uid || user?.id;

  const loadSessions = async () => {
    if (!userId) {
      setSessions([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await fetchUserPracticeSessions(userId);
      setSessions(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSessions();
  }, [userId]);

  const startSession = async (sessionData) => {
    try {
      setError(null);
      if (!userId) throw new Error('No user logged in');

      const sessionId = `session_${Date.now()}`;
      const data = {
        userId,
        ...sessionData,
        status: 'active',
        startedAt: new Date().toISOString(),
        answers: [],
        score: 0,
        progress: 0,
      };

      await createDocument(COLLECTIONS.PRACTICE_SESSIONS, sessionId, data);
      const newSession = { id: sessionId, ...data };
      setCurrentSession(newSession);
      setSessionActive(true);
      await loadSessions();
      return newSession;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const endSession = async (sessionId, finalData = {}) => {
    try {
      setError(null);
      await updateDocument(COLLECTIONS.PRACTICE_SESSIONS, sessionId, {
        ...finalData,
        status: 'completed',
        endedAt: new Date().toISOString(),
      });

      setSessionActive(false);
      setCurrentSession(null);
      await loadSessions();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const pauseSession = async (sessionId) => {
    try {
      setError(null);
      await updateDocument(COLLECTIONS.PRACTICE_SESSIONS, sessionId, {
        status: 'paused',
        pausedAt: new Date().toISOString(),
      });
      await loadSessions();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const resumeSession = async (sessionId) => {
    try {
      setError(null);
      await updateDocument(COLLECTIONS.PRACTICE_SESSIONS, sessionId, {
        status: 'active',
        resumedAt: new Date().toISOString(),
      });
      await loadSessions();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const getSession = async (sessionId) => {
    try {
      setError(null);
      return await getDocument(COLLECTIONS.PRACTICE_SESSIONS, sessionId);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const submitAnswer = async (sessionId, questionId, answer) => {
    try {
      setError(null);
      const session = await getSession(sessionId);

      if (!session) throw new Error('Session not found');

      const answers = session.answers || [];
      const answerData = {
        questionId,
        answer,
        submittedAt: new Date().toISOString(),
      };

      const existingIndex = answers.findIndex((a) => a.questionId === questionId);
      if (existingIndex >= 0) {
        answers[existingIndex] = answerData;
      } else {
        answers.push(answerData);
      }

      await updateDocument(COLLECTIONS.PRACTICE_SESSIONS, sessionId, {
        answers,
        progress: (answers.length / (session.totalQuestions || 1)) * 100,
      });

      return answerData;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updateSessionProgress = async (sessionId, progress) => {
    try {
      setError(null);
      await updateDocument(COLLECTIONS.PRACTICE_SESSIONS, sessionId, {
        progress,
      });
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updateSessionScore = async (sessionId, score, correctAnswers, incorrectAnswers) => {
    try {
      setError(null);
      await updateDocument(COLLECTIONS.PRACTICE_SESSIONS, sessionId, {
        score,
        correctAnswers,
        incorrectAnswers,
      });
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const getSessionsBySubject = async (subjectId) => {
    try {
      setError(null);
      if (!userId) throw new Error('No user logged in');

      return await fetchUserPracticeSessions(userId, subjectId);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const getRecentSessions = async (limitCount = 10) => {
    try {
      setError(null);
      if (!userId) throw new Error('No user logged in');

      return await getDocuments(COLLECTIONS.PRACTICE_SESSIONS, [
        where('userId', '==', userId),
        orderBy('startedAt', 'desc'),
        limit(limitCount)
      ]);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const getSessionStats = async (sessionId) => {
    try {
      setError(null);
      const session = await getSession(sessionId);

      if (!session) return null;

      const totalQuestions = session.totalQuestions || 0;
      const answeredQuestions = session.answers?.length || 0;
      const correctAnswers = session.correctAnswers || 0;
      const incorrectAnswers = session.incorrectAnswers || 0;
      const accuracy = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;

      return {
        totalQuestions,
        answeredQuestions,
        correctAnswers,
        incorrectAnswers,
        accuracy,
        score: session.score || 0,
        progress: session.progress || 0,
        duration: session.endedAt
          ? new Date(session.endedAt) - new Date(session.startedAt)
          : null,
      };
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  return {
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
  };
}

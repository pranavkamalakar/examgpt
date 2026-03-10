'use client';

import { useState, useEffect } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from './useAuth';

export function usePractice() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sessionActive, setSessionActive] = useState(false);

  useEffect(() => {
    if (!user) {
      setSessions([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const sessionsRef = collection(db, 'practiceSessions');
    const q = query(
      sessionsRef,
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const sessionsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setSessions(sessionsData);
        setLoading(false);
      },
      (error) => {
        setError(error.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  const startSession = async (sessionData) => {
    try {
      setError(null);
      if (!user) throw new Error('No user logged in');

      const sessionsRef = collection(db, 'practiceSessions');
      const data = {
        userId: user.uid,
        ...sessionData,
        status: 'active',
        startedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        answers: [],
        score: 0,
        progress: 0,
      };

      const docRef = await addDoc(sessionsRef, data);
      const newSession = { id: docRef.id, ...data };
      setCurrentSession(newSession);
      setSessionActive(true);
      return newSession;
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const endSession = async (sessionId, finalData = {}) => {
    try {
      setError(null);
      const sessionRef = doc(db, 'practiceSessions', sessionId);
      await updateDoc(sessionRef, {
        ...finalData,
        status: 'completed',
        endedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      setSessionActive(false);
      setCurrentSession(null);
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const pauseSession = async (sessionId) => {
    try {
      setError(null);
      const sessionRef = doc(db, 'practiceSessions', sessionId);
      await updateDoc(sessionRef, {
        status: 'paused',
        pausedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const resumeSession = async (sessionId) => {
    try {
      setError(null);
      const sessionRef = doc(db, 'practiceSessions', sessionId);
      await updateDoc(sessionRef, {
        status: 'active',
        resumedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      setError(error.message);
      throw error;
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

      // Check if answer already exists for this question
      const existingIndex = answers.findIndex((a) => a.questionId === questionId);
      if (existingIndex >= 0) {
        answers[existingIndex] = answerData;
      } else {
        answers.push(answerData);
      }

      const sessionRef = doc(db, 'practiceSessions', sessionId);
      await updateDoc(sessionRef, {
        answers,
        progress: (answers.length / (session.totalQuestions || 1)) * 100,
        updatedAt: new Date().toISOString(),
      });

      return answerData;
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const updateSessionProgress = async (sessionId, progress) => {
    try {
      setError(null);
      const sessionRef = doc(db, 'practiceSessions', sessionId);
      await updateDoc(sessionRef, {
        progress,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const updateSessionScore = async (sessionId, score, correctAnswers, incorrectAnswers) => {
    try {
      setError(null);
      const sessionRef = doc(db, 'practiceSessions', sessionId);
      await updateDoc(sessionRef, {
        score,
        correctAnswers,
        incorrectAnswers,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const getSession = async (sessionId) => {
    try {
      setError(null);
      const sessionRef = doc(db, 'practiceSessions', sessionId);
      const sessionDoc = await getDoc(sessionRef);

      if (sessionDoc.exists()) {
        return { id: sessionDoc.id, ...sessionDoc.data() };
      }
      return null;
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const getSessionsBySubject = async (subject) => {
    try {
      setError(null);
      if (!user) throw new Error('No user logged in');

      const sessionsRef = collection(db, 'practiceSessions');
      const q = query(
        sessionsRef,
        where('userId', '==', user.uid),
        where('subject', '==', subject),
        orderBy('createdAt', 'desc')
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const getRecentSessions = async (limitCount = 10) => {
    try {
      setError(null);
      if (!user) throw new Error('No user logged in');

      const sessionsRef = collection(db, 'practiceSessions');
      const q = query(
        sessionsRef,
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      setError(error.message);
      throw error;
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
    } catch (error) {
      setError(error.message);
      throw error;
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

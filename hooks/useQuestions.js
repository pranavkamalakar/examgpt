'use client';

import { useState, useEffect } from 'react';
import {
  getDocuments,
  getDocument,
  createDocument,
  updateDocument,
  deleteDocument,
  where,
  orderBy,
  limit,
  COLLECTIONS
} from '@/lib/firestore';
import { useAuth } from './useAuth';

export function useQuestions(paperId = null) {
  const { user } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const userId = user?.uid || user?.id;

  const fetchQuestions = async () => {
    if (!userId && !paperId) {
      setQuestions([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const constraints = paperId
        ? [where('paperId', '==', paperId), orderBy('questionNumber', 'asc')]
        : [where('userId', '==', userId), orderBy('createdAt', 'desc')];

      const data = await getDocuments(COLLECTIONS.QUESTIONS, constraints);
      setQuestions(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [userId, paperId]);

  const addQuestion = async (questionData) => {
    try {
      setError(null);
      if (!userId) throw new Error('No user logged in');

      const questionId = `q_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
      const data = {
        userId,
        ...questionData,
      };

      await createDocument(COLLECTIONS.QUESTIONS, questionId, data);
      await fetchQuestions();
      return { id: questionId, ...data };
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const addQuestionsBulk = async (questionsArray) => {
    try {
      setError(null);
      if (!userId) throw new Error('No user logged in');

      const promises = questionsArray.map((q, idx) => {
        const questionId = `q_${Date.now()}_${idx}`;
        const data = {
          userId,
          ...q,
        };
        return createDocument(COLLECTIONS.QUESTIONS, questionId, data).then(() => ({
          id: questionId,
          ...data
        }));
      });

      const results = await Promise.all(promises);
      await fetchQuestions();
      return results;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const getQuestion = async (questionId) => {
    try {
      setError(null);
      return await getDocument(COLLECTIONS.QUESTIONS, questionId);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updateQuestion = async (questionId, updates) => {
    try {
      setError(null);
      await updateDocument(COLLECTIONS.QUESTIONS, questionId, updates);
      await fetchQuestions();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const deleteQuestion = async (questionId) => {
    try {
      setError(null);
      await deleteDocument(COLLECTIONS.QUESTIONS, questionId);
      await fetchQuestions();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const getQuestionsByTopic = async (targetPaperId, topic) => {
    try {
      setError(null);
      return await getDocuments(COLLECTIONS.QUESTIONS, [
        where('paperId', '==', targetPaperId),
        where('topic', '==', topic),
        orderBy('questionNumber', 'asc')
      ]);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const getQuestionsByDifficulty = async (targetPaperId, difficulty) => {
    try {
      setError(null);
      return await getDocuments(COLLECTIONS.QUESTIONS, [
        where('paperId', '==', targetPaperId),
        where('difficulty', '==', difficulty),
        orderBy('questionNumber', 'asc')
      ]);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const getRecentQuestions = async (limitCount = 10) => {
    try {
      setError(null);
      if (!userId) throw new Error('No user logged in');

      return await getDocuments(COLLECTIONS.QUESTIONS, [
        where('userId', '==', userId),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      ]);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  return {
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
  };
}

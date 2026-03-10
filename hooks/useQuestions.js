'use client';

import { useState, useEffect } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from './useAuth';

export function useQuestions(paperId = null) {
  const { user } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      setQuestions([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const questionsRef = collection(db, 'questions');
    let q;

    if (paperId) {
      q = query(
        questionsRef,
        where('paperId', '==', paperId),
        orderBy('questionNumber', 'asc')
      );
    } else {
      q = query(
        questionsRef,
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
    }

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const questionsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setQuestions(questionsData);
        setLoading(false);
      },
      (error) => {
        setError(error.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user, paperId]);

  const addQuestion = async (questionData) => {
    try {
      setError(null);
      if (!user) throw new Error('No user logged in');

      const questionsRef = collection(db, 'questions');
      const data = {
        userId: user.uid,
        ...questionData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const docRef = await addDoc(questionsRef, data);
      return { id: docRef.id, ...data };
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const addQuestionsBulk = async (questionsArray) => {
    try {
      setError(null);
      if (!user) throw new Error('No user logged in');

      const questionsRef = collection(db, 'questions');
      const promises = questionsArray.map((questionData) => {
        const data = {
          userId: user.uid,
          ...questionData,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        return addDoc(questionsRef, data);
      });

      const results = await Promise.all(promises);
      return results.map((docRef, index) => ({
        id: docRef.id,
        ...questionsArray[index],
      }));
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const getQuestion = async (questionId) => {
    try {
      setError(null);
      const questionRef = doc(db, 'questions', questionId);
      const questionDoc = await getDoc(questionRef);

      if (questionDoc.exists()) {
        return { id: questionDoc.id, ...questionDoc.data() };
      }
      return null;
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const updateQuestion = async (questionId, updates) => {
    try {
      setError(null);
      const questionRef = doc(db, 'questions', questionId);
      await updateDoc(questionRef, {
        ...updates,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const deleteQuestion = async (questionId) => {
    try {
      setError(null);
      const questionRef = doc(db, 'questions', questionId);
      await deleteDoc(questionRef);
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const getQuestionsByTopic = async (paperId, topic) => {
    try {
      setError(null);
      const questionsRef = collection(db, 'questions');
      const q = query(
        questionsRef,
        where('paperId', '==', paperId),
        where('topic', '==', topic),
        orderBy('questionNumber', 'asc')
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const getQuestionsByDifficulty = async (paperId, difficulty) => {
    try {
      setError(null);
      const questionsRef = collection(db, 'questions');
      const q = query(
        questionsRef,
        where('paperId', '==', paperId),
        where('difficulty', '==', difficulty),
        orderBy('questionNumber', 'asc')
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const getRecentQuestions = async (limitCount = 10) => {
    try {
      setError(null);
      if (!user) throw new Error('No user logged in');

      const questionsRef = collection(db, 'questions');
      const q = query(
        questionsRef,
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

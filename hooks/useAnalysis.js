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
  onSnapshot,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from './useAuth';

export function useAnalysis(paperId = null) {
  const { user } = useAuth();
  const [analyses, setAnalyses] = useState([]);
  const [currentAnalysis, setCurrentAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!user) {
      setAnalyses([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const analysesRef = collection(db, 'analyses');
    let q;

    if (paperId) {
      q = query(
        analysesRef,
        where('paperId', '==', paperId),
        orderBy('createdAt', 'desc')
      );
    } else {
      q = query(
        analysesRef,
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
    }

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const analysesData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setAnalyses(analysesData);
        if (analysesData.length > 0 && paperId) {
          setCurrentAnalysis(analysesData[0]);
        }
        setLoading(false);
      },
      (error) => {
        setError(error.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user, paperId]);

  const generateAnalysis = async (paperId, analysisData) => {
    try {
      setError(null);
      setGenerating(true);
      if (!user) throw new Error('No user logged in');

      const analysesRef = collection(db, 'analyses');
      const data = {
        userId: user.uid,
        paperId,
        ...analysisData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'completed',
      };

      const docRef = await addDoc(analysesRef, data);
      const newAnalysis = { id: docRef.id, ...data };
      setCurrentAnalysis(newAnalysis);
      return newAnalysis;
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setGenerating(false);
    }
  };

  const getAnalysis = async (analysisId) => {
    try {
      setError(null);
      const analysisRef = doc(db, 'analyses', analysisId);
      const analysisDoc = await getDoc(analysisRef);

      if (analysisDoc.exists()) {
        return { id: analysisDoc.id, ...analysisDoc.data() };
      }
      return null;
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const updateAnalysis = async (analysisId, updates) => {
    try {
      setError(null);
      const analysisRef = doc(db, 'analyses', analysisId);
      await updateDoc(analysisRef, {
        ...updates,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const getTopicDistribution = async (paperId) => {
    try {
      setError(null);
      const analysesRef = collection(db, 'analyses');
      const q = query(
        analysesRef,
        where('paperId', '==', paperId),
        orderBy('createdAt', 'desc')
      );

      const snapshot = await getDocs(q);
      if (snapshot.empty) return null;

      const latestAnalysis = snapshot.docs[0].data();
      return latestAnalysis.topicDistribution || null;
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const getDifficultyDistribution = async (paperId) => {
    try {
      setError(null);
      const analysesRef = collection(db, 'analyses');
      const q = query(
        analysesRef,
        where('paperId', '==', paperId),
        orderBy('createdAt', 'desc')
      );

      const snapshot = await getDocs(q);
      if (snapshot.empty) return null;

      const latestAnalysis = snapshot.docs[0].data();
      return latestAnalysis.difficultyDistribution || null;
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const getYearlyTrends = async (subject) => {
    try {
      setError(null);
      if (!user) throw new Error('No user logged in');

      const analysesRef = collection(db, 'analyses');
      const q = query(
        analysesRef,
        where('userId', '==', user.uid),
        where('subject', '==', subject),
        orderBy('year', 'asc')
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const getAnalyticsSummary = async (paperId) => {
    try {
      setError(null);
      const analysis = currentAnalysis || (await getAnalysis(paperId));

      if (!analysis) return null;

      return {
        totalQuestions: analysis.totalQuestions || 0,
        topicDistribution: analysis.topicDistribution || [],
        difficultyDistribution: analysis.difficultyDistribution || {},
        averageDifficulty: analysis.averageDifficulty || 0,
        recommendations: analysis.recommendations || [],
        insights: analysis.insights || [],
      };
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  return {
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
  };
}

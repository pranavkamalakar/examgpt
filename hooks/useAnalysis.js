'use client';

import { useState, useEffect } from 'react';
import {
  getDocuments,
  getDocument,
  createDocument,
  updateDocument,
  where,
  orderBy,
  COLLECTIONS
} from '@/lib/firestore';
import { useAuth } from './useAuth';

const ANALYSES_COLLECTION = COLLECTIONS.ANALYSES || 'analyses';

export function useAnalysis(paperId = null) {
  const { user } = useAuth();
  const [analyses, setAnalyses] = useState([]);
  const [currentAnalysis, setCurrentAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [generating, setGenerating] = useState(false);

  const userId = user?.uid || user?.id;

  const fetchAnalyses = async () => {
    if (!userId) {
      setAnalyses([]);
      setCurrentAnalysis(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const constraints = paperId
        ? [where('paperId', '==', paperId), orderBy('createdAt', 'desc')]
        : [where('userId', '==', userId), orderBy('createdAt', 'desc')];

      const data = await getDocuments(ANALYSES_COLLECTION, constraints);
      setAnalyses(data || []);
      if (data && data.length > 0 && paperId) {
        setCurrentAnalysis(data[0]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalyses();
  }, [userId, paperId]);

  const generateAnalysis = async (targetPaperId, analysisData) => {
    try {
      setError(null);
      setGenerating(true);
      if (!userId) throw new Error('No user logged in');

      const analysisId = `analysis_${Date.now()}`;
      const data = {
        userId,
        paperId: targetPaperId,
        ...analysisData,
        status: 'completed',
      };

      await createDocument(ANALYSES_COLLECTION, analysisId, data);
      const newAnalysis = { id: analysisId, ...data };
      setCurrentAnalysis(newAnalysis);
      await fetchAnalyses();
      return newAnalysis;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setGenerating(false);
    }
  };

  const getAnalysis = async (analysisId) => {
    try {
      setError(null);
      return await getDocument(ANALYSES_COLLECTION, analysisId);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updateAnalysis = async (analysisId, updates) => {
    try {
      setError(null);
      await updateDocument(ANALYSES_COLLECTION, analysisId, updates);
      await fetchAnalyses();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const getTopicDistribution = async (targetPaperId) => {
    try {
      setError(null);
      const data = await getDocuments(ANALYSES_COLLECTION, [
        where('paperId', '==', targetPaperId),
        orderBy('createdAt', 'desc')
      ]);
      if (!data || data.length === 0) return null;
      return data[0].topicDistribution || null;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const getDifficultyDistribution = async (targetPaperId) => {
    try {
      setError(null);
      const data = await getDocuments(ANALYSES_COLLECTION, [
        where('paperId', '==', targetPaperId),
        orderBy('createdAt', 'desc')
      ]);
      if (!data || data.length === 0) return null;
      return data[0].difficultyDistribution || null;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const getYearlyTrends = async (subjectId) => {
    try {
      setError(null);
      if (!userId) throw new Error('No user logged in');

      return await getDocuments(ANALYSES_COLLECTION, [
        where('userId', '==', userId),
        where('subjectId', '==', subjectId),
        orderBy('year', 'asc')
      ]);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const getAnalyticsSummary = async (targetPaperId) => {
    try {
      setError(null);
      const analysis = currentAnalysis || (await getAnalysis(targetPaperId));

      if (!analysis) return null;

      return {
        totalQuestions: analysis.totalQuestions || 0,
        topicDistribution: analysis.topicDistribution || [],
        difficultyDistribution: analysis.difficultyDistribution || {},
        averageDifficulty: analysis.averageDifficulty || 0,
        recommendations: analysis.recommendations || [],
        insights: analysis.insights || [],
      };
    } catch (err) {
      setError(err.message);
      throw err;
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

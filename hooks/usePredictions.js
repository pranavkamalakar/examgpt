'use client';

import { useState, useEffect } from 'react';
import {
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

export function usePredictions(subject = null) {
  const { user } = useAuth();
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [generating, setGenerating] = useState(false);

  const userId = user?.uid || user?.id;

  const fetchPredictions = async () => {
    if (!userId) {
      setPredictions([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const constraints = [
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      ];

      if (subject) {
        constraints.splice(1, 0, where('subjectId', '==', subject));
      }

      const data = await getDocuments(COLLECTIONS.PREDICTIONS, constraints);
      setPredictions(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPredictions();
  }, [userId, subject]);

  const generatePredictions = async (predictionData) => {
    try {
      setError(null);
      setGenerating(true);
      if (!userId) throw new Error('No user logged in');

      const predictionId = `prediction_${Date.now()}`;
      const data = {
        userId,
        ...predictionData,
        status: 'completed',
      };

      await createDocument(COLLECTIONS.PREDICTIONS, predictionId, data);
      await fetchPredictions();
      return { id: predictionId, ...data };
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setGenerating(false);
    }
  };

  const getPrediction = async (predictionId) => {
    try {
      setError(null);
      return await getDocument(COLLECTIONS.PREDICTIONS, predictionId);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updatePrediction = async (predictionId, updates) => {
    try {
      setError(null);
      await updateDocument(COLLECTIONS.PREDICTIONS, predictionId, updates);
      await fetchPredictions();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const getLatestPrediction = async (subjectId) => {
    try {
      setError(null);
      if (!userId) throw new Error('No user logged in');

      const data = await getDocuments(COLLECTIONS.PREDICTIONS, [
        where('userId', '==', userId),
        where('subjectId', '==', subjectId),
        orderBy('createdAt', 'desc'),
        limit(1)
      ]);

      return data[0] || null;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const getHighProbabilityTopics = async (subjectId, minProbability = 0.7) => {
    try {
      setError(null);
      const latestPrediction = await getLatestPrediction(subjectId);

      if (!latestPrediction || !latestPrediction.topicProbabilities) return [];

      return latestPrediction.topicProbabilities.filter(
        (topic) => (topic.probability || topic.weight || 0) >= minProbability
      );
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const getPredictedQuestions = async (subjectId) => {
    try {
      setError(null);
      const latestPrediction = await getLatestPrediction(subjectId);

      if (!latestPrediction) return [];

      return latestPrediction.predictedQuestions || [];
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const getTopicTrends = async (subjectId, topic) => {
    try {
      setError(null);
      if (!userId) throw new Error('No user logged in');

      const docs = await getDocuments(COLLECTIONS.PREDICTIONS, [
        where('userId', '==', userId),
        where('subjectId', '==', subjectId),
        orderBy('createdAt', 'desc')
      ]);

      const trends = docs
        .map((data) => {
          const topicData = data.topicProbabilities?.find((t) => t.name === topic || t.topic === topic);
          return topicData
            ? {
                date: data.createdAt,
                probability: topicData.probability,
                frequency: topicData.frequency,
              }
            : null;
        })
        .filter((item) => item !== null);

      return trends;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const ratePrediction = async (predictionId, rating, feedback = '') => {
    try {
      setError(null);
      await updatePrediction(predictionId, {
        rating,
        feedback,
        ratedAt: new Date().toISOString(),
      });
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  return {
    predictions,
    loading,
    error,
    generating,
    generatePredictions,
    getPrediction,
    updatePrediction,
    getLatestPrediction,
    getHighProbabilityTopics,
    getPredictedQuestions,
    getTopicTrends,
    ratePrediction,
  };
}

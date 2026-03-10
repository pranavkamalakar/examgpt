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

export function usePredictions(subject = null) {
  const { user } = useAuth();
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!user) {
      setPredictions([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const predictionsRef = collection(db, 'predictions');
    let q;

    if (subject) {
      q = query(
        predictionsRef,
        where('userId', '==', user.uid),
        where('subject', '==', subject),
        orderBy('createdAt', 'desc')
      );
    } else {
      q = query(
        predictionsRef,
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
    }

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const predictionsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setPredictions(predictionsData);
        setLoading(false);
      },
      (error) => {
        setError(error.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user, subject]);

  const generatePredictions = async (predictionData) => {
    try {
      setError(null);
      setGenerating(true);
      if (!user) throw new Error('No user logged in');

      const predictionsRef = collection(db, 'predictions');
      const data = {
        userId: user.uid,
        ...predictionData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'completed',
      };

      const docRef = await addDoc(predictionsRef, data);
      return { id: docRef.id, ...data };
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setGenerating(false);
    }
  };

  const getPrediction = async (predictionId) => {
    try {
      setError(null);
      const predictionRef = doc(db, 'predictions', predictionId);
      const predictionDoc = await getDoc(predictionRef);

      if (predictionDoc.exists()) {
        return { id: predictionDoc.id, ...predictionDoc.data() };
      }
      return null;
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const updatePrediction = async (predictionId, updates) => {
    try {
      setError(null);
      const predictionRef = doc(db, 'predictions', predictionId);
      await updateDoc(predictionRef, {
        ...updates,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const getLatestPrediction = async (subject) => {
    try {
      setError(null);
      if (!user) throw new Error('No user logged in');

      const predictionsRef = collection(db, 'predictions');
      const q = query(
        predictionsRef,
        where('userId', '==', user.uid),
        where('subject', '==', subject),
        orderBy('createdAt', 'desc'),
        limit(1)
      );

      const snapshot = await getDocs(q);
      if (snapshot.empty) return null;

      const doc = snapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const getHighProbabilityTopics = async (subject, minProbability = 0.7) => {
    try {
      setError(null);
      const latestPrediction = await getLatestPrediction(subject);

      if (!latestPrediction || !latestPrediction.topics) return [];

      return latestPrediction.topics.filter(
        (topic) => topic.probability >= minProbability
      );
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const getPredictedQuestions = async (subject) => {
    try {
      setError(null);
      const latestPrediction = await getLatestPrediction(subject);

      if (!latestPrediction) return [];

      return latestPrediction.predictedQuestions || [];
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const getTopicTrends = async (subject, topic) => {
    try {
      setError(null);
      if (!user) throw new Error('No user logged in');

      const predictionsRef = collection(db, 'predictions');
      const q = query(
        predictionsRef,
        where('userId', '==', user.uid),
        where('subject', '==', subject),
        orderBy('createdAt', 'desc')
      );

      const snapshot = await getDocs(q);
      const trends = snapshot.docs
        .map((doc) => {
          const data = doc.data();
          const topicData = data.topics?.find((t) => t.name === topic);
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
    } catch (error) {
      setError(error.message);
      throw error;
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
    } catch (error) {
      setError(error.message);
      throw error;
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

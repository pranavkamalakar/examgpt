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
  onSnapshot,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from './useAuth';

export function useStudyPlan() {
  const { user } = useAuth();
  const [studyPlans, setStudyPlans] = useState([]);
  const [activeStudyPlan, setActiveStudyPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      setStudyPlans([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const studyPlansRef = collection(db, 'studyPlans');
    const q = query(
      studyPlansRef,
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const plansData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setStudyPlans(plansData);

        // Set active study plan
        const activePlan = plansData.find((plan) => plan.status === 'active');
        setActiveStudyPlan(activePlan || null);

        setLoading(false);
      },
      (error) => {
        setError(error.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  const createStudyPlan = async (planData) => {
    try {
      setError(null);
      if (!user) throw new Error('No user logged in');

      const studyPlansRef = collection(db, 'studyPlans');
      const data = {
        userId: user.uid,
        ...planData,
        status: 'active',
        progress: 0,
        completedTasks: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const docRef = await addDoc(studyPlansRef, data);
      return { id: docRef.id, ...data };
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const getStudyPlan = async (planId) => {
    try {
      setError(null);
      const planRef = doc(db, 'studyPlans', planId);
      const planDoc = await getDoc(planRef);

      if (planDoc.exists()) {
        return { id: planDoc.id, ...planDoc.data() };
      }
      return null;
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const updateStudyPlan = async (planId, updates) => {
    try {
      setError(null);
      const planRef = doc(db, 'studyPlans', planId);
      await updateDoc(planRef, {
        ...updates,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const deleteStudyPlan = async (planId) => {
    try {
      setError(null);
      const planRef = doc(db, 'studyPlans', planId);
      await deleteDoc(planRef);
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const completeTask = async (planId, taskId) => {
    try {
      setError(null);
      const plan = await getStudyPlan(planId);

      if (!plan) throw new Error('Study plan not found');

      const completedTasks = plan.completedTasks || [];
      if (!completedTasks.includes(taskId)) {
        completedTasks.push(taskId);
      }

      const totalTasks = plan.tasks?.length || 0;
      const progress = totalTasks > 0 ? (completedTasks.length / totalTasks) * 100 : 0;

      await updateStudyPlan(planId, {
        completedTasks,
        progress,
      });

      return { completedTasks, progress };
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const uncompleteTask = async (planId, taskId) => {
    try {
      setError(null);
      const plan = await getStudyPlan(planId);

      if (!plan) throw new Error('Study plan not found');

      const completedTasks = (plan.completedTasks || []).filter((id) => id !== taskId);

      const totalTasks = plan.tasks?.length || 0;
      const progress = totalTasks > 0 ? (completedTasks.length / totalTasks) * 100 : 0;

      await updateStudyPlan(planId, {
        completedTasks,
        progress,
      });

      return { completedTasks, progress };
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const addTask = async (planId, task) => {
    try {
      setError(null);
      const plan = await getStudyPlan(planId);

      if (!plan) throw new Error('Study plan not found');

      const tasks = plan.tasks || [];
      tasks.push({
        id: `task_${Date.now()}`,
        ...task,
        createdAt: new Date().toISOString(),
      });

      await updateStudyPlan(planId, { tasks });
      return tasks;
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const removeTask = async (planId, taskId) => {
    try {
      setError(null);
      const plan = await getStudyPlan(planId);

      if (!plan) throw new Error('Study plan not found');

      const tasks = (plan.tasks || []).filter((task) => task.id !== taskId);
      const completedTasks = (plan.completedTasks || []).filter((id) => id !== taskId);

      const totalTasks = tasks.length;
      const progress = totalTasks > 0 ? (completedTasks.length / totalTasks) * 100 : 0;

      await updateStudyPlan(planId, { tasks, completedTasks, progress });
      return { tasks, completedTasks, progress };
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const setActivePlan = async (planId) => {
    try {
      setError(null);
      if (!user) throw new Error('No user logged in');

      // Deactivate all other plans
      const studyPlansRef = collection(db, 'studyPlans');
      const q = query(
        studyPlansRef,
        where('userId', '==', user.uid),
        where('status', '==', 'active')
      );

      const snapshot = await getDocs(q);
      const updatePromises = snapshot.docs.map((doc) => {
        if (doc.id !== planId) {
          return updateDoc(doc.ref, { status: 'inactive' });
        }
        return Promise.resolve();
      });

      await Promise.all(updatePromises);

      // Activate the selected plan
      await updateStudyPlan(planId, { status: 'active' });
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const getPlanProgress = async (planId) => {
    try {
      setError(null);
      const plan = await getStudyPlan(planId);

      if (!plan) return null;

      const totalTasks = plan.tasks?.length || 0;
      const completedTasks = plan.completedTasks?.length || 0;
      const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

      return {
        totalTasks,
        completedTasks,
        progress,
        remainingTasks: totalTasks - completedTasks,
      };
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const getTodaysTasks = async (planId) => {
    try {
      setError(null);
      const plan = await getStudyPlan(planId);

      if (!plan || !plan.tasks) return [];

      const today = new Date().toISOString().split('T')[0];
      const completedTasks = plan.completedTasks || [];

      return plan.tasks.filter((task) => {
        const taskDate = task.dueDate?.split('T')[0];
        return taskDate === today && !completedTasks.includes(task.id);
      });
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  return {
    studyPlans,
    activeStudyPlan,
    loading,
    error,
    createStudyPlan,
    getStudyPlan,
    updateStudyPlan,
    deleteStudyPlan,
    completeTask,
    uncompleteTask,
    addTask,
    removeTask,
    setActivePlan,
    getPlanProgress,
    getTodaysTasks,
  };
}

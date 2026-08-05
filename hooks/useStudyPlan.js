'use client';

import { useState, useEffect } from 'react';
import {
  getUserStudyPlan,
  getDocuments,
  getDocument,
  createDocument,
  updateDocument,
  deleteDocument,
  where,
  orderBy,
  COLLECTIONS
} from '@/lib/firestore';
import { useAuth } from './useAuth';

export function useStudyPlan() {
  const { user } = useAuth();
  const [studyPlans, setStudyPlans] = useState([]);
  const [activeStudyPlan, setActiveStudyPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const userId = user?.uid || user?.id;

  const fetchStudyPlans = async () => {
    if (!userId) {
      setStudyPlans([]);
      setActiveStudyPlan(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const plansData = await getDocuments(COLLECTIONS.STUDY_PLANS, [
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      ]);

      setStudyPlans(plansData || []);
      const active = plansData.find((p) => p.status === 'active');
      setActiveStudyPlan(active || plansData[0] || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudyPlans();
  }, [userId]);

  const createStudyPlan = async (planData) => {
    try {
      setError(null);
      if (!userId) throw new Error('No user logged in');

      const planId = `plan_${Date.now()}`;
      const data = {
        userId,
        ...planData,
        status: 'active',
        progress: 0,
        completedTasks: [],
      };

      await createDocument(COLLECTIONS.STUDY_PLANS, planId, data);
      await fetchStudyPlans();
      return { id: planId, ...data };
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const getStudyPlan = async (planId) => {
    try {
      setError(null);
      return await getDocument(COLLECTIONS.STUDY_PLANS, planId);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updateStudyPlan = async (planId, updates) => {
    try {
      setError(null);
      await updateDocument(COLLECTIONS.STUDY_PLANS, planId, updates);
      await fetchStudyPlans();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const deleteStudyPlan = async (planId) => {
    try {
      setError(null);
      await deleteDocument(COLLECTIONS.STUDY_PLANS, planId);
      await fetchStudyPlans();
    } catch (err) {
      setError(err.message);
      throw err;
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
    } catch (err) {
      setError(err.message);
      throw err;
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
    } catch (err) {
      setError(err.message);
      throw err;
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
    } catch (err) {
      setError(err.message);
      throw err;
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
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const setActivePlan = async (planId) => {
    try {
      setError(null);
      if (!userId) throw new Error('No user logged in');

      const activePlans = await getDocuments(COLLECTIONS.STUDY_PLANS, [
        where('userId', '==', userId),
        where('status', '==', 'active')
      ]);

      const updates = activePlans.map((p) => {
        if (p.id !== planId) {
          return updateDocument(COLLECTIONS.STUDY_PLANS, p.id, { status: 'inactive' });
        }
        return Promise.resolve();
      });

      await Promise.all(updates);
      await updateStudyPlan(planId, { status: 'active' });
    } catch (err) {
      setError(err.message);
      throw err;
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
    } catch (err) {
      setError(err.message);
      throw err;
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
    } catch (err) {
      setError(err.message);
      throw err;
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

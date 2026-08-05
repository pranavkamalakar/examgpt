'use client';

import { useState, useEffect } from 'react';
import {
  getUserProfile as fetchUserProfile,
  updateUserProfile as saveUserProfile,
  createDocument,
  COLLECTIONS
} from '@/lib/firestore';
import { useAuth } from './useAuth';

export function useUser() {
  const { user } = useAuth();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    if (!user) {
      setUserData(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    fetchUserProfile(user.uid || user.id)
      .then((data) => {
        if (isMounted) {
          setUserData(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message);
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [user]);

  const createUserProfile = async (profileData) => {
    try {
      setError(null);
      if (!user) throw new Error('No user logged in');

      const userId = user.uid || user.id;
      const existingProfile = await fetchUserProfile(userId);

      const payload = {
        email: user.email,
        displayName: user.displayName || profileData.displayName,
        photoURL: user.photoURL || '',
        ...profileData,
      };

      if (!existingProfile) {
        await createDocument(COLLECTIONS.USERS, userId, payload);
      } else {
        await saveUserProfile(userId, profileData);
      }

      const updated = await fetchUserProfile(userId);
      setUserData(updated);
      return updated;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updateUserProfile = async (updates) => {
    try {
      setError(null);
      if (!user) throw new Error('No user logged in');

      const userId = user.uid || user.id;
      await saveUserProfile(userId, updates);
      const updated = await fetchUserProfile(userId);
      setUserData(updated);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const getUserProfile = async (userId) => {
    try {
      setError(null);
      return await fetchUserProfile(userId);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  return {
    userData,
    loading,
    error,
    createUserProfile,
    updateUserProfile,
    getUserProfile,
  };
}

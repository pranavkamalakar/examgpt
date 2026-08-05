'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import {
  signUp as authSignUp,
  signIn as authSignIn,
  signInWithGoogle as authSignInWithGoogle,
  signOut as authSignOut,
  resetPassword as authResetPassword
} from '@/lib/auth';

function normalizeUser(sbUser) {
  if (!sbUser) return null;
  return {
    ...sbUser,
    uid: sbUser.id,
    displayName: sbUser.user_metadata?.displayName || sbUser.user_metadata?.full_name || sbUser.email?.split('@')[0],
    photoURL: sbUser.user_metadata?.avatar_url || sbUser.user_metadata?.photoURL || '',
  };
}

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch initial user
    supabase.auth.getUser().then(({ data, error }) => {
      if (error) {
        setError(error.message);
      } else {
        setUser(normalizeUser(data?.user));
      }
      setLoading(false);
    }).catch(err => {
      setError(err.message);
      setLoading(false);
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(normalizeUser(session?.user || null));
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signup = async (email, password, displayName, userData = {}) => {
    try {
      setError(null);
      setLoading(true);
      const res = await authSignUp(email, password, { displayName, ...userData });
      if (!res.success) throw new Error(res.error);
      return res.user;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      setError(null);
      setLoading(true);
      const res = await authSignIn(email, password);
      if (!res.success) throw new Error(res.error);
      return res.user;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    try {
      setError(null);
      setLoading(true);
      const res = await authSignInWithGoogle();
      if (!res.success) throw new Error(res.error);
      return res;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setError(null);
      const res = await authSignOut();
      if (!res.success) throw new Error(res.error);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const resetPassword = async (email) => {
    try {
      setError(null);
      const res = await authResetPassword(email);
      if (!res.success) throw new Error(res.error);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updateUserProfile = async (updates) => {
    try {
      setError(null);
      if (!user) throw new Error('No user logged in');
      const { data, error } = await supabase.auth.updateUser({
        data: updates
      });
      if (error) throw error;
      setUser(normalizeUser(data.user));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updateUserEmail = async (newEmail) => {
    try {
      setError(null);
      if (!user) throw new Error('No user logged in');
      const { data, error } = await supabase.auth.updateUser({ email: newEmail });
      if (error) throw error;
      setUser(normalizeUser(data.user));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updateUserPassword = async (newPassword) => {
    try {
      setError(null);
      if (!user) throw new Error('No user logged in');
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  return {
    user,
    loading,
    error,
    signup,
    login,
    loginWithGoogle,
    logout,
    resetPassword,
    updateUserProfile,
    updateUserEmail,
    updateUserPassword,
  };
}

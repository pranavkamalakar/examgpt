import { supabase } from './supabase';
import { createDocument, getDocument, COLLECTIONS } from './firestore';

// Sign up with email and password
export async function signUp(email, password, userData) {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          displayName: userData.displayName,
          university: userData.university,
          college: userData.college || '',
          branch: userData.branch,
          year: userData.year,
          semester: userData.semester
        }
      }
    });

    if (error) throw error;
    const user = data.user;

    if (!user) {
      throw new Error('Failed to create user session');
    }

    // Create user profile record in database using the database helper
    await createDocument(COLLECTIONS.USERS, user.id, {
      email: user.email,
      displayName: userData.displayName,
      photoURL: '',
      university: userData.university,
      college: userData.college || '',
      branch: userData.branch,
      year: userData.year,
      semester: userData.semester,
      settings: {
        darkMode: false,
        notifications: true,
        language: 'en'
      },
      stats: {
        papersUploaded: 0,
        questionsAnalyzed: 0,
        practiceSessionsCompleted: 0,
        totalPracticeTime: 0,
        currentStreak: 0
      }
    });

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        displayName: userData.displayName,
        photoURL: ''
      }
    };
  } catch (error) {
    console.error('Sign up error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Sign in with email and password
export async function signIn(email, password) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;
    const user = data.user;

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.user_metadata?.displayName || user.email.split('@')[0],
        photoURL: user.user_metadata?.avatar_url || ''
      }
    };
  } catch (error) {
    console.error('Sign in error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Sign in with Google (OAuth redirect)
export async function signInWithGoogle() {
  try {
    const origin = typeof window !== 'undefined' ? window.location.origin : (process.env.NEXT_PUBLIC_APP_URL || 'https://examgpt-lake.vercel.app');
    
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${origin}/api/auth/callback`,
        queryParams: {
          access_type: 'offline',
          prompt: 'select_account',
        }
      }
    });

    if (error) throw error;

    return {
      success: true
    };
  } catch (error) {
    console.error('Google sign in error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Sign out
export async function signOut() {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error('Sign out error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Reset password
export async function resetPassword(email) {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'}/reset-password`
    });
    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error('Password reset error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Get current user
export function getCurrentUser() {
  // Sync wrapper or use session
  const getSessionUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  };
  
  // Note: Firebase's auth.currentUser was synchronous. Supabase auth is async.
  // We can return the session user details. We export it for compatibility.
  // In a fully dynamic app, they should rely on Supabase session state.
  return null; 
}

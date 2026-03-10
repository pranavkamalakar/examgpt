import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  updateProfile
} from 'firebase/auth';
import { auth } from './firebase';
import { createDocument, getDocument, COLLECTIONS } from './firestore';

// Google Auth Provider
const googleProvider = new GoogleAuthProvider();

// Sign up with email and password
export async function signUp(email, password, userData) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Update display name
    await updateProfile(user, {
      displayName: userData.displayName
    });

    // Create user document in Firestore
    await createDocument(COLLECTIONS.USERS, user.uid, {
      email: user.email,
      displayName: userData.displayName,
      photoURL: user.photoURL,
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
        id: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL
      }
    };
  } catch (error) {
    console.error('Sign up error:', error);
    return {
      success: false,
      error: getAuthErrorMessage(error.code)
    };
  }
}

// Sign in with email and password
export async function signIn(email, password) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    return {
      success: true,
      user: {
        id: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL
      }
    };
  } catch (error) {
    console.error('Sign in error:', error);
    return {
      success: false,
      error: getAuthErrorMessage(error.code)
    };
  }
}

// Sign in with Google
export async function signInWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;

    // Check if user document exists
    const userDoc = await getDocument(COLLECTIONS.USERS, user.uid);

    // Create user document if it doesn't exist
    if (!userDoc) {
      await createDocument(COLLECTIONS.USERS, user.uid, {
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        university: '',
        college: '',
        branch: '',
        year: 'FE',
        semester: 1,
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
    }

    return {
      success: true,
      user: {
        id: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL
      },
      isNewUser: !userDoc
    };
  } catch (error) {
    console.error('Google sign in error:', error);
    return {
      success: false,
      error: getAuthErrorMessage(error.code)
    };
  }
}

// Sign out
export async function signOut() {
  try {
    await firebaseSignOut(auth);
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
    await sendPasswordResetEmail(auth, email);
    return { success: true };
  } catch (error) {
    console.error('Password reset error:', error);
    return {
      success: false,
      error: getAuthErrorMessage(error.code)
    };
  }
}

// Get current user
export function getCurrentUser() {
  return auth.currentUser;
}

// Helper: Get user-friendly error messages
function getAuthErrorMessage(errorCode) {
  const errorMessages = {
    'auth/email-already-in-use': 'This email is already registered',
    'auth/invalid-email': 'Invalid email address',
    'auth/operation-not-allowed': 'Operation not allowed',
    'auth/weak-password': 'Password is too weak',
    'auth/user-disabled': 'This account has been disabled',
    'auth/user-not-found': 'No account found with this email',
    'auth/wrong-password': 'Incorrect password',
    'auth/invalid-credential': 'Invalid credentials',
    'auth/popup-closed-by-user': 'Sign-in popup was closed',
    'auth/cancelled-popup-request': 'Sign-in was cancelled'
  };

  return errorMessages[errorCode] || 'An error occurred during authentication';
}

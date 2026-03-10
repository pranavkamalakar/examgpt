import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  Timestamp,
  serverTimestamp
} from 'firebase/firestore';
import { db } from './firebase';

// Collection names
export const COLLECTIONS = {
  USERS: 'users',
  SUBJECTS: 'subjects',
  PAPERS: 'papers',
  QUESTIONS: 'questions',
  PREDICTIONS: 'predictions',
  STUDY_PLANS: 'studyPlans',
  PRACTICE_SESSIONS: 'practiceSessions',
  CHAT_CONVERSATIONS: 'chatConversations',
  COLLABORATION_ROOMS: 'collaborationRooms',
  FORMULAS: 'formulas',
  USER_PROGRESS: 'userProgress'
};

// Helper: Get document by ID
export async function getDocument(collectionName, documentId) {
  try {
    const docRef = doc(db, collectionName, documentId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }

    return null;
  } catch (error) {
    console.error(`Error getting document from ${collectionName}:`, error);
    throw error;
  }
}

// Helper: Get multiple documents with query
export async function getDocuments(collectionName, constraints = []) {
  try {
    const collectionRef = collection(db, collectionName);
    const q = constraints.length > 0 ? query(collectionRef, ...constraints) : collectionRef;
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error(`Error getting documents from ${collectionName}:`, error);
    throw error;
  }
}

// Helper: Create document
export async function createDocument(collectionName, documentId, data) {
  try {
    const docRef = doc(db, collectionName, documentId);
    await setDoc(docRef, {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    return documentId;
  } catch (error) {
    console.error(`Error creating document in ${collectionName}:`, error);
    throw error;
  }
}

// Helper: Update document
export async function updateDocument(collectionName, documentId, data) {
  try {
    const docRef = doc(db, collectionName, documentId);
    await updateDoc(docRef, {
      ...data,
      updatedAt: serverTimestamp()
    });

    return true;
  } catch (error) {
    console.error(`Error updating document in ${collectionName}:`, error);
    throw error;
  }
}

// Helper: Delete document
export async function deleteDocument(collectionName, documentId) {
  try {
    const docRef = doc(db, collectionName, documentId);
    await deleteDoc(docRef);

    return true;
  } catch (error) {
    console.error(`Error deleting document from ${collectionName}:`, error);
    throw error;
  }
}

// User operations
export async function getUserProfile(userId) {
  return getDocument(COLLECTIONS.USERS, userId);
}

export async function updateUserProfile(userId, data) {
  return updateDocument(COLLECTIONS.USERS, userId, data);
}

// Paper operations
export async function getUserPapers(userId) {
  return getDocuments(COLLECTIONS.PAPERS, [
    where('uploadedBy', '==', userId),
    orderBy('createdAt', 'desc')
  ]);
}

export async function getPapersBySubject(subjectId) {
  return getDocuments(COLLECTIONS.PAPERS, [
    where('subjectId', '==', subjectId),
    orderBy('year', 'desc')
  ]);
}

// Question operations
export async function getQuestionsByPaper(paperId) {
  return getDocuments(COLLECTIONS.QUESTIONS, [
    where('paperId', '==', paperId),
    orderBy('questionNumber')
  ]);
}

export async function getQuestionsByTopic(subjectId, topic) {
  return getDocuments(COLLECTIONS.QUESTIONS, [
    where('subjectId', '==', subjectId),
    where('topic', '==', topic)
  ]);
}

// Prediction operations
export async function getPredictions(subjectId, userId) {
  const constraints = [
    where('subjectId', '==', subjectId),
    orderBy('generatedAt', 'desc'),
    limit(1)
  ];

  if (userId) {
    constraints.splice(1, 0, where('userId', '==', userId));
  }

  const results = await getDocuments(COLLECTIONS.PREDICTIONS, constraints);
  return results[0] || null;
}

// Study Plan operations
export async function getUserStudyPlan(userId) {
  const plans = await getDocuments(COLLECTIONS.STUDY_PLANS, [
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(1)
  ]);

  return plans[0] || null;
}

// Practice Session operations
export async function getUserPracticeSessions(userId, subjectId = null) {
  const constraints = [
    where('userId', '==', userId),
    orderBy('startedAt', 'desc'),
    limit(20)
  ];

  if (subjectId) {
    constraints.splice(1, 0, where('subjectId', '==', subjectId));
  }

  return getDocuments(COLLECTIONS.PRACTICE_SESSIONS, constraints);
}

// User Progress operations
export async function getUserProgress(userId, subjectId) {
  const progressId = `progress_${userId}_${subjectId}`;
  return getDocument(COLLECTIONS.USER_PROGRESS, progressId);
}

// Chat operations
export async function getUserConversations(userId) {
  return getDocuments(COLLECTIONS.CHAT_CONVERSATIONS, [
    where('userId', '==', userId),
    orderBy('lastMessageAt', 'desc')
  ]);
}

// Collaboration Room operations
export async function getPublicRooms(university = null) {
  const constraints = [
    where('settings.isPublic', '==', true),
    orderBy('createdAt', 'desc'),
    limit(20)
  ];

  if (university) {
    constraints.splice(1, 0, where('settings.university', '==', university));
  }

  return getDocuments(COLLECTIONS.COLLABORATION_ROOMS, constraints);
}

// Formula operations
export async function getFormulasBySubject(subjectId) {
  return getDocuments(COLLECTIONS.FORMULAS, [
    where('subjectId', '==', subjectId),
    orderBy('unit'),
    orderBy('topic')
  ]);
}

// Export Timestamp for use in components
export { Timestamp, serverTimestamp };

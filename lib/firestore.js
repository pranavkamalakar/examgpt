import { supabase } from './supabase';

// Mock Firestore query constraints for compatibility
export function where(field, op, value) {
  return { type: 'where', field, op, value };
}

export function orderBy(field, direction = 'asc') {
  return { type: 'orderBy', field, direction };
}

export function limit(value) {
  return { type: 'limit', value };
}

// Mock Timestamp and serverTimestamp for compatibility
export const serverTimestamp = () => new Date().toISOString();
export const Timestamp = {
  now: () => ({
    toDate: () => new Date(),
    toISOString: () => new Date().toISOString()
  }),
  fromDate: (date) => ({
    toDate: () => date,
    toISOString: () => date.toISOString()
  })
};

// Collection/Table names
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
    const { data, error } = await supabase
      .from(collectionName)
      .select('*')
      .eq('id', documentId)
      .maybeSingle();

    if (error) {
      if (error.code === 'PGRST205' || error.message?.includes('schema cache')) {
        console.warn(`Table public.${collectionName} missing in Supabase schema cache. Returning null.`);
        return null;
      }
      throw error;
    }
    return data;
  } catch (error) {
    if (error.code === 'PGRST205' || error.message?.includes('schema cache')) {
      return null;
    }
    console.error(`Error getting document from ${collectionName}:`, error);
    return null;
  }
}

// Helper: Get multiple documents with query
export async function getDocuments(collectionName, constraints = []) {
  try {
    let queryBuilder = supabase.from(collectionName).select('*');

    for (const c of constraints) {
      if (c.type === 'where') {
        const field = c.field;
        if (c.op === '==') {
          queryBuilder = queryBuilder.eq(field, c.value);
        } else if (c.op === '>') {
          queryBuilder = queryBuilder.gt(field, c.value);
        } else if (c.op === '<') {
          queryBuilder = queryBuilder.lt(field, c.value);
        } else if (c.op === '>=') {
          queryBuilder = queryBuilder.gte(field, c.value);
        } else if (c.op === '<=') {
          queryBuilder = queryBuilder.lte(field, c.value);
        }
      } else if (c.type === 'orderBy') {
        queryBuilder = queryBuilder.order(c.field, { ascending: c.direction === 'asc' });
      } else if (c.type === 'limit') {
        queryBuilder = queryBuilder.limit(c.value);
      }
    }

    const { data, error } = await queryBuilder;
    if (error) {
      if (error.code === 'PGRST205' || error.message?.includes('schema cache')) {
        console.warn(`Table public.${collectionName} missing in Supabase schema cache. Returning empty array.`);
        return [];
      }
      throw error;
    }

    return data || [];
  } catch (error) {
    if (error.code === 'PGRST205' || error.message?.includes('schema cache')) {
      return [];
    }
    console.error(`Error getting documents from ${collectionName}:`, error);
    return [];
  }
}

// Helper: Create document with auto-retry for missing PostgREST columns (PGRST204)
export async function createDocument(collectionName, documentId, data) {
  const now = new Date().toISOString();
  let payload = {
    id: documentId,
    ...data,
    createdAt: data.createdAt || now,
    updatedAt: now
  };

  let attempts = 0;
  while (attempts < 10) {
    attempts++;
    try {
      const { error } = await supabase
        .from(collectionName)
        .upsert(payload);

      if (!error) return documentId;

      // Handle PGRST204: Missing column in schema cache
      if (error.code === 'PGRST204' || error.message?.includes('schema cache')) {
        const match = error.message?.match(/Could not find the '([^']+)' column/);
        if (match && match[1]) {
          const missingCol = match[1];
          delete payload[missingCol];
          continue; // Retry upsert without the missing column
        }
      }

      // Handle PostgreSQL 23503: Foreign Key constraint violation
      if (error.code === '23503' || error.message?.includes('violates foreign key constraint')) {
        const targetUserId = payload.uploadedBy || payload.userId || payload.user_id || payload.uploaded_by;
        if (targetUserId) {
          try {
            await supabase.from('users').upsert({
              id: targetUserId,
              email: 'user@example.com',
              name: 'User',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            });
          } catch (userErr) {
            // If user stub creation fails, strip FK fields to satisfy database
            delete payload.uploadedBy;
            delete payload.uploaded_by;
            delete payload.userId;
            delete payload.user_id;
          }
          continue; // Retry upsert
        }
      }

      throw error;
    } catch (error) {
      if (attempts >= 10) {
        console.warn(`Database write notice for ${collectionName}:`, error.message);
        return documentId;
      }
    }
  }

  return documentId;
}

// Helper: Update document with auto-retry for missing PostgREST columns (PGRST204)
export async function updateDocument(collectionName, documentId, data) {
  let payload = {
    ...data,
    updatedAt: new Date().toISOString()
  };

  let attempts = 0;
  while (attempts < 10) {
    attempts++;
    try {
      const { error } = await supabase
        .from(collectionName)
        .update(payload)
        .eq('id', documentId);

      if (!error) return true;

      if (error.code === 'PGRST204' || error.message?.includes('schema cache')) {
        const match = error.message?.match(/Could not find the '([^']+)' column/);
        if (match && match[1]) {
          const missingCol = match[1];
          console.warn(`Column '${missingCol}' does not exist on table '${collectionName}'. Removing from update.`);
          delete payload[missingCol];
          continue;
        }
      }

      throw error;
    } catch (error) {
      if (attempts >= 10) {
        console.error(`Failed to update document in ${collectionName} after ${attempts} attempts:`, error);
        throw error;
      }
    }
  }

  return true;
}

// Helper: Delete document
export async function deleteDocument(collectionName, documentId) {
  try {
    const { error } = await supabase
      .from(collectionName)
      .delete()
      .eq('id', documentId);

    if (error) throw error;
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

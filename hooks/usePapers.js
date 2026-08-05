'use client';

import { useState, useEffect } from 'react';
import {
  getUserPapers,
  createDocument,
  getDocument,
  updateDocument,
  deleteDocument,
  getDocuments,
  where,
  orderBy,
  COLLECTIONS
} from '@/lib/firestore';
import { uploadFile, deleteFile as removeFile } from '@/lib/storage';
import { useAuth } from './useAuth';

export function usePapers() {
  const { user } = useAuth();
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const userId = user?.uid || user?.id;

  const fetchPapers = async () => {
    if (!userId) {
      setPapers([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await getUserPapers(userId);
      setPapers(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPapers();
  }, [userId]);

  const uploadPaper = async (file, metadata = {}) => {
    try {
      const effectiveUserId = userId || 'guest_user';

      // Ensure user row exists in users table to satisfy papers_uploadedBy_fkey foreign key constraint
      try {
        await createDocument(COLLECTIONS.USERS, effectiveUserId, {
          id: effectiveUserId,
          email: user?.email || 'guest@example.com',
          name: user?.displayName || 'Guest User',
        });
      } catch (userErr) {
        // Continue if user already exists
      }

      setUploadProgress(10);

      const filePath = `papers/${effectiveUserId}/${Date.now()}_${file.name}`;
      const uploadRes = await uploadFile(file, filePath);

      setUploadProgress(60);

      const paperId = `paper_${Date.now()}`;
      const paperData = {
        userId: effectiveUserId,
        uploadedBy: effectiveUserId,
        fileName: file.name,
        fileUrl: uploadRes.url || '',
        filePath: uploadRes.path || filePath,
        fileSize: file.size,
        fileType: file.type,
        ...metadata,
        status: 'uploaded',
        processed: true
      };

      await createDocument(COLLECTIONS.PAPERS, paperId, paperData);

      setUploadProgress(100);
      await fetchPapers();

      return { id: paperId, ...paperData };
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setUploadProgress(0);
    }
  };

  const getPaper = async (paperId) => {
    try {
      setError(null);
      return await getDocument(COLLECTIONS.PAPERS, paperId);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updatePaper = async (paperId, updates) => {
    try {
      setError(null);
      await updateDocument(COLLECTIONS.PAPERS, paperId, updates);
      await fetchPapers();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const deletePaper = async (paperId) => {
    try {
      setError(null);
      const paper = await getPaper(paperId);

      if (paper && paper.filePath) {
        await removeFile(paper.filePath);
      }

      await deleteDocument(COLLECTIONS.PAPERS, paperId);
      await fetchPapers();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const getPapersBySubject = async (subject) => {
    try {
      setError(null);
      if (!userId) throw new Error('No user logged in');

      return await getDocuments(COLLECTIONS.PAPERS, [
        where('uploadedBy', '==', userId),
        where('subjectId', '==', subject),
        orderBy('createdAt', 'desc')
      ]);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const getPapersByYear = async (year) => {
    try {
      setError(null);
      if (!userId) throw new Error('No user logged in');

      return await getDocuments(COLLECTIONS.PAPERS, [
        where('uploadedBy', '==', userId),
        where('year', '==', year),
        orderBy('createdAt', 'desc')
      ]);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  return {
    papers,
    loading,
    error,
    uploadProgress,
    uploadPaper,
    getPaper,
    updatePaper,
    deletePaper,
    getPapersBySubject,
    getPapersByYear,
  };
}

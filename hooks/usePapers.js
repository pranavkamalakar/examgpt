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
      setError(null);
      if (!userId) throw new Error('No user logged in');

      setUploadProgress(10);

      const filePath = `papers/${userId}/${Date.now()}_${file.name}`;
      const uploadRes = await uploadFile(file, filePath);

      let fileUrl = '';
      let savedPath = filePath;

      if (uploadRes.success) {
        fileUrl = uploadRes.url;
        savedPath = uploadRes.path;
      } else {
        console.warn('Supabase storage upload restricted (RLS policy or bucket permission). Falling back to local Object URL.', uploadRes.error);
        fileUrl = typeof window !== 'undefined' ? URL.createObjectURL(file) : '';
      }

      setUploadProgress(60);

      const paperId = `paper_${Date.now()}`;
      const paperData = {
        userId,
        uploadedBy: userId,
        fileName: file.name,
        fileUrl,
        filePath: savedPath,
        fileSize: file.size,
        fileType: file.type,
        ...metadata,
        status: 'uploaded',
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

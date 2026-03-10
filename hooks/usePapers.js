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
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '@/lib/firebase';
import { useAuth } from './useAuth';

export function usePapers() {
  const { user } = useAuth();
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    if (!user) {
      setPapers([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const papersRef = collection(db, 'papers');
    const q = query(
      papersRef,
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const papersData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setPapers(papersData);
        setLoading(false);
      },
      (error) => {
        setError(error.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  const uploadPaper = async (file, metadata = {}) => {
    try {
      setError(null);
      if (!user) throw new Error('No user logged in');

      setUploadProgress(0);

      // Upload file to Firebase Storage
      const fileRef = ref(storage, `papers/${user.uid}/${Date.now()}_${file.name}`);
      const uploadResult = await uploadBytes(fileRef, file);
      const downloadURL = await getDownloadURL(uploadResult.ref);

      setUploadProgress(50);

      // Create paper document in Firestore
      const paperData = {
        userId: user.uid,
        fileName: file.name,
        fileUrl: downloadURL,
        filePath: uploadResult.ref.fullPath,
        fileSize: file.size,
        fileType: file.type,
        ...metadata,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'uploaded',
      };

      const papersRef = collection(db, 'papers');
      const docRef = await addDoc(papersRef, paperData);

      setUploadProgress(100);

      return { id: docRef.id, ...paperData };
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setUploadProgress(0);
    }
  };

  const getPaper = async (paperId) => {
    try {
      setError(null);
      const paperRef = doc(db, 'papers', paperId);
      const paperDoc = await getDoc(paperRef);

      if (paperDoc.exists()) {
        return { id: paperDoc.id, ...paperDoc.data() };
      }
      return null;
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const updatePaper = async (paperId, updates) => {
    try {
      setError(null);
      const paperRef = doc(db, 'papers', paperId);
      await updateDoc(paperRef, {
        ...updates,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const deletePaper = async (paperId) => {
    try {
      setError(null);
      const paper = await getPaper(paperId);

      if (paper && paper.filePath) {
        // Delete file from storage
        const fileRef = ref(storage, paper.filePath);
        await deleteObject(fileRef);
      }

      // Delete document from Firestore
      const paperRef = doc(db, 'papers', paperId);
      await deleteDoc(paperRef);
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const getPapersBySubject = async (subject) => {
    try {
      setError(null);
      if (!user) throw new Error('No user logged in');

      const papersRef = collection(db, 'papers');
      const q = query(
        papersRef,
        where('userId', '==', user.uid),
        where('subject', '==', subject),
        orderBy('createdAt', 'desc')
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const getPapersByYear = async (year) => {
    try {
      setError(null);
      if (!user) throw new Error('No user logged in');

      const papersRef = collection(db, 'papers');
      const q = query(
        papersRef,
        where('userId', '==', user.uid),
        where('year', '==', year),
        orderBy('createdAt', 'desc')
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      setError(error.message);
      throw error;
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

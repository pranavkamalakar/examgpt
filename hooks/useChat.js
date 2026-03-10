'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from './useAuth';

export function useChat(conversationId = null) {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [currentConversation, setCurrentConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  // Load conversations
  useEffect(() => {
    if (!user) {
      setConversations([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const conversationsRef = collection(db, 'conversations');
    const q = query(
      conversationsRef,
      where('userId', '==', user.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const conversationsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setConversations(conversationsData);
        setLoading(false);
      },
      (error) => {
        setError(error.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  // Load messages for current conversation
  useEffect(() => {
    if (!conversationId) {
      setMessages([]);
      setCurrentConversation(null);
      return;
    }

    const messagesRef = collection(db, 'conversations', conversationId, 'messages');
    const q = query(messagesRef, orderBy('createdAt', 'asc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const messagesData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setMessages(messagesData);
      },
      (error) => {
        setError(error.message);
      }
    );

    // Load conversation details
    getConversation(conversationId).then((conv) => {
      setCurrentConversation(conv);
    });

    return unsubscribe;
  }, [conversationId]);

  const createConversation = async (title, context = {}) => {
    try {
      setError(null);
      if (!user) throw new Error('No user logged in');

      const conversationsRef = collection(db, 'conversations');
      const data = {
        userId: user.uid,
        title,
        context,
        messageCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const docRef = await addDoc(conversationsRef, data);
      return { id: docRef.id, ...data };
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const getConversation = async (conversationId) => {
    try {
      setError(null);
      const conversationRef = doc(db, 'conversations', conversationId);
      const conversationDoc = await getDoc(conversationRef);

      if (conversationDoc.exists()) {
        return { id: conversationDoc.id, ...conversationDoc.data() };
      }
      return null;
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const sendMessage = async (conversationId, content, role = 'user') => {
    try {
      setError(null);
      setSending(true);
      if (!user) throw new Error('No user logged in');

      const messagesRef = collection(db, 'conversations', conversationId, 'messages');
      const messageData = {
        role,
        content,
        createdAt: new Date().toISOString(),
      };

      const docRef = await addDoc(messagesRef, messageData);

      // Update conversation
      const conversationRef = doc(db, 'conversations', conversationId);
      const conversation = await getDoc(conversationRef);
      if (conversation.exists()) {
        await updateDoc(conversationRef, {
          messageCount: (conversation.data().messageCount || 0) + 1,
          lastMessage: content,
          updatedAt: new Date().toISOString(),
        });
      }

      return { id: docRef.id, ...messageData };
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setSending(false);
    }
  };

  const sendMessageWithResponse = async (conversationId, userMessage, aiResponseCallback) => {
    try {
      setError(null);
      setSending(true);

      // Send user message
      await sendMessage(conversationId, userMessage, 'user');

      // Get AI response (callback should handle the AI API call)
      if (aiResponseCallback) {
        const aiResponse = await aiResponseCallback(userMessage, messages);

        // Send AI response
        await sendMessage(conversationId, aiResponse, 'assistant');

        return aiResponse;
      }
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setSending(false);
    }
  };

  const updateConversation = async (conversationId, updates) => {
    try {
      setError(null);
      const conversationRef = doc(db, 'conversations', conversationId);
      await updateDoc(conversationRef, {
        ...updates,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const deleteConversation = async (conversationId) => {
    try {
      setError(null);

      // Delete all messages first
      const messagesRef = collection(db, 'conversations', conversationId, 'messages');
      const messagesSnapshot = await getDocs(messagesRef);

      const deletePromises = messagesSnapshot.docs.map((doc) => {
        return deleteDoc(doc.ref);
      });

      await Promise.all(deletePromises);

      // Delete conversation
      const conversationRef = doc(db, 'conversations', conversationId);
      await deleteDoc(conversationRef);
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const clearMessages = async (conversationId) => {
    try {
      setError(null);
      const messagesRef = collection(db, 'conversations', conversationId, 'messages');
      const messagesSnapshot = await getDocs(messagesRef);

      const deletePromises = messagesSnapshot.docs.map((doc) => {
        return deleteDoc(doc.ref);
      });

      await Promise.all(deletePromises);

      // Update conversation
      await updateConversation(conversationId, {
        messageCount: 0,
        lastMessage: null,
      });
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const getRecentConversations = async (limitCount = 10) => {
    try {
      setError(null);
      if (!user) throw new Error('No user logged in');

      const conversationsRef = collection(db, 'conversations');
      const q = query(
        conversationsRef,
        where('userId', '==', user.uid),
        orderBy('updatedAt', 'desc'),
        limit(limitCount)
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  const searchConversations = async (searchTerm) => {
    try {
      setError(null);
      if (!user) throw new Error('No user logged in');

      const conversationsRef = collection(db, 'conversations');
      const q = query(
        conversationsRef,
        where('userId', '==', user.uid),
        orderBy('updatedAt', 'desc')
      );

      const snapshot = await getDocs(q);
      const allConversations = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      // Filter by search term
      return allConversations.filter(
        (conv) =>
          conv.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          conv.lastMessage?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    } catch (error) {
      setError(error.message);
      throw error;
    }
  };

  return {
    conversations,
    messages,
    currentConversation,
    loading,
    error,
    sending,
    createConversation,
    getConversation,
    sendMessage,
    sendMessageWithResponse,
    updateConversation,
    deleteConversation,
    clearMessages,
    getRecentConversations,
    searchConversations,
  };
}

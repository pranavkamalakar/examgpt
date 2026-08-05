'use client';

import { useState, useEffect } from 'react';
import {
  getUserConversations as fetchUserConversations,
  getDocuments,
  getDocument,
  createDocument,
  updateDocument,
  deleteDocument,
  where,
  orderBy,
  limit,
  COLLECTIONS
} from '@/lib/firestore';
import { useAuth } from './useAuth';

export function useChat(conversationId = null) {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [currentConversation, setCurrentConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  const userId = user?.uid || user?.id;

  const loadConversations = async () => {
    if (!userId) {
      setConversations([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await fetchUserConversations(userId);
      setConversations(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConversations();
  }, [userId]);

  const loadMessages = async () => {
    if (!conversationId) {
      setMessages([]);
      setCurrentConversation(null);
      return;
    }

    try {
      const conv = await getDocument(COLLECTIONS.CHAT_CONVERSATIONS, conversationId);
      setCurrentConversation(conv);
      setMessages(conv?.messages || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadMessages();
  }, [conversationId]);

  const createConversation = async (title, context = {}) => {
    try {
      setError(null);
      if (!userId) throw new Error('No user logged in');

      const convId = `conv_${Date.now()}`;
      const data = {
        userId,
        title,
        context,
        messages: [],
        messageCount: 0,
        lastMessageAt: new Date().toISOString()
      };

      await createDocument(COLLECTIONS.CHAT_CONVERSATIONS, convId, data);
      await loadConversations();
      return { id: convId, ...data };
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const getConversation = async (id) => {
    try {
      setError(null);
      return await getDocument(COLLECTIONS.CHAT_CONVERSATIONS, id);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const sendMessage = async (convId, content, role = 'user') => {
    try {
      setError(null);
      setSending(true);
      if (!userId) throw new Error('No user logged in');

      const conv = await getDocument(COLLECTIONS.CHAT_CONVERSATIONS, convId);
      const currentMsgs = conv?.messages || [];
      const newMsg = {
        id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        role,
        content,
        createdAt: new Date().toISOString(),
      };

      const updatedMsgs = [...currentMsgs, newMsg];
      await updateDocument(COLLECTIONS.CHAT_CONVERSATIONS, convId, {
        messages: updatedMsgs,
        messageCount: updatedMsgs.length,
        lastMessage: content,
        lastMessageAt: new Date().toISOString(),
      });

      setMessages(updatedMsgs);
      await loadConversations();
      return newMsg;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setSending(false);
    }
  };

  const sendMessageWithResponse = async (convId, userMessage, aiResponseCallback) => {
    try {
      setError(null);
      setSending(true);

      await sendMessage(convId, userMessage, 'user');

      if (aiResponseCallback) {
        const aiResponse = await aiResponseCallback(userMessage, messages);
        await sendMessage(convId, aiResponse, 'assistant');
        return aiResponse;
      }
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setSending(false);
    }
  };

  const updateConversation = async (convId, updates) => {
    try {
      setError(null);
      await updateDocument(COLLECTIONS.CHAT_CONVERSATIONS, convId, updates);
      await loadConversations();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const deleteConversation = async (convId) => {
    try {
      setError(null);
      await deleteDocument(COLLECTIONS.CHAT_CONVERSATIONS, convId);
      await loadConversations();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const clearMessages = async (convId) => {
    try {
      setError(null);
      await updateDocument(COLLECTIONS.CHAT_CONVERSATIONS, convId, {
        messages: [],
        messageCount: 0,
        lastMessage: null,
      });
      setMessages([]);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const getRecentConversations = async (limitCount = 10) => {
    try {
      setError(null);
      if (!userId) throw new Error('No user logged in');

      return await getDocuments(COLLECTIONS.CHAT_CONVERSATIONS, [
        where('userId', '==', userId),
        orderBy('lastMessageAt', 'desc'),
        limit(limitCount)
      ]);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const searchConversations = async (searchTerm) => {
    try {
      setError(null);
      if (!userId) throw new Error('No user logged in');

      const all = await fetchUserConversations(userId);
      return (all || []).filter(
        (conv) =>
          conv.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          conv.lastMessage?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    } catch (err) {
      setError(err.message);
      throw err;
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

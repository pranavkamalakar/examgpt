import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Chat Store
 * Manages chat conversations, messages, and AI interactions
 */
const useChatStore = create(
  persist(
    (set, get) => ({
      // State
      conversations: [],
      currentConversation: null,
      messages: [],
      isLoading: false,
      isSending: false,
      error: null,
      typingIndicator: false,
      chatContext: {
        paperId: null,
        analysisId: null,
        sessionId: null,
      },

      // Actions
      fetchConversations: async () => {
        set({ isLoading: true, error: null });
        try {
          // TODO: Replace with actual API call
          const response = await fetch('/api/chat/conversations');

          if (!response.ok) {
            throw new Error('Failed to fetch conversations');
          }

          const data = await response.json();

          set({
            conversations: data.conversations,
            isLoading: false,
          });
        } catch (error) {
          set({
            error: error.message,
            isLoading: false,
          });
        }
      },

      createConversation: async (title, context = {}) => {
        set({ isLoading: true, error: null });
        try {
          // TODO: Replace with actual API call
          const response = await fetch('/api/chat/conversations', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, context }),
          });

          if (!response.ok) {
            throw new Error('Failed to create conversation');
          }

          const data = await response.json();

          set((state) => ({
            conversations: [data, ...state.conversations],
            currentConversation: data,
            messages: [],
            chatContext: context,
            isLoading: false,
          }));

          return { success: true, conversation: data };
        } catch (error) {
          set({
            error: error.message,
            isLoading: false,
          });
          return { success: false, error: error.message };
        }
      },

      loadConversation: async (conversationId) => {
        set({ isLoading: true, error: null });
        try {
          // TODO: Replace with actual API call
          const response = await fetch(`/api/chat/conversations/${conversationId}`);

          if (!response.ok) {
            throw new Error('Failed to load conversation');
          }

          const data = await response.json();

          set({
            currentConversation: data.conversation,
            messages: data.messages,
            chatContext: data.conversation.context || {},
            isLoading: false,
          });
        } catch (error) {
          set({
            error: error.message,
            isLoading: false,
          });
        }
      },

      sendMessage: async (content, attachments = []) => {
        const { currentConversation } = get();
        if (!currentConversation) {
          set({ error: 'No active conversation' });
          return { success: false, error: 'No active conversation' };
        }

        const userMessage = {
          id: Date.now().toString(),
          role: 'user',
          content,
          attachments,
          timestamp: new Date().toISOString(),
        };

        set((state) => ({
          messages: [...state.messages, userMessage],
          isSending: true,
          typingIndicator: true,
          error: null,
        }));

        try {
          // TODO: Replace with actual API call
          const response = await fetch(`/api/chat/conversations/${currentConversation.id}/messages`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              content,
              attachments,
              context: get().chatContext,
            }),
          });

          if (!response.ok) {
            throw new Error('Failed to send message');
          }

          const data = await response.json();

          set((state) => ({
            messages: [...state.messages, data.aiMessage],
            isSending: false,
            typingIndicator: false,
          }));

          return { success: true, message: data.aiMessage };
        } catch (error) {
          set({
            error: error.message,
            isSending: false,
            typingIndicator: false,
          });
          return { success: false, error: error.message };
        }
      },

      deleteMessage: async (messageId) => {
        const { currentConversation } = get();
        if (!currentConversation) return;

        try {
          // TODO: Replace with actual API call
          await fetch(`/api/chat/conversations/${currentConversation.id}/messages/${messageId}`, {
            method: 'DELETE',
          });

          set((state) => ({
            messages: state.messages.filter((msg) => msg.id !== messageId),
          }));

          return { success: true };
        } catch (error) {
          set({ error: error.message });
          return { success: false, error: error.message };
        }
      },

      deleteConversation: async (conversationId) => {
        try {
          // TODO: Replace with actual API call
          await fetch(`/api/chat/conversations/${conversationId}`, {
            method: 'DELETE',
          });

          set((state) => ({
            conversations: state.conversations.filter((conv) => conv.id !== conversationId),
            currentConversation: state.currentConversation?.id === conversationId ? null : state.currentConversation,
            messages: state.currentConversation?.id === conversationId ? [] : state.messages,
          }));

          return { success: true };
        } catch (error) {
          set({ error: error.message });
          return { success: false, error: error.message };
        }
      },

      updateConversationTitle: async (conversationId, title) => {
        try {
          // TODO: Replace with actual API call
          const response = await fetch(`/api/chat/conversations/${conversationId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title }),
          });

          if (!response.ok) {
            throw new Error('Failed to update conversation');
          }

          const data = await response.json();

          set((state) => ({
            conversations: state.conversations.map((conv) =>
              conv.id === conversationId ? { ...conv, title } : conv
            ),
            currentConversation: state.currentConversation?.id === conversationId
              ? { ...state.currentConversation, title }
              : state.currentConversation,
          }));

          return { success: true };
        } catch (error) {
          set({ error: error.message });
          return { success: false, error: error.message };
        }
      },

      setChatContext: (context) => {
        set((state) => ({
          chatContext: { ...state.chatContext, ...context },
        }));
      },

      clearChatContext: () => {
        set({
          chatContext: {
            paperId: null,
            analysisId: null,
            sessionId: null,
          },
        });
      },

      clearCurrentConversation: () => {
        set({
          currentConversation: null,
          messages: [],
          chatContext: {
            paperId: null,
            analysisId: null,
            sessionId: null,
          },
        });
      },

      clearError: () => {
        set({ error: null });
      },

      // Utility action to add typing indicator
      setTypingIndicator: (isTyping) => {
        set({ typingIndicator: isTyping });
      },
    }),
    {
      name: 'chat-storage',
      partialize: (state) => ({
        conversations: state.conversations,
        currentConversation: state.currentConversation,
      }),
    }
  )
);

export default useChatStore;

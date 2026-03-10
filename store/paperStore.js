import { create } from 'zustand';

/**
 * Paper Store
 * Manages exam papers, uploads, and related state
 */
const usePaperStore = create((set, get) => ({
  // State
  papers: [],
  currentPaper: null,
  isLoading: false,
  isUploading: false,
  error: null,
  filters: {
    subject: null,
    year: null,
    examType: null,
    searchQuery: '',
  },
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  },

  // Actions
  fetchPapers: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const { filters, pagination } = get();
      const queryParams = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
        ...params,
      });

      // TODO: Replace with actual API call
      const response = await fetch(`/api/papers?${queryParams}`);

      if (!response.ok) {
        throw new Error('Failed to fetch papers');
      }

      const data = await response.json();

      set({
        papers: data.papers,
        pagination: {
          ...get().pagination,
          total: data.total,
          totalPages: data.totalPages,
        },
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error.message,
        isLoading: false,
      });
    }
  },

  fetchPaperById: async (paperId) => {
    set({ isLoading: true, error: null });
    try {
      // TODO: Replace with actual API call
      const response = await fetch(`/api/papers/${paperId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch paper');
      }

      const data = await response.json();

      set({
        currentPaper: data,
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error.message,
        isLoading: false,
      });
    }
  },

  uploadPaper: async (formData) => {
    set({ isUploading: true, error: null });
    try {
      // TODO: Replace with actual API call
      const response = await fetch('/api/papers/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to upload paper');
      }

      const data = await response.json();

      set((state) => ({
        papers: [data, ...state.papers],
        isUploading: false,
      }));

      return { success: true, paper: data };
    } catch (error) {
      set({
        error: error.message,
        isUploading: false,
      });
      return { success: false, error: error.message };
    }
  },

  deletePaper: async (paperId) => {
    set({ isLoading: true, error: null });
    try {
      // TODO: Replace with actual API call
      const response = await fetch(`/api/papers/${paperId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete paper');
      }

      set((state) => ({
        papers: state.papers.filter((paper) => paper.id !== paperId),
        currentPaper: state.currentPaper?.id === paperId ? null : state.currentPaper,
        isLoading: false,
      }));

      return { success: true };
    } catch (error) {
      set({
        error: error.message,
        isLoading: false,
      });
      return { success: false, error: error.message };
    }
  },

  setCurrentPaper: (paper) => {
    set({ currentPaper: paper });
  },

  updateFilters: (newFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
      pagination: { ...state.pagination, page: 1 }, // Reset to first page
    }));
  },

  clearFilters: () => {
    set({
      filters: {
        subject: null,
        year: null,
        examType: null,
        searchQuery: '',
      },
      pagination: { ...get().pagination, page: 1 },
    });
  },

  setPage: (page) => {
    set((state) => ({
      pagination: { ...state.pagination, page },
    }));
  },

  clearError: () => {
    set({ error: null });
  },

  clearCurrentPaper: () => {
    set({ currentPaper: null });
  },
}));

export default usePaperStore;

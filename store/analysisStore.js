import { create } from 'zustand';

/**
 * Analysis Store
 * Manages paper analysis data, insights, and filters
 */
const useAnalysisStore = create((set, get) => ({
  // State
  analyses: [],
  currentAnalysis: null,
  isLoading: false,
  isAnalyzing: false,
  error: null,
  filters: {
    paperId: null,
    analysisType: null,
    dateRange: {
      start: null,
      end: null,
    },
  },
  insights: {
    topicDistribution: [],
    difficultyBreakdown: {},
    questionTypes: [],
    trends: [],
  },
  comparisonData: null,

  // Actions
  fetchAnalyses: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const { filters } = get();
      const queryParams = new URLSearchParams({
        ...filters,
        ...params,
      });

      // TODO: Replace with actual API call
      const response = await fetch(`/api/analyses?${queryParams}`);

      if (!response.ok) {
        throw new Error('Failed to fetch analyses');
      }

      const data = await response.json();

      set({
        analyses: data.analyses,
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error.message,
        isLoading: false,
      });
    }
  },

  fetchAnalysisById: async (analysisId) => {
    set({ isLoading: true, error: null });
    try {
      // TODO: Replace with actual API call
      const response = await fetch(`/api/analyses/${analysisId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch analysis');
      }

      const data = await response.json();

      set({
        currentAnalysis: data,
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error.message,
        isLoading: false,
      });
    }
  },

  analyzePaper: async (paperId, options = {}) => {
    set({ isAnalyzing: true, error: null });
    try {
      // TODO: Replace with actual API call
      const response = await fetch('/api/analyses/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paperId, ...options }),
      });

      if (!response.ok) {
        throw new Error('Failed to analyze paper');
      }

      const data = await response.json();

      set((state) => ({
        analyses: [data, ...state.analyses],
        currentAnalysis: data,
        isAnalyzing: false,
      }));

      return { success: true, analysis: data };
    } catch (error) {
      set({
        error: error.message,
        isAnalyzing: false,
      });
      return { success: false, error: error.message };
    }
  },

  fetchInsights: async (paperId) => {
    set({ isLoading: true, error: null });
    try {
      // TODO: Replace with actual API call
      const response = await fetch(`/api/analyses/insights/${paperId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch insights');
      }

      const data = await response.json();

      set({
        insights: data,
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error.message,
        isLoading: false,
      });
    }
  },

  compareAnalyses: async (analysisIds) => {
    set({ isLoading: true, error: null });
    try {
      // TODO: Replace with actual API call
      const response = await fetch('/api/analyses/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ analysisIds }),
      });

      if (!response.ok) {
        throw new Error('Failed to compare analyses');
      }

      const data = await response.json();

      set({
        comparisonData: data,
        isLoading: false,
      });

      return { success: true, comparison: data };
    } catch (error) {
      set({
        error: error.message,
        isLoading: false,
      });
      return { success: false, error: error.message };
    }
  },

  setCurrentAnalysis: (analysis) => {
    set({ currentAnalysis: analysis });
  },

  updateFilters: (newFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    }));
  },

  clearFilters: () => {
    set({
      filters: {
        paperId: null,
        analysisType: null,
        dateRange: {
          start: null,
          end: null,
        },
      },
    });
  },

  deleteAnalysis: async (analysisId) => {
    set({ isLoading: true, error: null });
    try {
      // TODO: Replace with actual API call
      const response = await fetch(`/api/analyses/${analysisId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete analysis');
      }

      set((state) => ({
        analyses: state.analyses.filter((analysis) => analysis.id !== analysisId),
        currentAnalysis: state.currentAnalysis?.id === analysisId ? null : state.currentAnalysis,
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

  clearError: () => {
    set({ error: null });
  },

  clearCurrentAnalysis: () => {
    set({ currentAnalysis: null });
  },

  clearComparisonData: () => {
    set({ comparisonData: null });
  },
}));

export default useAnalysisStore;

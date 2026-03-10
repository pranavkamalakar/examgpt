/**
 * Central export file for all Zustand stores
 * Import stores from this file for cleaner imports
 *
 * Example usage:
 * import { useAuthStore, usePaperStore } from '@/store';
 */

export { default as useAuthStore } from './authStore';
export { default as usePaperStore } from './paperStore';
export { default as useAnalysisStore } from './analysisStore';
export { default as usePracticeStore } from './practiceStore';
export { default as useChatStore } from './chatStore';
export { default as useUIStore } from './uiStore';

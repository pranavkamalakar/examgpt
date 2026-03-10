// App Constants

export const APP_NAME = 'ExamGPT';
export const APP_TAGLINE = 'Your AI-powered exam strategist that turns previous years into predictions';

// Universities
export const UNIVERSITIES = [
  { id: 'sppu', name: 'Savitribai Phule Pune University (SPPU)' },
  { id: 'mumbai', name: 'Mumbai University' },
  { id: 'vtu', name: 'Visvesvaraya Technological University (VTU)' },
  { id: 'gtu', name: 'Gujarat Technological University (GTU)' },
  { id: 'anna', name: 'Anna University' },
  { id: 'other', name: 'Other' }
];

// Academic Years
export const ACADEMIC_YEARS = ['FE', 'SE', 'TE', 'BE'];

// Semesters
export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

// Exam Months
export const EXAM_MONTHS = ['January', 'May', 'June', 'November', 'December'];

// Exam Types
export const EXAM_TYPES = ['Regular', 'Supplementary', 'ATKT'];

// Question Types
export const QUESTION_TYPES = [
  'Theory',
  'Numerical',
  'Derivation',
  'Diagram',
  'MCQ',
  'Short Note',
  'Code',
  'Proof'
];

// Difficulty Levels
export const DIFFICULTY_LEVELS = ['Easy', 'Medium', 'Hard'];

// Bloom's Taxonomy Levels
export const BLOOMS_LEVELS = [
  'Remember',
  'Understand',
  'Apply',
  'Analyze',
  'Evaluate',
  'Create'
];

// Mark Options
export const MARK_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20];

// Confidence Levels
export const CONFIDENCE_LEVELS = {
  HIGH: { min: 0.7, max: 1.0, label: 'High', color: 'green' },
  MEDIUM: { min: 0.4, max: 0.7, label: 'Medium', color: 'yellow' },
  LOW: { min: 0, max: 0.4, label: 'Low', color: 'red' }
};

// Practice Session Types
export const PRACTICE_TYPES = {
  TOPIC: 'Topic Practice',
  MOCK_TEST: 'Mock Test',
  QUICK_REVISION: 'Quick Revision',
  WEAK_AREAS: 'Weak Areas Focus'
};

// Task Types for Study Planner
export const TASK_TYPES = ['Study', 'Revision', 'Practice', 'Mock Test', 'Break'];

// Task Priorities
export const TASK_PRIORITIES = ['High', 'Medium', 'Low'];

// Task Statuses
export const TASK_STATUSES = ['pending', 'in_progress', 'completed', 'skipped'];

// File Upload Settings
export const FILE_UPLOAD = {
  MAX_SIZE: 10 * 1024 * 1024, // 10MB
  ACCEPTED_TYPES: {
    'application/pdf': ['.pdf'],
    'image/png': ['.png'],
    'image/jpeg': ['.jpg', '.jpeg']
  }
};

// Pagination
export const ITEMS_PER_PAGE = 20;

// Chart Colors
export const CHART_COLORS = [
  '#6366F1', // Indigo
  '#EC4899', // Pink
  '#10B981', // Green
  '#F59E0B', // Amber
  '#3B82F6', // Blue
  '#8B5CF6', // Purple
  '#EF4444', // Red
  '#14B8A6', // Teal
  '#F97316', // Orange
  '#06B6D4'  // Cyan
];

// Error Messages
export const ERROR_MESSAGES = {
  UPLOAD_FAILED: 'Failed to upload file. Please try again.',
  EXTRACTION_FAILED: 'Failed to extract questions. Please check the file quality.',
  ANALYSIS_FAILED: 'Failed to analyze questions. Please try again.',
  PREDICTION_FAILED: 'Failed to generate predictions. Please try again.',
  EVALUATION_FAILED: 'Failed to evaluate answer. Please try again.',
  AUTH_FAILED: 'Authentication failed. Please try again.',
  NETWORK_ERROR: 'Network error. Please check your connection.'
};

// Success Messages
export const SUCCESS_MESSAGES = {
  UPLOAD_SUCCESS: 'Paper uploaded successfully!',
  EXTRACTION_SUCCESS: 'Questions extracted successfully!',
  PROFILE_UPDATED: 'Profile updated successfully!',
  PLAN_GENERATED: 'Study plan generated successfully!',
  TASK_COMPLETED: 'Task marked as completed!'
};

// Local Storage Keys
export const STORAGE_KEYS = {
  THEME: 'examgpt_theme',
  SIDEBAR_STATE: 'examgpt_sidebar',
  RECENT_SUBJECTS: 'examgpt_recent_subjects'
};

// Routes
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  DASHBOARD: '/dashboard',
  UPLOAD: '/upload',
  PAPERS: '/papers',
  ANALYSIS: '/analysis',
  PREDICTIONS: '/predictions',
  PRACTICE: '/practice',
  PLANNER: '/planner',
  FORMULAS: '/formulas',
  CHAT: '/chat',
  COLLABORATE: '/collaborate',
  PROFILE: '/profile'
};

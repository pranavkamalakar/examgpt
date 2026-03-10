import { z } from 'zod';

// User Schema
export const userSchema = z.object({
  email: z.string().email('Invalid email address'),
  displayName: z.string().min(2, 'Name must be at least 2 characters'),
  university: z.string().min(1, 'University is required'),
  college: z.string().optional(),
  branch: z.string().min(1, 'Branch is required'),
  year: z.enum(['FE', 'SE', 'TE', 'BE'], {
    errorMap: () => ({ message: 'Invalid year' })
  }),
  semester: z.number().min(1).max(8)
});

// Paper Upload Schema
export const paperUploadSchema = z.object({
  subjectId: z.string().min(1, 'Subject is required'),
  subjectName: z.string().min(1, 'Subject name is required'),
  university: z.string().min(1, 'University is required'),
  year: z.number().min(2000).max(2100, 'Invalid year'),
  month: z.string().min(1, 'Month is required'),
  examType: z.enum(['Regular', 'Supplementary', 'ATKT'])
});

// Question Schema
export const questionSchema = z.object({
  text: z.string().min(5, 'Question text is required'),
  questionNumber: z.string().min(1, 'Question number is required'),
  section: z.string().optional(),
  marks: z.number().min(1).max(100),
  unit: z.number().min(1).max(10).optional(),
  topic: z.string().optional(),
  subtopic: z.string().optional(),
  type: z.enum([
    'Theory',
    'Numerical',
    'Derivation',
    'Diagram',
    'MCQ',
    'Short Note',
    'Code',
    'Proof'
  ]).optional(),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']).optional()
});

// Practice Session Schema
export const practiceSessionSchema = z.object({
  type: z.enum(['Topic Practice', 'Mock Test', 'Quick Revision', 'Weak Areas Focus']),
  subjectId: z.string().min(1, 'Subject is required'),
  topics: z.array(z.string()).min(1, 'At least one topic is required'),
  difficulty: z.enum(['Easy', 'Medium', 'Hard', 'Mixed']),
  questionCount: z.number().min(1).max(100),
  timeLimit: z.number().min(0).optional()
});

// Study Plan Schema
export const studyPlanSchema = z.object({
  examSchedule: z.array(
    z.object({
      subjectId: z.string(),
      subjectName: z.string(),
      examDate: z.string(),
      examTime: z.string()
    })
  ).min(1, 'At least one exam is required'),
  hoursPerDay: z.number().min(1).max(16),
  startTime: z.string(),
  endTime: z.string(),
  includeRevision: z.boolean().default(true),
  includeMockTests: z.boolean().default(true)
});

// Chat Message Schema
export const chatMessageSchema = z.object({
  conversationId: z.string().optional(),
  message: z.string().min(1, 'Message cannot be empty'),
  context: z.object({
    type: z.enum(['subject', 'paper', 'question', 'general']),
    subjectId: z.string().optional(),
    paperId: z.string().optional(),
    questionId: z.string().optional()
  }).optional()
});

// Collaboration Room Schema
export const collaborationRoomSchema = z.object({
  name: z.string().min(3, 'Room name must be at least 3 characters'),
  description: z.string().optional(),
  subjects: z.array(z.string()).min(1, 'At least one subject is required'),
  university: z.string().min(1, 'University is required'),
  college: z.string().optional(),
  isPublic: z.boolean().default(true),
  maxMembers: z.number().min(2).max(50).default(20)
});

// Settings Schema
export const settingsSchema = z.object({
  darkMode: z.boolean().default(false),
  notifications: z.boolean().default(true),
  language: z.enum(['en', 'hi', 'mr']).default('en'),
  emailNotifications: z.boolean().default(true),
  practiceReminders: z.boolean().default(true)
});

// Answer Evaluation Schema
export const answerEvaluationSchema = z.object({
  sessionId: z.string().min(1),
  questionId: z.string().min(1),
  answer: z.string().min(1, 'Answer cannot be empty'),
  timeSpent: z.number().min(0)
});

// Task Update Schema
export const taskUpdateSchema = z.object({
  taskId: z.string().min(1),
  status: z.enum(['pending', 'in_progress', 'completed', 'skipped']),
  notes: z.string().optional()
});

// Helper function to validate data
export function validate(schema, data) {
  try {
    return {
      success: true,
      data: schema.parse(data),
      error: null
    };
  } catch (error) {
    return {
      success: false,
      data: null,
      error: error.errors
    };
  }
}

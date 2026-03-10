// Study Planner Engine - Generate optimized study schedules

import { daysBetween, formatDate } from './utils';

// Generate study plan
export function generateStudyPlan(examSchedule, userProgress, settings) {
  const {
    hoursPerDay = 8,
    startTime = '09:00',
    endTime = '21:00',
    includeRevision = true,
    includeMockTests = true
  } = settings;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Sort exams by date
  const sortedExams = [...examSchedule].sort((a, b) =>
    new Date(a.examDate) - new Date(b.examDate)
  );

  // Calculate days until first exam
  const firstExamDate = new Date(sortedExams[0].examDate);
  const daysAvailable = daysBetween(today, firstExamDate);

  // Allocate time per subject based on:
  // 1. Days until exam
  // 2. Subject difficulty/topics count
  // 3. User's current progress
  const subjectAllocation = allocateTimePerSubject(
    sortedExams,
    daysAvailable,
    hoursPerDay,
    userProgress
  );

  // Generate daily schedule
  const dailySchedule = generateDailySchedule(
    sortedExams,
    subjectAllocation,
    today,
    hoursPerDay,
    startTime,
    endTime,
    includeRevision,
    includeMockTests
  );

  return {
    planStartDate: formatDate(today),
    planEndDate: formatDate(sortedExams[sortedExams.length - 1].examDate),
    totalStudyDays: daysAvailable,
    examSchedule: sortedExams,
    subjectAllocation,
    dailySchedule,
    settings
  };
}

// Allocate time per subject
function allocateTimePerSubject(exams, totalDays, hoursPerDay, userProgress) {
  const totalHours = totalDays * hoursPerDay;
  const allocation = [];

  exams.forEach((exam, index) => {
    const daysUntilExam = index === 0 ? totalDays : daysBetween(new Date(exams[index - 1].examDate), new Date(exam.examDate));

    // Get user progress for this subject
    const progress = userProgress?.find(p => p.subjectId === exam.subjectId);
    const completionRate = progress?.completedTopics / progress?.totalTopics || 0;

    // Calculate priority (lower completion = higher priority)
    const priority = 1 - completionRate;

    // Base allocation
    const baseHours = daysUntilExam * hoursPerDay * 0.7; // 70% for main study
    const revisionHours = daysUntilExam * hoursPerDay * 0.2; // 20% for revision
    const mockTestHours = daysUntilExam * hoursPerDay * 0.1; // 10% for mock tests

    allocation.push({
      subjectId: exam.subjectId,
      subjectName: exam.subjectName,
      examDate: exam.examDate,
      daysAvailable: daysUntilExam,
      totalHours: Math.round(baseHours + revisionHours + mockTestHours),
      studyHours: Math.round(baseHours),
      revisionHours: Math.round(revisionHours),
      mockTestHours: Math.round(mockTestHours),
      priority,
      currentProgress: Math.round(completionRate * 100)
    });
  });

  return allocation;
}

// Generate daily schedule
function generateDailySchedule(
  exams,
  allocation,
  startDate,
  hoursPerDay,
  startTime,
  endTime,
  includeRevision,
  includeMockTests
) {
  const schedule = [];
  const currentDate = new Date(startDate);

  // Track which subjects need study and when
  const subjectTasks = {};
  allocation.forEach(alloc => {
    subjectTasks[alloc.subjectId] = {
      ...alloc,
      hoursScheduled: 0,
      revisionScheduled: 0,
      mockTestsScheduled: 0
    };
  });

  let dayNumber = 1;

  // Generate schedule until all exams are done
  const lastExamDate = new Date(exams[exams.length - 1].examDate);

  while (currentDate < lastExamDate) {
    const dateStr = formatDate(currentDate, 'short');
    const tasks = [];

    // Check if it's an exam day
    const examToday = exams.find(e =>
      formatDate(new Date(e.examDate), 'short') === dateStr
    );

    if (examToday) {
      tasks.push({
        id: `exam_${examToday.subjectId}_${dayNumber}`,
        type: 'Exam',
        subjectName: examToday.subjectName,
        startTime: examToday.examTime,
        priority: 'High',
        notes: 'Exam Day - All the best!'
      });

      schedule.push({
        date: formatDate(currentDate),
        dayNumber,
        isExamDay: true,
        daysUntilExam: 0,
        tasks
      });
    } else {
      // Find nearest upcoming exam
      const upcomingExam = exams.find(e =>
        new Date(e.examDate) > currentDate
      );

      const daysUntilExam = upcomingExam
        ? daysBetween(currentDate, new Date(upcomingExam.examDate))
        : 0;

      // Schedule tasks for the day
      const dayTasks = scheduleDayTasks(
        currentDate,
        upcomingExam,
        daysUntilExam,
        subjectTasks,
        hoursPerDay,
        startTime,
        endTime,
        includeRevision,
        includeMockTests
      );

      schedule.push({
        date: formatDate(currentDate),
        dayNumber,
        isExamDay: false,
        daysUntilExam,
        tasks: dayTasks,
        summary: {
          totalStudyTime: dayTasks
            .filter(t => t.type !== 'Break')
            .reduce((sum, t) => sum + t.estimatedTime, 0),
          subjects: [...new Set(dayTasks.map(t => t.subjectName))].filter(Boolean),
          focusAreas: dayTasks.map(t => t.topic).filter(Boolean)
        }
      });
    }

    currentDate.setDate(currentDate.getDate() + 1);
    dayNumber++;
  }

  return schedule;
}

// Schedule tasks for a single day
function scheduleDayTasks(
  date,
  upcomingExam,
  daysUntilExam,
  subjectTasks,
  hoursPerDay,
  startTime,
  endTime,
  includeRevision,
  includeMockTests
) {
  const tasks = [];
  let currentTime = startTime;
  let hoursScheduled = 0;

  // Priority: focus more on upcoming exam
  const focusSubject = upcomingExam ? subjectTasks[upcomingExam.subjectId] : null;

  // Morning session (high energy) - difficult topics
  if (focusSubject && hoursScheduled < hoursPerDay) {
    const morningHours = Math.min(3, hoursPerDay - hoursScheduled);

    tasks.push({
      id: `task_${date}_1`,
      subjectId: focusSubject.subjectId,
      subjectName: focusSubject.subjectName,
      topic: 'High-priority topics',
      unit: null,
      type: daysUntilExam <= 3 ? 'Revision' : 'Study',
      priority: 'High',
      estimatedTime: morningHours * 60,
      startTime: currentTime,
      endTime: addHours(currentTime, morningHours),
      status: 'pending',
      reason: `${daysUntilExam} days until ${focusSubject.subjectName} exam`
    });

    currentTime = addHours(currentTime, morningHours);
    hoursScheduled += morningHours;

    // Break
    tasks.push(createBreak(currentTime, 0.5));
    currentTime = addHours(currentTime, 0.5);
  }

  // Mid-day session
  if (hoursScheduled < hoursPerDay) {
    const middayHours = Math.min(2.5, hoursPerDay - hoursScheduled);

    tasks.push({
      id: `task_${date}_2`,
      subjectId: focusSubject?.subjectId,
      subjectName: focusSubject?.subjectName || 'Study',
      topic: 'Practice problems',
      type: 'Practice',
      priority: 'Medium',
      estimatedTime: middayHours * 60,
      startTime: currentTime,
      endTime: addHours(currentTime, middayHours),
      status: 'pending'
    });

    currentTime = addHours(currentTime, middayHours);
    hoursScheduled += middayHours;

    // Lunch break
    tasks.push(createBreak(currentTime, 1, 'Lunch'));
    currentTime = addHours(currentTime, 1);
  }

  // Afternoon session
  if (hoursScheduled < hoursPerDay && includeMockTests && daysUntilExam <= 5) {
    const afternoonHours = Math.min(2, hoursPerDay - hoursScheduled);

    tasks.push({
      id: `task_${date}_3`,
      type: 'Mock Test',
      subjectName: focusSubject?.subjectName,
      priority: 'High',
      estimatedTime: afternoonHours * 60,
      startTime: currentTime,
      endTime: addHours(currentTime, afternoonHours),
      status: 'pending',
      reason: 'Practice under exam conditions'
    });

    currentTime = addHours(currentTime, afternoonHours);
    hoursScheduled += afternoonHours;

    // Break
    tasks.push(createBreak(currentTime, 0.5));
    currentTime = addHours(currentTime, 0.5);
  }

  // Evening session - revision
  if (hoursScheduled < hoursPerDay && includeRevision) {
    const eveningHours = Math.min(2, hoursPerDay - hoursScheduled);

    tasks.push({
      id: `task_${date}_4`,
      type: 'Revision',
      subjectName: focusSubject?.subjectName,
      topic: 'Review difficult topics',
      priority: 'Medium',
      estimatedTime: eveningHours * 60,
      startTime: currentTime,
      endTime: addHours(currentTime, eveningHours),
      status: 'pending'
    });

    hoursScheduled += eveningHours;
  }

  return tasks;
}

// Helper: Create break task
function createBreak(startTime, hours, type = 'Break') {
  return {
    id: `break_${startTime}`,
    type,
    startTime,
    endTime: addHours(startTime, hours),
    estimatedTime: hours * 60,
    status: 'pending'
  };
}

// Helper: Add hours to time string
function addHours(timeStr, hours) {
  const [h, m] = timeStr.split(':').map(Number);
  const totalMinutes = h * 60 + m + hours * 60;
  const newHours = Math.floor(totalMinutes / 60) % 24;
  const newMinutes = totalMinutes % 60;

  return `${String(newHours).padStart(2, '0')}:${String(newMinutes).padStart(2, '0')}`;
}

// Calculate plan progress
export function calculatePlanProgress(dailySchedule) {
  const totalTasks = dailySchedule.reduce(
    (sum, day) => sum + day.tasks.filter(t => t.type !== 'Break').length,
    0
  );

  const completedTasks = dailySchedule.reduce(
    (sum, day) => sum + day.tasks.filter(t => t.status === 'completed').length,
    0
  );

  const skippedTasks = dailySchedule.reduce(
    (sum, day) => sum + day.tasks.filter(t => t.status === 'skipped').length,
    0
  );

  const completionPercentage = (completedTasks / totalTasks) * 100;

  return {
    totalTasks,
    completedTasks,
    skippedTasks,
    completionPercentage: Math.round(completionPercentage),
    onTrack: completionPercentage >= 70,
    behindByDays: completionPercentage < 70 ? Math.ceil((70 - completionPercentage) / 10) : 0
  };
}

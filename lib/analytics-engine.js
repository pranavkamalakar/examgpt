// Analytics Engine - Pattern detection and analysis algorithms

import { groupBy, sortBy, average } from './utils';

// Analyze topic frequency
export function analyzeTopicFrequency(questions) {
  const topicCounts = {};
  const topicMarks = {};

  questions.forEach(q => {
    const topic = q.topic || 'Unknown';

    topicCounts[topic] = (topicCounts[topic] || 0) + 1;
    topicMarks[topic] = (topicMarks[topic] || 0) + (q.marks || 0);
  });

  return Object.keys(topicCounts).map(topic => ({
    topic,
    count: topicCounts[topic],
    totalMarks: topicMarks[topic],
    averageMarks: Math.round(topicMarks[topic] / topicCounts[topic])
  })).sort((a, b) => b.count - a.count);
}

// Analyze marks distribution
export function analyzeMarksDistribution(questions) {
  const distribution = {};

  questions.forEach(q => {
    const marks = q.marks || 0;
    distribution[marks] = (distribution[marks] || 0) + 1;
  });

  return Object.keys(distribution)
    .map(marks => ({
      marks: parseInt(marks),
      count: distribution[marks]
    }))
    .sort((a, b) => a.marks - b.marks);
}

// Analyze question types
export function analyzeQuestionTypes(questions) {
  const types = {};

  questions.forEach(q => {
    const type = q.type || 'Unknown';
    types[type] = (types[type] || 0) + 1;
  });

  return Object.keys(types).map(type => ({
    type,
    count: types[type],
    percentage: Math.round((types[type] / questions.length) * 100)
  })).sort((a, b) => b.count - a.count);
}

// Analyze difficulty distribution
export function analyzeDifficulty(questions) {
  const difficulty = {
    Easy: 0,
    Medium: 0,
    Hard: 0,
    Unknown: 0
  };

  questions.forEach(q => {
    const level = q.difficulty || 'Unknown';
    difficulty[level] = (difficulty[level] || 0) + 1;
  });

  return Object.keys(difficulty).map(level => ({
    level,
    count: difficulty[level],
    percentage: Math.round((difficulty[level] / questions.length) * 100)
  }));
}

// Analyze yearly trends
export function analyzeYearlyTrends(questions) {
  const yearlyData = groupBy(
    questions.filter(q => q.year),
    'year'
  );

  return Object.keys(yearlyData)
    .map(year => ({
      year: parseInt(year),
      questionCount: yearlyData[year].length,
      totalMarks: yearlyData[year].reduce((sum, q) => sum + (q.marks || 0), 0),
      topics: [...new Set(yearlyData[year].map(q => q.topic))].filter(Boolean).length
    }))
    .sort((a, b) => a.year - b.year);
}

// Analyze unit-wise distribution
export function analyzeUnitDistribution(questions) {
  const units = {};

  questions.forEach(q => {
    const unit = q.unit || 0;
    if (!units[unit]) {
      units[unit] = {
        questionCount: 0,
        totalMarks: 0,
        topics: new Set()
      };
    }

    units[unit].questionCount++;
    units[unit].totalMarks += q.marks || 0;
    if (q.topic) units[unit].topics.add(q.topic);
  });

  return Object.keys(units)
    .filter(unit => unit !== '0')
    .map(unit => ({
      unit: parseInt(unit),
      questionCount: units[unit].questionCount,
      totalMarks: units[unit].totalMarks,
      topicCount: units[unit].topics.size,
      averageMarks: Math.round(units[unit].totalMarks / units[unit].questionCount)
    }))
    .sort((a, b) => a.unit - b.unit);
}

// Find repeated questions
export function findRepeatedQuestions(questions) {
  const questionMap = new Map();
  const repeated = [];

  questions.forEach(q => {
    // Simple similarity based on topic and marks
    const key = `${q.topic}-${q.marks}`;

    if (!questionMap.has(key)) {
      questionMap.set(key, []);
    }

    questionMap.get(key).push(q);
  });

  questionMap.forEach((group, key) => {
    if (group.length > 1) {
      repeated.push({
        topic: group[0].topic,
        marks: group[0].marks,
        count: group.length,
        questions: group,
        years: [...new Set(group.map(q => q.year))].sort()
      });
    }
  });

  return repeated.sort((a, b) => b.count - a.count);
}

// Calculate topic trends (increasing/decreasing frequency)
export function calculateTopicTrends(questions) {
  const topicsByYear = {};

  questions.forEach(q => {
    if (!q.topic || !q.year) return;

    if (!topicsByYear[q.topic]) {
      topicsByYear[q.topic] = {};
    }

    topicsByYear[q.topic][q.year] = (topicsByYear[q.topic][q.year] || 0) + 1;
  });

  return Object.keys(topicsByYear).map(topic => {
    const years = Object.keys(topicsByYear[topic])
      .map(Number)
      .sort();

    const counts = years.map(year => topicsByYear[topic][year]);

    // Simple trend: compare first half vs second half
    const midpoint = Math.floor(counts.length / 2);
    const firstHalf = average(counts.slice(0, midpoint));
    const secondHalf = average(counts.slice(midpoint));

    let trend = 'stable';
    if (secondHalf > firstHalf * 1.2) trend = 'increasing';
    if (secondHalf < firstHalf * 0.8) trend = 'decreasing';

    return {
      topic,
      trend,
      years,
      counts,
      totalAppearances: counts.reduce((sum, c) => sum + c, 0),
      lastAppeared: Math.max(...years)
    };
  }).sort((a, b) => b.totalAppearances - a.totalAppearances);
}

// Generate heatmap data (topic vs year)
export function generateHeatmapData(questions) {
  const data = {};
  const topics = new Set();
  const years = new Set();

  questions.forEach(q => {
    if (!q.topic || !q.year) return;

    topics.add(q.topic);
    years.add(q.year);

    const key = `${q.topic}-${q.year}`;
    data[key] = (data[key] || 0) + 1;
  });

  const sortedTopics = Array.from(topics).sort();
  const sortedYears = Array.from(years).sort();

  return {
    topics: sortedTopics,
    years: sortedYears,
    data: sortedTopics.map(topic =>
      sortedYears.map(year => {
        const key = `${topic}-${year}`;
        return data[key] || 0;
      })
    )
  };
}

// Calculate comprehensive analytics
export function calculateComprehensiveAnalytics(questions, papers) {
  return {
    overview: {
      totalQuestions: questions.length,
      totalPapers: papers?.length || 0,
      uniqueTopics: [...new Set(questions.map(q => q.topic).filter(Boolean))].length,
      yearsSpan: papers?.length > 0
        ? `${Math.min(...papers.map(p => p.year))} - ${Math.max(...papers.map(p => p.year))}`
        : 'N/A'
    },
    topicFrequency: analyzeTopicFrequency(questions),
    marksDistribution: analyzeMarksDistribution(questions),
    questionTypes: analyzeQuestionTypes(questions),
    difficultyLevels: analyzeDifficulty(questions),
    yearlyTrends: analyzeYearlyTrends(questions),
    unitDistribution: analyzeUnitDistribution(questions),
    repeatedQuestions: findRepeatedQuestions(questions),
    topicTrends: calculateTopicTrends(questions),
    heatmapData: generateHeatmapData(questions)
  };
}

// Prediction Engine - Generate exam predictions based on patterns

// Calculate topic probability
export function calculateTopicProbability(topic, questions, currentYear) {
  const topicQuestions = questions.filter(q => q.topic === topic);

  if (topicQuestions.length === 0) {
    return { topic, probability: 0, reason: 'Never appeared', status: 'Unknown' };
  }

  // Factors for probability calculation
  const frequency = topicQuestions.length / questions.length;
  const years = [...new Set(topicQuestions.map(q => q.year))].sort();
  const lastAsked = Math.max(...years);
  const yearsSinceAsked = currentYear - lastAsked;
  const averageMarks = topicQuestions.reduce((sum, q) => sum + (q.marks || 0), 0) / topicQuestions.length;

  // Calculate probability score
  let probability = 0;

  // Frequency factor (max 40%)
  probability += Math.min(frequency * 100, 40);

  // Recency factor (max 30%)
  if (yearsSinceAsked === 0) {
    probability += 10; // Asked very recently
  } else if (yearsSinceAsked === 1) {
    probability += 25; // Due for repeat
  } else if (yearsSinceAsked === 2) {
    probability += 30; // Highly due
  } else if (yearsSinceAsked >= 3) {
    probability += 30; // Very overdue
  }

  // Pattern detection (max 20%)
  const isConsistent = years.length >= 3;
  const hasAlternatePattern = checkAlternatePattern(years);
  const hasYearlyPattern = checkYearlyPattern(years);

  if (hasYearlyPattern) probability += 20;
  else if (hasAlternatePattern) probability += 15;
  else if (isConsistent) probability += 10;

  // Marks weightage (max 10%)
  if (averageMarks >= 10) probability += 10;
  else if (averageMarks >= 5) probability += 7;
  else probability += 5;

  // Normalize to 0-1
  probability = Math.min(probability / 100, 1);

  // Determine status
  let status = 'Regular';
  if (yearsSinceAsked >= 2) status = 'Due';
  if (yearsSinceAsked === 0) status = 'Recent';

  // Generate reason
  let reason = `Appeared ${topicQuestions.length} times in ${years.length} years. `;
  if (yearsSinceAsked >= 2) {
    reason += `Not asked since ${lastAsked}, very likely to appear.`;
  } else if (yearsSinceAsked === 1) {
    reason += `Last asked in ${lastAsked}, good chance of repeat.`;
  } else {
    reason += `Asked recently in ${lastAsked}.`;
  }

  return {
    topic,
    probability: Math.round(probability * 100) / 100,
    frequency: topicQuestions.length,
    lastAsked,
    yearsSinceAsked,
    expectedMarks: Math.round(averageMarks),
    status,
    reason,
    pattern: hasYearlyPattern ? 'Every year' : hasAlternatePattern ? 'Alternate years' : 'Irregular'
  };
}

// Check if topic appears in alternate years
function checkAlternatePattern(years) {
  if (years.length < 3) return false;

  for (let i = 0; i < years.length - 2; i++) {
    const diff1 = years[i + 1] - years[i];
    const diff2 = years[i + 2] - years[i + 1];

    if (Math.abs(diff1 - 2) <= 1 && Math.abs(diff2 - 2) <= 1) {
      return true;
    }
  }

  return false;
}

// Check if topic appears every year
function checkYearlyPattern(years) {
  if (years.length < 3) return false;

  for (let i = 0; i < years.length - 1; i++) {
    const diff = years[i + 1] - years[i];
    if (diff !== 1) return false;
  }

  return true;
}

// Generate predictions for all topics
export function generatePredictions(questions, currentYear = new Date().getFullYear()) {
  const topics = [...new Set(questions.map(q => q.topic).filter(Boolean))];

  const topicProbabilities = topics
    .map(topic => calculateTopicProbability(topic, questions, currentYear))
    .sort((a, b) => b.probability - a.probability);

  // Generate specific question predictions
  const predictedQuestions = generateQuestionPredictions(questions, topicProbabilities);

  // Generate summary
  const summary = {
    guaranteedTopics: topicProbabilities
      .filter(t => t.probability >= 0.8)
      .map(t => t.topic),
    riskyTopics: topicProbabilities
      .filter(t => t.probability < 0.4)
      .map(t => t.topic),
    dueTopics: topicProbabilities
      .filter(t => t.status === 'Due')
      .map(t => t.topic),
    expectedDifficulty: calculateExpectedDifficulty(questions),
    patternNotes: generatePatternNotes(topicProbabilities)
  };

  return {
    topicProbabilities,
    predictedQuestions,
    summary,
    generatedAt: new Date().toISOString(),
    totalPapersAnalyzed: [...new Set(questions.map(q => q.paperId))].length
  };
}

// Generate specific question predictions
function generateQuestionPredictions(questions, topicProbabilities) {
  const predictions = [];

  topicProbabilities
    .filter(tp => tp.probability >= 0.5)
    .forEach((tp, index) => {
      const topicQuestions = questions.filter(q => q.topic === tp.topic);

      // Find most common question pattern
      const questionPatterns = {};
      topicQuestions.forEach(q => {
        const pattern = normalizeQuestionText(q.text);
        questionPatterns[pattern] = (questionPatterns[pattern] || 0) + 1;
      });

      const mostCommon = Object.entries(questionPatterns)
        .sort((a, b) => b[1] - a[1])[0];

      if (mostCommon) {
        const [pattern, count] = mostCommon;
        const confidence = Math.min((count / topicQuestions.length) * tp.probability, 1);

        predictions.push({
          rank: index + 1,
          confidence: Math.round(confidence * 100) / 100,
          type: count >= 3 ? 'Specific' : 'Topic-based',
          questionText: topicQuestions.find(q =>
            normalizeQuestionText(q.text) === pattern
          )?.text || `Question on ${tp.topic}`,
          basedOn: topicQuestions.slice(0, 3).map(q => q.id).filter(Boolean),
          unit: topicQuestions[0].unit,
          topic: tp.topic,
          expectedMarks: tp.expectedMarks,
          reason: count >= 3
            ? `Exact pattern repeated ${count} times`
            : `Topic appeared ${tp.frequency} times with ${Math.round(tp.probability * 100)}% probability`
        });
      }
    });

  return predictions.slice(0, 25); // Top 25 predictions
}

// Normalize question text for pattern matching
function normalizeQuestionText(text) {
  return text
    .toLowerCase()
    .replace(/\d+/g, 'N') // Replace numbers with N
    .replace(/[^a-z\s]/g, '') // Remove special chars
    .trim()
    .substring(0, 100); // First 100 chars
}

// Calculate expected difficulty
function calculateExpectedDifficulty(questions) {
  const recentQuestions = questions
    .filter(q => q.difficulty && q.year)
    .sort((a, b) => b.year - a.year)
    .slice(0, 50);

  const difficultyScores = {
    Easy: 1,
    Medium: 2,
    Hard: 3
  };

  const avgScore = recentQuestions.reduce(
    (sum, q) => sum + (difficultyScores[q.difficulty] || 2),
    0
  ) / (recentQuestions.length || 1);

  if (avgScore <= 1.5) return 'Easy';
  if (avgScore <= 2.5) return 'Medium';
  return 'Hard';
}

// Generate pattern notes
function generatePatternNotes(topicProbabilities) {
  const notes = [];

  // Check for yearly topics
  const yearlyTopics = topicProbabilities.filter(t => t.pattern === 'Every year');
  if (yearlyTopics.length > 0) {
    notes.push(`${yearlyTopics.length} topics appear every year consistently`);
  }

  // Check for alternate year pattern
  const alternateTopics = topicProbabilities.filter(t => t.pattern === 'Alternate years');
  if (alternateTopics.length > 0) {
    notes.push(`${alternateTopics.length} topics follow alternate year pattern`);
  }

  // Check for overdue topics
  const overdueTopics = topicProbabilities.filter(t => t.yearsSinceAsked >= 3);
  if (overdueTopics.length > 0) {
    notes.push(`${overdueTopics.length} topics are overdue (not asked in 3+ years)`);
  }

  return notes.join('. ');
}

// Generate mock paper
export function generateMockPaper(predictions, targetMarks = 70) {
  const selectedQuestions = [];
  let currentMarks = 0;

  // Sort predictions by confidence
  const sortedPredictions = [...predictions.predictedQuestions].sort(
    (a, b) => b.confidence - a.confidence
  );

  // Select questions to match target marks
  for (const pred of sortedPredictions) {
    if (currentMarks + pred.expectedMarks <= targetMarks) {
      selectedQuestions.push(pred);
      currentMarks += pred.expectedMarks;
    }

    if (currentMarks >= targetMarks) break;
  }

  return {
    questions: selectedQuestions,
    totalMarks: currentMarks,
    questionCount: selectedQuestions.length,
    averageConfidence: selectedQuestions.reduce((sum, q) => sum + q.confidence, 0) / selectedQuestions.length,
    generated: true,
    generatedAt: new Date().toISOString()
  };
}

'use client';

import { useState, useEffect } from 'react';
import { Target, TrendingUp, Sparkles, AlertCircle, CheckCircle, Download, RefreshCw } from 'lucide-react';
import { usePapers, usePredictions } from '@/hooks';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

export default function PredictionsPage() {
  const { papers } = usePapers();
  const { predictions, loading, generating, generatePredictions, getLatestPrediction } = usePredictions();

  const [selectedSubject, setSelectedSubject] = useState('');
  const [predictionData, setPredictionData] = useState(null);

  const uniqueSubjects = [...new Set(papers.map((p) => p.subject))].filter(Boolean);

  useEffect(() => {
    if (selectedSubject) {
      loadPredictions();
    }
  }, [selectedSubject]);

  const loadPredictions = async () => {
    try {
      const latest = await getLatestPrediction(selectedSubject);
      if (latest) {
        setPredictionData(latest);
      }
    } catch (error) {
      console.error('Error loading predictions:', error);
    }
  };

  const handleGeneratePredictions = async () => {
    if (!selectedSubject) {
      toast.error('Please select a subject');
      return;
    }

    try {
      // Mock prediction data - in real implementation, this would call the AI API
      const mockPredictions = {
        subject: selectedSubject,
        topics: [
          {
            name: 'Binary Search Trees',
            probability: 0.92,
            reasoning: 'Appeared in 4 out of 5 recent papers, high marks allocation',
            frequency: 4,
            lastSeen: '2023',
            averageMarks: 10,
            difficulty: 'Medium',
            trend: 'increasing',
          },
          {
            name: 'Dynamic Programming',
            probability: 0.88,
            reasoning: 'Consistent presence across years, trending upward',
            frequency: 5,
            lastSeen: '2023',
            averageMarks: 12,
            difficulty: 'Hard',
            trend: 'stable',
          },
          {
            name: 'Graph Algorithms',
            probability: 0.85,
            reasoning: 'Regular appearance pattern, medium to high marks',
            frequency: 3,
            lastSeen: '2023',
            averageMarks: 8,
            difficulty: 'Medium',
            trend: 'increasing',
          },
          {
            name: 'Sorting Algorithms',
            probability: 0.78,
            reasoning: 'Fundamental topic with consistent coverage',
            frequency: 5,
            lastSeen: '2023',
            averageMarks: 6,
            difficulty: 'Easy',
            trend: 'stable',
          },
          {
            name: 'Hashing',
            probability: 0.75,
            reasoning: 'Moderate frequency, practical applications emphasized',
            frequency: 3,
            lastSeen: '2022',
            averageMarks: 7,
            difficulty: 'Medium',
            trend: 'stable',
          },
          {
            name: 'Tree Traversals',
            probability: 0.70,
            reasoning: 'Basic concept with regular occurrence',
            frequency: 4,
            lastSeen: '2023',
            averageMarks: 5,
            difficulty: 'Easy',
            trend: 'decreasing',
          },
          {
            name: 'Greedy Algorithms',
            probability: 0.65,
            reasoning: 'Emerging pattern, increased focus recently',
            frequency: 2,
            lastSeen: '2023',
            averageMarks: 9,
            difficulty: 'Hard',
            trend: 'increasing',
          },
          {
            name: 'Linked Lists',
            probability: 0.60,
            reasoning: 'Foundational topic, moderate probability',
            frequency: 3,
            lastSeen: '2022',
            averageMarks: 6,
            difficulty: 'Easy',
            trend: 'stable',
          },
        ],
        predictedQuestions: [
          {
            topic: 'Binary Search Trees',
            question: 'Implement insertion and deletion in BST with time complexity analysis',
            probability: 0.92,
            marks: 10,
          },
          {
            topic: 'Dynamic Programming',
            question: 'Solve the 0/1 Knapsack problem using dynamic programming approach',
            probability: 0.88,
            marks: 12,
          },
          {
            topic: 'Graph Algorithms',
            question: 'Explain Dijkstra\'s algorithm with example and implementation',
            probability: 0.85,
            marks: 8,
          },
        ],
        confidence: 0.87,
        basedOnPapers: 5,
        generatedAt: new Date().toISOString(),
      };

      await generatePredictions(mockPredictions);
      setPredictionData(mockPredictions);
      toast.success('Predictions generated successfully');
    } catch (error) {
      console.error('Prediction error:', error);
      toast.error('Failed to generate predictions');
    }
  };

  const getConfidenceColor = (probability) => {
    if (probability >= 0.8) return 'text-green-600 dark:text-green-400';
    if (probability >= 0.6) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-orange-600 dark:text-orange-400';
  };

  const getConfidenceBg = (probability) => {
    if (probability >= 0.8) return 'bg-green-500';
    if (probability >= 0.6) return 'bg-yellow-500';
    return 'bg-orange-500';
  };

  const getTrendIcon = (trend) => {
    if (trend === 'increasing') return <TrendingUp className="w-4 h-4 text-green-600" />;
    if (trend === 'decreasing') return <TrendingUp className="w-4 h-4 text-red-600 rotate-180" />;
    return <div className="w-4 h-4" />;
  };

  const exportPredictions = () => {
    if (!predictionData) return;

    const content = `
Exam Predictions - ${predictionData.subject}
Generated: ${new Date(predictionData.generatedAt).toLocaleString()}
Confidence Score: ${(predictionData.confidence * 100).toFixed(0)}%
Based on ${predictionData.basedOnPapers} papers

HIGH PROBABILITY TOPICS:
${predictionData.topics
  .filter(t => t.probability >= 0.7)
  .map((t, i) => `${i + 1}. ${t.name} (${(t.probability * 100).toFixed(0)}%) - ${t.reasoning}`)
  .join('\n')}

PREDICTED QUESTIONS:
${predictionData.predictedQuestions.map((q, i) => `${i + 1}. [${q.marks} marks] ${q.question}`).join('\n')}
    `.trim();

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `predictions-${predictionData.subject}-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success('Predictions exported successfully');
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Exam Predictions</h1>
        <p className="text-gray-600 dark:text-gray-400">
          AI-powered predictions of likely exam questions based on historical patterns
        </p>
      </div>

      {/* Subject Selection */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex items-end gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Select Subject</label>
              <Select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
              >
                <option value="">Choose a subject</option>
                {uniqueSubjects.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </Select>
            </div>
            <Button
              onClick={handleGeneratePredictions}
              disabled={!selectedSubject || generating}
            >
              <Sparkles className="w-4 h-4 mr-2" />
              {generating ? 'Generating...' : 'Generate Predictions'}
            </Button>
            {predictionData && (
              <Button
                variant="outline"
                onClick={exportPredictions}
              >
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            )}
          </div>

          {predictionData && (
            <div className="mt-4 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-lg border border-indigo-200 dark:border-indigo-800">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Overall Confidence</p>
                  <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                    {(predictionData.confidence * 100).toFixed(0)}%
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Based on</p>
                  <p className="text-lg font-semibold">{predictionData.basedOnPapers} Papers</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Generated</p>
                  <p className="text-sm font-medium">
                    {new Date(predictionData.generatedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Predictions Results */}
      {loading ? (
        <div className="grid gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-1/3" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : predictionData ? (
        <Tabs defaultValue="topics" className="mb-6">
          <TabsList>
            <TabsTrigger value="topics">Topic Predictions</TabsTrigger>
            <TabsTrigger value="questions">Predicted Questions</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="topics" className="mt-6">
            <div className="space-y-4">
              {predictionData.topics
                .sort((a, b) => b.probability - a.probability)
                .map((topic, index) => (
                  <Card key={index} className="hover:shadow-md transition">
                    <CardContent className="pt-6">
                      <div className="space-y-4">
                        {/* Header */}
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-lg font-semibold">{topic.name}</h3>
                              {getTrendIcon(topic.trend)}
                              <span className={`text-xs px-2 py-1 rounded-full ${
                                topic.difficulty === 'Easy'
                                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                  : topic.difficulty === 'Medium'
                                  ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                                  : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                              }`}>
                                {topic.difficulty}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {topic.reasoning}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className={`text-3xl font-bold ${getConfidenceColor(topic.probability)}`}>
                              {(topic.probability * 100).toFixed(0)}%
                            </p>
                            <p className="text-xs text-gray-500 mt-1">Probability</p>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div>
                          <Progress
                            value={topic.probability * 100}
                            className="h-2"
                          />
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-4 gap-4 pt-3 border-t">
                          <div>
                            <p className="text-xs text-gray-500">Frequency</p>
                            <p className="font-semibold">{topic.frequency} times</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Last Seen</p>
                            <p className="font-semibold">{topic.lastSeen}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Avg Marks</p>
                            <p className="font-semibold">{topic.averageMarks} marks</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Trend</p>
                            <p className="font-semibold capitalize">{topic.trend}</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </TabsContent>

          <TabsContent value="questions" className="mt-6">
            <div className="space-y-4">
              {predictionData.predictedQuestions.map((question, index) => (
                <Card key={index}>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-lg font-bold text-primary">Q{index + 1}</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <span className="text-xs text-gray-500 uppercase tracking-wide">
                              {question.topic}
                            </span>
                            <h3 className="text-base font-medium mt-1">{question.question}</h3>
                          </div>
                          <div className="text-right ml-4">
                            <p className={`text-2xl font-bold ${getConfidenceColor(question.probability)}`}>
                              {(question.probability * 100).toFixed(0)}%
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 mt-3">
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            Expected Marks: <strong>{question.marks}</strong>
                          </span>
                          <div className="flex-1">
                            <Progress
                              value={question.probability * 100}
                              className="h-1"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="insights" className="mt-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Preparation Strategy</CardTitle>
                  <CardDescription>Recommended focus areas</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium">High Priority Topics</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Focus on topics with 80%+ probability first
                        </p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium">Practice Past Papers</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Review questions from the last 5 years
                        </p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium">Time Management</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Allocate 60% of study time to high-probability topics
                        </p>
                      </div>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Important Notes</CardTitle>
                  <CardDescription>Things to keep in mind</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium">Predictions are Probabilistic</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          No guarantee but based on strong patterns
                        </p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium">Cover All Syllabus</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Use predictions to prioritize, not to skip topics
                        </p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium">Regular Updates</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Regenerate predictions after uploading new papers
                        </p>
                      </div>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No Predictions Yet</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Select a subject and generate predictions to see AI-powered insights
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

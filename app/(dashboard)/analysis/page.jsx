'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { BarChart, Bar, PieChart, Pie, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { TrendingUp, BarChart3, PieChart as PieChartIcon, FileText, Sparkles, Target } from 'lucide-react';
import { usePapers, useAnalysis } from '@/hooks';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { CHART_COLORS } from '@/lib/constants';

function AnalysisContent() {
  const searchParams = useSearchParams();
  const paperId = searchParams.get('paperId');

  const { papers, loading: papersLoading } = usePapers();
  const { analyses, currentAnalysis, loading: analysisLoading, generating, generateAnalysis } = useAnalysis(paperId);

  const [selectedPaper, setSelectedPaper] = useState(paperId || '');
  const [analysisData, setAnalysisData] = useState(null);

  useEffect(() => {
    if (paperId && papers.length > 0) {
      setSelectedPaper(paperId);
    }
  }, [paperId, papers]);

  useEffect(() => {
    if (currentAnalysis) {
      setAnalysisData(currentAnalysis);
    }
  }, [currentAnalysis]);

  const handleGenerateAnalysis = async () => {
    if (!selectedPaper) {
      toast.error('Please select a paper to analyze');
      return;
    }

    try {
      // In a real implementation, this would call the analysis API
      // For now, we'll create mock data
      const mockAnalysisData = {
        topicDistribution: [
          { topic: 'Data Structures', count: 15, marks: 30 },
          { topic: 'Algorithms', count: 12, marks: 25 },
          { topic: 'Database', count: 10, marks: 20 },
          { topic: 'Networks', count: 8, marks: 15 },
          { topic: 'Operating Systems', count: 5, marks: 10 },
        ],
        difficultyDistribution: [
          { difficulty: 'Easy', count: 12, percentage: 24 },
          { difficulty: 'Medium', count: 28, percentage: 56 },
          { difficulty: 'Hard', count: 10, percentage: 20 },
        ],
        bloomsDistribution: [
          { level: 'Remember', count: 8 },
          { level: 'Understand', count: 15 },
          { level: 'Apply', count: 12 },
          { level: 'Analyze', count: 10 },
          { level: 'Evaluate', count: 3 },
          { level: 'Create', count: 2 },
        ],
        marksDistribution: [
          { range: '1-2', count: 10 },
          { range: '3-5', count: 20 },
          { range: '6-10', count: 15 },
          { range: '11+', count: 5 },
        ],
        yearlyTrends: [
          { year: 2020, topics: 45, avgDifficulty: 2.3 },
          { year: 2021, topics: 48, avgDifficulty: 2.5 },
          { year: 2022, topics: 50, avgDifficulty: 2.6 },
          { year: 2023, topics: 52, avgDifficulty: 2.7 },
        ],
        insights: [
          'Data Structures appears most frequently with 30 marks allocation',
          'Medium difficulty questions dominate at 56% of the paper',
          'Focus on Understand and Apply levels of Bloom\'s taxonomy',
          'Consistent increase in question difficulty over years',
        ],
        totalQuestions: 50,
        totalMarks: 100,
        averageDifficulty: 2.5,
      };

      await generateAnalysis(selectedPaper, mockAnalysisData);
      setAnalysisData(mockAnalysisData);
      toast.success('Analysis generated successfully');
    } catch (error) {
      console.error('Analysis error:', error);
      toast.error('Failed to generate analysis');
    }
  };

  const selectedPaperData = papers.find(p => p.id === selectedPaper);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Paper Analysis</h1>
        <p className="text-gray-600 dark:text-gray-400">
          AI-powered analysis of question paper patterns and trends
        </p>
      </div>

      {/* Paper Selection */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex items-end gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Select Paper</label>
              <Select
                value={selectedPaper}
                onChange={(e) => setSelectedPaper(e.target.value)}
                disabled={papersLoading}
              >
                <option value="">Choose a paper to analyze</option>
                {papers.map((paper) => (
                  <option key={paper.id} value={paper.id}>
                    {paper.subject} - {paper.year} {paper.semester && `(Sem ${paper.semester})`}
                  </option>
                ))}
              </Select>
            </div>
            <Button
              onClick={handleGenerateAnalysis}
              disabled={!selectedPaper || generating}
            >
              <Sparkles className="w-4 h-4 mr-2" />
              {generating ? 'Analyzing...' : 'Generate Analysis'}
            </Button>
          </div>

          {selectedPaperData && (
            <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="grid md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Subject:</span>
                  <p className="font-medium">{selectedPaperData.subject}</p>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Year:</span>
                  <p className="font-medium">{selectedPaperData.year}</p>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Branch:</span>
                  <p className="font-medium">{selectedPaperData.branch || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Type:</span>
                  <p className="font-medium">{selectedPaperData.examType || 'N/A'}</p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {analysisLoading ? (
        <div className="grid md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-64 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : analysisData ? (
        <>
          {/* Stats Overview */}
          <div className="grid md:grid-cols-4 gap-6 mb-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Total Questions</p>
                    <p className="text-2xl font-bold mt-1">{analysisData.totalQuestions}</p>
                  </div>
                  <FileText className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Total Marks</p>
                    <p className="text-2xl font-bold mt-1">{analysisData.totalMarks}</p>
                  </div>
                  <Target className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Avg Difficulty</p>
                    <p className="text-2xl font-bold mt-1">{analysisData.averageDifficulty.toFixed(1)}/5</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Topics Covered</p>
                    <p className="text-2xl font-bold mt-1">{analysisData.topicDistribution.length}</p>
                  </div>
                  <BarChart3 className="w-8 h-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Tabs */}
          <Tabs defaultValue="topics" className="mb-6">
            <TabsList>
              <TabsTrigger value="topics">Topic Distribution</TabsTrigger>
              <TabsTrigger value="difficulty">Difficulty</TabsTrigger>
              <TabsTrigger value="blooms">Bloom's Taxonomy</TabsTrigger>
              <TabsTrigger value="trends">Trends</TabsTrigger>
            </TabsList>

            <TabsContent value="topics" className="mt-6">
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Questions by Topic</CardTitle>
                    <CardDescription>Distribution of questions across topics</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={analysisData.topicDistribution}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="topic" angle={-45} textAnchor="end" height={100} />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="count" fill="#8b5cf6" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Marks Distribution</CardTitle>
                    <CardDescription>Marks allocated to each topic</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={analysisData.topicDistribution}
                          dataKey="marks"
                          nameKey="topic"
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          label
                        >
                          {analysisData.topicDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="difficulty" className="mt-6">
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Difficulty Distribution</CardTitle>
                    <CardDescription>Breakdown by difficulty level</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={analysisData.difficultyDistribution}
                          dataKey="count"
                          nameKey="difficulty"
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          label={(entry) => `${entry.percentage}%`}
                        >
                          {analysisData.difficultyDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={
                              entry.difficulty === 'Easy' ? '#10b981' :
                              entry.difficulty === 'Medium' ? '#f59e0b' :
                              '#ef4444'
                            } />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Marks Range Distribution</CardTitle>
                    <CardDescription>Questions grouped by marks</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={analysisData.marksDistribution}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="range" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="count" fill="#6366f1" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="blooms" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Bloom's Taxonomy Distribution</CardTitle>
                  <CardDescription>Cognitive levels of questions</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={analysisData.bloomsDistribution} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="level" type="category" width={100} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#ec4899" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="trends" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Yearly Trends</CardTitle>
                  <CardDescription>Changes in patterns over years</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={analysisData.yearlyTrends}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="year" />
                      <YAxis yAxisId="left" />
                      <YAxis yAxisId="right" orientation="right" />
                      <Tooltip />
                      <Legend />
                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="topics"
                        stroke="#8b5cf6"
                        name="Total Topics"
                        strokeWidth={2}
                      />
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="avgDifficulty"
                        stroke="#f59e0b"
                        name="Avg Difficulty"
                        strokeWidth={2}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Key Insights */}
          <Card>
            <CardHeader>
              <CardTitle>Key Insights</CardTitle>
              <CardDescription>AI-generated observations from the analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {analysisData.insights.map((insight, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </span>
                    <p className="text-gray-700 dark:text-gray-300">{insight}</p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No Analysis Available</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Select a paper and click "Generate Analysis" to see detailed insights
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function AnalysisPage() {
  return (
    <Suspense fallback={
      <div className="space-y-6">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    }>
      <AnalysisContent />
    </Suspense>
  );
}

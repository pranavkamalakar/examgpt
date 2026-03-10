'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Dumbbell, Play, Clock, Award, TrendingUp, Plus, History } from 'lucide-react';
import { usePractice, usePapers } from '@/hooks';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { formatDate } from '@/lib/utils';

export default function PracticePage() {
  const { papers } = usePapers();
  const { sessions, loading, startSession, getSessionStats } = usePractice();

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [sessionConfig, setSessionConfig] = useState({
    subject: '',
    questionCount: 20,
    timeLimit: 60,
    difficulty: 'all',
    topics: [],
  });

  const uniqueSubjects = [...new Set(papers.map((p) => p.subject))].filter(Boolean);

  const handleCreateSession = async () => {
    if (!sessionConfig.subject) {
      toast.error('Please select a subject');
      return;
    }

    try {
      const sessionData = {
        subject: sessionConfig.subject,
        totalQuestions: sessionConfig.questionCount,
        timeLimit: sessionConfig.timeLimit * 60, // Convert to seconds
        difficulty: sessionConfig.difficulty,
        topics: sessionConfig.topics,
      };

      const session = await startSession(sessionData);
      toast.success('Practice session created');
      setCreateDialogOpen(false);

      // Redirect to practice session page
      window.location.href = `/practice/${session.id}`;
    } catch (error) {
      console.error('Error creating session:', error);
      toast.error('Failed to create practice session');
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400';
    if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  // Calculate stats
  const totalSessions = sessions.length;
  const completedSessions = sessions.filter(s => s.status === 'completed').length;
  const averageScore = completedSessions > 0
    ? sessions
        .filter(s => s.status === 'completed' && s.score !== undefined)
        .reduce((sum, s) => sum + s.score, 0) / completedSessions
    : 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Practice Mode</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Test your knowledge with AI-evaluated practice sessions
          </p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          New Practice Session
        </Button>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Sessions</p>
                <p className="text-2xl font-bold mt-1">{totalSessions}</p>
              </div>
              <Dumbbell className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Completed</p>
                <p className="text-2xl font-bold mt-1">{completedSessions}</p>
              </div>
              <Award className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Average Score</p>
                <p className={`text-2xl font-bold mt-1 ${getScoreColor(averageScore)}`}>
                  {averageScore.toFixed(1)}%
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">This Week</p>
                <p className="text-2xl font-bold mt-1">
                  {sessions.filter(s => {
                    const sessionDate = new Date(s.createdAt);
                    const weekAgo = new Date();
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    return sessionDate >= weekAgo;
                  }).length}
                </p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Sessions */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Practice Sessions</CardTitle>
              <CardDescription>Your practice history and performance</CardDescription>
            </div>
            <History className="w-5 h-5 text-gray-400" />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : sessions.length === 0 ? (
            <div className="text-center py-12">
              <Dumbbell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No Practice Sessions Yet</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Start your first practice session to test your knowledge
              </p>
              <Button onClick={() => setCreateDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create Practice Session
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {sessions
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .slice(0, 10)
                .map((session) => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                        session.status === 'completed'
                          ? 'bg-green-100 dark:bg-green-900/30'
                          : session.status === 'active'
                          ? 'bg-blue-100 dark:bg-blue-900/30'
                          : 'bg-gray-100 dark:bg-gray-800'
                      }`}>
                        {session.status === 'completed' ? (
                          <Award className="w-6 h-6 text-green-600" />
                        ) : session.status === 'active' ? (
                          <Play className="w-6 h-6 text-blue-600" />
                        ) : (
                          <Clock className="w-6 h-6 text-gray-600" />
                        )}
                      </div>

                      <div className="flex-1">
                        <h3 className="font-semibold">{session.subject}</h3>
                        <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mt-1">
                          <span>{session.totalQuestions} questions</span>
                          {session.timeLimit && (
                            <span>{Math.floor(session.timeLimit / 60)} minutes</span>
                          )}
                          <span>{formatDate(session.createdAt)}</span>
                        </div>
                      </div>

                      {session.status === 'completed' && session.score !== undefined && (
                        <div className="text-right">
                          <p className={`text-2xl font-bold ${getScoreColor(session.score)}`}>
                            {session.score}%
                          </p>
                          <p className="text-xs text-gray-500">
                            {session.correctAnswers}/{session.totalQuestions} correct
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="ml-4">
                      {session.status === 'active' ? (
                        <Link href={`/practice/${session.id}`}>
                          <Button size="sm">
                            <Play className="w-4 h-4 mr-1" />
                            Continue
                          </Button>
                        </Link>
                      ) : session.status === 'completed' ? (
                        <Link href={`/practice/${session.id}/results`}>
                          <Button variant="outline" size="sm">
                            View Results
                          </Button>
                        </Link>
                      ) : (
                        <Link href={`/practice/${session.id}`}>
                          <Button variant="outline" size="sm">
                            Resume
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Session Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create Practice Session</DialogTitle>
            <DialogDescription>
              Configure your practice session settings
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="subject">Subject *</Label>
              <Select
                id="subject"
                value={sessionConfig.subject}
                onChange={(e) =>
                  setSessionConfig({ ...sessionConfig, subject: e.target.value })
                }
                className="mt-1"
              >
                <option value="">Select Subject</option>
                {uniqueSubjects.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <Label htmlFor="questionCount">Number of Questions</Label>
              <Input
                id="questionCount"
                type="number"
                min="5"
                max="100"
                value={sessionConfig.questionCount}
                onChange={(e) =>
                  setSessionConfig({
                    ...sessionConfig,
                    questionCount: parseInt(e.target.value),
                  })
                }
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="timeLimit">Time Limit (minutes)</Label>
              <Input
                id="timeLimit"
                type="number"
                min="10"
                max="180"
                value={sessionConfig.timeLimit}
                onChange={(e) =>
                  setSessionConfig({
                    ...sessionConfig,
                    timeLimit: parseInt(e.target.value),
                  })
                }
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="difficulty">Difficulty Level</Label>
              <Select
                id="difficulty"
                value={sessionConfig.difficulty}
                onChange={(e) =>
                  setSessionConfig({ ...sessionConfig, difficulty: e.target.value })
                }
                className="mt-1"
              >
                <option value="all">All Levels</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCreateDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleCreateSession}>
              <Play className="w-4 h-4 mr-2" />
              Start Practice
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

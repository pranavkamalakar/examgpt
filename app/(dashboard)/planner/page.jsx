'use client';

import { useState } from 'react';
import { Calendar, Plus, CheckCircle, Clock, Target } from 'lucide-react';
import { useStudyPlan } from '@/hooks';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

export default function PlannerPage() {
  const { studyPlans, activeStudyPlan, loading, completeTask } = useStudyPlan();
  const [selectedDate, setSelectedDate] = useState(new Date());

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Study Planner</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Plan and track your study schedule
          </p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Create Study Plan
        </Button>
      </div>

      {activeStudyPlan ? (
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{activeStudyPlan.title}</CardTitle>
                <CardDescription>
                  Exam Date: {new Date(activeStudyPlan.examDate).toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span>Progress</span>
                    <span>{activeStudyPlan.progress?.toFixed(0) || 0}%</span>
                  </div>
                  <Progress value={activeStudyPlan.progress || 0} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Today's Tasks</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {activeStudyPlan.tasks?.slice(0, 5).map((task, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <div className="flex-1">
                        <p className="font-medium">{task.title}</p>
                        <p className="text-sm text-gray-500">{task.duration} minutes</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>Calendar</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">
                    Calendar view coming soon
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No Active Study Plan</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Create a personalized study plan to organize your preparation
            </p>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Plan
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

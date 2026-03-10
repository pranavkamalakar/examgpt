'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FileText,
  BarChart,
  Dumbbell,
  Target,
  Calendar,
  Upload,
  TrendingUp,
  Clock,
  Award
} from 'lucide-react';

export default function DashboardPage() {
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 17) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{greeting}!</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Welcome to your personalized exam preparation dashboard
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={<FileText className="w-6 h-6" />}
          label="Papers Uploaded"
          value="0"
          change="+0 this week"
          color="bg-blue-500"
        />
        <StatCard
          icon={<BarChart className="w-6 h-6" />}
          label="Questions Analyzed"
          value="0"
          change="Ready to start"
          color="bg-green-500"
        />
        <StatCard
          icon={<Dumbbell className="w-6 h-6" />}
          label="Practice Sessions"
          value="0"
          change="Get practicing"
          color="bg-purple-500"
        />
        <StatCard
          icon={<Award className="w-6 h-6" />}
          label="Current Streak"
          value="0 days"
          change="Start today"
          color="bg-yellow-500"
        />
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <QuickActionCard
            icon={<Upload className="w-8 h-8" />}
            title="Upload Paper"
            description="Upload your first question paper"
            href="/upload"
            color="from-indigo-500 to-purple-500"
          />
          <QuickActionCard
            icon={<Target className="w-8 h-8" />}
            title="View Predictions"
            description="See what questions might appear"
            href="/predictions"
            color="from-pink-500 to-red-500"
          />
          <QuickActionCard
            icon={<Calendar className="w-8 h-8" />}
            title="Study Planner"
            description="Create your study schedule"
            href="/planner"
            color="from-green-500 to-teal-500"
          />
        </div>
      </div>

      {/* Getting Started */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border p-6">
        <h2 className="text-xl font-bold mb-4">Getting Started with ExamGPT</h2>
        <div className="space-y-4">
          <Step
            number="1"
            title="Upload Previous Year Papers"
            description="Start by uploading PDF or image files of your question papers"
            completed={false}
          />
          <Step
            number="2"
            title="Let AI Analyze Patterns"
            description="Our AI will extract questions and find patterns automatically"
            completed={false}
          />
          <Step
            number="3"
            title="Get Predictions"
            description="See which questions are most likely to appear in your exam"
            completed={false}
          />
          <Step
            number="4"
            title="Practice & Prepare"
            description="Use our practice mode to test yourself and track progress"
            completed={false}
          />
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, change, color }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border p-6">
      <div className="flex items-start justify-between mb-4">
        <div className={`${color} p-3 rounded-lg text-white`}>
          {icon}
        </div>
      </div>
      <div className="text-2xl font-bold mb-1">{value}</div>
      <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">{label}</div>
      <div className="text-xs text-gray-500">{change}</div>
    </div>
  );
}

function QuickActionCard({ icon, title, description, href, color }) {
  return (
    <Link href={href}>
      <div className="bg-white dark:bg-gray-800 rounded-xl border p-6 hover:shadow-lg transition cursor-pointer h-full">
        <div className={`bg-gradient-to-r ${color} p-3 rounded-lg text-white w-fit mb-4`}>
          {icon}
        </div>
        <h3 className="font-semibold mb-2">{title}</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">{description}</p>
      </div>
    </Link>
  );
}

function Step({ number, title, description, completed }) {
  return (
    <div className="flex gap-4">
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold ${
        completed
          ? 'bg-green-500 text-white'
          : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
      }`}>
        {number}
      </div>
      <div>
        <h3 className="font-semibold mb-1">{title}</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">{description}</p>
      </div>
    </div>
  );
}

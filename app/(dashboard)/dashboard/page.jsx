'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FileText,
  BarChart3,
  Target,
  Upload,
  ArrowRight,
  BookOpen,
  MessageSquare,
  CheckCircle2,
  Lock
} from 'lucide-react';
import { usePapers } from '@/hooks/usePapers';
import { useAuth } from '@/hooks/useAuth';

export default function DashboardPage() {
  const { user } = useAuth();
  const { papers } = usePapers();
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 17) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  const processedPapers = papers.filter((p) => p.processed);
  const subjectMap = {};
  processedPapers.forEach((p) => {
    const sub = p.subject || 'General Engineering';
    if (!subjectMap[sub]) subjectMap[sub] = 0;
    subjectMap[sub]++;
  });

  const subjectsList = Object.keys(subjectMap);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {greeting}, {user?.displayName || 'Student'}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Overview of uploaded question papers, analysis, and exam predictions.
          </p>
        </div>

        <div className="flex gap-3">
          <Link
            href="/upload"
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-sm font-medium transition"
          >
            <Upload className="w-4 h-4" /> Upload Paper
          </Link>
          <Link
            href="/predictions"
            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-md text-sm font-medium transition"
          >
            <Target className="w-4 h-4 text-indigo-600" /> Predictions
          </Link>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          icon={<FileText className="w-5 h-5 text-indigo-600" />}
          label="Processed Papers"
          value={processedPapers.length.toString()}
          detail={`${papers.length} total uploaded`}
        />
        <StatCard
          icon={<BarChart3 className="w-5 h-5 text-green-600" />}
          label="Subjects Tracked"
          value={subjectsList.length.toString()}
          detail="Course breakdown"
        />
        <StatCard
          icon={<Target className="w-5 h-5 text-amber-600" />}
          label="Prediction Ready"
          value={subjectsList.filter((s) => subjectMap[s] >= 3).length.toString()}
          detail="3+ papers required"
        />
        <StatCard
          icon={<BookOpen className="w-5 h-5 text-blue-600" />}
          label="Formulas Vault"
          value="18+"
          detail="B.Tech Equations"
        />
      </div>

      {/* Subject Prediction Readiness Tracker */}
      <div className="bg-white border border-gray-200 rounded-lg p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Target className="w-4 h-4 text-indigo-600" /> Subject Prediction Tracker
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Requires at least 3 processed papers for the exact same subject to generate predictions.
            </p>
          </div>
          <Link href="/predictions" className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1">
            Open Predictions <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {subjectsList.length === 0 ? (
          <div className="p-6 rounded-md bg-gray-50 border border-gray-200 text-center space-y-2">
            <p className="text-xs text-gray-500">No subjects tracked yet. Upload your first paper to get started.</p>
            <Link href="/upload" className="inline-block text-xs text-indigo-600 font-semibold hover:underline">
              + Upload Question Paper
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {subjectsList.map((subject) => {
              const count = subjectMap[subject];
              const isReady = count >= 3;
              return (
                <div key={subject} className="p-4 rounded-md bg-gray-50 border border-gray-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-gray-900">{subject}</span>
                    {isReady ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-green-100 text-green-700 border border-green-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Ready
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1">
                        <Lock className="w-3 h-3" /> {count}/3 Papers
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">
                    {isReady ? 'Predictions available' : `Upload ${3 - count} more paper(s)`}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Access Tools */}
      <div className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500">Tools</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <ActionCard
            icon={<Upload className="w-5 h-5 text-indigo-600" />}
            title="Upload Papers"
            description="Extract questions from PDF & image papers"
            href="/upload"
          />
          <ActionCard
            icon={<Target className="w-5 h-5 text-indigo-600" />}
            title="Predictions"
            description="Topic frequency weights & mock paper generator"
            href="/predictions"
          />
          <ActionCard
            icon={<BookOpen className="w-5 h-5 text-indigo-600" />}
            title="Formulas Vault"
            description="Engineering equations with interactive solver"
            href="/formulas"
          />
          <ActionCard
            icon={<MessageSquare className="w-5 h-5 text-indigo-600" />}
            title="Chat Assistant"
            description="Get step-by-step help with coursework"
            href="/chat"
          />
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, detail }) {
  return (
    <div className="bg-white p-5 rounded-lg border border-gray-200 space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-gray-500">{label}</span>
        <div>{icon}</div>
      </div>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      <p className="text-[11px] text-gray-500">{detail}</p>
    </div>
  );
}

function ActionCard({ icon, title, description, href }) {
  return (
    <Link href={href} className="group">
      <div className="bg-white p-5 rounded-lg border border-gray-200 hover:border-indigo-500 transition space-y-2 h-full flex flex-col justify-between">
        <div className="space-y-2">
          <div>{icon}</div>
          <h3 className="font-semibold text-gray-900 text-sm group-hover:text-indigo-600 transition">{title}</h3>
          <p className="text-xs text-gray-500 leading-relaxed">{description}</p>
        </div>
        <div className="pt-2 text-xs font-semibold text-indigo-600 flex items-center gap-1">
          Open <ArrowRight className="w-3 h-3" />
        </div>
      </div>
    </Link>
  );
}

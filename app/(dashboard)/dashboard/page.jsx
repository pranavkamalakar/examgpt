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

  // Group papers by subject for readiness check
  const processedPapers = papers.filter((p) => p.processed);
  const subjectMap = {};
  processedPapers.forEach((p) => {
    const sub = p.subject || 'General Engineering';
    if (!subjectMap[sub]) subjectMap[sub] = 0;
    subjectMap[sub]++;
  });

  const subjectsList = Object.keys(subjectMap);

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            {greeting}, {user?.displayName || 'Student'}
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Overview of your uploaded question papers, analysis, and exam predictions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/upload"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition"
          >
            <Upload className="w-4 h-4" /> Upload Paper
          </Link>
          <Link
            href="/predictions"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 font-medium text-sm transition"
          >
            <Target className="w-4 h-4 text-indigo-400" /> View Predictions
          </Link>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          icon={<FileText className="w-4 h-4 text-indigo-400" />}
          label="Processed Papers"
          value={processedPapers.length.toString()}
          detail={`${papers.length} total uploaded`}
        />
        <StatCard
          icon={<BarChart3 className="w-4 h-4 text-emerald-400" />}
          label="Subjects Tracked"
          value={subjectsList.length.toString()}
          detail="Course breakdown"
        />
        <StatCard
          icon={<Target className="w-4 h-4 text-amber-400" />}
          label="Prediction Ready"
          value={subjectsList.filter((s) => subjectMap[s] >= 3).length.toString()}
          detail="3+ papers requirement"
        />
        <StatCard
          icon={<BookOpen className="w-4 h-4 text-sky-400" />}
          label="Formula Vault"
          value="18+"
          detail="B.Tech Equations"
        />
      </div>

      {/* Subject Prediction Readiness Tracker */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
              <Target className="w-4 h-4 text-indigo-400" /> Subject Prediction Tracker
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Requires at least 3 processed papers for the exact same subject to generate predictions.
            </p>
          </div>
          <Link href="/predictions" className="text-xs font-medium text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
            Open Predictions <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {subjectsList.length === 0 ? (
          <div className="p-6 rounded-lg bg-slate-950 border border-slate-800/80 text-center space-y-2">
            <p className="text-xs text-slate-400">No subjects tracked yet. Upload your first paper to get started.</p>
            <Link href="/upload" className="inline-block text-xs text-indigo-400 font-medium hover:underline">
              + Upload Question Paper
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {subjectsList.map((subject) => {
              const count = subjectMap[subject];
              const isReady = count >= 3;
              return (
                <div key={subject} className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-slate-200">{subject}</span>
                    {isReady ? (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Ready
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-950 text-amber-400 border border-amber-800 flex items-center gap-1">
                        <Lock className="w-3 h-3" /> {count}/3 Papers
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">
                    {isReady ? 'Predictions available' : `Upload ${3 - count} more paper(s)`}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Access Tools */}
      <div className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Application Tools</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <ActionCard
            icon={<Upload className="w-5 h-5 text-indigo-400" />}
            title="Upload Papers"
            description="Extract questions from PDF & image papers"
            href="/upload"
          />
          <ActionCard
            icon={<Target className="w-5 h-5 text-purple-400" />}
            title="AI Predictions"
            description="Topic frequency weights & mock paper generator"
            href="/predictions"
          />
          <ActionCard
            icon={<BookOpen className="w-5 h-5 text-sky-400" />}
            title="Formulas Vault"
            description="Engineering equations with interactive solver"
            href="/formulas"
          />
          <ActionCard
            icon={<MessageSquare className="w-5 h-5 text-emerald-400" />}
            title="AI Assistant"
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
    <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        <div className="p-1.5 rounded-lg bg-slate-950 border border-slate-800">{icon}</div>
      </div>
      <div className="text-2xl font-bold text-slate-100">{value}</div>
      <p className="text-[11px] text-slate-500">{detail}</p>
    </div>
  );
}

function ActionCard({ icon, title, description, href }) {
  return (
    <Link href={href} className="group">
      <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 hover:border-slate-700 transition space-y-3 h-full flex flex-col justify-between">
        <div className="space-y-2">
          <div className="p-2 rounded-lg bg-slate-950 border border-slate-800 w-fit">{icon}</div>
          <h3 className="font-semibold text-slate-200 text-sm group-hover:text-indigo-400 transition">{title}</h3>
          <p className="text-xs text-slate-400 leading-relaxed">{description}</p>
        </div>
        <div className="pt-2 text-xs font-medium text-indigo-400 flex items-center gap-1">
          Open <ArrowRight className="w-3 h-3" />
        </div>
      </div>
    </Link>
  );
}

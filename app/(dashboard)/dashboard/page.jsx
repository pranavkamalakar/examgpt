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
  Sparkles,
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
      {/* Hero Welcome Banner */}
      <div className="relative rounded-3xl p-8 overflow-hidden bg-gradient-to-r from-purple-950/80 via-slate-900 to-cyan-950/80 border border-slate-800 shadow-2xl shadow-purple-950/30">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl -z-10" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-400 text-xs font-semibold tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5" /> Groq AI Exam Engine Active
            </div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white">
              {greeting}, {user?.displayName || 'Engineer'}!
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed">
              Transform previous year question papers into high-yield exam predictions, topic analysis, and formula derivations.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/upload"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white font-semibold text-sm shadow-lg shadow-cyan-950/50 transition-all hover:scale-105"
            >
              <Upload className="w-4 h-4" /> Upload New Paper
            </Link>
            <Link
              href="/predictions"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 text-slate-200 font-semibold text-sm transition"
            >
              <Target className="w-4 h-4 text-cyan-400" /> AI Predictions
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          icon={<FileText className="w-5 h-5 text-cyan-400" />}
          label="Papers Processed"
          value={processedPapers.length.toString()}
          detail={`${papers.length} total uploaded`}
        />
        <StatCard
          icon={<BarChart className="w-5 h-5 text-purple-400" />}
          label="Subjects Tracked"
          value={subjectsList.length.toString()}
          detail="Grouped by course"
        />
        <StatCard
          icon={<Target className="w-5 h-5 text-emerald-400" />}
          label="Prediction Ready Subjects"
          value={subjectsList.filter((s) => subjectMap[s] >= 3).length.toString()}
          detail="3+ papers uploaded rule"
        />
        <StatCard
          icon={<BookOpen className="w-5 h-5 text-amber-400" />}
          label="Formula Vault"
          value="18+"
          detail="4-Year B.Tech Equations"
        />
      </div>

      {/* Subject Prediction Readiness Widget */}
      <div className="glass-card border-slate-800/80 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-slate-100 flex items-center gap-2">
              <Target className="w-5 h-5 text-cyan-400" /> Subject Prediction Readiness Tracker
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Requires minimum 3 processed papers for the exact same subject to unlock AI question predictions.
            </p>
          </div>
          <Link href="/predictions" className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {subjectsList.length === 0 ? (
          <div className="p-6 rounded-xl bg-slate-950/60 border border-slate-800 text-center space-y-2">
            <p className="text-xs text-slate-400">No subjects tracked yet. Upload your first paper to get started.</p>
            <Link href="/upload" className="inline-block text-xs text-cyan-400 font-semibold hover:underline">
              + Upload Paper Now
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {subjectsList.map((subject) => {
              const count = subjectMap[subject];
              const isReady = count >= 3;
              return (
                <div key={subject} className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-200">{subject}</span>
                    {isReady ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Ready
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-950 text-amber-400 border border-amber-800 flex items-center gap-1">
                        <Lock className="w-3 h-3" /> {count}/3 Papers
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">
                    {isReady ? 'Prediction unlocked!' : `Upload ${3 - count} more paper(s) for this subject.`}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Action Grid */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Core Engineering Tools</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <ActionCard
            icon={<Upload className="w-6 h-6 text-cyan-400" />}
            title="Upload Papers"
            description="Process PDFs via LlamaParse Agentic OCR"
            href="/upload"
          />
          <ActionCard
            icon={<Target className="w-6 h-6 text-purple-400" />}
            title="AI Predictions"
            description="High-yield topic probabilities & mock papers"
            href="/predictions"
          />
          <ActionCard
            icon={<BookOpen className="w-6 h-6 text-emerald-400" />}
            title="Formulas Vault"
            description="4-Year B.Tech KaTeX math & interactive solver"
            href="/formulas"
          />
          <ActionCard
            icon={<MessageSquare className="w-6 h-6 text-amber-400" />}
            title="Groq AI Chat"
            description="24/7 AI tutor for step-by-step engineering help"
            href="/chat"
          />
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, detail }) {
  return (
    <div className="glass-card glass-card-hover p-5 rounded-2xl border border-slate-800/80 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-400">{label}</span>
        <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">{icon}</div>
      </div>
      <div className="text-2xl font-black text-slate-100">{value}</div>
      <p className="text-[11px] text-slate-500">{detail}</p>
    </div>
  );
}

function ActionCard({ icon, title, description, href }) {
  return (
    <Link href={href} className="group">
      <div className="glass-card glass-card-hover p-5 rounded-2xl border border-slate-800/80 space-y-2 h-full flex flex-col justify-between">
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 w-fit group-hover:scale-110 transition-transform">
            {icon}
          </div>
          <h3 className="font-bold text-slate-200 text-sm group-hover:text-cyan-300 transition-colors">{title}</h3>
          <p className="text-xs text-slate-400 leading-relaxed">{description}</p>
        </div>
        <div className="pt-2 text-xs font-semibold text-cyan-400 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
          Open <ArrowRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </Link>
  );
}

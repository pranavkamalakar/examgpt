import Link from 'next/link';
import { ArrowRight, Upload, Brain, Target, Calendar, MessageSquare, BookOpen, Sparkles } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0b0f19] text-gray-100 antialiased selection:bg-purple-500 selection:text-white">
      {/* Top Navbar */}
      <nav className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-purple-600 p-[1px] shadow-lg shadow-cyan-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[11px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <span className="text-xl font-bold tracking-tight gradient-text">ExamGPT</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-slate-300 hover:text-white transition">
              Login
            </Link>
            <Link
              href="/signup"
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white text-sm font-semibold rounded-xl transition shadow-lg shadow-cyan-950/50"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-24 text-center relative overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl -z-10" />
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-6">
          <Sparkles className="w-4 h-4 text-cyan-400" /> Powered Exclusively by Groq AI & LlamaParse
        </div>

        <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-tight mb-6 gradient-text max-w-4xl mx-auto">
          Turn Previous Year Papers Into High-Yield Exam Predictions
        </h1>

        <p className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
          Upload B.Tech question papers, extract scanned questions using LlamaParse Agentic OCR, and predict upcoming exam questions with Groq AI.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white rounded-2xl text-base font-bold transition shadow-xl shadow-cyan-950/50 hover:scale-105"
          >
            Upload Your First Paper - Free
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <div className="glass-card p-6 rounded-2xl border border-slate-800">
            <div className="text-4xl font-black text-cyan-400 mb-1">10,000+</div>
            <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">Engineering Questions Analyzed</div>
          </div>
          <div className="glass-card p-6 rounded-2xl border border-slate-800">
            <div className="text-4xl font-black text-purple-400 mb-1">3-Paper Lock</div>
            <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">Subject Homogeneity Prerequisite</div>
          </div>
          <div className="glass-card p-6 rounded-2xl border border-slate-800">
            <div className="text-4xl font-black text-emerald-400 mb-1">4-Year Vault</div>
            <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">B.Tech Engineering Formulas</div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-6 py-20">
        <h2 className="text-3xl font-extrabold text-center mb-12 gradient-text">Everything You Need for B.Tech Exams</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <FeatureCard
            icon={<Upload className="w-6 h-6 text-cyan-400" />}
            title="LlamaParse Agentic OCR"
            description="Extract text, equations, and diagrams automatically from scanned PDFs and images."
          />
          <FeatureCard
            icon={<Brain className="w-6 h-6 text-purple-400" />}
            title="Groq AI Pattern Engine"
            description="Discover high-frequency topics, historical trends, and question weightages."
          />
          <FeatureCard
            icon={<Target className="w-6 h-6 text-emerald-400" />}
            title="3-Paper Predictions"
            description="Requires at least 3 papers for the exact same subject with Groq subject validation."
          />
          <FeatureCard
            icon={<BookOpen className="w-6 h-6 text-amber-400" />}
            title="4-Year Formula Vault"
            description="KaTeX LaTeX math rendering & step-by-step interactive numerical equation solver."
          />
          <FeatureCard
            icon={<MessageSquare className="w-6 h-6 text-cyan-400" />}
            title="Groq 24/7 AI Tutor Chat"
            description="Ask engineering doubts, formula derivations, and step-by-step problem explanations."
          />
          <FeatureCard
            icon={<Calendar className="w-6 h-6 text-purple-400" />}
            title="Study Planner"
            description="Auto-generated study schedules based on target exam dates."
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-8 bg-slate-950/80">
        <div className="container mx-auto px-6 text-center text-xs text-slate-500">
          <p>&copy; 2026 ExamGPT. Built for engineering students.</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }) {
  return (
    <div className="glass-card glass-card-hover p-6 rounded-2xl border border-slate-800 space-y-3">
      <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 w-fit">{icon}</div>
      <h3 className="text-lg font-bold text-slate-100">{title}</h3>
      <p className="text-xs text-slate-400 leading-relaxed">{description}</p>
    </div>
  );
}

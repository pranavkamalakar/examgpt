import Link from 'next/link';
import { ArrowRight, Upload, Brain, Target, Calendar, MessageSquare, BookOpen, Sparkles } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 antialiased">
      {/* Top Navbar */}
      <nav className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">ExamGPT</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-slate-300 hover:text-white transition">
              Login
            </Link>
            <Link
              href="/signup"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-24 text-center relative">
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight leading-tight mb-6 text-white max-w-4xl mx-auto">
          Turn Previous Year Papers Into Exam Predictions
        </h1>

        <p className="text-base md:text-lg text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
          Upload B.Tech question papers, extract scanned questions using intelligent OCR, and predict upcoming exam questions with pattern analysis.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold transition"
          >
            Upload Your First Paper - Free
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <div className="bg-slate-900/60 p-6 rounded-xl border border-slate-800">
            <div className="text-3xl font-bold text-indigo-400 mb-1">10,000+</div>
            <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">Engineering Questions Analyzed</div>
          </div>
          <div className="bg-slate-900/60 p-6 rounded-xl border border-slate-800">
            <div className="text-3xl font-bold text-emerald-400 mb-1">3-Paper Lock</div>
            <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">Subject Homogeneity Rule</div>
          </div>
          <div className="bg-slate-900/60 p-6 rounded-xl border border-slate-800">
            <div className="text-3xl font-bold text-amber-400 mb-1">4-Year Vault</div>
            <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">B.Tech Engineering Formulas</div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-6 py-20">
        <h2 className="text-2xl font-bold text-center text-white mb-12">Everything You Need for B.Tech Exams</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <FeatureCard
            icon={<Upload className="w-5 h-5 text-indigo-400" />}
            title="Smart OCR Extraction"
            description="Extract text, equations, and diagrams automatically from scanned PDFs and images."
          />
          <FeatureCard
            icon={<Brain className="w-5 h-5 text-purple-400" />}
            title="Pattern Analysis Engine"
            description="Discover high-frequency topics, historical trends, and question weightages."
          />
          <FeatureCard
            icon={<Target className="w-5 h-5 text-emerald-400" />}
            title="3-Paper Predictions"
            description="Requires at least 3 papers for the exact same subject with automatic subject validation."
          />
          <FeatureCard
            icon={<BookOpen className="w-5 h-5 text-amber-400" />}
            title="4-Year Formula Vault"
            description="KaTeX LaTeX math rendering & step-by-step interactive numerical equation solver."
          />
          <FeatureCard
            icon={<MessageSquare className="w-5 h-5 text-sky-400" />}
            title="24/7 AI Study Assistant"
            description="Ask engineering doubts, formula derivations, and step-by-step problem explanations."
          />
          <FeatureCard
            icon={<Calendar className="w-5 h-5 text-indigo-400" />}
            title="Study Planner"
            description="Auto-generated study schedules based on target exam dates."
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8 bg-slate-950">
        <div className="container mx-auto px-6 text-center text-xs text-slate-500">
          <p>&copy; 2026 ExamGPT. Built for engineering students.</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }) {
  return (
    <div className="bg-slate-900/60 p-6 rounded-xl border border-slate-800 space-y-3 hover:border-slate-700 transition">
      <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 w-fit">{icon}</div>
      <h3 className="text-base font-bold text-slate-100">{title}</h3>
      <p className="text-xs text-slate-400 leading-relaxed">{description}</p>
    </div>
  );
}

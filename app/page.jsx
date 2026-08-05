import Link from 'next/link';
import { ArrowRight, Upload, Brain, Target, Calendar, MessageSquare, BookOpen } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 antialiased">
      {/* Top Navbar */}
      <nav className="border-b border-gray-200 bg-white sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-indigo-600 rounded flex items-center justify-center text-white font-bold text-xs">
              E
            </div>
            <span className="text-xl font-bold text-gray-900">ExamGPT</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition">
              Login
            </Link>
            <Link
              href="/signup"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-md transition"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20 text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 max-w-3xl mx-auto leading-tight mb-6">
          Turn Previous Year Question Papers Into Exam Predictions
        </h1>

        <p className="text-base text-gray-600 mb-8 max-w-xl mx-auto leading-relaxed">
          Upload B.Tech question papers, extract scanned questions automatically, and predict upcoming exam questions.
        </p>

        <div className="flex items-center justify-center gap-4">
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-sm font-semibold transition"
          >
            Get Started Free
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="text-3xl font-bold text-indigo-600 mb-1">10,000+</div>
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">Questions Analyzed</div>
          </div>
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="text-3xl font-bold text-indigo-600 mb-1">3-Paper Rule</div>
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">Subject Homogeneity Lock</div>
          </div>
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="text-3xl font-bold text-indigo-600 mb-1">4-Year Vault</div>
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">B.Tech Engineering Formulas</div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-6 py-16">
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-10">Everything You Need for B.Tech Exams</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <FeatureCard
            icon={<Upload className="w-5 h-5 text-indigo-600" />}
            title="Smart OCR Extraction"
            description="Extract text, equations, and diagrams automatically from scanned PDFs and images."
          />
          <FeatureCard
            icon={<Brain className="w-5 h-5 text-indigo-600" />}
            title="Pattern Analysis Engine"
            description="Discover high-frequency topics, historical trends, and question weightages."
          />
          <FeatureCard
            icon={<Target className="w-5 h-5 text-indigo-600" />}
            title="3-Paper Predictions"
            description="Requires at least 3 papers for the exact same subject with automatic subject validation."
          />
          <FeatureCard
            icon={<BookOpen className="w-5 h-5 text-indigo-600" />}
            title="4-Year Formula Vault"
            description="KaTeX LaTeX math rendering & step-by-step interactive numerical equation solver."
          />
          <FeatureCard
            icon={<MessageSquare className="w-5 h-5 text-indigo-600" />}
            title="24/7 AI Study Assistant"
            description="Ask engineering doubts, formula derivations, and step-by-step problem explanations."
          />
          <FeatureCard
            icon={<Calendar className="w-5 h-5 text-indigo-600" />}
            title="Study Planner"
            description="Auto-generated study schedules based on target exam dates."
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-6 bg-white">
        <div className="container mx-auto px-6 text-center text-xs text-gray-500">
          <p>&copy; 2026 ExamGPT. Built for engineering students.</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }) {
  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-2">
      <div>{icon}</div>
      <h3 className="text-base font-bold text-gray-900">{title}</h3>
      <p className="text-xs text-gray-500 leading-relaxed">{description}</p>
    </div>
  );
}

import Link from 'next/link';
import { ArrowRight, Upload, Brain, Target, Calendar, MessageSquare, Users } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Navigation */}
      <nav className="border-b bg-white/80 backdrop-blur-sm dark:bg-gray-900/80 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-pink-500 rounded-lg" />
            <span className="text-xl font-bold gradient-text">ExamGPT</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">
              Login
            </Link>
            <Link href="/signup" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl md:text-6xl font-bold mb-6 gradient-text">
          Turn Previous Year Papers
          <br />
          Into Exam Predictions
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
          AI-powered analysis that tells you exactly what to study. Upload papers, get predictions, ace your exams.
        </p>
        <Link href="/signup" className="inline-flex items-center gap-2 px-8 py-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition text-lg font-semibold">
          Upload Your First Paper - Free
          <ArrowRight className="w-5 h-5" />
        </Link>

        <div className="mt-16 grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="text-center">
            <div className="text-4xl font-bold text-indigo-600 mb-2">10,000+</div>
            <div className="text-gray-600 dark:text-gray-400">Questions Analyzed</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-indigo-600 mb-2">85%</div>
            <div className="text-gray-600 dark:text-gray-400">Prediction Accuracy</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-indigo-600 mb-2">5,000+</div>
            <div className="text-gray-600 dark:text-gray-400">Students</div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">Everything You Need to Ace Your Exams</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <FeatureCard
            icon={<Upload className="w-8 h-8" />}
            title="Smart Extraction"
            description="Upload PDFs or images. AI extracts every question automatically."
          />
          <FeatureCard
            icon={<Brain className="w-8 h-8" />}
            title="Pattern Analysis"
            description="Discover topic frequency, trends, and repeated question patterns."
          />
          <FeatureCard
            icon={<Target className="w-8 h-8" />}
            title="AI Predictions"
            description="Get confident predictions on what questions will appear next."
          />
          <FeatureCard
            icon={<Calendar className="w-8 h-8" />}
            title="Study Planner"
            description="Auto-generated study schedules based on your exam dates."
          />
          <FeatureCard
            icon={<MessageSquare className="w-8 h-8" />}
            title="AI Chat Assistant"
            description="Ask questions, get explanations, and solve doubts instantly."
          />
          <FeatureCard
            icon={<Users className="w-8 h-8" />}
            title="Collaborate"
            description="Study with friends, share predictions, and discuss questions."
          />
        </div>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-4 py-20 bg-gray-50 dark:bg-gray-800/50 rounded-3xl">
        <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-4 gap-8 max-w-5xl mx-auto">
          <StepCard number="1" title="Upload Papers" description="Add your previous year question papers" />
          <StepCard number="2" title="AI Analyzes" description="Our AI extracts and analyzes patterns" />
          <StepCard number="3" title="Get Predictions" description="See what's likely to be asked" />
          <StepCard number="4" title="Ace Your Exam" description="Study smart, not hard" />
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-4xl font-bold mb-6">Start Preparing Smarter Today</h2>
        <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
          Join thousands of students who are already using ExamGPT
        </p>
        <Link href="/signup" className="inline-flex items-center gap-2 px-8 py-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition text-lg font-semibold">
          Get Started Free
          <ArrowRight className="w-5 h-5" />
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-gray-600 dark:text-gray-400">
          <p>&copy; 2026 ExamGPT. Built for students, by students.</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }) {
  return (
    <div className="p-6 bg-white dark:bg-gray-800 rounded-xl border card-hover">
      <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-4">
        {icon}
      </div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-gray-600 dark:text-gray-400">{description}</p>
    </div>
  );
}

function StepCard({ number, title, description }) {
  return (
    <div className="text-center">
      <div className="w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
        {number}
      </div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-gray-600 dark:text-gray-400">{description}</p>
    </div>
  );
}

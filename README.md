# 🎓 ExamGPT

> **AI-Powered Engineering Exam Prediction & Preparation Platform**

ExamGPT turns previous year question papers into high-yield exam predictions, topic analysis, formula derivations, and step-by-step problem solutions for B.Tech engineering students.

🚀 **Live Demo**: [https://examgpt-lake.vercel.app](https://examgpt-lake.vercel.app)

---

## ✨ Features

- 📄 **Smart Document OCR Extraction**: Upload scanned PDFs or question paper images for automated question extraction.
- 🎯 **3-Paper Same-Subject Prediction Lock**: Enforces a minimum prerequisite of 3 processed question papers belonging to the exact same subject (with AI homogeneity validation) before predictions unlock.
- 📊 **Topic Weightage & Bloom's Difficulty Heatmap**: Visual breakdown of high-frequency exam topics categorized by difficulty (*Easy*, *Medium*, *Hard*).
- 📐 **4-Year B.Tech Formulas Vault & Interactive Solver**: Complete engineering math and science equation library with KaTeX LaTeX rendering and a step-by-step numerical calculator.
- 🤖 **24/7 AI Coursework Assistant**: Ask engineering questions, concept explanations, formula derivations, or step-by-step problem solutions.
- 📝 **Interactive Exam Simulator**: Test yourself under timed exam conditions with model solution hints.
- 📄 **1-Click University PDF Export**: Download predicted question papers formatted as official university exams.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 16 (App Router)](https://nextjs.org/) & [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) & [Lucide React Icons](https://lucide.dev/)
- **Math Rendering**: [KaTeX](https://katex.org/)
- **Backend & Database**: [Supabase](https://supabase.com/) (Auth, PostgreSQL, Storage)
- **AI Models**: Groq AI (`llama-3.3-70b-versatile`, `llama-3.2-11b-vision-preview`) & LlamaParse Agentic OCR
- **Deployment**: [Vercel](https://vercel.com/)

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: `v18.0.0` or higher
- **npm** or **yarn**

### 1. Clone the Repository

```bash
git clone https://github.com/pranavkamalakar/examgpt.git
cd examgpt
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Variables Setup

Create a `.env.local` file in the root directory:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-supabase-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Groq AI Key
GROQ_API_KEY=your_groq_api_key

# LlamaParse Key
LLAMA_CLOUD_API_KEY=your_llamacloud_api_key

# Application Settings
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=ExamGPT
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📊 Build & Production Check

```bash
# Type check and production build
npx tsc --noEmit && npm run build
```

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

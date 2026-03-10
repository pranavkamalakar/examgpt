import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from 'sonner';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'ExamGPT - AI-Powered Exam Preparation',
  description: 'Turn previous year papers into exam predictions with AI-powered analysis',
  keywords: 'exam preparation, AI, question papers, predictions, study planner',
  authors: [{ name: 'ExamGPT Team' }],
  openGraph: {
    title: 'ExamGPT - AI-Powered Exam Preparation',
    description: 'Turn previous year papers into exam predictions',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}

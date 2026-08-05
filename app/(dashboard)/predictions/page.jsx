'use client';

import { useState, useEffect } from 'react';
import { Target, TrendingUp, Sparkles, AlertCircle, CheckCircle2, Download, Lock, Play, Award, BarChart3, HelpCircle } from 'lucide-react';
import { usePapers } from '@/hooks/usePapers';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

export default function PredictionsPage() {
  const { papers, loading: papersLoading } = usePapers();
  const [selectedSubject, setSelectedSubject] = useState('');
  const [predictionData, setPredictionData] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [examSimActive, setExamSimActive] = useState(false);
  const [revealedSolutions, setRevealedSolutions] = useState({});

  // Group processed papers by subject
  const processedPapers = papers.filter((p) => p.processed);
  const subjectMap = {};
  processedPapers.forEach((p) => {
    const sub = p.subject || 'General Engineering';
    if (!subjectMap[sub]) subjectMap[sub] = [];
    subjectMap[sub].push(p);
  });

  const subjectsList = Object.keys(subjectMap);

  useEffect(() => {
    if (subjectsList.length > 0 && !selectedSubject) {
      setSelectedSubject(subjectsList[0]);
    }
  }, [papers]);

  const currentSubjectPapersCount = selectedSubject ? (subjectMap[selectedSubject]?.length || 0) : 0;
  const isPredictionUnlocked = currentSubjectPapersCount >= 3;

  const handleGeneratePredictions = async () => {
    if (!selectedSubject) {
      toast.error('Please select a subject first.');
      return;
    }

    if (currentSubjectPapersCount < 3) {
      toast.error(`At least 3 processed papers of "${selectedSubject}" are required to generate predictions. (Current: ${currentSubjectPapersCount}/3)`);
      return;
    }

    setGenerating(true);
    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectId: selectedSubject,
          subjectName: selectedSubject,
          generateMock: true
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to generate predictions');
      }

      setPredictionData(data.data.predictions);
      toast.success(`AI Predictions generated for ${selectedSubject}!`);
    } catch (error) {
      console.error('Prediction error:', error);
      toast.error(error.message || 'Error generating predictions.');
    } finally {
      setGenerating(false);
    }
  };

  const toggleSolutionReveal = (idx) => {
    setRevealedSolutions((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const exportOfficialPDF = () => {
    if (!predictionData || !selectedSubject) return;

    const content = `
====================================================================
               EXAMGPT AI PREDICTED QUESTION PAPER
====================================================================
Subject: ${selectedSubject.toUpperCase()}
Total Marks: 100                                    Time Allowed: 3 Hours
Instructions: Answer all questions. Question probabilities are computed 
              from historical exam patterns.
====================================================================

SECTION A: HIGH PROBABILITY TOPIC PREDICTIONS
${predictionData.topicProbabilities
  ?.map((t, idx) => `[${idx + 1}] ${t.topic || t.name} (Probability: ${(t.probability * 100).toFixed(0)}%)
    - Reasoning: ${t.reasoning || 'High frequency in previous year papers'}
    - Difficulty: ${t.difficulty || 'Medium'} | Expected Marks: ${t.averageMarks || 10}`)
  .join('\n\n')}

====================================================================
SECTION B: PREDICTED QUESTION PAPER
${predictionData.predictedQuestions
  ?.map((q, idx) => `Q${idx + 1} (${q.marks || 10} Marks) [Probability: ${(q.probability * 100).toFixed(0)}%]:
   ${q.question}
`)
  .join('\n')}
====================================================================
                 END OF PREDICTED QUESTION PAPER
====================================================================
    `.trim();

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ExamGPT-Predicted-Paper-${selectedSubject.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Predicted Question Paper exported!');
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Groq AI Prediction Engine
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight gradient-text">Exam Question Predictions</h1>
          <p className="text-slate-400 text-sm mt-1">
            Predict upcoming exam questions with Groq AI. Requires minimum 3 processed papers for the exact same subject.
          </p>
        </div>
      </div>

      {/* Subject Selection & Readiness Cards */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Select Subject & Check Readiness</h2>
        
        {subjectsList.length === 0 ? (
          <Card className="glass-card border-slate-800 p-8 text-center">
            <AlertCircle className="w-12 h-12 text-amber-400 mx-auto mb-3 opacity-80" />
            <h3 className="text-lg font-bold text-slate-200">No Processed Question Papers Found</h3>
            <p className="text-slate-400 text-sm mt-1 max-w-md mx-auto">
              Please upload at least 3 question papers of the exact same subject in the <strong>Upload Paper</strong> tab to unlock predictions.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {subjectsList.map((subject) => {
              const count = subjectMap[subject]?.length || 0;
              const isReady = count >= 3;
              const isSelected = selectedSubject === subject;

              return (
                <div
                  key={subject}
                  onClick={() => setSelectedSubject(subject)}
                  className={`cursor-pointer glass-card p-5 rounded-2xl border transition-all duration-200 ${
                    isSelected
                      ? 'border-cyan-500/60 bg-gradient-to-br from-cyan-950/40 via-purple-950/30 to-slate-900 shadow-lg shadow-cyan-950/50'
                      : 'border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-slate-100 text-base">{subject}</h3>
                      <p className="text-xs text-slate-400 mt-1">
                        {count} / 3 Papers Uploaded
                      </p>
                    </div>
                    {isReady ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                    ) : (
                      <div className="flex items-center gap-1 text-amber-400 text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-950/60 border border-amber-800/50">
                        <Lock className="w-3 h-3" /> Lock ({count}/3)
                      </div>
                    )}
                  </div>

                  <div className="mt-4">
                    <Progress value={Math.min((count / 3) * 100, 100)} className="h-1.5 bg-slate-800" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Prediction Trigger Banner */}
      {selectedSubject && (
        <Card className="glass-card border-slate-800 p-6 rounded-2xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-1 text-center md:text-left">
              <div className="flex items-center gap-2 justify-center md:justify-start">
                <span className="text-lg font-bold text-slate-100">{selectedSubject}</span>
                {isPredictionUnlocked ? (
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800">
                    Ready for AI Prediction
                  </span>
                ) : (
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-950 text-amber-400 border border-amber-800">
                    Requires {3 - currentSubjectPapersCount} More Paper(s)
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                {isPredictionUnlocked
                  ? 'All 3+ papers for this subject have been validated by Groq AI. Click below to generate predictions.'
                  : `Please upload ${3 - currentSubjectPapersCount} more paper(s) of "${selectedSubject}" to satisfy the 3-paper prerequisite rule.`}
              </p>
            </div>

            <div className="flex gap-3 w-full md:w-auto">
              <Button
                onClick={handleGeneratePredictions}
                disabled={!isPredictionUnlocked || generating}
                className="flex-1 md:flex-initial bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white font-semibold text-sm px-6 py-2.5 rounded-xl shadow-lg shadow-cyan-950/50"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                {generating ? 'Groq AI Analyzing...' : 'Generate AI Predictions'}
              </Button>

              {predictionData && (
                <Button
                  onClick={exportOfficialPDF}
                  variant="outline"
                  className="bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-800 rounded-xl"
                >
                  <Download className="w-4 h-4 mr-2" /> Export Paper
                </Button>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Prediction Output Results */}
      {predictionData && (
        <Tabs defaultValue="topics" className="space-y-6">
          <TabsList className="bg-slate-900/80 border border-slate-800 p-1 rounded-xl">
            <TabsTrigger value="topics" className="text-xs rounded-lg">High Probability Topics</TabsTrigger>
            <TabsTrigger value="questions" className="text-xs rounded-lg">Predicted Question Paper</TabsTrigger>
            <TabsTrigger value="heatmap" className="text-xs rounded-lg">Difficulty Heatmap</TabsTrigger>
            <TabsTrigger value="simulator" className="text-xs rounded-lg">Interactive Exam Simulator</TabsTrigger>
          </TabsList>

          {/* Topics Tab */}
          <TabsContent value="topics" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              {(predictionData.topicProbabilities || []).map((topic, idx) => (
                <Card key={idx} className="glass-card border-slate-800/80 rounded-2xl p-5 hover:border-purple-500/40 transition">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800">
                        {topic.difficulty || 'Medium'}
                      </span>
                      <h3 className="text-base font-bold text-slate-100 mt-1">{topic.topic || topic.name}</h3>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-black text-cyan-400">
                        {((topic.probability || 0.8) * 100).toFixed(0)}%
                      </span>
                      <p className="text-[10px] text-slate-400">Probability</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed mb-3">
                    {topic.reasoning || 'High occurrence pattern detected across previous exam years.'}
                  </p>
                  <Progress value={(topic.probability || 0.8) * 100} className="h-1.5 bg-slate-800" />
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Questions Tab */}
          <TabsContent value="questions" className="space-y-4">
            <div className="space-y-3">
              {(predictionData.predictedQuestions || []).map((q, idx) => (
                <Card key={idx} className="glass-card border-slate-800 rounded-2xl p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-purple-950/80 border border-purple-800 text-purple-300 font-bold flex items-center justify-center flex-shrink-0">
                      Q{idx + 1}
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">{q.topic || 'Core Concept'}</span>
                        <span className="text-xs font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                          {q.marks || 10} Marks
                        </span>
                      </div>
                      <p className="text-sm text-slate-100 font-medium leading-relaxed">{q.question}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Heatmap Tab */}
          <TabsContent value="heatmap" className="space-y-4">
            <Card className="glass-card border-slate-800 rounded-2xl p-6">
              <h3 className="text-base font-bold text-slate-100 mb-4 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-cyan-400" /> Topic Weightage & Difficulty Heatmap
              </h3>
              <div className="space-y-4">
                {['Easy', 'Medium', 'Hard'].map((diff) => {
                  const items = (predictionData.topicProbabilities || []).filter((t) => (t.difficulty || 'Medium') === diff);
                  return (
                    <div key={diff} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className={diff === 'Easy' ? 'text-emerald-400' : diff === 'Medium' ? 'text-amber-400' : 'text-rose-400'}>
                          {diff} Difficulty Topics ({items.length})
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {items.length > 0 ? (
                          items.map((t, idx) => (
                            <span key={idx} className="text-xs px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
                              {t.topic || t.name} ({(t.probability * 100).toFixed(0)}%)
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-slate-500 italic">No topics categorized under {diff}.</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </TabsContent>

          {/* Timed Exam Simulator Tab */}
          <TabsContent value="simulator" className="space-y-4">
            <Card className="glass-card border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                    <Play className="w-5 h-5 text-cyan-400" /> Interactive Exam Test Simulator
                  </h3>
                  <p className="text-xs text-slate-400">Practice predicted questions under exam conditions with step-by-step model answer reveals.</p>
                </div>
                <Button
                  onClick={() => setExamSimActive(!examSimActive)}
                  className="bg-gradient-to-r from-cyan-600 to-blue-600 text-xs font-bold text-white rounded-xl px-4"
                >
                  {examSimActive ? 'Reset Simulator' : 'Start Timed Session'}
                </Button>
              </div>

              <div className="space-y-4">
                {(predictionData.predictedQuestions || []).slice(0, 5).map((q, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                    <div className="flex items-start justify-between">
                      <p className="text-sm font-semibold text-slate-100">
                        Q{idx + 1}: {q.question}
                      </p>
                      <span className="text-xs text-cyan-400 font-bold ml-4">{q.marks || 10} M</span>
                    </div>

                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => toggleSolutionReveal(idx)}
                      className="text-xs text-slate-400 hover:text-cyan-300"
                    >
                      <HelpCircle className="w-3.5 h-3.5 mr-1" />
                      {revealedSolutions[idx] ? 'Hide AI Solution Outline' : 'Reveal AI Model Solution Hints'}
                    </Button>

                    {revealedSolutions[idx] && (
                      <div className="p-3 rounded-lg bg-slate-900 border border-cyan-500/30 text-xs text-slate-300 space-y-1">
                        <p className="font-bold text-cyan-400">Model Answer Key Steps:</p>
                        <p>1. State definition and core engineering principles.</p>
                        <p>2. Draw circuit/block diagram or state mathematical assumptions.</p>
                        <p>3. Derive final equation step-by-step and highlight parameters.</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

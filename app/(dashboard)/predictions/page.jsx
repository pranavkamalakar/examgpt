'use client';

import { useState, useEffect } from 'react';
import { Target, TrendingUp, Sparkles, AlertCircle, CheckCircle2, Download, Lock, Play, BarChart3, HelpCircle } from 'lucide-react';
import { usePapers } from '@/hooks/usePapers';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
      toast.success(`Predictions generated for ${selectedSubject}!`);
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
               EXAMGPT PREDICTED QUESTION PAPER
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
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-white">Exam Predictions</h1>
        <p className="text-xs text-slate-400 mt-1">
          Predict upcoming exam questions based on historical topic frequencies. Requires minimum 3 processed papers for the exact same subject.
        </p>
      </div>

      {/* Subject Selection & Readiness Cards */}
      <div className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Select Subject & Check Readiness</h2>
        
        {subjectsList.length === 0 ? (
          <Card className="bg-slate-900/60 border-slate-800 p-8 text-center rounded-xl">
            <AlertCircle className="w-10 h-10 text-amber-400 mx-auto mb-3 opacity-80" />
            <h3 className="text-base font-semibold text-slate-200">No Processed Question Papers Found</h3>
            <p className="text-slate-400 text-xs mt-1 max-w-md mx-auto">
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
                  className={`cursor-pointer p-4 rounded-xl border transition ${
                    isSelected
                      ? 'border-indigo-500 bg-slate-900'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-slate-100 text-sm">{subject}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {count} / 3 Papers Uploaded
                      </p>
                    </div>
                    {isReady ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    ) : (
                      <div className="flex items-center gap-1 text-amber-400 text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-950 border border-amber-800">
                        <Lock className="w-3 h-3" /> Lock ({count}/3)
                      </div>
                    )}
                  </div>

                  <div className="mt-3">
                    <Progress value={Math.min((count / 3) * 100, 100)} className="h-1 bg-slate-800" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Prediction Trigger Banner */}
      {selectedSubject && (
        <Card className="bg-slate-900/60 border-slate-800 p-6 rounded-xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-1 text-center md:text-left">
              <div className="flex items-center gap-2 justify-center md:justify-start">
                <span className="text-base font-bold text-slate-100">{selectedSubject}</span>
                {isPredictionUnlocked ? (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                    Ready for Prediction
                  </span>
                ) : (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-950 text-amber-400 border border-amber-800">
                    Requires {3 - currentSubjectPapersCount} More Paper(s)
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                {isPredictionUnlocked
                  ? 'All 3+ papers for this subject have been validated. Click below to generate predictions.'
                  : `Please upload ${3 - currentSubjectPapersCount} more paper(s) of "${selectedSubject}" to satisfy the 3-paper prerequisite rule.`}
              </p>
            </div>

            <div className="flex gap-3 w-full md:w-auto">
              <Button
                onClick={handleGeneratePredictions}
                disabled={!isPredictionUnlocked || generating}
                className="flex-1 md:flex-initial bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs px-5 py-2 rounded-lg"
              >
                <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                {generating ? 'Analyzing Papers...' : 'Generate Predictions'}
              </Button>

              {predictionData && (
                <Button
                  onClick={exportOfficialPDF}
                  variant="outline"
                  className="bg-slate-950 border-slate-800 text-slate-200 hover:bg-slate-800 rounded-lg text-xs"
                >
                  <Download className="w-3.5 h-3.5 mr-1.5" /> Export Paper
                </Button>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Prediction Output Results */}
      {predictionData && (
        <Tabs defaultValue="topics" className="space-y-6">
          <TabsList className="bg-slate-900 border border-slate-800 p-1 rounded-lg">
            <TabsTrigger value="topics" className="text-xs rounded">High Probability Topics</TabsTrigger>
            <TabsTrigger value="questions" className="text-xs rounded">Predicted Question Paper</TabsTrigger>
            <TabsTrigger value="heatmap" className="text-xs rounded">Difficulty Heatmap</TabsTrigger>
            <TabsTrigger value="simulator" className="text-xs rounded">Interactive Exam Simulator</TabsTrigger>
          </TabsList>

          {/* Topics Tab */}
          <TabsContent value="topics" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              {(predictionData.topicProbabilities || []).map((topic, idx) => (
                <Card key={idx} className="bg-slate-900/60 border-slate-800 rounded-xl p-5 hover:border-slate-700 transition">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        {topic.difficulty || 'Medium'}
                      </span>
                      <h3 className="text-sm font-bold text-slate-100 mt-1">{topic.topic || topic.name}</h3>
                    </div>
                    <div className="text-right">
                      <span className="text-xl font-extrabold text-indigo-400">
                        {((topic.probability || 0.8) * 100).toFixed(0)}%
                      </span>
                      <p className="text-[10px] text-slate-500">Probability</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed mb-3">
                    {topic.reasoning || 'High occurrence pattern detected across previous exam years.'}
                  </p>
                  <Progress value={(topic.probability || 0.8) * 100} className="h-1 bg-slate-800" />
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Questions Tab */}
          <TabsContent value="questions" className="space-y-4">
            <div className="space-y-3">
              {(predictionData.predictedQuestions || []).map((q, idx) => (
                <Card key={idx} className="bg-slate-900/60 border-slate-800 rounded-xl p-4">
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-lg bg-slate-800 text-indigo-400 font-bold text-xs flex items-center justify-center flex-shrink-0">
                      Q{idx + 1}
                    </div>
                    <div className="flex-1 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-semibold text-indigo-400 uppercase tracking-wider">{q.topic || 'Core Concept'}</span>
                        <span className="text-xs font-semibold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-900">
                          {q.marks || 10} Marks
                        </span>
                      </div>
                      <p className="text-xs text-slate-100 font-medium leading-relaxed">{q.question}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Heatmap Tab */}
          <TabsContent value="heatmap" className="space-y-4">
            <Card className="bg-slate-900/60 border-slate-800 rounded-xl p-6">
              <h3 className="text-sm font-bold text-slate-100 mb-4 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-400" /> Topic Weightage & Difficulty Heatmap
              </h3>
              <div className="space-y-4">
                {['Easy', 'Medium', 'Hard'].map((diff) => {
                  const items = (predictionData.topicProbabilities || []).filter((t) => (t.difficulty || 'Medium') === diff);
                  return (
                    <div key={diff} className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className={diff === 'Easy' ? 'text-emerald-400' : diff === 'Medium' ? 'text-amber-400' : 'text-rose-400'}>
                          {diff} Difficulty Topics ({items.length})
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {items.length > 0 ? (
                          items.map((t, idx) => (
                            <span key={idx} className="text-xs px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300">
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
            <Card className="bg-slate-900/60 border-slate-800 rounded-xl p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                    <Play className="w-4 h-4 text-indigo-400" /> Exam Test Simulator
                  </h3>
                  <p className="text-xs text-slate-400">Practice predicted questions under exam conditions with step-by-step model answer reveals.</p>
                </div>
                <Button
                  onClick={() => setExamSimActive(!examSimActive)}
                  className="bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white rounded-lg px-3 py-1.5"
                >
                  {examSimActive ? 'Reset Simulator' : 'Start Timed Session'}
                </Button>
              </div>

              <div className="space-y-4">
                {(predictionData.predictedQuestions || []).slice(0, 5).map((q, idx) => (
                  <div key={idx} className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2.5">
                    <div className="flex items-start justify-between">
                      <p className="text-xs font-medium text-slate-100">
                        Q{idx + 1}: {q.question}
                      </p>
                      <span className="text-xs text-indigo-400 font-bold ml-4">{q.marks || 10} M</span>
                    </div>

                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => toggleSolutionReveal(idx)}
                      className="text-xs text-slate-400 hover:text-indigo-300"
                    >
                      <HelpCircle className="w-3.5 h-3.5 mr-1" />
                      {revealedSolutions[idx] ? 'Hide Solution Outline' : 'Reveal Model Solution Hints'}
                    </Button>

                    {revealedSolutions[idx] && (
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 space-y-1">
                        <p className="font-semibold text-indigo-400">Model Answer Steps:</p>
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

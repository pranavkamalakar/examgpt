'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Copy, Check, RefreshCw, MessageSquare, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import katex from 'katex';

const PROMPT_CHIPS = [
  '⚡ Explain Fourier Series with an engineering example',
  '📐 How to solve 2nd Order Differential Equations?',
  '💻 Explain Time & Space Complexity of Merge Sort',
  '🔬 State & Explain the Laws of Thermodynamics',
  '📡 Explain Convolution in Signals & Systems'
];

export default function ChatPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I am ExamGPT AI. Ask me anything about your B.Tech engineering coursework, exam preparation, formulas, or step-by-step problem solutions.',
      timestamp: new Date().toISOString()
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (messageText = input) => {
    const query = messageText.trim();
    if (!query || isLoading) return;

    const userMessage = {
      role: 'user',
      content: query,
      timestamp: new Date().toISOString()
    };

    setMessages((prev) => [...prev, userMessage]);
    if (messageText === input) setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId,
          message: query,
          userId: user?.uid || 'guest_user',
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to fetch AI response');
      }

      if (data.data?.conversationId) {
        setConversationId(data.data.conversationId);
      }

      const aiMessage = {
        role: 'assistant',
        content: data.data.message,
        timestamp: new Date().toISOString()
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      toast.error(error.message || 'AI Chat error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const copyMessageContent = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    toast.success('Message content copied to clipboard');
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Helper to render KaTeX math expressions embedded in text
  const renderFormattedText = (text) => {
    // Simple inline LaTeX math renderer matching $...$ or $$...$$
    const parts = text.split(/(\$\$[\s\S]*?\$\$|\$[^\$]+?\$)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('$$') && part.endsWith('$$')) {
        const math = part.slice(2, -2);
        try {
          const html = katex.renderToString(math, { displayMode: true, throwOnError: false });
          return <div key={idx} className="my-2" dangerouslySetInnerHTML={{ __html: html }} />;
        } catch (e) {
          return <code key={idx}>{part}</code>;
        }
      } else if (part.startsWith('$') && part.endsWith('$')) {
        const math = part.slice(1, -1);
        try {
          const html = katex.renderToString(math, { displayMode: false, throwOnError: false });
          return <span key={idx} dangerouslySetInnerHTML={{ __html: html }} />;
        } catch (e) {
          return <code key={idx}>{part}</code>;
        }
      }
      return <span key={idx}>{part}</span>;
    });
  };

  return (
    <div className="h-[calc(100vh-6.5rem)] flex flex-col space-y-4 animate-fade-in">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-950/60 border border-purple-500/30 text-purple-300 text-xs font-semibold uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5" /> Powered by Groq Llama 3.3
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight gradient-text">ExamGPT AI Chat Assistant</h1>
          <p className="text-xs text-slate-400">Ask conceptual engineering questions, formula derivations, or step-by-step problem solutions.</p>
        </div>
      </div>

      {/* Main Chat Container */}
      <Card className="flex-1 glass-card border-slate-800 rounded-2xl flex flex-col overflow-hidden">
        {/* Messages List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex gap-4 ${
                message.role === 'user' ? 'flex-row-reverse' : ''
              }`}
            >
              {/* Avatar */}
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg ${
                  message.role === 'user'
                    ? 'bg-gradient-to-br from-cyan-500 to-blue-600 shadow-cyan-500/20'
                    : 'bg-gradient-to-br from-purple-600 via-indigo-600 to-cyan-500 shadow-purple-500/20'
                }`}
              >
                {message.role === 'user' ? (
                  <User className="w-5 h-5 text-white" />
                ) : (
                  <Bot className="w-5 h-5 text-white" />
                )}
              </div>

              {/* Message Bubble */}
              <div className={`group relative max-w-[80%] space-y-1`}>
                <div
                  className={`p-4 rounded-2xl text-sm leading-relaxed ${
                    message.role === 'user'
                      ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-tr-none shadow-md shadow-cyan-950/50'
                      : 'bg-slate-900/90 border border-slate-800 text-slate-200 rounded-tl-none shadow-md shadow-slate-950/50'
                  }`}
                >
                  <div className="whitespace-pre-wrap">{renderFormattedText(message.content)}</div>
                </div>

                <div className="flex items-center gap-2 px-1 text-[10px] text-slate-500">
                  <span>{new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  <button
                    onClick={() => copyMessageContent(message.content, index)}
                    className="opacity-0 group-hover:opacity-100 transition hover:text-slate-300"
                    title="Copy text"
                  >
                    {copiedIndex === index ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Loading state */}
          {isLoading && (
            <div className="flex gap-4">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 via-indigo-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
                <Bot className="w-5 h-5 text-white animate-pulse" />
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 rounded-tl-none flex items-center gap-2 text-slate-400 text-sm">
                <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
                <span>ExamGPT AI is generating solution...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Prompt Chips Bar */}
        <div className="px-4 py-2 border-t border-slate-800/60 bg-slate-950/50 flex gap-2 overflow-x-auto no-scrollbar">
          {PROMPT_CHIPS.map((chip, i) => (
            <button
              key={i}
              onClick={() => handleSend(chip)}
              className="px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-300 text-xs flex-shrink-0 transition-all duration-200"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Input Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/90">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask an engineering concept, math formula, or question..."
              className="flex-1 bg-slate-900 border-slate-800 text-slate-100 text-sm focus:border-cyan-500 rounded-xl"
              disabled={isLoading}
            />
            <Button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="bg-gradient-to-r from-purple-600 to-cyan-600 text-white hover:from-purple-500 hover:to-cyan-500 rounded-xl px-5"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}

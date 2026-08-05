'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Copy, Check, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import katex from 'katex';

const PROMPT_CHIPS = [
  'Explain Fourier Series with an engineering example',
  'How to solve 2nd Order Differential Equations?',
  'Explain Time & Space Complexity of Merge Sort',
  'State and explain the Laws of Thermodynamics',
  'Explain Convolution in Signals & Systems'
];

export default function ChatPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I am your ExamGPT Assistant. Ask me anything about your engineering coursework, exam preparation, formulas, or step-by-step problem solutions.',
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
          context: { type: 'general' }
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to fetch response');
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
      toast.error(error.message || 'Chat error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const copyMessageContent = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const renderFormattedText = (text) => {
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
    <div className="h-[calc(100vh-6.5rem)] flex flex-col space-y-4">
      {/* Header */}
      <div className="border-b border-gray-200 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">Chat Assistant</h1>
        <p className="text-xs text-gray-500 mt-1">Ask questions about engineering concepts, formulas, or problem solutions.</p>
      </div>

      {/* Main Chat Container */}
      <Card className="flex-1 bg-white border-gray-200 rounded-lg flex flex-col overflow-hidden">
        {/* Messages List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex gap-3 ${
                message.role === 'user' ? 'flex-row-reverse' : ''
              }`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-white text-xs font-bold ${
                  message.role === 'user'
                    ? 'bg-indigo-600'
                    : 'bg-gray-700'
                }`}
              >
                {message.role === 'user' ? (
                  <User className="w-4 h-4" />
                ) : (
                  <Bot className="w-4 h-4 text-white" />
                )}
              </div>

              {/* Message Bubble */}
              <div className="group relative max-w-[80%] space-y-1">
                <div
                  className={`p-4 rounded-lg text-sm leading-relaxed ${
                    message.role === 'user'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 border border-gray-200 text-gray-900'
                  }`}
                >
                  <div className="whitespace-pre-wrap">{renderFormattedText(message.content)}</div>
                </div>

                <div className="flex items-center gap-2 px-1 text-[10px] text-gray-400">
                  <span>{new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  <button
                    onClick={() => copyMessageContent(message.content, index)}
                    className="opacity-0 group-hover:opacity-100 transition hover:text-gray-600"
                    title="Copy text"
                  >
                    {copiedIndex === index ? <Check className="w-3 h-3 text-green-600" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Loading state */}
          {isLoading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center">
                <Bot className="w-4 h-4 text-white animate-pulse" />
              </div>
              <div className="p-4 rounded-lg bg-gray-100 border border-gray-200 flex items-center gap-2 text-gray-600 text-xs">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                <span>Thinking...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Prompt Chips Bar */}
        <div className="px-4 py-2 border-t border-gray-200 bg-gray-50 flex gap-2 overflow-x-auto no-scrollbar">
          {PROMPT_CHIPS.map((chip, i) => (
            <button
              key={i}
              onClick={() => handleSend(chip)}
              className="px-3 py-1 rounded bg-white border border-gray-300 hover:border-indigo-500 text-gray-700 text-xs flex-shrink-0 transition"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Input Footer */}
        <div className="p-4 border-t border-gray-200 bg-white">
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
              className="flex-1 bg-white border-gray-300 text-gray-900 text-sm focus:border-indigo-500 rounded-md"
              disabled={isLoading}
            />
            <Button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-md px-4"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}

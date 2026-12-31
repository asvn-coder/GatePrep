import { useEffect, useRef, useState } from 'react';
import { Loader2, MessageSquare, Send, X } from 'lucide-react';
import type { GateChatMessage, GateQuestion } from '../data/gateQuestions';

interface GateTutorDrawerProps {
  open: boolean;
  question: GateQuestion;
  messages: GateChatMessage[];
  onSendMessage: (questionId: string, text: string) => void;
  onClose: () => void;
  dark?: boolean;
  isLoading?: boolean;
  errorMessage?: string;
}

export function GateTutorDrawer({
  open,
  question,
  messages,
  onSendMessage,
  onClose,
  dark = false,
  isLoading = false,
  errorMessage = '',
}: GateTutorDrawerProps) {
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open, messages.length, isLoading]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned || isLoading) return;
    onSendMessage(question.id, cleaned);
    setDraft('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[1px]">
      <div className="flex-1" onClick={onClose} aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`AI Doubt Solver for Question ${question.number}`}
        className={`flex h-full w-full max-w-md flex-col border-l shadow-2xl ${
          dark
            ? 'border-slate-800 bg-[#0F172A] text-slate-100'
            : 'border-slate-200 bg-white text-slate-900'
        }`}
      >
        <div
          className={`flex items-start justify-between border-b px-5 py-4 ${
            dark ? 'border-slate-800' : 'border-slate-200'
          }`}
        >
          <div>
            <div className="flex items-center gap-2">
              <MessageSquare
                className={`h-4 w-4 ${dark ? 'text-sky-400' : 'text-blue-700'}`}
                aria-hidden="true"
              />
              <h2 className={`font-display text-sm font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>
                AI Doubt Solver · Q{question.number}
              </h2>
            </div>
            <p className={`mt-1 text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
              {question.topic} · Ask in English or Hinglish
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Doubt Solver"
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
              dark
                ? 'text-slate-400 hover:bg-slate-800 hover:text-white'
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[88%] whitespace-pre-line rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? dark
                      ? 'bg-sky-500 text-slate-950 font-medium'
                      : 'bg-blue-700 text-white'
                    : dark
                      ? 'border border-slate-700 bg-slate-900 text-slate-200'
                      : 'border border-slate-200 bg-[#F4F6F9] text-slate-800'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div
                className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs ${
                  dark
                    ? 'border-slate-700 bg-slate-900 text-slate-300'
                    : 'border-slate-200 bg-[#F4F6F9] text-slate-600'
                }`}
              >
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                Thinking through this step...
              </div>
            </div>
          )}

          {errorMessage && (
            <p
              role="alert"
              className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900"
            >
              {errorMessage}
            </p>
          )}
          <div ref={endRef} />
        </div>

        <div className={`border-t p-4 ${dark ? 'border-slate-800' : 'border-slate-200'}`}>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {question.suggestedDoubts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isLoading}
                onClick={() => onSendMessage(question.id, prompt)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 ${
                  dark
                    ? 'border-slate-700 bg-slate-900 text-slate-300 hover:border-sky-400/50 hover:text-sky-300'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-800'
                }`}
              >
                {prompt}
              </button>
            ))}
          </div>
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <label htmlFor="gate-tutor-input" className="sr-only">
              Ask a doubt about Question {question.number}
            </label>
            <input
              id="gate-tutor-input"
              type="text"
              value={draft}
              disabled={isLoading}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask why a step works..."
              className={`min-w-0 flex-1 rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus-visible:ring-2 disabled:opacity-60 ${
                dark
                  ? 'border-slate-700 bg-slate-950 text-white placeholder:text-slate-500 focus:border-sky-400 focus-visible:ring-sky-400/20'
                  : 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus-visible:ring-blue-700/15'
              }`}
            />
            <button
              type="submit"
              disabled={isLoading || !draft.trim()}
              aria-label="Send doubt"
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors disabled:opacity-50 ${
                dark
                  ? 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                  : 'bg-blue-700 text-white hover:bg-blue-800'
              }`}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}

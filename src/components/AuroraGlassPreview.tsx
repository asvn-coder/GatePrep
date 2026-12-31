import { useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import type { ChatMessage, SampleQuestion } from '../data/sampleQuestions';

interface AuroraGlassPreviewProps {
  questions: SampleQuestion[];
  activeQuestionId: string;
  onSelectQuestion: (id: string) => void;
  chatByQuestion: Record<string, ChatMessage[]>;
  onSendMessage: (questionId: string, text: string) => void;
}

export function AuroraGlassPreview({
  questions,
  activeQuestionId,
  onSelectQuestion,
  chatByQuestion,
  onSendMessage,
}: AuroraGlassPreviewProps) {
  const question =
    questions.find((q) => q.id === activeQuestionId) ?? questions[0];
  const [draft, setDraft] = useState('');

  const messages = chatByQuestion[question.id] ?? question.initialChat;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    onSendMessage(question.id, cleaned);
    setDraft('');
  };

  return (
    <div className="relative min-h-[calc(100vh-61px)] overflow-x-clip bg-[#080B16] text-white">
      {/* Subtle diffused ambient sapphire & cyan washes */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-32 left-[-8%] h-[420px] w-[520px] rounded-full bg-indigo-600/28 blur-[120px]" />
        <div className="absolute top-[28%] right-[-6%] h-[420px] w-[460px] rounded-full bg-cyan-500/20 blur-[130px]" />
        <div className="absolute bottom-[-120px] left-[32%] h-[360px] w-[520px] rounded-full bg-sky-600/18 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1380px] px-4 py-6 sm:px-7 sm:py-8">
        {/* Question switcher */}
        <div className="mb-5 flex flex-wrap items-center gap-2">
          {questions.map((q) => {
            const active = q.id === question.id;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => onSelectQuestion(q.id)}
                className={`rounded-xl border px-3.5 py-2 text-xs font-medium whitespace-nowrap backdrop-blur-md transition-colors ${
                  active
                    ? 'border-sky-300/50 bg-sky-400/20 text-white'
                    : 'border-white/12 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                Q{q.number} · {q.title}
              </button>
            );
          })}
        </div>

        {/* Two frosted-glass panels */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_390px]">
          <main className="rounded-3xl border border-white/12 bg-white/[0.06] p-6 backdrop-blur-xl sm:p-8">
            <p className="text-xs tracking-wide text-sky-300">
              Question {question.number} · {question.subject} · {question.difficulty}
            </p>
            <h1 className="font-display mt-2 text-2xl font-semibold tracking-wide text-white sm:text-3xl [text-wrap:balance]">
              {question.title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-200">
              {question.prompt}
            </p>

            {question.equationDisplay && (
              <div className="mt-6 flex items-center justify-center rounded-2xl border border-sky-200/25 bg-sky-300/10 px-6 py-5 backdrop-blur-md">
                <p className="font-mono-math text-xl font-semibold text-white sm:text-2xl">
                  {question.equationDisplay}
                </p>
              </div>
            )}

            <h2 className="font-display mt-8 text-sm font-semibold tracking-wide text-slate-200">
              Breakdown
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-3">
              {question.steps.map((step, idx) => (
                <div
                  key={step.id}
                  className="flex flex-col rounded-2xl border border-white/12 bg-white/[0.05] p-4 backdrop-blur-md"
                >
                  <span className="font-mono-math text-xs font-medium text-sky-300">
                    Step {idx + 1}
                  </span>
                  <h3 className="mt-1.5 text-sm font-semibold text-white">
                    {step.title}
                  </h3>
                  {step.formula && (
                    <code className="font-mono-math mt-3 block overflow-x-auto rounded-xl bg-black/25 px-3 py-2 text-xs text-cyan-200">
                      {step.formula}
                    </code>
                  )}
                  <p className="mt-3 text-xs leading-relaxed text-slate-200/90">
                    {step.explanation}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-baseline justify-between rounded-2xl border border-white/15 bg-white/[0.08] px-5 py-4">
              <span className="text-xs font-medium text-slate-300">
                Final Answer
              </span>
              <span className="font-mono-math text-lg font-semibold text-white">
                {question.finalAnswer}
              </span>
            </div>
          </main>

          {/* Frosted glass AI Tutor panel */}
          <aside className="flex flex-col rounded-3xl border border-white/12 bg-white/[0.06] backdrop-blur-xl lg:sticky lg:top-[80px] lg:h-[calc(100vh-175px)] lg:max-h-[700px]">
            <div className="border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-2">
                <MessageSquare
                  className="h-4 w-4 text-sky-300"
                  aria-hidden="true"
                />
                <h2 className="font-display text-sm font-semibold text-white">
                  AI Tutor
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-300/80">
                Context locked to Question {question.number}
              </p>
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
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-sky-400/30 text-white border border-sky-200/30'
                        : 'bg-white/[0.09] text-slate-100 border border-white/10'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-white/10 p-4">
              <div className="mb-3 flex flex-wrap gap-1.5">
                {question.suggestedDoubts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => onSendMessage(question.id, prompt)}
                    className="rounded-lg border border-white/12 bg-white/[0.05] px-2.5 py-1.5 text-[11px] text-slate-200 transition-colors hover:bg-sky-400/20 hover:text-white"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
              <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <label htmlFor="aurora-tutor-input" className="sr-only">
                  Ask AI Tutor
                </label>
                <input
                  id="aurora-tutor-input"
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Ask anything about this solution..."
                  className="min-w-0 flex-1 rounded-xl border border-white/15 bg-black/25 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-sky-300/60 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Send doubt"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-400/80 text-slate-950 transition-colors hover:bg-sky-300"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

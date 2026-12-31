import { useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Eye,
  EyeOff,
  MessageSquare,
  Send,
  X,
} from 'lucide-react';
import type { ChatMessage, SampleQuestion } from '../data/sampleQuestions';

interface DarkFocusPreviewProps {
  questions: SampleQuestion[];
  activeQuestionId: string;
  onSelectQuestion: (id: string) => void;
  chatByQuestion: Record<string, ChatMessage[]>;
  onSendMessage: (questionId: string, text: string) => void;
}

export function DarkFocusPreview({
  questions,
  activeQuestionId,
  onSelectQuestion,
  chatByQuestion,
  onSendMessage,
}: DarkFocusPreviewProps) {
  const currentIndex = Math.max(
    0,
    questions.findIndex((q) => q.id === activeQuestionId)
  );
  const activeQuestion = questions[currentIndex] ?? questions[0];

  const [revealedSteps, setRevealedSteps] = useState<Record<string, boolean>>({
    's1': true,
    's2': true,
    'p1': true,
    'c1': true,
  });
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [draft, setDraft] = useState('');

  const allRevealed = activeQuestion.steps.every((s) => revealedSteps[s.id]);
  const messages = chatByQuestion[activeQuestion.id] ?? activeQuestion.initialChat;

  const toggleStep = (stepId: string) => {
    setRevealedSteps((prev) => ({ ...prev, [stepId]: !prev[stepId] }));
  };

  const toggleRevealAll = () => {
    const nextValue = !allRevealed;
    setRevealedSteps((prev) => {
      const updated = { ...prev };
      for (const s of activeQuestion.steps) {
        updated[s.id] = nextValue;
      }
      return updated;
    });
  };

  const goPrev = () => {
    const nextIdx = (currentIndex - 1 + questions.length) % questions.length;
    onSelectQuestion(questions[nextIdx].id);
  };

  const goNext = () => {
    const nextIdx = (currentIndex + 1) % questions.length;
    onSelectQuestion(questions[nextIdx].id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    onSendMessage(activeQuestion.id, cleaned);
    setDraft('');
  };

  return (
    <div className="flex min-h-[calc(100vh-61px)] flex-col bg-[#0F1419] text-slate-100">
      {/* Slim studio toolbar */}
      <div className="border-b border-[#232C37] bg-[#131920] px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-sm">
            <span className="font-mono-math text-xs text-slate-400">
              Q{activeQuestion.number} of {questions.length}
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="text-xs text-slate-300">
              {activeQuestion.subject} · {activeQuestion.difficulty}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous question"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#2A3441] bg-[#171E26] text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next question"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#2A3441] bg-[#171E26] text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={toggleRevealAll}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 text-xs font-medium text-amber-300 whitespace-nowrap transition-colors hover:bg-amber-500/20"
            >
              {allRevealed ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  Hide Steps
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  Reveal All
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium whitespace-nowrap transition-colors ${
                drawerOpen
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-[#2A3441] bg-[#171E26] text-slate-200 hover:border-slate-500'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              AI Tutor
            </button>
          </div>
        </div>
      </div>

      {/* Main content area */}
      <div
        className={`mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 ${
          drawerOpen ? 'lg:grid-cols-[minmax(0,1fr)_370px]' : ''
        }`}
      >
        <main className="px-5 py-8 sm:px-10 lg:py-12">
          <div className="mx-auto max-w-[66ch]">
            <p className="text-xs tracking-wide text-emerald-400">
              {activeQuestion.keyConcept}
            </p>
            <h1 className="font-display mt-2 text-2xl font-semibold tracking-wide text-white sm:text-3xl [text-wrap:balance]">
              {activeQuestion.title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-300">
              {activeQuestion.prompt}
            </p>

            {activeQuestion.equationDisplay && (
              <div className="mt-5 rounded-xl border border-[#26303C] bg-[#171E26] px-5 py-4">
                <p className="font-mono-math text-lg font-medium text-white">
                  {activeQuestion.equationDisplay}
                </p>
              </div>
            )}

            <div className="mt-7 space-y-3">
              {activeQuestion.steps.map((step, index) => {
                const open = Boolean(revealedSteps[step.id]);
                return (
                  <div
                    key={step.id}
                    className={`rounded-xl border transition-colors ${
                      open
                        ? 'border-emerald-500/35 bg-[#171E26]'
                        : 'border-[#26303C] bg-[#141A21]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleStep(step.id)}
                      aria-expanded={open}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`font-mono-math flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-medium ${
                            open
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-[#222B35] text-amber-300'
                          }`}
                        >
                          {index + 1}
                        </span>
                        <span className="text-sm font-medium tracking-wide text-white">
                          {open
                            ? step.title
                            : `Click to reveal Step ${index + 1}`}
                        </span>
                      </span>
                      {open ? (
                        <ChevronUp
                          className="h-4 w-4 shrink-0 text-slate-400"
                          aria-hidden="true"
                        />
                      ) : (
                        <ChevronDown
                          className="h-4 w-4 shrink-0 text-amber-300"
                          aria-hidden="true"
                        />
                      )}
                    </button>

                    {open && (
                      <div className="border-t border-[#232C37] px-5 pt-4 pb-5">
                        {step.formula && (
                          <div className="overflow-x-auto rounded-lg border border-[#26303C] bg-[#0F1419] px-4 py-2.5">
                            <code className="font-mono-math text-sm text-emerald-300">
                              {step.formula}
                            </code>
                          </div>
                        )}
                        <p className="mt-3 text-sm leading-relaxed text-slate-300">
                          {step.explanation}
                        </p>
                        <p className="mt-2.5 text-xs text-slate-400">
                          Tip: {step.tip}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {allRevealed && (
              <div className="mt-5 flex items-baseline justify-between rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-5 py-4">
                <span className="text-xs font-medium text-emerald-300">
                  Final Answer
                </span>
                <span className="font-mono-math text-base font-semibold text-white">
                  {activeQuestion.finalAnswer}
                </span>
              </div>
            )}
          </div>
        </main>

        {/* Right AI Doubt Drawer */}
        {drawerOpen && (
          <aside className="flex flex-col border-t border-[#232C37] bg-[#131920] lg:sticky lg:top-[61px] lg:h-[calc(100vh-61px)] lg:border-t-0 lg:border-l">
            <div className="flex items-center justify-between border-b border-[#232C37] px-5 py-4">
              <div>
                <h2 className="font-display text-sm font-semibold text-white">
                  AI Doubt Solver
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Focused on Question {activeQuestion.number}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close AI Tutor drawer"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-[#1E2630] hover:text-white"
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
                    className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#222C38] text-slate-100'
                        : 'border border-emerald-500/30 bg-emerald-500/12 text-emerald-50'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-[#232C37] p-4">
              <div className="mb-3 flex flex-wrap gap-1.5">
                {activeQuestion.suggestedDoubts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => onSendMessage(activeQuestion.id, prompt)}
                    className="rounded-lg border border-[#2A3441] bg-[#171E26] px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:border-emerald-500/40 hover:text-emerald-200"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
              <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <label htmlFor="dark-tutor-input" className="sr-only">
                  Ask anything about Question {activeQuestion.number}
                </label>
                <input
                  id="dark-tutor-input"
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Ask anything about Step 2..."
                  className="min-w-0 flex-1 rounded-lg border border-[#2A3441] bg-[#0F1419] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/20"
                />
                <button
                  type="submit"
                  aria-label="Send doubt"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white transition-colors hover:bg-emerald-500"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

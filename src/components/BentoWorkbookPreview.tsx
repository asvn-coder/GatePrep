import { useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  MessageSquare,
  Send,
} from 'lucide-react';
import type { ChatMessage, SampleQuestion } from '../data/sampleQuestions';

interface BentoWorkbookPreviewProps {
  questions: SampleQuestion[];
  activeQuestionId: string;
  onSelectQuestion: (id: string) => void;
  chatByQuestion: Record<string, ChatMessage[]>;
  onSendMessage: (questionId: string, text: string) => void;
}

export function BentoWorkbookPreview({
  questions,
  activeQuestionId,
  onSelectQuestion,
  chatByQuestion,
  onSendMessage,
}: BentoWorkbookPreviewProps) {
  const currentIdx = Math.max(
    0,
    questions.findIndex((q) => q.id === activeQuestionId)
  );
  const question = questions[currentIdx] ?? questions[0];
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [draft, setDraft] = useState('');

  const safeStepIdx = Math.min(activeStepIdx, question.steps.length - 1);
  const activeStep = question.steps[safeStepIdx];
  const messages = chatByQuestion[question.id] ?? question.initialChat;

  const switchQuestion = (delta: number) => {
    const nextIdx = (currentIdx + delta + questions.length) % questions.length;
    onSelectQuestion(questions[nextIdx].id);
    setActiveStepIdx(0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    onSendMessage(question.id, cleaned);
    setDraft('');
  };

  return (
    <div className="min-h-[calc(100vh-61px)] bg-[#F0F2F7] text-slate-900">
      <div className="mx-auto max-w-[1320px] px-4 py-6 sm:px-8 sm:py-8">
        {/* Compact question switcher bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {questions.map((q) => {
              const active = q.id === question.id;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    onSelectQuestion(q.id);
                    setActiveStepIdx(0);
                  }}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  Q{q.number} · {q.subject}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => switchQuestion(-1)}
              aria-label="Previous question"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-700 transition-colors hover:bg-slate-100"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => switchQuestion(1)}
              aria-label="Next question"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-700 transition-colors hover:bg-slate-100"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Vibrant Swiss Bento Grid */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Tile 1: Problem Statement (7 cols) */}
          <section className="flex flex-col justify-between rounded-3xl bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Problem {question.number} · {question.difficulty} ·{' '}
                {question.keyConcept}
              </p>
              <h1 className="font-display mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
                {question.title}
              </h1>
              <p className="mt-2.5 text-base leading-relaxed text-slate-600">
                {question.prompt}
              </p>
            </div>

            {question.equationDisplay && (
              <div className="mt-6 rounded-2xl bg-[#F4F6FB] px-5 py-4">
                <p className="font-mono-math text-lg font-semibold text-slate-900 sm:text-2xl">
                  {question.equationDisplay}
                </p>
              </div>
            )}
          </section>

          {/* Tile 2: Bold Coral Key Formula / Tip (5 cols) */}
          <section className="flex flex-col justify-between rounded-3xl bg-[#FFF3EB] p-6 text-orange-950 sm:p-7 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-orange-700">
                <Lightbulb className="h-4 w-4" aria-hidden="true" />
                Key Formula & Tip
              </div>
              <p className="mt-3 text-sm font-medium text-orange-900">
                Active Step {safeStepIdx + 1}: {activeStep.title}
              </p>
              {activeStep.formula && (
                <div className="mt-3 overflow-x-auto rounded-2xl bg-white px-4 py-3.5 shadow-xs">
                  <code className="font-mono-math text-sm font-semibold text-orange-950">
                    {activeStep.formula}
                  </code>
                </div>
              )}
            </div>
            <p className="mt-5 text-sm leading-relaxed text-orange-900/85">
              {activeStep.tip}
            </p>
          </section>

          {/* Tile 3: Bold Cobalt Final Answer (4 cols) */}
          <section className="flex flex-col justify-between rounded-3xl bg-[#2563EB] p-6 text-white sm:p-7 lg:col-span-4">
            <p className="text-xs font-medium text-blue-100">Final Answer</p>
            <p className="font-mono-math mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              {question.finalAnswer}
            </p>
            <p className="mt-4 text-xs text-blue-100">
              Option {question.correctKey} verified across all {question.steps.length} steps.
            </p>
          </section>

          {/* Tile 4: Interactive Step Timeline Strip (8 cols) */}
          <section className="rounded-3xl bg-white p-6 shadow-xs sm:p-7 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-slate-900">
                Learning Path
              </h2>
              <span className="font-mono-math text-xs text-slate-500">
                Step {safeStepIdx + 1} of {question.steps.length}
              </span>
            </div>

            <div
              className="mt-4 grid grid-cols-3 gap-2"
              role="tablist"
              aria-label="Solution steps"
            >
              {question.steps.map((step, idx) => {
                const isSelected = idx === safeStepIdx;
                return (
                  <button
                    key={step.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveStepIdx(idx)}
                    className={`rounded-2xl px-3 py-3 text-left transition-colors ${
                      isSelected
                        ? 'bg-[#DCFCE7] text-emerald-950'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    <span className="font-mono-math block text-[11px] font-semibold opacity-75">
                      Step {idx + 1}
                    </span>
                    <span className="mt-0.5 block truncate text-xs font-semibold">
                      {step.title}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 rounded-2xl bg-[#F4F6FB] p-5">
              <h3 className="text-sm font-bold text-slate-900">
                {activeStep.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {activeStep.explanation}
              </p>
              {safeStepIdx < question.steps.length - 1 && (
                <button
                  type="button"
                  onClick={() => setActiveStepIdx(safeStepIdx + 1)}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:underline"
                >
                  Next step
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </section>

          {/* Tile 5: Full-width Live AI Tutor Tile (12 cols) */}
          <section className="rounded-3xl bg-white p-6 shadow-xs sm:p-7 lg:col-span-12">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <MessageSquare
                  className="h-4 w-4 text-[#2563EB]"
                  aria-hidden="true"
                />
                <h2 className="font-display text-base font-bold text-slate-900">
                  Live AI Tutor
                </h2>
                <span className="text-xs text-slate-500">
                  · Ask about Step {safeStepIdx + 1} or anything else
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {question.suggestedDoubts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => onSendMessage(question.id, prompt)}
                    className="rounded-xl bg-[#F0F2F7] px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-blue-50 hover:text-[#2563EB]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {messages.slice(-4).map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-[#F4F6FB] text-slate-800'
                  }`}
                >
                  <span className="mr-1.5 text-xs font-semibold opacity-75">
                    {msg.role === 'user' ? 'You:' : 'Tutor:'}
                  </span>
                  {msg.text}
                </div>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="mt-4 flex items-center gap-2.5">
              <label htmlFor="bento-tutor-input" className="sr-only">
                Ask AI Tutor a question
              </label>
              <input
                id="bento-tutor-input"
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Stuck on a step? Ask in English or Hinglish..."
                className="min-w-0 flex-1 rounded-2xl bg-[#F4F6FB] px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30"
              />
              <button
                type="submit"
                className="inline-flex h-11 items-center gap-2 rounded-2xl bg-[#2563EB] px-5 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-700"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                Ask
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}

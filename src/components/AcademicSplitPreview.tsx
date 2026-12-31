import { useMemo, useState } from 'react';
import {
  Check,
  ChevronRight,
  Search,
  Send,
  BookOpen,
  MessageSquare,
} from 'lucide-react';
import type { ChatMessage, SampleQuestion } from '../data/sampleQuestions';
import { filterQuestions } from '../utils/studyLogic';

interface AcademicSplitPreviewProps {
  questions: SampleQuestion[];
  activeQuestionId: string;
  onSelectQuestion: (id: string) => void;
  chatByQuestion: Record<string, ChatMessage[]>;
  onSendMessage: (questionId: string, text: string) => void;
  completedIds: string[];
  onToggleComplete: (questionId: string) => void;
}

const SUBJECTS = ['All', 'Mathematics', 'Physics', 'Calculus'] as const;

export function AcademicSplitPreview({
  questions,
  activeQuestionId,
  onSelectQuestion,
  chatByQuestion,
  onSendMessage,
  completedIds,
  onToggleComplete,
}: AcademicSplitPreviewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [subject, setSubject] = useState<string>('All');
  const [draft, setDraft] = useState('');

  const filtered = useMemo(
    () => filterQuestions(questions, searchQuery, subject),
    [questions, searchQuery, subject]
  );

  const activeQuestion =
    questions.find((q) => q.id === activeQuestionId) ?? questions[0];
  const messages = chatByQuestion[activeQuestion.id] ?? activeQuestion.initialChat;
  const isCompleted = completedIds.includes(activeQuestion.id);
  const progressPct = Math.round((completedIds.length / questions.length) * 100);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    onSendMessage(activeQuestion.id, cleaned);
    setDraft('');
  };

  return (
    <div className="min-h-[calc(100vh-61px)] bg-[#F7F7F5] text-slate-900">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)_360px]">
        {/* Left column: Question index & progress */}
        <aside className="border-b border-slate-200/90 bg-white lg:sticky lg:top-[61px] lg:h-[calc(100vh-61px)] lg:overflow-y-auto lg:border-r lg:border-b-0">
          <div className="p-5">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-sm font-semibold text-slate-900">
                Question Bank
              </h2>
              <span className="font-mono-math text-xs text-slate-500">
                {completedIds.length}/{questions.length} done
              </span>
            </div>

            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-700 transition-transform duration-300"
                style={{
                  transform: `scaleX(${Math.max(0.02, progressPct / 100)})`,
                  transformOrigin: 'left',
                }}
              />
            </div>

            <div className="relative mt-4">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <label htmlFor="academic-search" className="sr-only">
                Search questions
              </label>
              <input
                id="academic-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search questions..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-700 focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700/20"
              />
            </div>

            <div
              className="mt-3 flex items-center gap-1 overflow-x-auto"
              role="tablist"
              aria-label="Filter by subject"
            >
              {SUBJECTS.map((subj) => {
                const active = subject === subj;
                const displayLabel = subj === 'Mathematics' ? 'Math' : subj;
                return (
                  <button
                    key={subj}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSubject(subj)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-indigo-700 text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {displayLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-200/80 px-3 py-3">
            {filtered.length === 0 ? (
              <p className="px-2 py-6 text-center text-sm text-slate-500">
                No questions match "{searchQuery}".
              </p>
            ) : (
              <ul className="space-y-1">
                {filtered.map((q) => {
                  const selected = q.id === activeQuestion.id;
                  const done = completedIds.includes(q.id);
                  return (
                    <li key={q.id}>
                      <button
                        type="button"
                        onClick={() => onSelectQuestion(q.id)}
                        className={`flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                          selected
                            ? 'bg-indigo-50 text-indigo-950'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono-math text-[11px] font-medium ${
                            done
                              ? 'bg-emerald-100 text-emerald-800'
                              : selected
                                ? 'bg-indigo-700 text-white'
                                : 'bg-slate-100 text-slate-600'
                          }`}
                          aria-label={done ? 'Completed' : `Question ${q.number}`}
                        >
                          {done ? <Check className="h-3.5 w-3.5" /> : q.number}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">
                            {q.title}
                          </span>
                          <span className="mt-0.5 block text-xs text-slate-500">
                            {q.subject} · {q.difficulty}
                          </span>
                        </span>
                        {selected && (
                          <ChevronRight
                            className="mt-1 h-4 w-4 shrink-0 text-indigo-700"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>

        {/* Center column: Focused solved question & step-by-step explanation */}
        <main className="px-5 py-7 sm:px-9 lg:px-12 lg:py-9">
          <div className="mx-auto max-w-[68ch]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <BookOpen className="h-3.5 w-3.5 text-indigo-700" aria-hidden="true" />
                <span>Question {activeQuestion.number}</span>
                <span aria-hidden="true">·</span>
                <span>{activeQuestion.subject}</span>
                <span aria-hidden="true">·</span>
                <span>{activeQuestion.keyConcept}</span>
              </div>

              <button
                type="button"
                onClick={() => onToggleComplete(activeQuestion.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  isCompleted
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                {isCompleted ? 'Marked Understood' : 'Mark as Understood'}
              </button>
            </div>

            <h1 className="font-display mt-3 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
              {activeQuestion.title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-700">
              {activeQuestion.prompt}
            </p>

            {activeQuestion.equationDisplay && (
              <div className="mt-5 rounded-xl border border-slate-200 bg-white px-5 py-4">
                <p className="font-mono-math text-lg font-medium text-slate-900 sm:text-xl">
                  {activeQuestion.equationDisplay}
                </p>
              </div>
            )}

            <div className="mt-5 flex items-baseline justify-between gap-4 rounded-xl bg-indigo-50/70 px-5 py-4 border border-indigo-100">
              <span className="text-xs font-medium text-indigo-800">
                Final Answer
              </span>
              <span className="font-mono-math text-base font-semibold text-indigo-950 sm:text-lg">
                {activeQuestion.finalAnswer}
              </span>
            </div>

            <section className="mt-8" aria-label="Step-by-step explanation">
              <h2 className="font-display text-sm font-semibold text-slate-900">
                Step-by-step explanation
              </h2>

              <ol className="mt-4 divide-y divide-slate-200/80 border-y border-slate-200/80">
                {activeQuestion.steps.map((step, index) => (
                  <li key={step.id} className="py-5">
                    <div className="flex items-start gap-4">
                      <span className="font-mono-math mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-900 text-xs font-medium text-white">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-semibold text-slate-900">
                          {step.title}
                        </h3>
                        {step.formula && (
                          <div className="mt-2.5 overflow-x-auto rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
                            <code className="font-mono-math text-sm text-slate-900">
                              {step.formula}
                            </code>
                          </div>
                        )}
                        <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                          {step.explanation}
                        </p>
                        <p className="mt-2 text-xs text-slate-500">
                          Note: {step.tip}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </main>

        {/* Right column: Contextual AI Tutor */}
        <aside className="flex flex-col border-t border-slate-200/90 bg-white lg:sticky lg:top-[61px] lg:h-[calc(100vh-61px)] lg:border-t-0 lg:border-l">
          <div className="border-b border-slate-200/80 px-5 py-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-indigo-700" aria-hidden="true" />
              <h2 className="font-display text-sm font-semibold text-slate-900">
                AI Tutor · Q{activeQuestion.number} Context
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Ask any follow-up about this explanation.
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
                  className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-indigo-700 text-white'
                      : 'border border-slate-200/80 bg-[#F7F7F5] text-slate-800'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-200/80 p-4">
            <div className="mb-3 flex flex-col gap-1.5">
              {activeQuestion.suggestedDoubts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => onSendMessage(activeQuestion.id, prompt)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-900"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <label htmlFor="academic-tutor-input" className="sr-only">
                Ask a doubt about Question {activeQuestion.number}
              </label>
              <input
                id="academic-tutor-input"
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Ask why a step works..."
                className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700/20"
              />
              <button
                type="submit"
                aria-label="Send doubt"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-700 text-white transition-colors hover:bg-indigo-800"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        </aside>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { BookText, Check, ChevronDown, ChevronUp, MessageSquare, Send, X } from 'lucide-react';
import type {
  GateChatMessage,
  GateQuestion,
  GateSubject,
} from '../data/gateQuestions';
import { evaluateGateAnswer, type UserAnswerState } from '../utils/gateLogic';

interface GateTextbookSiteProps {
  subjects: GateSubject[];
  questions: GateQuestion[];
  activeSubjectId: string;
  activeQuestionId: string;
  onSelectSubject: (subjectId: string) => void;
  onSelectQuestion: (questionId: string) => void;
  answers: Record<string, UserAnswerState>;
  onUpdateAnswer: (questionId: string, next: UserAnswerState) => void;
  chatByQuestion: Record<string, GateChatMessage[]>;
  onSendMessage: (questionId: string, text: string) => void;
}

export function GateTextbookSite({
  subjects,
  questions,
  activeSubjectId,
  activeQuestionId,
  onSelectSubject,
  onSelectQuestion,
  answers,
  onUpdateAnswer,
  chatByQuestion,
  onSendMessage,
}: GateTextbookSiteProps) {
  const subjectQuestions = questions.filter((q) => q.subjectId === activeSubjectId);
  const question =
    subjectQuestions.find((q) => q.id === activeQuestionId) ??
    subjectQuestions[0] ??
    questions[0];
  const answer = answers[question.id] ?? {};
  const selectedOpts = answer.selectedOptions ?? [];
  const checkResult = answer.checked ? evaluateGateAnswer(question, answer) : null;
  const messages = chatByQuestion[question.id] ?? question.initialChat;

  const [solutionOpen, setSolutionOpen] = useState(true);
  const [replyOpen, setReplyOpen] = useState(false);
  const [draft, setDraft] = useState('');

  const handleAsk = (text: string) => {
    const cleaned = text.trim();
    if (!cleaned) return;
    onSendMessage(question.id, cleaned);
    setReplyOpen(true);
    setDraft('');
  };

  return (
    <div className="min-h-[calc(100vh-116px)] bg-white text-slate-900">
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* Minimal Subject & Question Index */}
        <aside className="border-b border-slate-100 px-5 py-6 lg:sticky lg:top-[60px] lg:h-[calc(100vh-60px)] lg:overflow-y-auto lg:border-r lg:border-b-0">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <BookText className="h-3.5 w-3.5" aria-hidden="true" />
            Subjects & Questions
          </div>

          <div className="mt-4 space-y-5">
            {subjects.map((sub) => {
              const items = questions.filter((q) => q.subjectId === sub.id);
              return (
                <div key={sub.id}>
                  <button
                    type="button"
                    onClick={() => onSelectSubject(sub.id)}
                    className={`w-full text-left text-xs font-semibold ${
                      sub.id === activeSubjectId ? 'text-slate-950' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {sub.name}
                  </button>
                  <ul className="mt-1.5 space-y-1">
                    {items.map((q) => {
                      const active = q.id === question.id;
                      return (
                        <li key={q.id}>
                          <button
                            type="button"
                            onClick={() => {
                              onSelectSubject(sub.id);
                              onSelectQuestion(q.id);
                            }}
                            className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                              active
                                ? 'bg-[#FEF9C3] font-semibold text-slate-950'
                                : 'text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <span className="truncate">
                              Q{q.number}. {q.topic}
                            </span>
                            {answers[q.id]?.checked && (
                              <Check className="h-3 w-3 shrink-0 text-emerald-700" aria-hidden="true" />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Open Digital Textbook Reading Page */}
        <main className="flex flex-col px-5 pt-6 pb-8 sm:px-10 lg:px-12">
          <article className="mx-auto w-full max-w-[880px] flex-1">
            <p className="text-xs text-slate-400">
              Question {question.number} · {question.type} · {question.marks}{' '}
              {question.marks === 1 ? 'Mark' : 'Marks'} · {question.topic}
            </p>
            <h1 className="font-display mt-2 text-2xl font-bold leading-snug text-slate-950 sm:text-[28px]">
              {question.prompt}
            </h1>

            {question.snippet && (
              <pre className="font-mono-math mt-3.5 inline-block max-w-full overflow-x-auto rounded-lg bg-[#E0F2FE]/80 px-4 py-2 text-sm font-medium text-slate-950">
                {question.snippet}
              </pre>
            )}

            {/* Inline Quiz Controls */}
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {question.type === 'MCQ' || question.type === 'MSQ' ? (
                question.options?.map((opt) => {
                  const picked = selectedOpts.includes(opt.key);
                  const right = question.correctOptions?.includes(opt.key);
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => {
                        const next =
                          question.type === 'MCQ'
                            ? [opt.key]
                            : picked
                              ? selectedOpts.filter((k) => k !== opt.key)
                              : [...selectedOpts, opt.key];
                        onUpdateAnswer(question.id, {
                          ...answer,
                          selectedOptions: next,
                          checked: false,
                        });
                      }}
                      className={`flex w-full items-center gap-3 rounded-lg border px-3.5 py-2 text-left text-sm transition-colors ${
                        answer.checked && right
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                          : picked
                            ? 'border-slate-900 bg-slate-50 font-medium text-slate-950'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span className="font-mono-math text-xs font-semibold">
                        {opt.key}.
                      </span>
                      <span>{opt.text}</span>
                    </button>
                  );
                })
              ) : (
                <input
                  type="number"
                  step="any"
                  value={answer.natInput ?? ''}
                  onChange={(e) =>
                    onUpdateAnswer(question.id, {
                      ...answer,
                      natInput: e.target.value,
                      checked: false,
                    })
                  }
                  placeholder="Enter numerical answer..."
                  className="font-mono-math w-64 rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              )}
            </div>

            <div className="mt-3.5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  const res = evaluateGateAnswer(question, answer);
                  if (res.isValid) {
                    onUpdateAnswer(question.id, {
                      ...answer,
                      checked: true,
                      isCorrect: res.isCorrect,
                    });
                    setSolutionOpen(true);
                  }
                }}
                className="rounded-lg bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Check Answer
              </button>
              <button
                type="button"
                onClick={() => setSolutionOpen((p) => !p)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-slate-950"
              >
                {solutionOpen ? (
                  <>
                    Hide Explanation <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </>
                ) : (
                  <>
                    Show Explanation <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </>
                )}
              </button>
              {checkResult && (
                <span
                  className={`text-xs font-semibold ${
                    checkResult.isCorrect ? 'text-emerald-700' : 'text-amber-800'
                  }`}
                >
                  {checkResult.feedback}
                </span>
              )}
            </div>

            <hr className="my-5 border-slate-100" />

            {/* Highlighted Textbook Steps with Quiet Margin Notes */}
            {solutionOpen && (
              <div className="space-y-4">
                {question.steps.map((step, idx) => (
                  <div
                    key={step.id}
                    className="grid grid-cols-1 gap-2 md:grid-cols-[minmax(0,1fr)_220px] md:gap-8"
                  >
                    <div>
                      <h2 className="text-sm font-semibold text-slate-950">
                        <span className="rounded bg-[#FEF9C3] px-1.5 py-0.5">
                          Step {idx + 1}: {step.title}
                        </span>
                      </h2>
                      {step.formula && (
                        <p className="font-mono-math mt-1.5 text-xs font-medium text-slate-900 sm:text-sm">
                          {step.formula}
                        </p>
                      )}
                      <p className="mt-1 text-sm leading-relaxed text-slate-700">
                        {step.explanation}
                      </p>
                    </div>
                    {idx === 0 && (
                      <aside className="text-xs leading-relaxed text-slate-500">
                        <span className="font-semibold text-slate-700">
                          Exam note:{' '}
                        </span>
                        {question.commonMistake}
                      </aside>
                    )}
                    {idx === 1 && (
                      <aside className="text-xs leading-relaxed text-slate-500">
                        <span className="font-semibold text-slate-700">
                          Key concept:{' '}
                        </span>
                        {question.keyConcept}
                      </aside>
                    )}
                  </div>
                ))}

                <p className="pt-1 text-sm text-slate-600">
                  Final Answer:{' '}
                  <span className="font-mono-math rounded bg-[#E0F2FE] px-2 py-0.5 font-semibold text-slate-950">
                    {question.finalAnswerLabel}
                  </span>
                </p>
              </div>
            )}

            {/* Non-overlapping Inline Ask AI Dock + Expandable Reply Sheet */}
            <div className="sticky bottom-4 z-30 mt-7 space-y-2">
              {replyOpen && (
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                      <MessageSquare className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                      AI Margin Tutor · Q{question.number}
                    </span>
                    <button
                      type="button"
                      onClick={() => setReplyOpen(false)}
                      aria-label="Close AI reply panel"
                      className="rounded p-1 text-slate-400 hover:bg-slate-100"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="max-h-48 space-y-2 overflow-y-auto">
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className={`rounded-xl px-3.5 py-2 text-xs leading-relaxed sm:text-sm ${
                          m.role === 'user'
                            ? 'bg-slate-950 text-white'
                            : 'bg-slate-50 text-slate-800'
                        }`}
                      >
                        {m.text}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAsk(draft);
                  }}
                  className="flex items-center gap-2"
                >
                  <label htmlFor="textbook-ai-input" className="sr-only">
                    Ask AI about this solution
                  </label>
                  <input
                    id="textbook-ai-input"
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onFocus={() => setReplyOpen(true)}
                    placeholder="Ask anything about any step (English or Hinglish)..."
                    className="min-w-0 flex-1 bg-transparent px-3 py-1.5 text-sm focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-950 px-3.5 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    Ask
                  </button>
                </form>
              </div>
            </div>
          </article>
        </main>
      </div>
    </div>
  );
}

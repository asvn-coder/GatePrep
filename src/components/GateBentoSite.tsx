import { useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  MessageSquare,
  Send,
  X,
} from 'lucide-react';
import type {
  GateChatMessage,
  GateQuestion,
  GateSubject,
} from '../data/gateQuestions';
import { evaluateGateAnswer, type UserAnswerState } from '../utils/gateLogic';

interface GateBentoSiteProps {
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

export function GateBentoSite({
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
}: GateBentoSiteProps) {
  const subjectQuestions = questions.filter((q) => q.subjectId === activeSubjectId);
  const currentIdx = Math.max(
    0,
    subjectQuestions.findIndex((q) => q.id === activeQuestionId)
  );
  const question = subjectQuestions[currentIdx] ?? subjectQuestions[0] ?? questions[0];
  const answer = answers[question.id] ?? {};
  const selectedOpts = answer.selectedOptions ?? [];
  const checkResult = answer.checked ? evaluateGateAnswer(question, answer) : null;

  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [revealAnswer, setRevealAnswer] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [draft, setDraft] = useState('');

  const safeStepIdx = Math.min(activeStepIdx, question.steps.length - 1);
  const activeStep = question.steps[safeStepIdx];
  const messages = chatByQuestion[question.id] ?? question.initialChat;

  const changeQuestion = (targetId: string) => {
    onSelectQuestion(targetId);
    setActiveStepIdx(0);
    setRevealAnswer(false);
    setErrorMsg('');
  };

  const handleOption = (key: 'A' | 'B' | 'C' | 'D') => {
    setErrorMsg('');
    if (question.type === 'MCQ') {
      onUpdateAnswer(question.id, {
        ...answer,
        selectedOptions: [key],
        checked: false,
        isCorrect: false,
      });
    } else {
      const next = selectedOpts.includes(key)
        ? selectedOpts.filter((k) => k !== key)
        : [...selectedOpts, key];
      onUpdateAnswer(question.id, {
        ...answer,
        selectedOptions: next,
        checked: false,
        isCorrect: false,
      });
    }
  };

  const handleCheck = () => {
    const res = evaluateGateAnswer(question, answer);
    if (!res.isValid) {
      setErrorMsg(res.feedback);
      return;
    }
    setErrorMsg('');
    setRevealAnswer(true);
    onUpdateAnswer(question.id, {
      ...answer,
      checked: true,
      isCorrect: res.isCorrect,
    });
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    onSendMessage(question.id, cleaned);
    setDraft('');
  };

  return (
    <div className="min-h-[calc(100vh-116px)] bg-[#EEF1F7] text-slate-900">
      <div className="mx-auto max-w-[1320px] px-4 py-6 sm:px-7">
        {/* Subject + Question Navigation Strip */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {subjects.map((sub) => {
              const active = sub.id === activeSubjectId;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => {
                    onSelectSubject(sub.id);
                    setActiveStepIdx(0);
                    setRevealAnswer(false);
                    setErrorMsg('');
                  }}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#1D4ED8] text-white'
                      : 'bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {sub.name}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            {subjectQuestions.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => changeQuestion(q.id)}
                className={`font-mono-math h-9 min-w-9 rounded-xl px-2.5 text-xs font-semibold transition-colors ${
                  q.id === question.id
                    ? 'bg-slate-900 text-white'
                    : answers[q.id]?.checked
                      ? answers[q.id]?.isCorrect
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-amber-100 text-amber-900'
                      : 'bg-white text-slate-600 hover:bg-slate-100'
                }`}
              >
                Q{q.number}
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                changeQuestion(
                  subjectQuestions[
                    (currentIdx - 1 + subjectQuestions.length) %
                      subjectQuestions.length
                  ].id
                )
              }
              aria-label="Previous question"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-700 hover:bg-slate-100"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() =>
                changeQuestion(
                  subjectQuestions[(currentIdx + 1) % subjectQuestions.length].id
                )
              }
              aria-label="Next question"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-700 hover:bg-slate-100"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Vibrant Swiss Bento Grid */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Tile 1: Interactive Problem Card (7 cols) */}
          <section className="rounded-3xl bg-white p-6 shadow-xs sm:p-7 lg:col-span-7">
            <p className="text-xs font-medium text-slate-500">
              {question.topic} · {question.type} · {question.marks}{' '}
              {question.marks === 1 ? 'Mark' : 'Marks'}
            </p>
            <h1 className="font-display mt-2 text-lg font-bold leading-snug text-slate-900 sm:text-xl">
              {question.prompt}
            </h1>

            {question.snippet && (
              <pre className="font-mono-math mt-4 overflow-x-auto rounded-2xl bg-[#F3F5FA] px-4 py-3 text-sm font-semibold text-slate-900">
                {question.snippet}
              </pre>
            )}

            <div className="mt-5">
              {question.type === 'MCQ' || question.type === 'MSQ' ? (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {question.options?.map((opt) => {
                    const picked = selectedOpts.includes(opt.key);
                    const right = question.correctOptions?.includes(opt.key);
                    let cls =
                      'border-slate-200 bg-slate-50 text-slate-800 hover:border-blue-400';
                    if (answer.checked && right) {
                      cls = 'border-emerald-600 bg-emerald-50 text-emerald-950';
                    } else if (answer.checked && picked && !right) {
                      cls = 'border-amber-600 bg-amber-50 text-amber-950';
                    } else if (picked) {
                      cls = 'border-[#1D4ED8] bg-blue-50 text-blue-950';
                    }
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => handleOption(opt.key)}
                        className={`flex items-start gap-2.5 rounded-2xl border px-3.5 py-3 text-left text-xs font-medium transition-colors ${cls}`}
                      >
                        <span className="font-mono-math font-bold">{opt.key}.</span>
                        <span className="flex-1">{opt.text}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <input
                  type="number"
                  step="any"
                  value={answer.natInput ?? ''}
                  onChange={(e) => {
                    setErrorMsg('');
                    onUpdateAnswer(question.id, {
                      ...answer,
                      natInput: e.target.value,
                      checked: false,
                    });
                  }}
                  placeholder={`Enter numeric value${question.natAnswer?.unit ? ` (${question.natAnswer.unit})` : ''}...`}
                  className="font-mono-math w-full max-w-xs rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm focus:border-blue-700 focus:bg-white focus:outline-none"
                />
              )}
            </div>

            {errorMsg && (
              <p className="mt-3 text-xs font-medium text-amber-800">{errorMsg}</p>
            )}

            {checkResult && (
              <p
                className={`mt-3 inline-flex items-center gap-1.5 text-xs font-semibold ${
                  checkResult.isCorrect ? 'text-emerald-700' : 'text-amber-800'
                }`}
              >
                {checkResult.isCorrect ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <X className="h-4 w-4" aria-hidden="true" />
                )}
                {checkResult.feedback}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCheck}
                className="rounded-2xl bg-[#1D4ED8] px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-800"
              >
                Check Answer
              </button>
              <button
                type="button"
                onClick={() => setRevealAnswer((prev) => !prev)}
                className="rounded-2xl bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-200"
              >
                {revealAnswer ? 'Hide Answer Block' : 'Reveal Answer'}
              </button>
            </div>
          </section>

          {/* Tile 2: Coral Exam Tip & Formula Card (5 cols) */}
          <section className="flex flex-col justify-start gap-4 rounded-3xl bg-[#FFF3EB] p-6 text-orange-950 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-orange-700">
                <Lightbulb className="h-4 w-4" aria-hidden="true" />
                Key Concept & Formula
              </div>
              <p className="font-display mt-2 text-base font-bold text-orange-950">
                {question.keyConcept}
              </p>
              {activeStep.formula && (
                <code className="font-mono-math mt-2.5 block overflow-x-auto rounded-2xl bg-white px-4 py-3 text-xs font-semibold text-orange-950 shadow-xs">
                  {activeStep.formula}
                </code>
              )}
            </div>

            <div className="rounded-2xl bg-orange-100/70 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-orange-800">
                Common Mistake
              </p>
              <p className="mt-1 text-xs leading-relaxed text-orange-950/90">
                {question.commonMistake}
              </p>
            </div>

            {question.suggestedDoubts[0] && (
              <button
                type="button"
                onClick={() => onSendMessage(question.id, question.suggestedDoubts[0])}
                className="mt-auto inline-flex items-center justify-between gap-2 rounded-2xl bg-white/80 px-4 py-2.5 text-left text-xs font-semibold text-orange-900 transition-colors hover:bg-white"
              >
                <span className="truncate">Ask AI: “{question.suggestedDoubts[0]}”</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </button>
            )}
          </section>

          {/* Tile 3: Bold Cobalt Final Answer Tile (4 cols) */}
          <section className="flex flex-col justify-between rounded-3xl bg-[#1D4ED8] p-6 text-white lg:col-span-4">
            <p className="text-xs font-medium text-blue-100">Final Answer</p>
            <div className="my-3">
              {revealAnswer ? (
                <p className="font-mono-math text-xl font-bold leading-snug sm:text-2xl">
                  {question.finalAnswerLabel}
                </p>
              ) : (
                <>
                  <p className="font-display text-base font-semibold text-white">
                    Hidden for practice
                  </p>
                  <button
                    type="button"
                    onClick={() => setRevealAnswer(true)}
                    className="mt-2.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-[#1D4ED8] hover:bg-blue-50"
                  >
                    Reveal Final Answer
                  </button>
                </>
              )}
            </div>
            <p className="text-xs text-blue-100">
              {question.type} · {question.marks} Marks ·{' '}
              {question.negativeMarks > 0
                ? `−${question.negativeMarks} negative`
                : 'No negative'}
            </p>
          </section>

          {/* Tile 4: Mint Interactive Step Timeline (8 cols) */}
          <section className="rounded-3xl bg-white p-6 shadow-xs lg:col-span-8">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-slate-900">
                Step-by-Step Solution Path
              </h2>
              <span className="font-mono-math text-xs text-slate-500">
                Step {safeStepIdx + 1} / {question.steps.length}
              </span>
            </div>

            <div className="mt-3.5 grid grid-cols-3 gap-2">
              {question.steps.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveStepIdx(idx)}
                  className={`rounded-2xl px-3 py-2.5 text-left transition-colors ${
                    idx === safeStepIdx
                      ? 'bg-[#DCFCE7] text-emerald-950'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  <span className="font-mono-math block text-[11px] font-semibold">
                    Step {idx + 1}
                  </span>
                  <span className="mt-0.5 block truncate text-xs font-semibold">
                    {s.title}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-4 rounded-2xl bg-[#F3F5FA] p-4">
              <p className="text-sm font-bold text-slate-900">
                {activeStep.title}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                {activeStep.explanation}
              </p>
              {safeStepIdx < question.steps.length - 1 && (
                <button
                  type="button"
                  onClick={() => setActiveStepIdx(safeStepIdx + 1)}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline"
                >
                  Next step <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </section>

          {/* Tile 5: Full-Width AI Tutor Bar (12 cols) */}
          <section className="rounded-3xl bg-white p-6 shadow-xs lg:col-span-12">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Live AI Tutor · Q{question.number}
                </h2>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {question.suggestedDoubts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => onSendMessage(question.id, prompt)}
                    className="rounded-xl bg-[#EEF1F7] px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-800"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3.5 grid grid-cols-1 gap-2 md:grid-cols-2">
              {messages.slice(-4).map((m) => (
                <div
                  key={m.id}
                  className={`rounded-2xl px-4 py-2.5 text-xs leading-relaxed sm:text-sm ${
                    m.role === 'user'
                      ? 'bg-[#1D4ED8] text-white'
                      : 'bg-[#F3F5FA] text-slate-800'
                  }`}
                >
                  {m.text}
                </div>
              ))}
            </div>

            <form onSubmit={handleChatSubmit} className="mt-3.5 flex items-center gap-2">
              <label htmlFor="gate-bento-input" className="sr-only">
                Ask AI Tutor
              </label>
              <input
                id="gate-bento-input"
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Ask any follow-up in English or Hinglish..."
                className="min-w-0 flex-1 rounded-2xl bg-[#F3F5FA] px-4 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-700/20"
              />
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-1.5 rounded-2xl bg-[#1D4ED8] px-4 text-xs font-semibold text-white hover:bg-blue-800"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                Ask
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}

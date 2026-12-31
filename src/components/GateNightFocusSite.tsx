import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  MessageSquare,
  X,
} from 'lucide-react';
import type { GateQuestion, GateSubject } from '../data/gateQuestions';
import { evaluateGateAnswer, type UserAnswerState } from '../utils/gateLogic';

export type ConfidenceTag = 'easy' | 'revise' | 'hard';

interface GateNightFocusSiteProps {
  subjects: GateSubject[];
  questions: GateQuestion[];
  activeSubjectId: string;
  activeQuestionId: string;
  onSelectSubject: (subjectId: string) => void;
  onSelectQuestion: (questionId: string) => void;
  answers: Record<string, UserAnswerState>;
  onUpdateAnswer: (questionId: string, next: UserAnswerState) => void;
  onOpenTutor: () => void;
}

export function GateNightFocusSite({
  subjects,
  questions,
  activeSubjectId,
  activeQuestionId,
  onSelectSubject,
  onSelectQuestion,
  answers,
  onUpdateAnswer,
  onOpenTutor,
}: GateNightFocusSiteProps) {
  const subjectQuestions = questions.filter((q) => q.subjectId === activeSubjectId);
  const currentIdx = Math.max(
    0,
    subjectQuestions.findIndex((q) => q.id === activeQuestionId)
  );
  const question = subjectQuestions[currentIdx] ?? subjectQuestions[0] ?? questions[0];
  const answer = answers[question.id] ?? {};
  const selectedOpts = answer.selectedOptions ?? [];
  const checkResult = answer.checked ? evaluateGateAnswer(question, answer) : null;

  const [revealedSteps, setRevealedSteps] = useState<Record<string, boolean>>({});
  const [confidenceMap, setConfidenceMap] = useState<Record<string, ConfidenceTag>>({});

  const allRevealed = question.steps.every((s) => revealedSteps[s.id]);
  const currentConfidence = confidenceMap[question.id];

  const toggleAllSteps = () => {
    const target = !allRevealed;
    setRevealedSteps((prev) => {
      const next = { ...prev };
      for (const s of question.steps) next[s.id] = target;
      return next;
    });
  };

  return (
    <div className="min-h-[calc(100vh-116px)] bg-[#0B1120] text-slate-100">
      {/* Slim dark subject strip */}
      <div className="border-b border-slate-800 bg-[#0F172A] px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {subjects.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => onSelectSubject(sub.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  sub.id === activeSubjectId
                    ? 'bg-sky-500/20 text-sky-300'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {sub.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono-math text-xs text-slate-400">
              Q{currentIdx + 1}/{subjectQuestions.length}
            </span>
            <button
              type="button"
              onClick={onOpenTutor}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/25"
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              AI Tutor
            </button>
          </div>
        </div>
      </div>

      {/* Centered Night Focus Practice Stage */}
      <main className="mx-auto max-w-[780px] px-4 py-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span>
            {question.topic} · {question.type} · {question.marks}{' '}
            {question.marks === 1 ? 'Mark' : 'Marks'}
          </span>
          {currentConfidence && (
            <span className="font-semibold text-sky-300 capitalize">
              Tagged: {currentConfidence}
            </span>
          )}
        </div>

        <h1 className="font-display mt-2 text-xl font-semibold leading-snug text-white sm:text-[22px]">
          {question.prompt}
        </h1>

        {question.snippet && (
          <pre className="font-mono-math mt-3 overflow-x-auto rounded-xl border border-slate-800 bg-[#0F172A] px-4 py-3 text-sm text-sky-300">
            {question.snippet}
          </pre>
        )}

        {/* Answer Options */}
        <div className="mt-4 space-y-2">
          {question.type === 'MCQ' || question.type === 'MSQ' ? (
            question.options?.map((opt) => {
              const picked = selectedOpts.includes(opt.key);
              const right = question.correctOptions?.includes(opt.key);
              let cls =
                'border-slate-800 bg-[#0F172A] text-slate-200 hover:border-slate-600';
              if (answer.checked && right) {
                cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-100';
              } else if (answer.checked && picked && !right) {
                cls = 'border-amber-500 bg-amber-500/15 text-amber-100';
              } else if (picked) {
                cls = 'border-sky-400 bg-sky-500/15 text-white';
              }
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
                  className={`flex w-full items-center gap-3.5 rounded-xl border px-4 py-2.5 text-left text-sm transition-colors ${cls}`}
                >
                  <span className="font-mono-math text-xs font-semibold text-slate-400">
                    {opt.key}.
                  </span>
                  <span className="flex-1">{opt.text}</span>
                  {answer.checked && right && (
                    <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  )}
                  {answer.checked && picked && !right && (
                    <X className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  )}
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
              placeholder="Enter numeric answer..."
              className="font-mono-math w-64 rounded-xl border border-slate-700 bg-[#0F172A] px-4 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
            />
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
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
              }
            }}
            className="rounded-xl bg-sky-500 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400"
          >
            Check Answer
          </button>
          <button
            type="button"
            onClick={toggleAllSteps}
            className="rounded-xl border border-slate-700 bg-[#0F172A] px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
          >
            {allRevealed ? 'Hide All Steps' : 'Reveal All Steps'}
          </button>
          {checkResult && (
            <span
              className={`text-xs font-semibold ${
                checkResult.isCorrect ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              {checkResult.feedback}
            </span>
          )}
        </div>

        {/* Practice-First Step-by-Step Reveal Accordions */}
        <section aria-label="Step-by-step hints" className="mt-5 space-y-2">
          {question.steps.map((step, idx) => {
            const open = Boolean(revealedSteps[step.id]);
            return (
              <div
                key={step.id}
                className={`rounded-xl border transition-colors ${
                  open
                    ? 'border-emerald-500/40 bg-[#0F172A]'
                    : 'border-slate-800 bg-[#0D1424]'
                }`}
              >
                <button
                  type="button"
                  onClick={() =>
                    setRevealedSteps((prev) => ({
                      ...prev,
                      [step.id]: !prev[step.id],
                    }))
                  }
                  aria-expanded={open}
                  className="flex w-full items-center justify-between px-4 py-2.5 text-left"
                >
                  <span className="text-sm font-medium text-white">
                    {open
                      ? `Step ${idx + 1}: ${step.title}`
                      : `Click to reveal Step ${idx + 1}`}
                  </span>
                  {open ? (
                    <ChevronUp className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-sky-400" aria-hidden="true" />
                  )}
                </button>
                {open && (
                  <div className="border-t border-slate-800 px-4 pt-2.5 pb-3.5">
                    {step.formula && (
                      <code className="font-mono-math block overflow-x-auto rounded-lg bg-[#0B1120] px-3 py-2 text-xs text-emerald-300">
                        {step.formula}
                      </code>
                    )}
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      {step.explanation}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </section>

        {/* Confidence Rating + Prev/Next */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-4">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Confidence:</span>
            {(['hard', 'revise', 'easy'] as const).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() =>
                  setConfidenceMap((prev) => ({ ...prev, [question.id]: tag }))
                }
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                  currentConfidence === tag
                    ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                    : 'border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onSelectQuestion(
                  subjectQuestions[
                    (currentIdx - 1 + subjectQuestions.length) %
                      subjectQuestions.length
                  ].id
                )
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Prev
            </button>
            <button
              type="button"
              onClick={() =>
                onSelectQuestion(
                  subjectQuestions[(currentIdx + 1) % subjectQuestions.length].id
                )
              }
              className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400"
            >
              Next
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

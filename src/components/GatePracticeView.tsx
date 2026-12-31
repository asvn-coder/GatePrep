import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  MessageSquare,
  RotateCcw,
  Search,
  Send,
  X,
} from 'lucide-react';
import {
  ALL_SUBJECTS_ID,
  type GateChatMessage,
  type GateQuestion,
  type GateSubject,
} from '../data/gateQuestions';
import { getArchivePageUrl } from '../data/gateArchiveIndex';
import {
  evaluateGateAnswer,
  getQuestionStatus,
  type UserAnswerState,
} from '../utils/gateLogic';
import type { GateLayoutOption } from './GateSubjectsHome';

interface GatePracticeViewProps {
  title: string;
  subtitle?: string;
  allSubjects: GateSubject[];
  allQuestionsCount: number;
  activeSubjectId: string;
  isReviewMode?: boolean;
  onSwitchSubject: (subjectId: string) => void;
  questions: GateQuestion[];
  activeQuestionId: string;
  onSelectQuestion: (id: string) => void;
  onBackToSubjects: () => void;
  answers: Record<string, UserAnswerState>;
  onUpdateAnswer: (questionId: string, next: UserAnswerState) => void;
  onOpenTutor: () => void;
  selectedLayout: GateLayoutOption;
  messages: GateChatMessage[];
  onSendMessage: (questionId: string, text: string) => void;
  isTutorLoading?: boolean;
  tutorError?: string;
  onSolveQuestion?: (
    questionId: string,
    language?: 'english' | 'hinglish'
  ) => Promise<GateQuestion | null>;
  isSolveLoading?: boolean;
  solveError?: string;
}

export function GatePracticeView({
  title,
  subtitle,
  allSubjects,
  allQuestionsCount,
  activeSubjectId,
  isReviewMode = false,
  onSwitchSubject,
  questions,
  activeQuestionId,
  onSelectQuestion,
  onBackToSubjects,
  answers,
  onUpdateAnswer,
  onOpenTutor,
  messages,
  onSendMessage,
  isTutorLoading = false,
  tutorError = '',
  onSolveQuestion,
  isSolveLoading = false,
  solveError = '',
}: GatePracticeViewProps) {
  const PALETTE_PAGE_SIZE = 30;
  const [solutionVisible, setSolutionVisible] = useState<Record<string, boolean>>({});
  const [validationError, setValidationError] = useState<string>('');
  const [inlineDoubt, setInlineDoubt] = useState('');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [keyFilter, setKeyFilter] = useState<'all' | 'official'>('all');
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [palettePage, setPalettePage] = useState<number>(0);

  // Reset filters when switching subject or review mode
  useEffect(() => {
    setYearFilter('all');
    setTypeFilter('all');
    setKeyFilter('all');
    setSearchFilter('');
    setPalettePage(0);
  }, [activeSubjectId, isReviewMode]);

  useEffect(() => {
    setInlineDoubt('');
  }, [activeQuestionId]);

  const availableYears = useMemo(() => {
    const yrs = new Set<string>();
    for (const q of questions) {
      if (q.year) yrs.add(q.year);
    }
    return [...yrs].sort((a, b) => Number(b) - Number(a));
  }, [questions]);

  const filteredQuestions = useMemo(() => {
    const needle = searchFilter.trim().toLowerCase();
    return questions.filter((q) => {
      if (yearFilter !== 'all' && q.year !== yearFilter) return false;
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      if (keyFilter === 'official' && q.keySource !== 'official') return false;
      if (needle) {
        const hay = `${q.prompt} ${q.topic} ${q.paperRef ?? ''} q${q.number} ${q.year ?? ''}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [questions, yearFilter, typeFilter, keyFilter, searchFilter]);

  const hasActiveFilters =
    yearFilter !== 'all' ||
    typeFilter !== 'all' ||
    keyFilter !== 'all' ||
    searchFilter.trim().length > 0;

  const listToRender = filteredQuestions;
  const activeIdxRaw = listToRender.findIndex((q) => q.id === activeQuestionId);
  const currentIdx = activeIdxRaw >= 0 ? activeIdxRaw : 0;

  // Keep palette page synced to active question
  useEffect(() => {
    if (listToRender.length === 0) return;
    const neededPage = Math.floor(currentIdx / PALETTE_PAGE_SIZE);
    setPalettePage(neededPage);
  }, [currentIdx, listToRender.length]);

  if (questions.length === 0) {
    return (
      <main className="mx-auto max-w-xl px-5 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold text-slate-900">
          No questions marked for review yet
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
          Practice any subject and click &ldquo;Mark for Review&rdquo; on tricky questions to revisit them all here.
        </p>
        <button
          type="button"
          onClick={onBackToSubjects}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Subjects
        </button>
      </main>
    );
  }

  const question = listToRender[currentIdx] ?? questions[0];
  const questionSubject = allSubjects.find((s) => s.id === question.subjectId);
  const answer = answers[question.id] ?? {};
  const isSolutionShown = Boolean(solutionVisible[question.id]);
  const selectedOpts = answer.selectedOptions ?? [];
  const checkResult = answer.checked
    ? evaluateGateAnswer(question, answer)
    : null;

  const isCombinedView = isReviewMode || activeSubjectId === ALL_SUBJECTS_ID;
  const userMessages = messages.filter((m) => m.role === 'user');
  const threadMessages = userMessages.length > 0 ? messages.slice(-6) : [];

  const goToIndex = (idx: number) => {
    if (listToRender.length === 0) return;
    setValidationError('');
    const target = listToRender[(idx + listToRender.length) % listToRender.length];
    onSelectQuestion(target.id);
  };

  const resetFilters = () => {
    setYearFilter('all');
    setTypeFilter('all');
    setKeyFilter('all');
    setSearchFilter('');
    setPalettePage(0);
  };

  const totalPalettePages = Math.max(
    1,
    Math.ceil(listToRender.length / PALETTE_PAGE_SIZE)
  );
  const safePalettePage = Math.min(palettePage, totalPalettePages - 1);
  const paletteStart = safePalettePage * PALETTE_PAGE_SIZE;
  const paletteItems = listToRender.slice(
    paletteStart,
    paletteStart + PALETTE_PAGE_SIZE
  );

  const handleToggleOption = (key: 'A' | 'B' | 'C' | 'D') => {
    setValidationError('');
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

  const handleNatChange = (value: string) => {
    setValidationError('');
    onUpdateAnswer(question.id, {
      ...answer,
      natInput: value,
      checked: false,
      isCorrect: false,
    });
  };

  const handleCheck = async () => {
    const res = evaluateGateAnswer(question, answer);
    if (!res.isValid) {
      setValidationError(res.feedback);
      return;
    }
    setValidationError('');
    if (res.isUnkeyed) {
      if (onSolveQuestion) {
        const solved = await onSolveQuestion(question.id, 'english');
        if (solved) {
          const graded = evaluateGateAnswer(solved, answer);
          if (graded.isValid && !graded.isUnkeyed) {
            onUpdateAnswer(question.id, {
              ...answer,
              checked: true,
              isCorrect: graded.isCorrect,
            });
            setSolutionVisible((prev) => ({ ...prev, [question.id]: true }));
            return;
          }
        }
      }
      setValidationError(res.feedback);
      return;
    }
    onUpdateAnswer(question.id, {
      ...answer,
      checked: true,
      isCorrect: res.isCorrect,
    });
  };

  const handleReset = () => {
    setValidationError('');
    onUpdateAnswer(question.id, {
      markedForReview: answer.markedForReview,
    });
  };

  const handleToggleReview = () => {
    onUpdateAnswer(question.id, {
      ...answer,
      markedForReview: !answer.markedForReview,
    });
  };

  const toggleSolution = () => {
    setSolutionVisible((prev) => ({
      ...prev,
      [question.id]: !prev[question.id],
    }));
  };

  const handleInlineDoubtSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inlineDoubt.trim();
    if (!cleaned || isTutorLoading) return;
    onSendMessage(question.id, cleaned);
    setInlineDoubt('');
  };

  const sourceParts = [
    question.year ? `GATE ${question.year}` : null,
    question.paperRef ?? null,
    question.keySource === 'official'
      ? 'Official Key'
      : question.keySource === 'verified'
        ? 'Verified Answer'
        : null,
  ].filter(Boolean);

  return (
    <div className="min-h-[calc(100vh-121px)] bg-[#F4F6F9]">
      {/* Practice sub-bar with Subject Switcher Dropdown */}
      <div className="border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBackToSubjects}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Subjects
            </button>
            <span className="text-slate-300" aria-hidden="true">
              |
            </span>
            <label htmlFor="practice-subject-switcher" className="sr-only">
              Switch subject
            </label>
            <select
              id="practice-subject-switcher"
              value={isReviewMode ? ALL_SUBJECTS_ID : activeSubjectId}
              onChange={(e) => onSwitchSubject(e.target.value)}
              className="max-w-[260px] rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-blue-700 focus:outline-none sm:text-sm"
            >
              <option value={ALL_SUBJECTS_ID}>
                All Subjects ({allQuestionsCount} Questions)
              </option>
              {allSubjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                  {s.weightageMarks ? ` · ${s.weightageMarks}` : ''}
                </option>
              ))}
            </select>
            <span className="font-mono-math text-xs text-slate-500">
              {listToRender.length === 0 ? 0 : currentIdx + 1} / {listToRender.length}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenTutor}
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-blue-800 transition-colors hover:bg-blue-100"
          >
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            Ask AI Doubt
          </button>
        </div>

        {/* Systematic Year / Type / Official Key / Search Filter Strip */}
        <div className="mx-auto mt-2.5 flex max-w-[1360px] flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5">
          {availableYears.length > 1 && (
            <select
              aria-label="Filter by year"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-700 focus:outline-none"
            >
              <option value="all">All Years ({availableYears.length})</option>
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  GATE {yr}
                </option>
              ))}
            </select>
          )}

          <select
            aria-label="Filter by question type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-700 focus:outline-none"
          >
            <option value="all">All Types</option>
            <option value="MCQ">MCQ</option>
            <option value="MSQ">MSQ</option>
            <option value="NAT">NAT</option>
          </select>

          <select
            aria-label="Filter by answer key availability"
            value={keyFilter}
            onChange={(e) => setKeyFilter(e.target.value as 'all' | 'official')}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-700 focus:outline-none"
          >
            <option value="all">All Questions (Answered)</option>
            <option value="official">Official Key Only</option>
          </select>

          <div className="relative min-w-[150px] flex-1 sm:max-w-[240px]">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Search topic or text..."
              aria-label="Search questions"
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pr-2.5 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
            />
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-lg px-2 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
            >
              Reset ({listToRender.length})
            </button>
          )}
        </div>
      </div>

      {listToRender.length === 0 ? (
        <main className="mx-auto max-w-xl px-5 py-16 text-center">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            No questions match these filters
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Try clearing your Year, Type, Official Key, or Search filter.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
          >
            Reset Filters
          </button>
        </main>
      ) : (
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-[minmax(0,1fr)_292px]">
        <main className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
          {/* Clean metadata line */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>
              {isCombinedView && questionSubject ? (
                <strong className="mr-1.5 font-semibold text-blue-700">
                  {questionSubject.shortCode} ({questionSubject.name}) ·
                </strong>
              ) : null}
              Q{isCombinedView ? currentIdx + 1 : question.number} · {question.type} ·{' '}
              {question.marks} {question.marks === 1 ? 'Mark' : 'Marks'} ·{' '}
              {question.negativeMarks > 0
                ? `−${question.negativeMarks} negative`
                : 'No negative marking'}{' '}
              · {question.topic}
            </span>

            {answer.markedForReview && (
              <span className="font-semibold text-amber-700">
                Marked for review
              </span>
            )}
          </div>

          {/* Source reference + direct PDF page jump */}
          {(sourceParts.length > 0 || question.pdfPage) && (
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              {sourceParts.length > 0 && <span>{sourceParts.join(' · ')}</span>}
              {question.pdfPage && (
                <a
                  href={getArchivePageUrl(question.pdfPage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline"
                >
                  Verify on PDF p.{question.pdfPage}
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}
            </div>
          )}

          {subtitle && !isCombinedView && (
            <p className="mt-1.5 text-xs text-slate-400">
              {title} — {subtitle}
            </p>
          )}

          {/* Question Statement */}
          <h1 className="font-display mt-4 whitespace-pre-line text-lg font-medium leading-relaxed text-slate-900 sm:text-xl">
            {question.prompt}
          </h1>

          {question.snippet && (
            <pre className="font-mono-math mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm font-medium text-slate-900 sm:text-base">
              {question.snippet}
            </pre>
          )}

          {/* Answer Input Area */}
          <div className="mt-6">
            {question.type === 'MCQ' || question.type === 'MSQ' ? (
              <div className="space-y-2.5">
                {question.type === 'MSQ' && (
                  <p className="text-xs text-slate-500">
                    Select all options that apply.
                  </p>
                )}
                {(!question.options || question.options.length === 0) &&
                  question.pdfPage && (
                    <p className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-blue-900">
                      This question&apos;s options are embedded as diagrams in the original paper.{' '}
                      <a
                        href={getArchivePageUrl(question.pdfPage)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold underline underline-offset-2"
                      >
                        Open PDF p.{question.pdfPage}
                      </a>{' '}
                      to view options A–D.
                    </p>
                  )}
                {question.options?.map((opt) => {
                  const picked = selectedOpts.includes(opt.key);
                  const isRightOpt = question.correctOptions?.includes(opt.key);
                  let cls =
                    'border-slate-200 bg-white text-slate-800 hover:border-blue-300 hover:bg-slate-50';

                  if (answer.checked && isRightOpt) {
                    cls = 'border-emerald-600 bg-emerald-50 text-emerald-950';
                  } else if (answer.checked && picked && !isRightOpt) {
                    cls = 'border-amber-600 bg-amber-50 text-amber-950';
                  } else if (picked) {
                    cls = 'border-blue-700 bg-blue-50 text-blue-950';
                  }

                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => handleToggleOption(opt.key)}
                      aria-pressed={picked}
                      className={`flex w-full items-center gap-3.5 rounded-xl border px-4 py-3.5 text-left text-sm transition-colors ${cls}`}
                    >
                      <span
                        className={`font-mono-math flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-xs font-semibold ${
                          answer.checked && isRightOpt
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : answer.checked && picked && !isRightOpt
                              ? 'border-amber-600 bg-amber-600 text-white'
                              : picked
                                ? 'border-blue-700 bg-blue-700 text-white'
                                : 'border-slate-300 bg-white text-slate-600'
                        }`}
                      >
                        {opt.key}
                      </span>
                      <span className="flex-1 leading-snug">{opt.text}</span>
                      {answer.checked && isRightOpt && (
                        <Check
                          className="h-4 w-4 shrink-0 text-emerald-700"
                          aria-label="Correct option"
                        />
                      )}
                      {answer.checked && picked && !isRightOpt && (
                        <X
                          className="h-4 w-4 shrink-0 text-amber-700"
                          aria-label="Incorrect option"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="max-w-xs">
                <label
                  htmlFor="nat-answer-input"
                  className="block text-xs font-medium text-slate-600"
                >
                  Enter Numerical Answer{' '}
                  {question.natAnswer?.unit ? `(${question.natAnswer.unit})` : ''}
                </label>
                <input
                  id="nat-answer-input"
                  type="number"
                  step="any"
                  value={answer.natInput ?? ''}
                  onChange={(e) => handleNatChange(e.target.value)}
                  placeholder="Type your answer..."
                  className="font-mono-math mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 focus:border-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700/15"
                />
              </div>
            )}
          </div>

          {validationError && (
            <p className="mt-3 text-xs font-medium text-amber-800" role="alert">
              {validationError}
            </p>
          )}

          {checkResult && (
            <div
              className={`mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
                checkResult.isUnkeyed
                  ? 'border-blue-200 bg-blue-50 text-blue-900'
                  : checkResult.isCorrect
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-amber-200 bg-amber-50 text-amber-900'
              }`}
              role="status"
            >
              <div className="flex items-center gap-2">
                {checkResult.isUnkeyed ? (
                  <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : checkResult.isCorrect ? (
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <X className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{checkResult.feedback}</span>
              </div>
              {checkResult.isUnkeyed && (
                <button
                  type="button"
                  onClick={onOpenTutor}
                  className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  Ask AI Solution
                </button>
              )}
            </div>
          )}

          {/* Action Row */}
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={isSolveLoading}
              onClick={handleCheck}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-blue-800 disabled:opacity-60"
            >
              {isSolveLoading && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              Check Answer
            </button>

            <button
              type="button"
              onClick={toggleSolution}
              aria-expanded={isSolutionShown}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-slate-800 transition-colors hover:bg-slate-50"
            >
              {isSolutionShown ? (
                <>
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                  Hide Solution
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  View Solution
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-medium whitespace-nowrap text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>

          {/* Step-by-Step Solution + Inline Same-Page AI Doubt Box */}
          {isSolutionShown && (
            <section
              aria-label="Detailed solution"
              className="mt-7 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-sm font-semibold text-slate-900">
                    Step-by-Step Solution
                  </h2>
                  <span className="font-mono-math rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                    {question.finalAnswerLabel}
                  </span>
                </div>
                {onSolveQuestion && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isSolveLoading}
                      onClick={() => onSolveQuestion(question.id, 'hinglish')}
                      className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-50 disabled:opacity-50"
                    >
                      {isSolveLoading && (
                        <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                      )}
                      Hinglish Solution
                    </button>
                  </div>
                )}
              </div>

              {solveError && (
                <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900" role="alert">
                  {solveError}
                </p>
              )}

              {question.explainable === false && (
                <p className="mt-3 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-900">
                  Direct answer shown because this question relies on visual figures/diagrams.
                  {question.pdfPage ? (
                    <>
                      {' '}
                      <a
                        href={getArchivePageUrl(question.pdfPage)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold underline underline-offset-2"
                      >
                        View PDF p.{question.pdfPage}
                      </a>
                    </>
                  ) : null}
                </p>
              )}

              <p className="mt-3 text-xs text-slate-500">
                Key Concept:{' '}
                <span className="font-medium text-slate-800">
                  {question.keyConcept}
                </span>
              </p>

              <ol className="mt-4 space-y-4">
                {question.steps.map((step, idx) => (
                  <li key={step.id} className="flex items-start gap-3">
                    <span className="font-mono-math mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-900 text-xs font-medium text-white">
                      {idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-slate-900">
                        {step.title}
                      </h3>
                      {step.formula && (
                        <code className="font-mono-math mt-2 block overflow-x-auto whitespace-pre rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 sm:text-sm">
                          {step.formula}
                        </code>
                      )}
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                        {step.explanation}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-5 border-t border-slate-200 pt-4">
                <p className="text-xs leading-relaxed text-slate-600">
                  <span className="font-semibold text-slate-800">
                    Avoid this mistake:{' '}
                  </span>
                  {question.commonMistake}
                </p>

                {/* Inline AI Doubt Form right on the same page */}
                <div className="mt-4 rounded-xl border border-blue-200/70 bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-900">
                      Is explanation mein koi doubt hai? Yahin poochein (English / Hinglish):
                    </p>
                    <button
                      type="button"
                      onClick={onOpenTutor}
                      className="text-xs font-semibold text-blue-700 hover:underline"
                    >
                      Open full chat
                    </button>
                  </div>

                  <form
                    onSubmit={handleInlineDoubtSubmit}
                    className="mt-2.5 flex items-center gap-2"
                  >
                    <label htmlFor="inline-doubt-input" className="sr-only">
                      Ask a doubt about this explanation
                    </label>
                    <input
                      id="inline-doubt-input"
                      type="text"
                      value={inlineDoubt}
                      onChange={(e) => setInlineDoubt(e.target.value)}
                      placeholder="e.g., Step 2 simple Hinglish mein samjhao..."
                      className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={isTutorLoading || !inlineDoubt.trim()}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isTutorLoading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      Ask
                    </button>
                  </form>

                  {tutorError && (
                    <p className="mt-2 text-xs text-amber-800" role="alert">
                      {tutorError}
                    </p>
                  )}

                  {(threadMessages.length > 0 || isTutorLoading) && (
                    <div className="mt-3 space-y-2">
                      {threadMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`rounded-lg px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line sm:text-sm ${
                            msg.role === 'user'
                              ? 'bg-blue-50 font-medium text-blue-950'
                              : 'bg-slate-50 text-slate-800'
                          }`}
                        >
                          <span className="mr-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                            {msg.role === 'user' ? 'You:' : 'AI:'}
                          </span>
                          {msg.text}
                        </div>
                      ))}
                      {isTutorLoading && (
                        <div className="inline-flex items-center gap-2 rounded-lg bg-slate-50 px-3.5 py-2 text-xs text-slate-600">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          Solving your doubt...
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Bottom Navigation Bar */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
            <button
              type="button"
              onClick={handleToggleReview}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                answer.markedForReview
                  ? 'border-amber-300 bg-amber-50 text-amber-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              {answer.markedForReview ? 'Unmark Review' : 'Mark for Review'}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goToIndex(currentIdx - 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </button>
              <button
                type="button"
                onClick={() => goToIndex(currentIdx + 1)}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
              >
                Next Question
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </main>

        {/* Right Question Palette */}
        <aside className="space-y-4 lg:sticky lg:top-[76px] lg:self-start">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-semibold text-slate-900">
                Question Palette ({listToRender.length})
              </h2>
              {totalPalettePages > 1 && (
                <span className="font-mono-math text-[11px] text-slate-500">
                  {paletteStart + 1}–{Math.min(paletteStart + PALETTE_PAGE_SIZE, listToRender.length)}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Jump directly to any question
            </p>

            <div className="mt-3 grid grid-cols-5 gap-2 p-1">
              {paletteItems.map((q, offset) => {
                const idx = paletteStart + offset;
                const isCurrent = q.id === question.id;
                const status = getQuestionStatus(answers[q.id]);
                const qSub = allSubjects.find((s) => s.id === q.subjectId);

                let cls =
                  'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';
                if (status === 'correct') {
                  cls = 'border-emerald-600 bg-emerald-600 text-white';
                } else if (status === 'incorrect') {
                  cls = 'border-amber-600 bg-amber-600 text-white';
                } else if (status === 'review') {
                  cls = 'border-amber-400 bg-amber-50 text-amber-900';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => goToIndex(idx)}
                    title={`Q${idx + 1}${qSub ? ` · ${qSub.shortCode}` : ''}${q.year ? ` · ${q.year}` : ''}`}
                    aria-label={`Question ${idx + 1}, ${status}`}
                    aria-current={isCurrent ? 'true' : undefined}
                    className={`font-mono-math flex h-9 items-center justify-center rounded-lg border text-xs font-semibold transition-colors ${cls} ${
                      isCurrent ? 'ring-2 ring-blue-700 ring-offset-2' : ''
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {totalPalettePages > 1 && (
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  disabled={safePalettePage === 0}
                  onClick={() => setPalettePage((p) => Math.max(0, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Prev
                </button>
                <span className="font-mono-math text-[11px] text-slate-500">
                  Page {safePalettePage + 1} / {totalPalettePages}
                </span>
                <button
                  type="button"
                  disabled={safePalettePage >= totalPalettePages - 1}
                  onClick={() =>
                    setPalettePage((p) => Math.min(totalPalettePages - 1, p + 1))
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            <dl className="mt-5 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4 text-[11px] text-slate-600">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-emerald-600" aria-hidden="true" />
                <dt>Correct</dt>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-amber-600" aria-hidden="true" />
                <dt>Incorrect</dt>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded border border-amber-400 bg-amber-50" aria-hidden="true" />
                <dt>Review</dt>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded border border-slate-200 bg-white" aria-hidden="true" />
                <dt>Unattempted</dt>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Need help understanding?
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Ask any follow-up about this question or solution in English or Hinglish.
            </p>
            <button
              type="button"
              onClick={onOpenTutor}
              className="mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-semibold text-blue-800 transition-colors hover:bg-blue-100"
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              Open AI Doubt Solver
            </button>
          </div>
        </aside>
      </div>
      )}
    </div>
  );
}

import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, FileText, Layers, Search } from 'lucide-react';
import {
  ALL_SUBJECTS_ID,
  type GateQuestion,
  type GateSubject,
} from '../data/gateQuestions';
import {
  GATE_ARCHIVE_TOTAL_PAGES,
  GATE_ARCHIVE_TOTAL_PAPERS,
} from '../data/gateArchiveIndex';
import { computeSubjectStats, type UserAnswerState } from '../utils/gateLogic';

export type GateLayoutOption = 'classic' | 'split' | 'night';

interface GateSubjectsHomeProps {
  subjects: GateSubject[];
  questions: GateQuestion[];
  answers: Record<string, UserAnswerState>;
  selectedLayout: GateLayoutOption;
  onOpenSubject: (subjectId: string) => void;
  onStartReview: () => void;
  onOpenArchive: () => void;
  importedFileName?: string | null;
  onOpenBackup?: () => void;
  onResetToSample?: () => void;
}

export function GateSubjectsHome({
  subjects,
  questions,
  answers,
  onOpenSubject,
  onStartReview,
  onOpenArchive,
  importedFileName = null,
  onOpenBackup,
  onResetToSample,
}: GateSubjectsHomeProps) {
  const [query, setQuery] = useState('');
  const [dropdownSubject, setDropdownSubject] = useState<string>(ALL_SUBJECTS_ID);

  const overall = useMemo(
    () => computeSubjectStats(questions, answers),
    [questions, answers]
  );

  const totalWeightage = useMemo(
    () => subjects.reduce((sum, s) => sum + (s.weightageNumeric ?? 0), 0),
    [subjects]
  );

  const maxWeightage = useMemo(
    () => Math.max(15, ...subjects.map((s) => s.weightageNumeric ?? 0)),
    [subjects]
  );

  const filteredSubjects = useMemo(() => {
    const cleaned = query.trim().toLowerCase();
    if (!cleaned) return subjects;
    return subjects.filter((s) => {
      if (
        s.name.toLowerCase().includes(cleaned) ||
        s.shortCode.toLowerCase().includes(cleaned) ||
        s.summary.toLowerCase().includes(cleaned) ||
        (s.weightageMarks ?? '').toLowerCase().includes(cleaned)
      ) {
        return true;
      }
      return questions.some(
        (q) =>
          q.subjectId === s.id &&
          (q.topic.toLowerCase().includes(cleaned) ||
            q.prompt.toLowerCase().includes(cleaned) ||
            (q.year ?? '').toLowerCase().includes(cleaned))
      );
    });
  }, [subjects, questions, query]);

  const accuracy =
    overall.attempted === 0
      ? 0
      : Math.round((overall.correct / overall.attempted) * 100);

  const handleDropdownChange = (value: string) => {
    setDropdownSubject(value);
    onOpenSubject(value);
  };

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-6 sm:px-8 sm:py-7">
      {/* Calm Hero Header */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="text-xs font-medium text-blue-700">
              {importedFileName
                ? `Classic CBT Portal · Custom PDF: ${importedFileName}`
                : `GATE CS 2016–2026 Archive · ${GATE_ARCHIVE_TOTAL_PAPERS} Papers · Official Key Verified`}
            </p>
            {importedFileName && onResetToSample && (
              <button
                type="button"
                onClick={onResetToSample}
                className="text-xs font-medium text-slate-500 underline underline-offset-2 hover:text-slate-800"
              >
                Back to 2016–2026 Bank
              </button>
            )}
          </div>
          <h1 className="font-display mt-1.5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
            All {overall.total.toLocaleString()} GATE CS PYQs — organized subject-wise
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
            Saare {GATE_ARCHIVE_TOTAL_PAPERS} papers (2016–2026) 11 official GATE CS subjects mein systematic arrange kiye gaye hain. Kisi bhi subject box ya dropdown par click karein, year/type filter lagayein, aur kisi bhi question ka live AI step-by-step solution poochein.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpenSubject(ALL_SUBJECTS_ID)}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 sm:text-sm"
            >
              <Layers className="h-4 w-4" aria-hidden="true" />
              All {overall.total} Questions
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenArchive}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 sm:text-sm"
            >
              <FileText className="h-4 w-4 text-slate-600" aria-hidden="true" />
              Full PDF Archive ({GATE_ARCHIVE_TOTAL_PAGES} pp.)
            </button>

            {onOpenBackup && (
              <button
                type="button"
                onClick={onOpenBackup}
                className="text-xs font-semibold text-slate-600 underline-offset-4 hover:text-blue-700 hover:underline sm:ml-1"
              >
                Backup / Reset
              </button>
            )}
          </div>
        </div>

        {/* Subject Dropdown + Search Controls */}
        <div className="flex w-full flex-col gap-2.5 sm:flex-row lg:w-auto lg:min-w-[440px]">
          <div className="flex-1">
            <label
              htmlFor="home-subject-select"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Quick Jump by Subject
            </label>
            <select
              id="home-subject-select"
              value={dropdownSubject}
              onChange={(e) => handleDropdownChange(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700/15"
            >
              <option value={ALL_SUBJECTS_ID}>
                All Subjects ({overall.total.toLocaleString()} Qs)
              </option>
              {subjects.map((s) => {
                const count = questions.filter((q) => q.subjectId === s.id).length;
                const weightLabel = s.weightageMarks ? ` — ${s.weightageMarks}` : '';
                return (
                  <option key={s.id} value={s.id}>
                    {s.name} ({count} Qs{weightLabel})
                  </option>
                );
              })}
            </select>
          </div>

          <div className="flex-1 sm:max-w-[200px]">
            <label
              htmlFor="subject-search"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Search Topics
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="subject-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search OS, 2018..."
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700/15"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Quiet 4-stat summary strip */}
      <section
        aria-label="Overall progress"
        className="mt-6 grid grid-cols-2 divide-y divide-slate-200/80 rounded-2xl border border-slate-200 bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0"
      >
        <div className="px-5 py-3.5">
          <p className="text-xs text-slate-500">Subjects &amp; Weightage</p>
          <p className="font-mono-math mt-1 text-xl font-semibold text-slate-900 sm:text-2xl">
            {subjects.length}
            {totalWeightage > 0 && (
              <span className="ml-1.5 text-xs font-medium text-slate-500">
                / {totalWeightage} marks
              </span>
            )}
          </p>
        </div>
        <div className="px-5 py-3.5">
          <p className="text-xs text-slate-500">Total Questions</p>
          <p className="font-mono-math mt-1 text-xl font-semibold text-slate-900 sm:text-2xl">
            {overall.total.toLocaleString()}
            <span className="ml-1.5 text-xs font-medium text-emerald-700">
              ({questions.filter((q) => q.keySource === 'official' || q.keySource === 'verified' || /MTA\s*\(Marks to All\)/i.test(q.finalAnswerLabel)).length.toLocaleString()} answered)
            </span>
          </p>
        </div>
        <div className="px-5 py-3.5">
          <p className="text-xs text-slate-500">Attempted &amp; Accuracy</p>
          <p className="font-mono-math mt-1 text-xl font-semibold text-emerald-700 sm:text-2xl">
            {overall.attempted}
            <span className="ml-1.5 text-xs font-medium text-slate-500">
              {overall.attempted === 0 ? '(—)' : `(${accuracy}%)`}
            </span>
          </p>
        </div>
        <div className="flex items-center justify-between gap-2 px-5 py-3.5">
          <div>
            <p className="text-xs text-slate-500">Marked Review</p>
            <p className="font-mono-math mt-1 text-xl font-semibold text-amber-700 sm:text-2xl">
              {overall.review}
            </p>
          </div>
          {overall.review > 0 && (
            <button
              type="button"
              onClick={onStartReview}
              className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-amber-800 transition-colors hover:bg-amber-100"
            >
              Review
            </button>
          )}
        </div>
      </section>

      {/* All 11 Subject Cards with Official Weightage */}
      <section aria-label="Subjects and GATE CS weightage" className="mt-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Subjects &amp; GATE CS Marks Weightage ({filteredSubjects.length})
          </h2>
          <span className="text-xs text-slate-500">
            GA fixed 15 marks + Core CS ~85 marks = 100 marks total
          </span>
        </div>

        {filteredSubjects.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
            <p className="text-sm text-slate-600">
              No subjects or topics match &ldquo;{query}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-3 text-xs font-semibold text-blue-700 hover:underline"
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSubjects.map((subject) => {
              const subjectQuestions = questions.filter(
                (q) => q.subjectId === subject.id
              );
              const stats = computeSubjectStats(subjectQuestions, answers);
              const weightNum = subject.weightageNumeric ?? 0;
              const weightPct =
                maxWeightage > 0
                  ? Math.min(100, Math.round((weightNum / maxWeightage) * 100))
                  : 0;

              const typeSummary = [
                stats.mcqCount > 0 ? `${stats.mcqCount} MCQ` : null,
                stats.msqCount > 0 ? `${stats.msqCount} MSQ` : null,
                stats.natCount > 0 ? `${stats.natCount} NAT` : null,
              ]
                .filter(Boolean)
                .join(' · ');

              return (
                <article
                  key={subject.id}
                  onClick={() => onOpenSubject(subject.id)}
                  className="group flex cursor-pointer flex-col rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-blue-300 hover:shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700">
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      {subject.shortCode}
                    </span>
                    <span className="font-mono-math text-sm font-bold text-slate-900">
                      {subject.weightageMarks ?? subject.weightageHint}
                    </span>
                  </div>

                  {/* Subtle weightage bar relative to max subject (GA 15 marks) */}
                  {weightNum > 0 && (
                    <div
                      className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
                      title={`Typical GATE weightage: ${subject.weightageRange ?? subject.weightageMarks} marks out of 100`}
                    >
                      <div
                        className="h-full rounded-full bg-blue-700/80"
                        style={{
                          transform: `scaleX(${weightPct / 100})`,
                          transformOrigin: 'left',
                        }}
                      />
                    </div>
                  )}

                  <h3 className="font-display mt-3 text-lg font-semibold text-slate-900 group-hover:text-blue-800">
                    {subject.name}
                  </h3>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {subject.summary}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                    <div className="text-slate-600">
                      <span className="font-semibold text-slate-900">
                        {stats.total} Qs
                      </span>
                      {typeSummary ? ` · ${typeSummary}` : ''}
                    </div>
                    <span className="font-mono-math text-slate-500">
                      {stats.attempted > 0
                        ? `${stats.attempted}/${stats.total} done`
                        : `${subjectQuestions.filter((q) => q.keySource === 'official' || q.keySource === 'verified' || /MTA\s*\(Marks to All\)/i.test(q.finalAnswerLabel)).length} answered`}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenSubject(subject.id);
                    }}
                    className="mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors group-hover:bg-blue-700 hover:bg-blue-700 sm:text-sm"
                  >
                    {stats.attempted > 0 ? 'Continue Practice' : 'Open Subject'}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </article>
              );
            })}

            {/* 12th Card: Browse ALL Questions at once (balances 3-col grid cleanly!) */}
            {filteredSubjects.length === 11 && !query.trim() && (
              <article
                onClick={() => onOpenSubject(ALL_SUBJECTS_ID)}
                className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-dashed border-blue-300 bg-blue-50/60 p-5 transition-all hover:border-blue-500 hover:bg-blue-50"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-blue-800">
                    <span className="inline-flex items-center gap-1.5">
                      <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                      ALL
                    </span>
                    <span className="font-mono-math">100 Marks</span>
                  </div>
                  <h3 className="font-display mt-3 text-lg font-semibold text-slate-900">
                    All Subjects Combined
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    Saare {overall.total.toLocaleString()} GATE CS PYQs (17 papers, 2016–2026) ek saath practice karein — Year, Type (MCQ/MSQ/NAT) aur Official Key filter ke saath.
                  </p>
                </div>

                <div className="mt-5 space-y-2.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenSubject(ALL_SUBJECTS_ID);
                    }}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 sm:text-sm"
                  >
                    View All {overall.total} Questions
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenArchive();
                    }}
                    className="inline-flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-blue-800 hover:underline"
                  >
                    Or browse 658-page PDF archive
                  </button>
                </div>
              </article>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

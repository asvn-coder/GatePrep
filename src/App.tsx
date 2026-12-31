/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import {
  ALL_SUBJECTS_ID,
  GATE_QUESTIONS,
  GATE_SUBJECTS,
  type GateChatMessage,
  type GateQuestion,
  type GateSubject,
} from './data/gateQuestions';
import {
  getQuestionStatus,
  summarizeUserAttempt,
  type UserAnswerState,
} from './utils/gateLogic';
import { GateSubjectsHome } from './components/GateSubjectsHome';
import { GatePracticeView } from './components/GatePracticeView';
import { GateArchiveView } from './components/GateArchiveView';
import { GateTutorDrawer } from './components/GateTutorDrawer';
import { GateDataBackupModal } from './components/GateDataBackupModal';
import { PWAInstallControl } from './components/PWAInstallControl';
import { PWAUpdateToast } from './components/PWAUpdateToast';
import { OfflineBanner } from './components/OfflineBanner';
import { LayoutFooter } from './components/LayoutFooter';
import type { GateBackupPayload } from './utils/pwaUtils';

const STORAGE_BANK_KEY = 'gateprep_cbt_pdf_bank_v2';
const STORAGE_ANSWERS_KEY = 'gateprep_cbt_answers_v2';
const STORAGE_SOLUTIONS_KEY = 'gateprep_ai_solutions_v1';

interface CachedSolution {
  correctOptions?: ('A' | 'B' | 'C' | 'D')[];
  natAnswer?: { min: number; max: number; display: string; unit?: string };
  finalAnswerLabel: string;
  explainable?: boolean;
  steps: GateQuestion['steps'];
  commonMistake?: string;
}

function loadCachedSolutions(): Record<string, CachedSolution> {
  try {
    const raw = window.localStorage.getItem(STORAGE_SOLUTIONS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, CachedSolution>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function applyCachedSolution(q: GateQuestion, cached?: CachedSolution): GateQuestion {
  if (!cached) return q;
  return {
    ...q,
    ...(q.keySource !== 'official' && cached.correctOptions?.length
      ? { correctOptions: cached.correctOptions, keySource: 'verified' as const }
      : {}),
    ...(q.keySource !== 'official' && cached.natAnswer
      ? { natAnswer: cached.natAnswer, keySource: 'verified' as const }
      : {}),
    ...(q.keySource !== 'official' && cached.finalAnswerLabel
      ? { finalAnswerLabel: cached.finalAnswerLabel }
      : {}),
    steps: cached.steps?.length ? cached.steps : q.steps,
    commonMistake: cached.commonMistake || q.commonMistake,
    explainable: cached.explainable ?? q.explainable,
  };
}

interface StoredBank {
  fileName: string;
  subjects: GateSubject[];
  questions: GateQuestion[];
}

function loadStoredBank(): StoredBank | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_BANK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredBank;
    if (
      parsed &&
      typeof parsed.fileName === 'string' &&
      Array.isArray(parsed.subjects) &&
      parsed.subjects.length > 0 &&
      Array.isArray(parsed.questions) &&
      parsed.questions.length > 0
    ) {
      return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function loadStoredAnswers(): Record<string, UserAnswerState> {
  try {
    const raw = window.localStorage.getItem(STORAGE_ANSWERS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, UserAnswerState>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export default function App() {
  const initialBank = useMemo(() => loadStoredBank(), []);

  const [subjects, setSubjects] = useState<GateSubject[]>(
    initialBank?.subjects ?? GATE_SUBJECTS
  );
  const [questions, setQuestions] = useState<GateQuestion[]>(
    initialBank?.questions ?? GATE_QUESTIONS
  );
  const [importedFileName, setImportedFileName] = useState<string | null>(
    initialBank?.fileName ?? null
  );

  const [cbtView, setCbtView] = useState<
    'subjects' | 'practice' | 'review' | 'archive'
  >('subjects');
  const [activeSubjectId, setActiveSubjectId] = useState<string>(ALL_SUBJECTS_ID);
  const [activeQuestionId, setActiveQuestionId] = useState<string>(
    (initialBank?.questions ?? GATE_QUESTIONS)[0].id
  );
  const [answers, setAnswers] = useState<Record<string, UserAnswerState>>(() =>
    loadStoredAnswers()
  );
  const [chatByQuestion, setChatByQuestion] = useState<
    Record<string, GateChatMessage[]>
  >(() =>
    Object.fromEntries(
      (initialBank?.questions ?? GATE_QUESTIONS).map((q) => [q.id, [...q.initialChat]])
    )
  );
  const [tutorOpen, setTutorOpen] = useState(false);
  const [tutorLoading, setTutorLoading] = useState(false);
  const [tutorError, setTutorError] = useState('');
  const [solveLoadingId, setSolveLoadingId] = useState<string | null>(null);
  const [solveError, setSolveError] = useState('');
  const [backupOpen, setBackupOpen] = useState(false);

  const [fullBank, setFullBank] = useState<GateQuestion[] | null>(null);

  // Keep Classic CBT Portal in crisp light mode
  useEffect(() => {
    document.documentElement.classList.remove('dark');
  }, []);

  // Load complete 1,105-question archive (17 papers, 2016-2026) lazily for fast initial paint & offline caching
  useEffect(() => {
    if (initialBank) return;
    let cancelled = false;
    fetch('./data/gate-questions-bank.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { questions?: GateQuestion[] } | null) => {
        if (
          cancelled ||
          !data ||
          !Array.isArray(data.questions) ||
          data.questions.length === 0
        ) {
          return;
        }
        const cached = loadCachedSolutions();
        const merged = data.questions.map((q) => applyCachedSolution(q, cached[q.id]));
        setFullBank(merged);
        if (!initialBank) {
          setQuestions(merged);
          setActiveQuestionId((prev) =>
            merged.some((q) => q.id === prev)
              ? prev
              : merged[0].id
          );
        }
      })
      .catch(() => {
        // Fallback to bundled 55-PYQ bank silently
      });
    return () => {
      cancelled = true;
    };
  }, [initialBank]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_ANSWERS_KEY, JSON.stringify(answers));
    } catch {
      // Ignore storage errors
    }
  }, [answers]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [cbtView, activeSubjectId]);

  const activeSubject =
    activeSubjectId === ALL_SUBJECTS_ID
      ? undefined
      : subjects.find((s) => s.id === activeSubjectId) ?? subjects[0];

  const reviewCount = useMemo(
    () =>
      questions.filter((q) => getQuestionStatus(answers[q.id]) === 'review')
        .length,
    [questions, answers]
  );

  const practiceQuestions = useMemo(() => {
    if (cbtView === 'review') {
      return questions.filter(
        (q) => getQuestionStatus(answers[q.id]) === 'review'
      );
    }
    if (activeSubjectId === ALL_SUBJECTS_ID) {
      return questions;
    }
    return questions.filter((q) => q.subjectId === activeSubjectId);
  }, [cbtView, questions, activeSubjectId, answers]);

  const activeQuestion =
    practiceQuestions.find((q) => q.id === activeQuestionId) ??
    practiceQuestions[0] ??
    questions[0];

  const handleOpenSubject = (subjectId: string) => {
    setActiveSubjectId(subjectId);
    const first =
      subjectId === ALL_SUBJECTS_ID
        ? questions[0]
        : questions.find((q) => q.subjectId === subjectId);
    if (first) setActiveQuestionId(first.id);
    setTutorError('');
    setCbtView('practice');
  };

  const handleOpenReview = () => {
    const firstMarked = questions.find(
      (q) => getQuestionStatus(answers[q.id]) === 'review'
    );
    if (firstMarked) setActiveQuestionId(firstMarked.id);
    setTutorError('');
    setCbtView('review');
  };

  const handleUpdateAnswer = (questionId: string, next: UserAnswerState) => {
    setAnswers((prev) => ({ ...prev, [questionId]: next }));
  };

  const handleResetToSample = () => {
    const defaultQuestions = fullBank ?? GATE_QUESTIONS;
    setSubjects(GATE_SUBJECTS);
    setQuestions(defaultQuestions);
    setImportedFileName(null);
    setActiveSubjectId(ALL_SUBJECTS_ID);
    setActiveQuestionId(defaultQuestions[0].id);
    setAnswers({});
    setChatByQuestion(
      Object.fromEntries(defaultQuestions.map((q) => [q.id, [...q.initialChat]]))
    );
    setTutorError('');
    setCbtView('subjects');
    try {
      window.localStorage.removeItem(STORAGE_BANK_KEY);
      window.localStorage.removeItem(STORAGE_ANSWERS_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleRestoreBackup = (payload: GateBackupPayload) => {
    const defaultQuestions = fullBank ?? GATE_QUESTIONS;
    const nextSubjects = payload.customBank?.subjects ?? GATE_SUBJECTS;
    const nextQuestions = payload.customBank?.questions ?? defaultQuestions;
    setSubjects(nextSubjects);
    setQuestions(nextQuestions);
    setImportedFileName(payload.customBank?.fileName ?? null);
    setAnswers(payload.answers);
    setActiveSubjectId(ALL_SUBJECTS_ID);
    setActiveQuestionId(nextQuestions[0].id);
    setChatByQuestion(
      Object.fromEntries(nextQuestions.map((q) => [q.id, [...q.initialChat]]))
    );
    setTutorError('');
    try {
      window.localStorage.setItem(
        STORAGE_ANSWERS_KEY,
        JSON.stringify(payload.answers)
      );
      if (payload.customBank) {
        window.localStorage.setItem(
          STORAGE_BANK_KEY,
          JSON.stringify(payload.customBank)
        );
      } else {
        window.localStorage.removeItem(STORAGE_BANK_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleSendMessage = async (questionId: string, text: string) => {
    const q = questions.find((item) => item.id === questionId);
    if (!q || tutorLoading) return;

    const history = chatByQuestion[questionId] ?? q.initialChat;
    const stamp = Date.now();
    const userMsg: GateChatMessage = {
      id: `u-${stamp}`,
      role: 'user',
      text,
    };

    setTutorError('');
    setChatByQuestion((prev) => ({
      ...prev,
      [questionId]: [...(prev[questionId] ?? q.initialChat), userMsg],
    }));
    setTutorLoading(true);

    try {
      const response = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: {
            number: q.number,
            type: q.type,
            marks: q.marks,
            topic: q.topic,
            prompt: q.prompt,
            snippet: q.snippet,
            options: q.options,
            finalAnswerLabel: q.finalAnswerLabel,
            keyConcept: q.keyConcept,
            steps: q.steps,
            commonMistake: q.commonMistake,
          },
          userAnswerSummary: summarizeUserAttempt(q, answers[questionId]),
          history: history.slice(-8).map((m) => ({ role: m.role, text: m.text })),
          userMessage: text,
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok || !data.reply) {
        setTutorError(
          data.error ||
            'Could not reach the AI Doubt Solver right now. Please try again.'
        );
        return;
      }

      setChatByQuestion((prev) => ({
        ...prev,
        [questionId]: [
          ...(prev[questionId] ?? q.initialChat),
          { id: `a-${Date.now()}`, role: 'assistant', text: data.reply! },
        ],
      }));
    } catch {
      setTutorError(
        'Network error while contacting the AI Doubt Solver. Please retry.'
      );
    } finally {
      setTutorLoading(false);
    }
  };

  const handleSolveQuestion = async (
    questionId: string,
    language: 'english' | 'hinglish' = 'english'
  ): Promise<GateQuestion | null> => {
    const q = questions.find((item) => item.id === questionId);
    if (!q || solveLoadingId) return null;

    setSolveError('');
    setSolveLoadingId(questionId);

    try {
      const response = await fetch('/api/solve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          question: {
            id: q.id,
            number: q.number,
            type: q.type,
            marks: q.marks,
            topic: q.topic,
            pdfPage: q.pdfPage,
            prompt: q.prompt,
            snippet: q.snippet,
            options: q.options,
            finalAnswerLabel: q.finalAnswerLabel,
          },
        }),
      });

      const data = (await response.json()) as CachedSolution & { error?: string };
      if (!response.ok || !Array.isArray(data.steps) || data.steps.length === 0) {
        setSolveError(
          data.error || 'Could not generate solution right now. Please try again.'
        );
        return null;
      }

      const cachedEntry: CachedSolution = {
        correctOptions: data.correctOptions,
        natAnswer: data.natAnswer,
        finalAnswerLabel: data.finalAnswerLabel,
        explainable: data.explainable,
        steps: data.steps,
        commonMistake: data.commonMistake,
      };

      const updated = applyCachedSolution(q, cachedEntry);
      setQuestions((prev) => prev.map((item) => (item.id === questionId ? updated : item)));
      setFullBank((prev) =>
        prev ? prev.map((item) => (item.id === questionId ? updated : item)) : prev
      );

      if (language === 'english') {
        try {
          const allCached = loadCachedSolutions();
          allCached[questionId] = cachedEntry;
          window.localStorage.setItem(STORAGE_SOLUTIONS_KEY, JSON.stringify(allCached));
        } catch {
          // Ignore storage quota errors
        }
      }

      return updated;
    } catch {
      setSolveError('Network error while generating step-by-step solution. Please retry.');
      return null;
    } finally {
      setSolveLoadingId(null);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6F9] text-slate-900">
      {/* Clean single-line Classic CBT Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-[56px] max-w-[1360px] items-center justify-between gap-3 px-4 sm:h-[60px] sm:gap-6 sm:px-6">
          <button
            type="button"
            onClick={() => setCbtView('subjects')}
            className="font-display shrink-0 whitespace-nowrap text-base font-bold tracking-tight text-slate-900 sm:text-lg"
          >
            GatePrep
          </button>

          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-4 overflow-x-auto sm:gap-6"
          >
            <button
              type="button"
              onClick={() => setCbtView('subjects')}
              aria-current={cbtView === 'subjects' ? 'page' : undefined}
              className={`relative shrink-0 whitespace-nowrap py-2 text-xs font-medium transition-colors sm:text-sm ${
                cbtView === 'subjects'
                  ? 'text-blue-700'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Subjects
              {cbtView === 'subjects' && (
                <span
                  aria-hidden="true"
                  className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-blue-700"
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleOpenSubject(ALL_SUBJECTS_ID)}
              aria-current={
                cbtView === 'practice' ? 'page' : undefined
              }
              className={`relative shrink-0 whitespace-nowrap py-2 text-xs font-medium transition-colors sm:text-sm ${
                cbtView === 'practice'
                  ? 'text-blue-700'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="hidden sm:inline">All Questions</span>
              <span className="sm:hidden">All</span>
              {cbtView === 'practice' && (
                <span
                  aria-hidden="true"
                  className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-blue-700"
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => setCbtView('archive')}
              aria-current={cbtView === 'archive' ? 'page' : undefined}
              className={`relative shrink-0 whitespace-nowrap py-2 text-xs font-medium transition-colors sm:text-sm ${
                cbtView === 'archive'
                  ? 'text-blue-700'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="hidden sm:inline">PDF Archive</span>
              <span className="sm:hidden">Archive</span>
              {cbtView === 'archive' && (
                <span
                  aria-hidden="true"
                  className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-blue-700"
                />
              )}
            </button>

            <button
              type="button"
              onClick={handleOpenReview}
              aria-current={cbtView === 'review' ? 'page' : undefined}
              className={`relative hidden shrink-0 whitespace-nowrap py-2 text-xs font-medium transition-colors sm:inline-block sm:text-sm ${
                cbtView === 'review'
                  ? 'text-blue-700'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Review{reviewCount > 0 ? ` (${reviewCount})` : ''}
              {cbtView === 'review' && (
                <span
                  aria-hidden="true"
                  className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-blue-700"
                />
              )}
            </button>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <PWAInstallControl />
          </div>
        </div>
      </header>

      <div className="flex-1">
        {cbtView === 'subjects' && (
          <GateSubjectsHome
            subjects={subjects}
            questions={questions}
            answers={answers}
            selectedLayout="classic"
            onOpenSubject={handleOpenSubject}
            onStartReview={handleOpenReview}
            onOpenArchive={() => setCbtView('archive')}
            importedFileName={importedFileName}
            onOpenBackup={() => setBackupOpen(true)}
            onResetToSample={handleResetToSample}
          />
        )}

        {cbtView === 'archive' && (
          <GateArchiveView onBackToSubjects={() => setCbtView('subjects')} />
        )}

        {(cbtView === 'practice' || cbtView === 'review') && (
          <GatePracticeView
            title={
              cbtView === 'review'
                ? 'Marked for Review'
                : activeSubject?.name ?? 'All Subjects'
            }
            subtitle={
              cbtView === 'review'
                ? 'Questions you saved to revise later'
                : activeSubject?.summary
            }
            allSubjects={subjects}
            allQuestionsCount={questions.length}
            activeSubjectId={activeSubjectId}
            isReviewMode={cbtView === 'review'}
            onSwitchSubject={handleOpenSubject}
            questions={practiceQuestions}
            activeQuestionId={activeQuestion.id}
            onSelectQuestion={(id) => {
              setActiveQuestionId(id);
              setTutorError('');
              setSolveError('');
            }}
            onBackToSubjects={() => setCbtView('subjects')}
            answers={answers}
            onUpdateAnswer={handleUpdateAnswer}
            onOpenTutor={() => {
              setTutorError('');
              setTutorOpen(true);
            }}
            selectedLayout="classic"
            messages={
              chatByQuestion[activeQuestion.id] ?? activeQuestion.initialChat
            }
            onSendMessage={handleSendMessage}
            isTutorLoading={tutorLoading}
            tutorError={tutorError}
            onSolveQuestion={handleSolveQuestion}
            isSolveLoading={solveLoadingId === activeQuestion.id}
            solveError={solveError}
          />
        )}
      </div>

      {/* Persistent Developed by @ashvin_likhar05 footer */}
      <LayoutFooter />

      <GateTutorDrawer
        open={tutorOpen}
        question={activeQuestion}
        messages={chatByQuestion[activeQuestion.id] ?? activeQuestion.initialChat}
        onSendMessage={handleSendMessage}
        onClose={() => setTutorOpen(false)}
        isLoading={tutorLoading}
        errorMessage={tutorError}
      />

      <GateDataBackupModal
        open={backupOpen}
        onClose={() => setBackupOpen(false)}
        answers={answers}
        customBank={
          importedFileName
            ? { fileName: importedFileName, subjects, questions }
            : null
        }
        onRestore={handleRestoreBackup}
        onResetAll={handleResetToSample}
      />

      <OfflineBanner />
      <PWAUpdateToast />
    </div>
  );
}

import type { GateQuestion, GateStatus } from '../data/gateQuestions';

export interface UserAnswerState {
  selectedOptions?: ('A' | 'B' | 'C' | 'D')[];
  natInput?: string;
  checked?: boolean;
  isCorrect?: boolean;
  markedForReview?: boolean;
}

export function evaluateGateAnswer(
  question: GateQuestion,
  answer: UserAnswerState
): { isValid: boolean; isCorrect: boolean; isUnkeyed?: boolean; feedback: string } {
  if (question.type === 'MCQ' || question.type === 'MSQ') {
    const picked = [...(answer.selectedOptions ?? [])].sort();
    if (picked.length === 0) {
      return {
        isValid: false,
        isCorrect: false,
        feedback: 'Please select an option before checking your answer.',
      };
    }
    if (/MTA\s*\(Marks to All\)/i.test(question.finalAnswerLabel)) {
      return {
        isValid: true,
        isCorrect: true,
        feedback: `Marks to All (MTA)! +${question.marks} ${question.marks === 1 ? 'mark' : 'marks'}.`,
      };
    }
    const expected = [...(question.correctOptions ?? [])].sort();
    if (expected.length === 0) {
      return {
        isValid: true,
        isCorrect: false,
        isUnkeyed: true,
        feedback:
          'Official answer key for this paper is not included in the PDF. Click "Ask AI Doubt" below to solve & verify step-by-step!',
      };
    }
    const isCorrect =
      picked.length === expected.length &&
      picked.every((opt, idx) => opt === expected[idx]);

    return {
      isValid: true,
      isCorrect,
      feedback: isCorrect
        ? `Correct! +${question.marks} ${question.marks === 1 ? 'mark' : 'marks'}.`
        : question.negativeMarks > 0
          ? `Not quite. Correct answer: ${question.finalAnswerLabel}. (−${question.negativeMarks} negative mark in exam)`
          : `Not quite. Correct answer: ${question.finalAnswerLabel}. (No negative mark on ${question.type})`,
    };
  }

  // NAT
  const raw = (answer.natInput ?? '').trim();
  if (!raw || Number.isNaN(Number(raw))) {
    return {
      isValid: false,
      isCorrect: false,
      feedback: 'Please enter a valid numeric value before checking.',
    };
  }
  if (/MTA\s*\(Marks to All\)/i.test(question.finalAnswerLabel)) {
    return {
      isValid: true,
      isCorrect: true,
      feedback: `Marks to All (MTA)! +${question.marks} ${question.marks === 1 ? 'mark' : 'marks'}.`,
    };
  }
  const value = Number(raw);
  const range = question.natAnswer;
  if (!range) {
    return {
      isValid: true,
      isCorrect: false,
      isUnkeyed: true,
      feedback:
        'Official answer key for this paper is not included in the PDF. Click "Ask AI Doubt" below to solve & verify step-by-step!',
    };
  }
  const isCorrect = value >= range.min && value <= range.max;
  return {
    isValid: true,
    isCorrect,
    feedback: isCorrect
      ? `Correct! +${question.marks} ${question.marks === 1 ? 'mark' : 'marks'}.`
      : `Incorrect. Expected answer: ${question.finalAnswerLabel}. (No negative mark on NAT)`,
  };
}

export function getQuestionStatus(answer?: UserAnswerState): GateStatus {
  if (answer?.markedForReview) return 'review';
  if (answer?.checked) return answer.isCorrect ? 'correct' : 'incorrect';
  return 'unattempted';
}

export interface SubjectStats {
  total: number;
  attempted: number;
  correct: number;
  review: number;
  progressPercent: number;
  mcqCount: number;
  msqCount: number;
  natCount: number;
}

export function computeSubjectStats(
  questions: GateQuestion[],
  answers: Record<string, UserAnswerState>
): SubjectStats {
  let attempted = 0;
  let correct = 0;
  let review = 0;
  let mcqCount = 0;
  let msqCount = 0;
  let natCount = 0;

  for (const q of questions) {
    if (q.type === 'MCQ') mcqCount += 1;
    if (q.type === 'MSQ') msqCount += 1;
    if (q.type === 'NAT') natCount += 1;

    const a = answers[q.id];
    if (a?.checked) {
      attempted += 1;
      if (a.isCorrect) correct += 1;
    }
    if (a?.markedForReview) review += 1;
  }

  return {
    total: questions.length,
    attempted,
    correct,
    review,
    progressPercent:
      questions.length === 0 ? 0 : Math.round((attempted / questions.length) * 100),
    mcqCount,
    msqCount,
    natCount,
  };
}

export function buildGateTutorReply(
  question: GateQuestion,
  userPrompt: string
): string {
  const lower = userPrompt.toLowerCase();

  if (lower.includes('hinglish') || lower.includes('hindi')) {
    const firstStep = question.steps[0];
    return `Simple Hinglish mein samjho: Is question ka core idea hai "${question.keyConcept}". Pehle "${firstStep.title}" karo${firstStep.formula ? ` (${firstStep.formula})` : ''} — ${firstStep.explanation} End mein sahi answer "${question.finalAnswerLabel}" milta hai. Common galti yaad rakhna: ${question.commonMistake}`;
  }

  if (lower.includes('step 1')) {
    const s = question.steps[0];
    return `Step 1 — ${s.title}: ${s.explanation}${s.formula ? ` Formula: ${s.formula}` : ''}`;
  }

  if (lower.includes('step 2')) {
    const s = question.steps[1] ?? question.steps[0];
    return `Step 2 — ${s.title}: ${s.explanation}${s.formula ? ` Formula: ${s.formula}` : ''}`;
  }

  if (lower.includes('step 3')) {
    const s = question.steps[2] ?? question.steps[question.steps.length - 1];
    return `Step 3 — ${s.title}: ${s.explanation}${s.formula ? ` Formula: ${s.formula}` : ''}`;
  }

  if (lower.includes('mistake') || lower.includes('case 3') || lower.includes('why')) {
    return `${question.commonMistake} Key formula/rule to remember: ${question.keyConcept}. Final answer: ${question.finalAnswerLabel}.`;
  }

  return `For Q${question.number} (${question.topic}), focus on "${question.keyConcept}". ${question.steps[0].explanation} Once you upload your PDF, this drawer connects directly to the live AI backend to answer any custom doubt about your exact questions.`;
}

export function summarizeUserAttempt(
  question: GateQuestion,
  answer?: UserAnswerState
): string {
  if (!answer) return 'Not attempted yet';
  if (question.type === 'NAT') {
    const val = answer.natInput?.trim();
    if (!val) return 'Not attempted yet';
    return answer.checked
      ? `Entered ${val} (${answer.isCorrect ? 'Correct' : 'Incorrect'})`
      : `Drafted ${val} (not checked yet)`;
  }
  const opts = answer.selectedOptions ?? [];
  if (opts.length === 0) return 'Not attempted yet';
  return answer.checked
    ? `Selected ${opts.join(', ')} (${answer.isCorrect ? 'Correct' : 'Incorrect'})`
    : `Selected ${opts.join(', ')} (not checked yet)`;
}

export interface RawPdfSubject {
  id?: unknown;
  name?: unknown;
  shortCode?: unknown;
  summary?: unknown;
  weightageHint?: unknown;
}

export interface RawPdfQuestion {
  subjectId?: unknown;
  type?: unknown;
  marks?: unknown;
  negativeMarks?: unknown;
  topic?: unknown;
  prompt?: unknown;
  snippet?: unknown;
  options?: unknown;
  correctOptions?: unknown;
  natMin?: unknown;
  natMax?: unknown;
  natUnit?: unknown;
  finalAnswerLabel?: unknown;
  keyConcept?: unknown;
  steps?: unknown;
  commonMistake?: unknown;
  suggestedDoubts?: unknown;
}

function slugifyId(raw: string, fallback: string): string {
  const slug = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || fallback;
}

export function normalizeImportedPdfData(
  rawSubjects: RawPdfSubject[],
  rawQuestions: RawPdfQuestion[]
): {
  subjects: {
    id: string;
    name: string;
    shortCode: string;
    summary: string;
    weightageHint: string;
  }[];
  questions: GateQuestion[];
} {
  const subjectMap = new Map<
    string,
    {
      id: string;
      name: string;
      shortCode: string;
      summary: string;
      weightageHint: string;
    }
  >();

  rawSubjects.forEach((s, idx) => {
    const name =
      typeof s.name === 'string' && s.name.trim()
        ? s.name.trim()
        : `Subject ${idx + 1}`;
    const rawId = typeof s.id === 'string' && s.id.trim() ? s.id.trim() : name;
    const id = slugifyId(rawId, `subject-${idx + 1}`);
    const shortCode =
      typeof s.shortCode === 'string' && s.shortCode.trim()
        ? s.shortCode.trim().toUpperCase().slice(0, 6)
        : name.slice(0, 4).toUpperCase();
    subjectMap.set(id, {
      id,
      name,
      shortCode,
      summary:
        typeof s.summary === 'string' && s.summary.trim()
          ? s.summary.trim()
          : `Practice questions and step-by-step solutions for ${name}.`,
      weightageHint:
        typeof s.weightageHint === 'string' && s.weightageHint.trim()
          ? s.weightageHint.trim()
          : 'Imported PDF',
    });
  });

  const counterBySubject = new Map<string, number>();
  const validKeys = new Set(['A', 'B', 'C', 'D']);

  const questions: GateQuestion[] = rawQuestions
    .filter((q) => typeof q.prompt === 'string' && q.prompt.trim().length > 0)
    .map((q, idx) => {
      const rawSubId =
        typeof q.subjectId === 'string' && q.subjectId.trim()
          ? slugifyId(q.subjectId, 'general')
          : [...subjectMap.keys()][0] ?? 'general';

      if (!subjectMap.has(rawSubId)) {
        const label =
          typeof q.subjectId === 'string' && q.subjectId.trim()
            ? q.subjectId.trim()
            : 'General';
        subjectMap.set(rawSubId, {
          id: rawSubId,
          name: label,
          shortCode: label.slice(0, 4).toUpperCase(),
          summary: `Practice questions and solutions for ${label}.`,
          weightageHint: 'Imported PDF',
        });
      }

      const nextNum = (counterBySubject.get(rawSubId) ?? 0) + 1;
      counterBySubject.set(rawSubId, nextNum);

      const type: GateQuestion['type'] =
        q.type === 'MSQ' ? 'MSQ' : q.type === 'NAT' ? 'NAT' : 'MCQ';
      const marks: 1 | 2 = Number(q.marks) === 2 ? 2 : 1;
      const negativeMarks =
        type === 'MCQ'
          ? typeof q.negativeMarks === 'number' && q.negativeMarks >= 0
            ? q.negativeMarks
            : marks === 2
              ? 0.66
              : 0.33
          : 0;

      const options =
        type !== 'NAT' && Array.isArray(q.options)
          ? q.options
              .filter(
                (o): o is { key: string; text: string } =>
                  Boolean(o) &&
                  typeof o === 'object' &&
                  typeof (o as { key?: unknown }).key === 'string' &&
                  validKeys.has((o as { key: string }).key.toUpperCase()) &&
                  typeof (o as { text?: unknown }).text === 'string'
              )
              .map((o) => ({
                key: o.key.toUpperCase() as 'A' | 'B' | 'C' | 'D',
                text: o.text.trim(),
              }))
          : undefined;

      const correctOptions =
        type !== 'NAT' && Array.isArray(q.correctOptions)
          ? q.correctOptions
              .filter(
                (k): k is string =>
                  typeof k === 'string' && validKeys.has(k.toUpperCase())
              )
              .map((k) => k.toUpperCase() as 'A' | 'B' | 'C' | 'D')
          : undefined;

      const natAnswer =
        type === 'NAT' && typeof q.natMin === 'number' && Number.isFinite(q.natMin)
          ? {
              min: q.natMin,
              max:
                typeof q.natMax === 'number' && Number.isFinite(q.natMax)
                  ? Math.max(q.natMin, q.natMax)
                  : q.natMin,
              display:
                q.natMin === q.natMax || q.natMax === undefined
                  ? String(q.natMin)
                  : `${q.natMin} to ${q.natMax}`,
              unit:
                typeof q.natUnit === 'string' && q.natUnit.trim()
                  ? q.natUnit.trim()
                  : undefined,
            }
          : undefined;

      const steps = Array.isArray(q.steps) && q.steps.length > 0
        ? q.steps
            .filter(
              (s): s is { title?: unknown; formula?: unknown; explanation?: unknown } =>
                Boolean(s) && typeof s === 'object'
            )
            .map((s, sIdx) => ({
              id: `pdf-${idx + 1}-s${sIdx + 1}`,
              title:
                typeof s.title === 'string' && s.title.trim()
                  ? s.title.trim()
                  : `Step ${sIdx + 1}`,
              formula:
                typeof s.formula === 'string' && s.formula.trim()
                  ? s.formula.trim()
                  : undefined,
              explanation:
                typeof s.explanation === 'string' && s.explanation.trim()
                  ? s.explanation.trim()
                  : 'Apply the concept carefully to arrive at the result.',
            }))
        : [
            {
              id: `pdf-${idx + 1}-s1`,
              title: 'Key Explanation',
              explanation:
                typeof q.keyConcept === 'string' && q.keyConcept.trim()
                  ? q.keyConcept.trim()
                  : 'Review the solution and ask the AI Doubt Solver if you need a breakdown.',
            },
          ];

      const suggestedDoubts =
        Array.isArray(q.suggestedDoubts) && q.suggestedDoubts.length > 0
          ? q.suggestedDoubts
              .filter((d): d is string => typeof d === 'string' && d.trim().length > 0)
              .slice(0, 3)
          : [
              'Explain Step 1 in simple Hinglish',
              'What is the common mistake here?',
            ];

      const topic =
        typeof q.topic === 'string' && q.topic.trim()
          ? q.topic.trim()
          : 'Core Concept';

      const id = `pdf-${rawSubId}-${nextNum}-${idx}`;
      return {
        id,
        subjectId: rawSubId,
        number: nextNum,
        type,
        marks,
        negativeMarks,
        topic,
        prompt: (q.prompt as string).trim(),
        snippet:
          typeof q.snippet === 'string' && q.snippet.trim()
            ? q.snippet.trim()
            : undefined,
        options,
        correctOptions,
        natAnswer,
        finalAnswerLabel:
          typeof q.finalAnswerLabel === 'string' && q.finalAnswerLabel.trim()
            ? q.finalAnswerLabel.trim()
            : natAnswer
              ? `${natAnswer.display}${natAnswer.unit ? ` ${natAnswer.unit}` : ''}`
              : correctOptions?.length
                ? `Option ${correctOptions.join(', ')}`
                : 'See explanation',
        keyConcept:
          typeof q.keyConcept === 'string' && q.keyConcept.trim()
            ? q.keyConcept.trim()
            : topic,
        steps,
        commonMistake:
          typeof q.commonMistake === 'string' && q.commonMistake.trim()
            ? q.commonMistake.trim()
            : 'Double-check units, edge cases, and negative marking before submitting.',
        suggestedDoubts,
        initialChat: [
          {
            id: `${id}-m1`,
            role: 'assistant',
            text: `Try solving Q${nextNum} (${topic}) first. Click "View Solution" whenever you want the explanation, or ask me any doubt in English or Hinglish.`,
          },
        ],
      };
    });

  // Only keep subjects that actually have at least one question
  const usedSubjectIds = new Set(questions.map((q) => q.subjectId));
  const subjects = [...subjectMap.values()].filter((s) =>
    usedSubjectIds.has(s.id)
  );

  return { subjects, questions };
}

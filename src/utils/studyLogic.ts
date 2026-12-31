import type { ConfidenceLevel, SampleQuestion } from '../data/sampleQuestions';

export function filterQuestions(
  questions: SampleQuestion[],
  query: string,
  subject: string
): SampleQuestion[] {
  const normalized = query.trim().toLowerCase();
  return questions.filter((q) => {
    const matchesSubject = subject === 'All' || q.subject === subject;
    if (!matchesSubject) return false;
    if (!normalized) return true;
    return (
      q.title.toLowerCase().includes(normalized) ||
      q.prompt.toLowerCase().includes(normalized) ||
      q.subject.toLowerCase().includes(normalized) ||
      q.keyConcept.toLowerCase().includes(normalized) ||
      String(q.number).includes(normalized)
    );
  });
}

export interface MasteryStats {
  total: number;
  rated: number;
  easyCount: number;
  reviewCount: number;
  percentMastered: number;
}

export function computeMasteryStats(
  questions: SampleQuestion[],
  confidenceMap: Record<string, ConfidenceLevel>
): MasteryStats {
  const total = questions.length;
  let rated = 0;
  let easyCount = 0;
  let reviewCount = 0;

  for (const q of questions) {
    const level = confidenceMap[q.id] ?? 'unrated';
    if (level !== 'unrated') rated += 1;
    if (level === 'easy') easyCount += 1;
    if (level === 'hard') reviewCount += 1;
  }

  const weightedScore = questions.reduce((acc, q) => {
    const level = confidenceMap[q.id] ?? 'unrated';
    if (level === 'easy') return acc + 1;
    if (level === 'good') return acc + 0.65;
    if (level === 'hard') return acc + 0.25;
    return acc;
  }, 0);

  return {
    total,
    rated,
    easyCount,
    reviewCount,
    percentMastered: total === 0 ? 0 : Math.round((weightedScore / total) * 100),
  };
}

export function buildPreviewTutorReply(
  question: SampleQuestion,
  userPrompt: string
): string {
  const lower = userPrompt.toLowerCase();

  if (lower.includes('hinglish') || lower.includes('hindi')) {
    const stepOne = question.steps[0];
    return `Simple Hinglish mein samjho: Pehle "${stepOne.title}" karte hain (${stepOne.formula ?? question.keyConcept}). ${stepOne.tip} Final answer ${question.finalAnswer} aata hai. Real app mein aapka PDF upload hone ke baad live AI har step ko aur detail mein samjhayega.`;
  }

  if (lower.includes('step 1') || lower.includes('first')) {
    const s = question.steps[0];
    return `Step 1 (${s.title}): ${s.explanation} Key formula: ${s.formula ?? question.keyConcept}. Tip: ${s.tip}`;
  }

  if (lower.includes('step 2') || lower.includes('second')) {
    const s = question.steps[1] ?? question.steps[0];
    return `Step 2 (${s.title}): ${s.explanation} Tip: ${s.tip}`;
  }

  if (lower.includes('step 3') || lower.includes('third') || lower.includes('2a')) {
    const s = question.steps[2] ?? question.steps[question.steps.length - 1];
    return `Step 3 (${s.title}): ${s.explanation} That directly leads to ${question.finalAnswer}. Tip: ${s.tip}`;
  }

  if (lower.includes('shortcut') || lower.includes('trick') || lower.includes('factor')) {
    return question.id === 'q-1'
      ? 'Factoring shortcut: Split −5x into −2x and −3x so 2x² − 2x − 3x + 3 = 0 ⇒ (2x − 3)(x − 1) = 0 ⇒ x = 3/2 or x = 1.'
      : `Quick check shortcut for ${question.title}: Focus on "${question.keyConcept}". ${question.steps[0].tip}`;
  }

  if (lower.includes('split') && question.id === 'q-2') {
    return 'Using the current divider rule: the 3 Ω branch has half the resistance of 6 Ω, so it gets twice the current. Out of 2.0 A total, 1.33 A goes through 3 Ω and 0.67 A goes through 6 Ω.';
  }

  return `Great question about Q${question.number} (${question.title}). The key idea is "${question.keyConcept}", giving ${question.finalAnswer}. (Preview reply — once you share your PDF, this connects directly to the live AI backend so you can ask anything about every step.)`;
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { GATE_QUESTIONS, GATE_SUBJECTS } from '../data/gateQuestions';
import {
  GATE_ARCHIVE_PAPERS,
  GATE_ARCHIVE_TOTAL_PAGES,
} from '../data/gateArchiveIndex';
import {
  computeSubjectStats,
  evaluateGateAnswer,
  getQuestionStatus,
  normalizeImportedPdfData,
} from './gateLogic';

test('all 11 official GATE CS subjects sum to 100 marks weightage', () => {
  assert.equal(GATE_SUBJECTS.length, 11);
  const totalWeightage = GATE_SUBJECTS.reduce(
    (sum, s) => sum + (s.weightageNumeric ?? 0),
    0
  );
  assert.equal(totalWeightage, 100);
});

test('all 55 extracted PYQs pass schema, key, and archive page checks', () => {
  assert.equal(GATE_QUESTIONS.length, 55);
  const subjectIds = new Set(GATE_SUBJECTS.map((s) => s.id));
  const seenIds = new Set<string>();

  for (const q of GATE_QUESTIONS) {
    assert.ok(!seenIds.has(q.id), `Duplicate question id: ${q.id}`);
    seenIds.add(q.id);
    assert.ok(subjectIds.has(q.subjectId), `Unknown subjectId: ${q.subjectId}`);
    assert.ok(q.prompt.trim().length > 10, `Empty prompt in ${q.id}`);
    assert.ok(q.steps.length >= 1, `Missing explanation steps in ${q.id}`);

    if (q.pdfPage !== undefined) {
      assert.ok(
        q.pdfPage >= 1 && q.pdfPage <= GATE_ARCHIVE_TOTAL_PAGES,
        `Out of bounds pdfPage ${q.pdfPage} in ${q.id}`
      );
    }

    if (q.type === 'MCQ' || q.type === 'MSQ') {
      assert.ok(q.options && q.options.length === 4, `Expected 4 options in ${q.id}`);
      assert.ok(
        q.correctOptions && q.correctOptions.length >= 1,
        `Missing correctOptions in ${q.id}`
      );
      const optionKeys = new Set(q.options.map((o) => o.key));
      for (const key of q.correctOptions) {
        assert.ok(optionKeys.has(key), `Key ${key} missing from options in ${q.id}`);
      }
    } else {
      assert.ok(q.natAnswer, `Missing natAnswer in ${q.id}`);
      assert.ok(
        q.natAnswer.min <= q.natAnswer.max,
        `Invalid NAT range in ${q.id}`
      );
    }
  }

  for (const subject of GATE_SUBJECTS) {
    const count = GATE_QUESTIONS.filter((q) => q.subjectId === subject.id).length;
    assert.equal(count, 5, `Expected 5 PYQs for ${subject.id}, found ${count}`);
  }
});

test('17-paper master archive index spans 658 contiguous paper pages', () => {
  assert.equal(GATE_ARCHIVE_PAPERS.length, 17);
  assert.equal(GATE_ARCHIVE_PAPERS[0].startPage, 4);
  assert.equal(
    GATE_ARCHIVE_PAPERS[GATE_ARCHIVE_PAPERS.length - 1].endPage,
    GATE_ARCHIVE_TOTAL_PAGES
  );
  for (const p of GATE_ARCHIVE_PAPERS) {
    assert.ok(p.dividerPage < p.startPage);
    assert.ok(p.startPage <= p.endPage);
  }
});

test('evaluateGateAnswer grades MCQ and NAT questions accurately', () => {
  const mcq = GATE_QUESTIONS.find((q) => q.type === 'MCQ')!;
  const nat = GATE_QUESTIONS.find((q) => q.type === 'NAT')!;

  const mcqRight = evaluateGateAnswer(mcq, {
    selectedOptions: mcq.correctOptions,
  });
  assert.equal(mcqRight.isValid, true);
  assert.equal(mcqRight.isCorrect, true);

  const mcqEmpty = evaluateGateAnswer(mcq, { selectedOptions: [] });
  assert.equal(mcqEmpty.isValid, false);

  const natRight = evaluateGateAnswer(nat, {
    natInput: String(nat.natAnswer!.min),
  });
  assert.equal(natRight.isValid, true);
  assert.equal(natRight.isCorrect, true);

  const natInvalid = evaluateGateAnswer(nat, { natInput: 'abc' });
  assert.equal(natInvalid.isValid, false);
});

test('computeSubjectStats and getQuestionStatus reflect answer states', () => {
  const gaQuestions = GATE_QUESTIONS.filter((q) => q.subjectId === 'ga');
  const answers = {
    [gaQuestions[0].id]: { checked: true, isCorrect: true },
    [gaQuestions[1].id]: { markedForReview: true },
  };
  assert.equal(getQuestionStatus(answers[gaQuestions[0].id]), 'correct');
  assert.equal(getQuestionStatus(answers[gaQuestions[1].id]), 'review');
  assert.equal(getQuestionStatus(undefined), 'unattempted');

  const stats = computeSubjectStats(gaQuestions, answers);
  assert.equal(stats.total, 5);
  assert.equal(stats.attempted, 1);
  assert.equal(stats.correct, 1);
  assert.equal(stats.review, 1);
  assert.equal(stats.progressPercent, 20);
});

test('normalizeImportedPdfData sanitizes custom PDF payloads cleanly', () => {
  const normalized = normalizeImportedPdfData(
    [{ name: 'Computer Networks', shortCode: 'cn' }],
    [
      {
        subjectId: 'computer-networks',
        type: 'NAT',
        marks: 2,
        prompt: 'Find TTL.',
        natMin: 64,
        natMax: 64,
      },
    ]
  );
  assert.equal(normalized.subjects.length, 1);
  assert.equal(normalized.questions.length, 1);
  assert.equal(normalized.questions[0].natAnswer?.min, 64);
});

test('full 1,105-question archive JSON covers all 17 papers and 11 subjects cleanly', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const bankPath = path.resolve('public/data/gate-questions-bank.json');
  assert.ok(fs.existsSync(bankPath), 'Missing public/data/gate-questions-bank.json');
  const bank = JSON.parse(fs.readFileSync(bankPath, 'utf8')) as {
    totalPapers: number;
    totalQuestions: number;
    totalOfficialKeys: number;
    questions: Array<{
      id: string;
      subjectId: string;
      paperId?: string;
      pdfPage?: number;
      type: 'MCQ' | 'MSQ' | 'NAT';
      marks: 1 | 2;
      prompt: string;
      keySource?: 'official' | 'verified';
      finalAnswerLabel: string;
      correctOptions?: ('A' | 'B' | 'C' | 'D')[];
      natAnswer?: { min: number; max: number };
    }>;
  };

  assert.equal(bank.totalPapers, 17);
  assert.equal(bank.totalQuestions, 1105);
  assert.equal(bank.questions.length, 1105);
  assert.equal(bank.totalOfficialKeys, 520);

  const subjectIds = new Set(GATE_SUBJECTS.map((s) => s.id));
  const paperCounts = new Map<string, number>();
  const subjectCounts = new Map<string, number>();
  const seenIds = new Set<string>();

  for (const q of bank.questions) {
    assert.ok(!seenIds.has(q.id), `Duplicate id ${q.id}`);
    seenIds.add(q.id);
    assert.ok(subjectIds.has(q.subjectId), `Invalid subject ${q.subjectId}`);
    assert.ok(q.prompt.trim().length > 5, `Empty prompt in ${q.id}`);
    assert.ok(
      q.pdfPage !== undefined && q.pdfPage >= 1 && q.pdfPage <= GATE_ARCHIVE_TOTAL_PAGES,
      `Out-of-bounds pdfPage ${q.pdfPage} in ${q.id}`
    );
    if (q.paperId) paperCounts.set(q.paperId, (paperCounts.get(q.paperId) ?? 0) + 1);
    subjectCounts.set(q.subjectId, (subjectCounts.get(q.subjectId) ?? 0) + 1);
  }

  assert.equal(paperCounts.size, 17, 'Expected all 17 papers');
  for (const [pid, cnt] of paperCounts) {
    assert.equal(cnt, 65, `Expected 65 questions in paper ${pid}, got ${cnt}`);
  }
  assert.equal(subjectCounts.get('ga'), 170, 'Expected exact 170 GA questions (17 × 10)');
  for (const s of GATE_SUBJECTS) {
    assert.ok((subjectCounts.get(s.id) ?? 0) >= 30, `Subject ${s.id} unexpectedly sparse`);
  }

  // Verify all 1,105 questions now have saved answers and real solutions
  const answeredCount = bank.questions.filter(
    (q) =>
      q.keySource === 'official' ||
      q.keySource === 'verified' ||
      /MTA\s*\(Marks to All\)/i.test(q.finalAnswerLabel)
  ).length;
  assert.equal(answeredCount, 1105, 'Expected all 1,105 questions to have saved answers');

  // Unkeyed question returns isUnkeyed=true instead of false wrong answer
  const sampleQ = bank.questions[0];
  const resUnkeyed = evaluateGateAnswer(
    {
      ...GATE_QUESTIONS[0],
      ...sampleQ,
      keySource: undefined,
      finalAnswerLabel: 'Key not provided',
      correctOptions: undefined,
      natAnswer: undefined,
      negativeMarks: 0.33,
      topic: 'Test',
      keyConcept: 'Test',
      steps: [{ id: 's1', title: 'T', explanation: 'E' }],
      commonMistake: 'M',
      suggestedDoubts: [],
      initialChat: [],
      number: 1,
    },
    { selectedOptions: ['A'] }
  );
  assert.equal(resUnkeyed.isValid, true);
  assert.equal(resUnkeyed.isUnkeyed, true);
});


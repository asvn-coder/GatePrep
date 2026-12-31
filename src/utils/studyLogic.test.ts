import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE_QUESTIONS } from '../data/sampleQuestions';
import {
  buildPreviewTutorReply,
  computeMasteryStats,
  filterQuestions,
} from './studyLogic';

test('filterQuestions filters by subject and search query', () => {
  const all = filterQuestions(SAMPLE_QUESTIONS, '', 'All');
  assert.equal(all.length, 3);

  const physics = filterQuestions(SAMPLE_QUESTIONS, '', 'Physics');
  assert.equal(physics.length, 1);
  assert.equal(physics[0].id, 'q-2');

  const queryMatch = filterQuestions(SAMPLE_QUESTIONS, 'quadratic', 'All');
  assert.equal(queryMatch.length, 1);
  assert.equal(queryMatch[0].id, 'q-1');
});

test('computeMasteryStats calculates weighted mastery accurately', () => {
  const empty = computeMasteryStats(SAMPLE_QUESTIONS, {});
  assert.equal(empty.rated, 0);
  assert.equal(empty.percentMastered, 0);

  const rated = computeMasteryStats(SAMPLE_QUESTIONS, {
    'q-1': 'easy',
    'q-2': 'good',
    'q-3': 'hard',
  });
  assert.equal(rated.rated, 3);
  assert.equal(rated.easyCount, 1);
  assert.equal(rated.reviewCount, 1);
  assert.equal(rated.percentMastered, Math.round(((1 + 0.65 + 0.25) / 3) * 100));
});

test('buildPreviewTutorReply responds in Hinglish and step-specific context', () => {
  const q1 = SAMPLE_QUESTIONS[0];
  const hinglish = buildPreviewTutorReply(q1, 'Explain this in simple Hinglish');
  assert.match(hinglish, /Hinglish/);
  assert.match(hinglish, /x = 1/);

  const step2 = buildPreviewTutorReply(q1, 'Explain Step 2');
  assert.match(step2, /Step 2/);
  assert.match(step2, /discriminant/i);
});

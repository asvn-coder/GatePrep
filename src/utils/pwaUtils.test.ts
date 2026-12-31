import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  compareSemver,
  isInAppBrowser,
  isIOSDevice,
  isNewerVersion,
  isStandaloneDisplayMode,
  validateBackupPayload,
} from './pwaUtils.ts';

describe('isStandaloneDisplayMode', () => {
  it('returns true when display-mode: standalone matches', () => {
    const result = isStandaloneDisplayMode({
      matchMedia: (query) => ({ matches: query === '(display-mode: standalone)' }),
      navigatorStandalone: false,
    });
    assert.equal(result, true);
  });

  it('returns true when iOS navigator.standalone is true', () => {
    const result = isStandaloneDisplayMode({
      matchMedia: () => ({ matches: false }),
      navigatorStandalone: true,
    });
    assert.equal(result, true);
  });

  it('returns false in a regular browser tab', () => {
    const result = isStandaloneDisplayMode({
      matchMedia: () => ({ matches: false }),
      navigatorStandalone: false,
    });
    assert.equal(result, false);
  });

  it('handles throwing matchMedia gracefully', () => {
    const result = isStandaloneDisplayMode({
      matchMedia: () => {
        throw new Error('unsupported');
      },
      navigatorStandalone: false,
    });
    assert.equal(result, false);
  });
});

describe('compareSemver & isNewerVersion', () => {
  it('detects patch, minor, and major upgrades', () => {
    assert.equal(compareSemver('1.0.0', '1.0.1'), 1);
    assert.equal(compareSemver('1.0.9', '1.1.0'), 1);
    assert.equal(compareSemver('1.9.9', '2.0.0'), 1);
    assert.equal(isNewerVersion('1.0.0', '1.0.1'), true);
    assert.equal(isNewerVersion('1.0.0', 'v1.2.0'), true);
  });

  it('returns 0 for equal versions and handles v prefix / prerelease tags', () => {
    assert.equal(compareSemver('1.2.3', '1.2.3'), 0);
    assert.equal(compareSemver('v1.2.3', '1.2.3-beta.1'), 0);
    assert.equal(isNewerVersion('1.2.3', '1.2.3'), false);
  });

  it('returns -1 when candidate is older', () => {
    assert.equal(compareSemver('2.0.0', '1.9.9'), -1);
    assert.equal(compareSemver('1.2.0', '1.1.9'), -1);
    assert.equal(isNewerVersion('2.0.0', '1.5.0'), false);
  });
});

describe('device and in-app browser detection', () => {
  it('detects common mobile in-app browsers', () => {
    assert.equal(isInAppBrowser('Mozilla/5.0 Instagram 301.0'), true);
    assert.equal(isInAppBrowser('Mozilla/5.0 WhatsApp/2.24'), true);
    assert.equal(
      isInAppBrowser('Mozilla/5.0 (Linux; Android 14) Chrome/126.0 Mobile Safari/537.36'),
      false
    );
  });

  it('detects iOS devices accurately', () => {
    assert.equal(isIOSDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X)'), true);
    assert.equal(isIOSDevice('Mozilla/5.0 (Linux; Android 14; Pixel 8)'), false);
  });
});

describe('validateBackupPayload', () => {
  it('accepts valid GatePrep backup JSON with empty customBank', () => {
    const valid = validateBackupPayload({
      app: 'GatePrep',
      version: '1.0.0',
      exportedAt: '2026-12-31T00:00:00.000Z',
      answers: { 'ga-1': { selectedOptions: ['A'], natInput: '', checked: true, markedForReview: false } },
      customBank: null,
    });
    assert.ok(valid);
    assert.equal(valid.app, 'GatePrep');
    assert.equal(valid.customBank, null);
    assert.ok(valid.answers['ga-1']);
  });

  it('rejects unrelated or corrupted JSON payloads', () => {
    assert.equal(validateBackupPayload(null), null);
    assert.equal(validateBackupPayload({ app: 'OtherApp', answers: {} }), null);
    assert.equal(validateBackupPayload({ app: 'GatePrep' }), null);
  });

  it('preserves valid customBank and ignores malformed customBank', () => {
    const withGood = validateBackupPayload({
      app: 'GatePrep',
      answers: {},
      customBank: {
        fileName: 'mock.pdf',
        subjects: [{ id: 's1' }],
        questions: [{ id: 'q1' }],
      },
    });
    assert.equal(withGood?.customBank?.fileName, 'mock.pdf');

    const withBad = validateBackupPayload({
      app: 'GatePrep',
      answers: {},
      customBank: { fileName: 'empty.pdf', subjects: [], questions: [] },
    });
    assert.equal(withBad?.customBank, null);
  });
});

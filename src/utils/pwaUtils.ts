import type { GateQuestion, GateSubject } from '../data/gateQuestions';
import type { UserAnswerState } from './gateLogic';

export interface StandaloneEnv {
  matchMedia?: (query: string) => { matches: boolean };
  navigatorStandalone?: boolean;
}

/**
 * Synchronously detects whether the app is currently running inside
 * an installed PWA (standalone / fullscreen / iOS home-screen mode).
 */
export function isStandaloneDisplayMode(env?: StandaloneEnv): boolean {
  if (env) {
    if (env.navigatorStandalone === true) return true;
    try {
      return Boolean(env.matchMedia?.('(display-mode: standalone)').matches);
    } catch {
      return false;
    }
  }

  if (typeof window === 'undefined') return false;
  const nav = window.navigator as unknown as { standalone?: boolean };
  if (nav.standalone === true) return true;
  try {
    return window.matchMedia('(display-mode: standalone)').matches;
  } catch {
    return false;
  }
}

export function isInAppBrowser(userAgent: string): boolean {
  const ua = userAgent.toLowerCase();
  return /fbav|fban|instagram|line\/|wv\)|micromessenger|whatsapp|twitter|snapchat|linkedinapp|gsa\//.test(
    ua
  );
}

export function isIOSDevice(userAgent: string): boolean {
  return /iphone|ipad|ipod/.test(userAgent.toLowerCase());
}

export function isInsideIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

/**
 * Compares two semver strings (e.g. "1.0.0", "v1.2.0").
 * Returns:
 *   1 if candidate > current
 *   0 if candidate === current
 *  -1 if candidate < current
 */
export function compareSemver(current: string, candidate: string): -1 | 0 | 1 {
  const parse = (value: string): [number, number, number] => {
    const cleaned = value.trim().replace(/^v/i, '').split('-')[0] ?? '';
    const parts = cleaned.split('.').map((n) => {
      const parsed = Number.parseInt(n, 10);
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    });
    return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0];
  };

  const a = parse(current);
  const b = parse(candidate);

  for (let i = 0; i < 3; i += 1) {
    if (b[i] > a[i]) return 1;
    if (b[i] < a[i]) return -1;
  }
  return 0;
}

export function isNewerVersion(current: string, candidate: string): boolean {
  return compareSemver(current, candidate) === 1;
}

export interface GateBackupPayload {
  app: 'GatePrep';
  version: string;
  exportedAt: string;
  answers: Record<string, UserAnswerState>;
  customBank: {
    fileName: string;
    subjects: GateSubject[];
    questions: GateQuestion[];
  } | null;
}

export function validateBackupPayload(raw: unknown): GateBackupPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (obj.app !== 'GatePrep' || !obj.answers || typeof obj.answers !== 'object') {
    return null;
  }

  let customBank: GateBackupPayload['customBank'] = null;
  if (obj.customBank && typeof obj.customBank === 'object') {
    const cb = obj.customBank as Record<string, unknown>;
    if (
      typeof cb.fileName === 'string' &&
      Array.isArray(cb.subjects) &&
      cb.subjects.length > 0 &&
      Array.isArray(cb.questions) &&
      cb.questions.length > 0
    ) {
      customBank = {
        fileName: cb.fileName,
        subjects: cb.subjects as GateSubject[],
        questions: cb.questions as GateQuestion[],
      };
    }
  }

  return {
    app: 'GatePrep',
    version: typeof obj.version === 'string' ? obj.version : '1.0.0',
    exportedAt:
      typeof obj.exportedAt === 'string'
        ? obj.exportedAt
        : new Date().toISOString(),
    answers: obj.answers as Record<string, UserAnswerState>,
    customBank,
  };
}

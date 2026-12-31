import { GATE_SUBJECTS } from './gateSubjects';
import { GATE_BANK_PART_1 } from './gateBankPart1';
import { GATE_BANK_PART_2 } from './gateBankPart2';

export type QuestionType = 'MCQ' | 'MSQ' | 'NAT';
export type GateStatus = 'unattempted' | 'correct' | 'incorrect' | 'review';

export interface GateStep {
  id: string;
  title: string;
  formula?: string;
  explanation: string;
}

export interface GateOption {
  key: 'A' | 'B' | 'C' | 'D';
  text: string;
}

export interface GateChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

export interface GateQuestion {
  id: string;
  subjectId: string;
  number: number;
  year?: string;
  paperId?: string;
  paperRef?: string;
  pdfPage?: number;
  section?: 'GA' | 'CS';
  keySource?: 'official' | 'verified';
  explainable?: boolean;
  type: QuestionType;
  marks: 1 | 2;
  negativeMarks: number;
  topic: string;
  prompt: string;
  snippet?: string;
  options?: GateOption[];
  correctOptions?: ('A' | 'B' | 'C' | 'D')[];
  natAnswer?: { min: number; max: number; display: string; unit?: string };
  finalAnswerLabel: string;
  keyConcept: string;
  steps: GateStep[];
  commonMistake: string;
  suggestedDoubts: string[];
  initialChat: GateChatMessage[];
}

export interface GateSubject {
  id: string;
  name: string;
  shortCode: string;
  summary: string;
  weightageHint: string;
  weightageMarks?: string;
  weightageNumeric?: number;
  weightageRange?: string;
}

export { GATE_SUBJECTS };

export const GATE_QUESTIONS: GateQuestion[] = [
  ...GATE_BANK_PART_1,
  ...GATE_BANK_PART_2,
];

export const ALL_SUBJECTS_ID = 'all';

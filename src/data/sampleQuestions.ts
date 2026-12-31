export type DesignMode =
  | 'bento'
  | 'notebook'
  | 'aurora'
  | 'academic'
  | 'dark'
  | 'cards'
  | 'compare';
export type SelectableDesign =
  | 'bento'
  | 'notebook'
  | 'aurora'
  | 'academic'
  | 'dark'
  | 'cards';
export type ConfidenceLevel = 'unrated' | 'hard' | 'good' | 'easy';

export interface SolutionStep {
  id: string;
  title: string;
  formula?: string;
  explanation: string;
  tip: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

export interface SampleQuestion {
  id: string;
  number: number;
  subject: 'Mathematics' | 'Physics' | 'Calculus';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  title: string;
  prompt: string;
  equationDisplay?: string;
  options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctKey: 'A' | 'B' | 'C' | 'D';
  finalAnswer: string;
  keyConcept: string;
  steps: SolutionStep[];
  suggestedDoubts: string[];
  initialChat: ChatMessage[];
}

export const SAMPLE_QUESTIONS: SampleQuestion[] = [
  {
    id: 'q-1',
    number: 1,
    subject: 'Mathematics',
    difficulty: 'Medium',
    title: 'Solve Quadratic Equation',
    prompt: 'Find the roots of the quadratic equation using the quadratic formula.',
    equationDisplay: '2x² − 5x + 3 = 0',
    options: [
      { key: 'A', text: 'x = 1 and x = 2/3' },
      { key: 'B', text: 'x = 1 and x = 3/2' },
      { key: 'C', text: 'x = −1 and x = 3/2' },
      { key: 'D', text: 'x = 2 and x = 3' },
    ],
    correctKey: 'B',
    finalAnswer: 'x = 1, x = 3/2',
    keyConcept: 'Discriminant & Quadratic Formula',
    steps: [
      {
        id: 's1',
        title: 'Identify coefficients from standard form',
        formula: 'ax² + bx + c = 0  ⇒  a = 2, b = −5, c = 3',
        explanation:
          'Compare the given equation directly with ax² + bx + c = 0. Watch the negative sign on b: it is −5, not +5.',
        tip: 'Sign mistakes in b are the single most common error on quadratic problems.',
      },
      {
        id: 's2',
        title: 'Calculate the discriminant (D)',
        formula: 'D = b² − 4ac = (−5)² − 4(2)(3) = 25 − 24 = 1',
        explanation:
          'Because D = 1 is positive and a perfect square, the equation has two distinct rational real roots.',
        tip: 'If D < 0, the roots are complex; if D = 0, both roots are equal.',
      },
      {
        id: 's3',
        title: 'Apply the quadratic formula and simplify',
        formula: 'x = (−b ± √D) / (2a) = (5 ± 1) / 4',
        explanation:
          'Splitting ± gives x₁ = (5 + 1)/4 = 6/4 = 3/2 and x₂ = (5 − 1)/4 = 4/4 = 1.',
        tip: 'Always plug one root back into 2x² − 5x + 3 to verify it equals zero.',
      },
    ],
    suggestedDoubts: [
      'Why do we divide by 2a in Step 3?',
      'Explain this in simple Hinglish',
      'Show shortcut factoring method',
    ],
    initialChat: [
      {
        id: 'm1',
        role: 'user',
        text: 'Why did (−5)² become +25 instead of −25 in Step 2?',
      },
      {
        id: 'm2',
        role: 'assistant',
        text: 'Because the brackets include the minus sign: (−5) × (−5) = +25. Two negative numbers multiplied together always give a positive value. Writing −5² without brackets would mean −(5×5) = −25, which is a different expression.',
      },
    ],
  },
  {
    id: 'q-2',
    number: 2,
    subject: 'Physics',
    difficulty: 'Easy',
    title: 'Equivalent Series & Parallel Resistance',
    prompt: 'Two resistors of 6 Ω and 3 Ω are connected in parallel, then placed in series with a 4 Ω resistor across a 12 V battery. Find the total current.',
    equationDisplay: 'R₁ = 6 Ω ∥ R₂ = 3 Ω,  R₃ = 4 Ω,  V = 12 V',
    options: [
      { key: 'A', text: '1.0 A' },
      { key: 'B', text: '1.5 A' },
      { key: 'C', text: '2.0 A' },
      { key: 'D', text: '3.0 A' },
    ],
    correctKey: 'C',
    finalAnswer: 'I = 2.0 A',
    keyConcept: 'Ohm’s Law & Equivalent Resistance',
    steps: [
      {
        id: 'p1',
        title: 'Collapse the parallel branch first',
        formula: 'R_p = (R₁ × R₂) / (R₁ + R₂) = (6 × 3) / (6 + 3) = 2 Ω',
        explanation:
          'For two resistors in parallel, the product-over-sum formula is quick and accurate. Notice 2 Ω is smaller than the smallest branch (3 Ω).',
        tip: 'Quick sanity check: parallel resistance is always lower than the smallest resistor in the branch.',
      },
      {
        id: 'p2',
        title: 'Add the series resistor',
        formula: 'R_total = R_p + R₃ = 2 Ω + 4 Ω = 6 Ω',
        explanation:
          'Once simplified, the entire circuit behaves like a single 6 Ω resistor connected directly across the 12 V battery.',
        tip: 'Never add parallel and series resistors before simplifying the inner branch.',
      },
      {
        id: 'p3',
        title: 'Compute total current with Ohm’s Law',
        formula: 'I = V / R_total = 12 V / 6 Ω = 2.0 A',
        explanation:
          'Current leaving the battery is 2.0 A. All 2.0 A flows through the 4 Ω resistor, then splits between the 6 Ω and 3 Ω paths.',
        tip: 'The smaller 3 Ω branch receives twice the current of the 6 Ω branch.',
      },
    ],
    suggestedDoubts: [
      'Why is R_p smaller than 3 Ω?',
      'Explain Step 1 in simple Hinglish',
      'How does the 2 A current split?',
    ],
    initialChat: [
      {
        id: 'pm1',
        role: 'user',
        text: 'How do I remember when to use 1/R vs simply adding R?',
      },
      {
        id: 'pm2',
        role: 'assistant',
        text: 'In series, current has only one path so resistance piles up (just add them). In parallel, current gets extra lanes to travel through like opening more toll booths, so total resistance drops (use product-over-sum or reciprocals).',
      },
    ],
  },
  {
    id: 'q-3',
    number: 3,
    subject: 'Calculus',
    difficulty: 'Hard',
    title: 'Chain Rule Derivative',
    prompt: 'Differentiate the composite function with respect to x and evaluate at x = 1.',
    equationDisplay: 'f(x) = (3x² + 2x − 1)³',
    options: [
      { key: 'A', text: '384' },
      { key: 'B', text: '288' },
      { key: 'C', text: '192' },
      { key: 'D', text: '96' },
    ],
    correctKey: 'A',
    finalAnswer: "f'(1) = 384",
    keyConcept: 'Chain Rule & Power Rule',
    steps: [
      {
        id: 'c1',
        title: 'Differentiate the outer cube layer',
        formula: "d/du (u³) = 3u²   where u = 3x² + 2x − 1",
        explanation:
          'Treat the entire parenthesis as one solid block u. Bring down the exponent 3 and reduce the power by 1, keeping the inside untouched.',
        tip: 'Never change the inside expression while differentiating the outer shell.',
      },
      {
        id: 'c2',
        title: 'Multiply by the inner derivative',
        formula: "f'(x) = 3(3x² + 2x − 1)² · (6x + 2)",
        explanation:
          'By the chain rule, multiply by du/dx. Differentiating 3x² gives 6x, 2x gives 2, and the constant −1 vanishes.',
        tip: 'Think of chain rule as peeling an onion: outside layer first, then multiply by inside.',
      },
      {
        id: 'c3',
        title: 'Substitute x = 1 carefully',
        formula: "f'(1) = 3(3 + 2 − 1)² · (6 + 2) = 3(4)² · 8 = 3 × 16 × 8 = 384",
        explanation:
          'Evaluate inside brackets first: (3 + 2 − 1) = 4, square it to get 16, then multiply 3 × 16 × 8 = 384.',
        tip: 'Remember PEMDAS: square 4 before multiplying by 3.',
      },
    ],
    suggestedDoubts: [
      'Why do we multiply by (6x + 2)?',
      'Explain chain rule in Hinglish',
      'Could we expand the cube instead?',
    ],
    initialChat: [
      {
        id: 'cm1',
        role: 'user',
        text: 'Why did the −1 disappear in Step 2?',
      },
      {
        id: 'cm2',
        role: 'assistant',
        text: 'A derivative measures how fast a value changes. Because −1 is a constant, it never changes as x moves, so its rate of change (slope) is always 0.',
      },
    ],
  },
];

export interface DesignMeta {
  id: SelectableDesign;
  batch: 'new' | 'classic';
  name: string;
  tagline: string;
  bestFor: string;
  imagePath: string;
  highlights: string[];
}

export const DESIGN_OPTIONS: DesignMeta[] = [
  {
    id: 'bento',
    batch: 'new',
    name: 'Bento Workbook',
    tagline: 'Vibrant Swiss grid tiles inspired by modern learning apps',
    bestFor: 'Visual learners who love clean color-coded blocks',
    imagePath: '/src/assets/images/ui_bento_workbook_1798698527369.jpg',
    highlights: [
      'Bold cobalt answer block, coral formula tip & mint step path',
      'Click Step 1 / 2 / 3 timeline tiles to inspect each step',
      'Dedicated full-width AI Tutor card right below the solution',
    ],
  },
  {
    id: 'notebook',
    batch: 'new',
    name: 'Minimal Notebook',
    tagline: 'Pure white digital textbook with margin notes & floating AI bar',
    bestFor: 'Zero-clutter reading like Notion or Craft Docs',
    imagePath: '/src/assets/images/ui_notebook_doc_1798698528654.jpg',
    highlights: [
      'Huge breathing room with highlighter-style step headings',
      'Helpful margin notes sit quietly beside every step',
      'Floating Ask AI bar stays docked at the bottom when needed',
    ],
  },
  {
    id: 'aurora',
    batch: 'new',
    name: 'Aurora Glass',
    tagline: 'Deep midnight canvas with translucent frosted-glass panels',
    bestFor: 'Sleek modern aesthetic inspired by Arc & VisionOS',
    imagePath: '/src/assets/images/ui_aurora_glass_1798698527144.jpg',
    highlights: [
      'Soft sapphire & cyan glow behind frosted blurred glass',
      'Side-by-side step breakdown cards with crisp formulas',
      'Floating glass AI Tutor chat locked to the current question',
    ],
  },
  {
    id: 'academic',
    batch: 'classic',
    name: 'Academic Split',
    tagline: 'Light paper canvas with 3-column live workspace',
    bestFor: 'Long study sessions & heavy explanations',
    imagePath: '/src/assets/images/ui_academic_split_1798697955845.jpg',
    highlights: [
      'Question list, solution, and AI Tutor visible together',
      'Clean off-white paper tone reduces eye strain',
      'Fast search and subject filtering on the left',
    ],
  },
  {
    id: 'dark',
    batch: 'classic',
    name: 'Dark Focus Studio',
    tagline: 'Low-glare slate theme with collapsible steps',
    bestFor: 'Night study & practice-first solving',
    imagePath: '/src/assets/images/ui_dark_focus_1798697955807.jpg',
    highlights: [
      'Hide or reveal each step one by one to test yourself',
      'Slide-over AI Doubt Solver stays out of the way',
      'Calm emerald & amber contrast on dark slate',
    ],
  },
  {
    id: 'cards',
    batch: 'classic',
    name: 'Study Cards & Quiz',
    tagline: 'Warm editorial flashcards with mastery tracking',
    bestFor: 'MCQ revision, self-testing & quick recall',
    imagePath: '/src/assets/images/ui_card_quiz_1798697954447.jpg',
    highlights: [
      'Interactive MCQ options with instant explanation',
      'Confidence ratings (Hard, Good, Easy) track mastery',
      'Inline Ask AI Why thread right inside each card',
    ],
  },
];

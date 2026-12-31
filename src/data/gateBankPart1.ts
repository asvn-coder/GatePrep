import type { GateQuestion } from './gateQuestions';

export const GATE_BANK_PART_1: GateQuestion[] = [
  // ===================== 1. GENERAL APTITUDE (ga) =====================
  {
    id: 'ga-1',
    subjectId: 'ga',
    number: 1,
    year: '2016 Set-1',
    paperRef: 'GA Q.5',
    pdfPage: 4,
    keySource: 'official',
    type: 'MCQ',
    marks: 1,
    negativeMarks: 0.33,
    topic: 'Spatial Geometry & Surface Area',
    prompt:
      'A cube is built using 64 cubic blocks of side one unit. After it is built, one cubic block is removed from every corner of the cube. The resulting surface area of the body (in square units) after the removal is ______.',
    options: [
      { key: 'A', text: '56' },
      { key: 'B', text: '64' },
      { key: 'C', text: '72' },
      { key: 'D', text: '96' },
    ],
    correctOptions: ['D'],
    finalAnswerLabel: 'Option D — 96',
    keyConcept: 'Surface Area Conservation on Corner Removal',
    steps: [
      {
        id: 'ga1-s1',
        title: 'Find the side length of the big cube',
        formula: 'n³ = 64  ⇒  n = 4 units',
        explanation: '64 unit cubes arranged into a cube form a 4 × 4 × 4 cube.',
      },
      {
        id: 'ga1-s2',
        title: 'Calculate initial total surface area',
        formula: 'Initial SA = 6 × n² = 6 × 4² = 6 × 16 = 96 sq. units',
        explanation: 'Each of the 6 faces has area 16 square units.',
      },
      {
        id: 'ga1-s3',
        title: 'Check the effect of removing one corner unit cube',
        formula: 'Removed faces = 3,  Newly exposed inner faces = 3  ⇒  Net change = 0',
        explanation:
          'Removing a corner block exposes 3 new interior square faces that exactly replace the 3 outer faces removed. Therefore the surface area remains 96.',
      },
    ],
    commonMistake:
      'Do not subtract 3 × 8 = 24 from 96 — the hollow corner reveals 3 new unit faces inside.',
    suggestedDoubts: [
      'Why does removing a corner not change surface area?',
      'Explain this cube trick in Hinglish',
    ],
    initialChat: [
      {
        id: 'ga1-m1',
        role: 'assistant',
        text: 'GATE CS 2016 Set-1 GA Q.5 (Archive p.4). Count the faces exposed inside each corner before subtracting anything!',
      },
    ],
  },
  {
    id: 'ga-2',
    subjectId: 'ga',
    number: 2,
    year: '2016 Set-2',
    paperRef: 'GA Q.6',
    pdfPage: 27,
    keySource: 'official',
    type: 'MCQ',
    marks: 2,
    negativeMarks: 0.66,
    topic: 'Venn Diagrams & Set Theory',
    prompt:
      'Among 150 faculty members in an institute, 55 are connected with each other through Facebook and 85 are connected through WhatsApp. 30 faculty members do not have Facebook or WhatsApp accounts. The number of faculty members connected only through Facebook accounts is ______.',
    options: [
      { key: 'A', text: '35' },
      { key: 'B', text: '45' },
      { key: 'C', text: '65' },
      { key: 'D', text: '90' },
    ],
    correctOptions: ['A'],
    finalAnswerLabel: 'Option A — 35',
    keyConcept: 'Inclusion-Exclusion Principle for Two Sets',
    steps: [
      {
        id: 'ga2-s1',
        title: 'Find total members using at least one platform',
        formula: '|F ∪ W| = 150 − 30 = 120',
        explanation: 'Subtract the 30 faculty members who use neither platform.',
      },
      {
        id: 'ga2-s2',
        title: 'Find members using both platforms',
        formula: '|F ∩ W| = |F| + |W| − |F ∪ W| = 55 + 85 − 120 = 20',
        explanation: '20 faculty members are on both Facebook and WhatsApp.',
      },
      {
        id: 'ga2-s3',
        title: 'Compute Facebook only',
        formula: 'Only F = |F| − |F ∩ W| = 55 − 20 = 35',
        explanation: 'Subtract the overlap (20) from total Facebook users (55).',
      },
    ],
    commonMistake:
      'Forgetting to subtract the 30 members who use neither platform causes a wrong union value of 150.',
    suggestedDoubts: [
      'Can we solve this directly as 120 − 85?',
      'Explain Venn diagram formula in Hinglish',
    ],
    initialChat: [
      {
        id: 'ga2-m1',
        role: 'assistant',
        text: 'Shortcut tip: Only Facebook = Total(F ∪ W) − |W| = 120 − 85 = 35!',
      },
    ],
  },
  {
    id: 'ga-3',
    subjectId: 'ga',
    number: 3,
    year: '2016 Set-2',
    paperRef: 'GA Q.8',
    pdfPage: 28,
    keySource: 'official',
    type: 'MCQ',
    marks: 2,
    negativeMarks: 0.66,
    topic: 'Logical Deduction',
    prompt:
      'All hill-stations have a lake. Ooty has two lakes.\nWhich of the statement(s) below is/are logically valid and can be inferred from the above sentences?\n(i) Ooty is not a hill-station.\n(ii) No hill-station can have more than one lake.',
    options: [
      { key: 'A', text: '(i) only' },
      { key: 'B', text: '(ii) only' },
      { key: 'C', text: 'both (i) and (ii)' },
      { key: 'D', text: 'neither (i) nor (ii)' },
    ],
    correctOptions: ['D'],
    finalAnswerLabel: 'Option D — neither (i) nor (ii)',
    keyConcept: 'English Quantifier Interpretation in Logic',
    steps: [
      {
        id: 'ga3-s1',
        title: 'Interpret "has a lake"',
        explanation:
          'In logical aptitude, "All hill-stations have a lake" means each hill-station has AT LEAST one lake, not "exactly one".',
      },
      {
        id: 'ga3-s2',
        title: 'Test statements (i) and (ii)',
        explanation:
          'Since having two lakes satisfies "at least one lake", Ooty can definitely be a hill-station — so (i) is invalid, and (ii) is also invalid.',
      },
    ],
    commonMistake:
      'Reading "a lake" as "only one lake" is the classic trap in GATE logical inference questions.',
    suggestedDoubts: [
      'Why does "a lake" mean at least one?',
      'Explain this trap in simple Hinglish',
    ],
    initialChat: [
      {
        id: 'ga3-m1',
        role: 'assistant',
        text: 'Watch the word "a" in logical deduction — in math/logic, having 2 lakes still satisfies having a lake.',
      },
    ],
  },
  {
    id: 'ga-4',
    subjectId: 'ga',
    number: 4,
    year: '2018',
    paperRef: 'GA Q.4',
    pdfPage: 107,
    keySource: 'official',
    type: 'MCQ',
    marks: 1,
    negativeMarks: 0.33,
    topic: 'Number System — LCM & Remainders',
    prompt:
      'What would be the smallest natural number which when divided either by 20 or by 42 or by 76 leaves a remainder of 7 in each case?',
    options: [
      { key: 'A', text: '3047' },
      { key: 'B', text: '6047' },
      { key: 'C', text: '7987' },
      { key: 'D', text: '63847' },
    ],
    correctOptions: ['C'],
    finalAnswerLabel: 'Option C — 7987',
    keyConcept: 'LCM + Common Remainder',
    steps: [
      {
        id: 'ga4-s1',
        title: 'Prime factorize each divisor',
        formula: '20 = 2² × 5,  42 = 2 × 3 × 7,  76 = 2² × 19',
        explanation: 'Write each number in prime factor form.',
      },
      {
        id: 'ga4-s2',
        title: 'Compute LCM',
        formula: 'LCM(20, 42, 76) = 2² × 3 × 5 × 7 × 19 = 7980',
        explanation: 'Take the highest power of every prime factor.',
      },
      {
        id: 'ga4-s3',
        title: 'Add the constant remainder 7',
        formula: 'Required number = 7980 + 7 = 7987',
        explanation: '7987 leaves remainder 7 when divided by 20, 42, or 76.',
      },
    ],
    commonMistake:
      'Do not just multiply 20 × 42 × 76 — that gives 63,840 which is not the smallest common multiple.',
    suggestedDoubts: [
      'How to quickly check options without computing full LCM?',
      'Explain LCM + remainder rule in Hinglish',
    ],
    initialChat: [
      {
        id: 'ga4-m1',
        role: 'assistant',
        text: 'Quick exam check: subtract 7 from each option and test divisibility by 20, 3, 7, and 19!',
      },
    ],
  },
  {
    id: 'ga-5',
    subjectId: 'ga',
    number: 5,
    year: '2018',
    paperRef: 'GA Q.8',
    pdfPage: 108,
    keySource: 'official',
    type: 'MCQ',
    marks: 2,
    negativeMarks: 0.66,
    topic: 'Percentages & Ratios',
    prompt:
      'In a party, 60% of the invited guests are male and 40% are female. If 80% of the invited guests attended the party and if all the invited female guests attended, what would be the ratio of males to females among the attendees in the party?',
    options: [
      { key: 'A', text: '2:3' },
      { key: 'B', text: '1:1' },
      { key: 'C', text: '3:2' },
      { key: 'D', text: '2:1' },
    ],
    correctOptions: ['B'],
    finalAnswerLabel: 'Option B — 1:1',
    keyConcept: 'Assume Total = 100 for Percentage Problems',
    steps: [
      {
        id: 'ga5-s1',
        title: 'Assume 100 invited guests',
        formula: 'Invited: Males = 60,  Females = 40',
        explanation: 'Picking 100 turns percentages into simple integers.',
      },
      {
        id: 'ga5-s2',
        title: 'Find attendees of each gender',
        formula: 'Total attendees = 80,  Female attendees = 40  ⇒  Male attendees = 80 − 40 = 40',
        explanation: 'Since all 40 invited females attended, the remaining 40 attendees must be male.',
      },
      {
        id: 'ga5-s3',
        title: 'Take the ratio',
        formula: 'Males : Females = 40 : 40 = 1 : 1',
        explanation: 'Equal numbers of males and females attended.',
      },
    ],
    commonMistake:
      'Do not take 80% of 60 and 80% of 40 — the question says ALL invited females attended.',
    suggestedDoubts: [
      'What if only 50% of females had attended?',
      'Explain this ratio problem in Hinglish',
    ],
    initialChat: [
      {
        id: 'ga5-m1',
        role: 'assistant',
        text: 'Always assume total = 100 on GATE percentage questions — it finishes in under 15 seconds!',
      },
    ],
  },

  // ===================== 2. ENGINEERING MATHEMATICS (em) =====================
  {
    id: 'em-1',
    subjectId: 'em',
    number: 1,
    year: '2016 Set-1',
    paperRef: 'CS Q.1',
    pdfPage: 7,
    keySource: 'official',
    type: 'NAT',
    marks: 1,
    negativeMarks: 0,
    topic: 'Propositional Logic',
    prompt:
      'Let p, q, r, s represent the following propositions:\np: x ∈ {8, 9, 10, 11, 12}\nq: x is a composite number\nr: x is a perfect square\ns: x is a prime number\nThe integer x ≥ 2 which satisfies ¬((p ⇒ q) ∧ (¬r ∨ ¬s)) is ______.',
    natAnswer: { min: 11, max: 11, display: '11' },
    finalAnswerLabel: '11',
    keyConcept: 'De Morgan’s Law & Implication Negation',
    steps: [
      {
        id: 'em1-s1',
        title: 'Apply De Morgan’s Law',
        formula: '¬((p ⇒ q) ∧ (¬r ∨ ¬s))  ≡  ¬(p ⇒ q) ∨ (r ∧ s)',
        explanation: 'Negating an AND gives an OR of the negated parts.',
      },
      {
        id: 'em1-s2',
        title: 'Eliminate (r ∧ s)',
        explanation:
          'No integer x ≥ 2 can be both a perfect square (r) and a prime number (s), so (r ∧ s) is always FALSE.',
      },
      {
        id: 'em1-s3',
        title: 'Solve ¬(p ⇒ q)',
        formula: '¬(p ⇒ q)  ≡  p ∧ ¬q',
        explanation:
          'We need x ∈ {8, 9, 10, 11, 12} such that x is NOT composite. The only prime in that set is 11.',
      },
    ],
    commonMistake:
      'Remember ¬(p ⇒ q) is equivalent to p ∧ ¬q, NOT p ⇒ ¬q.',
    suggestedDoubts: [
      'Why is ¬(p ⇒ q) equal to p ∧ ¬q?',
      'Explain Step 2 in Hinglish',
    ],
    initialChat: [
      {
        id: 'em1-m1',
        role: 'assistant',
        text: 'Official GATE CS 2016 Set-1 Q.1 (Archive p.7). Simplify with De Morgan’s Law first!',
      },
    ],
  },
  {
    id: 'em-2',
    subjectId: 'em',
    number: 2,
    year: '2016 Set-1',
    paperRef: 'CS Q.3',
    pdfPage: 7,
    keySource: 'official',
    type: 'NAT',
    marks: 1,
    negativeMarks: 0,
    topic: 'Calculus — Limits',
    prompt: 'Evaluate the limit: lim(x → 4) [ sin(x − 4) / (x − 4) ] = ______.',
    snippet: 'lim (x → 4)  sin(x − 4) / (x − 4)',
    natAnswer: { min: 1, max: 1, display: '1' },
    finalAnswerLabel: '1',
    keyConcept: 'Standard Trigonometric Limit',
    steps: [
      {
        id: 'em2-s1',
        title: 'Substitute t = x − 4',
        formula: 'As x → 4,  t → 0',
        explanation: 'Rewriting in terms of t converts the expression to the standard form.',
      },
      {
        id: 'em2-s2',
        title: 'Apply standard limit (or L’Hôpital’s rule)',
        formula: 'lim (t → 0) [ sin(t) / t ] = 1',
        explanation: 'Differentiating numerator and denominator gives cos(0)/1 = 1 as well.',
      },
    ],
    commonMistake:
      'Do not plug x = 4 directly and declare it undefined — 0/0 is an indeterminate form.',
    suggestedDoubts: [
      'Can we solve this with L’Hôpital’s rule?',
      'Explain indeterminate form 0/0 in Hinglish',
    ],
    initialChat: [
      {
        id: 'em2-m1',
        role: 'assistant',
        text: 'Classic 1-mark GATE Calculus gift question — takes less than 5 seconds!',
      },
    ],
  },
  {
    id: 'em-3',
    subjectId: 'em',
    number: 3,
    year: '2016 Set-1',
    paperRef: 'CS Q.4',
    pdfPage: 7,
    keySource: 'official',
    type: 'NAT',
    marks: 1,
    negativeMarks: 0,
    topic: 'Probability Density Function',
    prompt:
      'A probability density function on the interval [a, 1] is given by f(x) = 1/x² and outside this interval the value of the function is zero. The value of a is ______.',
    natAnswer: { min: 0.5, max: 0.5, display: '0.5' },
    finalAnswerLabel: '0.5',
    keyConcept: 'Normalization of a PDF (Total Area = 1)',
    steps: [
      {
        id: 'em3-s1',
        title: 'Set total integral equal to 1',
        formula: '∫[a to 1] (1 / x²) dx = 1',
        explanation: 'Any valid PDF must integrate to exactly 1 over its support.',
      },
      {
        id: 'em3-s2',
        title: 'Integrate and apply limits',
        formula: '[ −1 / x ] from a to 1 = (−1/1) − (−1/a) = (1/a) − 1',
        explanation: 'Note that the antiderivative of x⁻² is −x⁻¹.',
      },
      {
        id: 'em3-s3',
        title: 'Solve for a',
        formula: '(1/a) − 1 = 1  ⇒  1/a = 2  ⇒  a = 0.5',
        explanation: 'Notice 0.5 lies strictly left of 1, keeping f(x) positive and valid.',
      },
    ],
    commonMistake:
      'Watch the sign of the antiderivative: ∫ x⁻² dx = −1/x, not +1/x.',
    suggestedDoubts: [
      'Why must a valid PDF integrate to 1?',
      'Explain the definite integral signs in Hinglish',
    ],
    initialChat: [
      {
        id: 'em3-m1',
        role: 'assistant',
        text: 'Official key: 0.5. Careful with the minus sign when integrating 1/x²!',
      },
    ],
  },
  {
    id: 'em-4',
    subjectId: 'em',
    number: 4,
    year: '2016 Set-1',
    paperRef: 'CS Q.5',
    pdfPage: 7,
    keySource: 'official',
    type: 'NAT',
    marks: 1,
    negativeMarks: 0,
    topic: 'Linear Algebra — Eigenvalues',
    prompt:
      'Two eigenvalues of a 3 × 3 real matrix P are (2 + √−1) and 3. The determinant of P is ______.',
    natAnswer: { min: 15, max: 15, display: '15' },
    finalAnswerLabel: '15',
    keyConcept: 'Conjugate Pair Theorem & Determinant = Product of Eigenvalues',
    steps: [
      {
        id: 'em4-s1',
        title: 'Find the third eigenvalue',
        formula: 'λ₁ = 2 + i,  λ₂ = 2 − i,  λ₃ = 3',
        explanation:
          'Because P is a REAL matrix, complex eigenvalues must occur in conjugate pairs.',
      },
      {
        id: 'em4-s2',
        title: 'Multiply all three eigenvalues',
        formula: 'det(P) = (2 + i)(2 − i)(3) = (2² + 1²)(3) = 5 × 3 = 15',
        explanation: 'The product of a complex conjugate pair is always a² + b².',
      },
    ],
    commonMistake:
      'Remember (2 + i)(2 − i) = 4 − i² = 4 − (−1) = 5, not 3.',
    suggestedDoubts: [
      'Why must complex eigenvalues come in conjugate pairs?',
      'Explain det(P) = product of eigenvalues in Hinglish',
    ],
    initialChat: [
      {
        id: 'em4-m1',
        role: 'assistant',
        text: 'Real matrix + complex eigenvalue ⇒ its conjugate is automatically an eigenvalue too!',
      },
    ],
  },
  {
    id: 'em-5',
    subjectId: 'em',
    number: 5,
    year: '2018',
    paperRef: 'CS Q.19',
    pdfPage: 115,
    keySource: 'official',
    type: 'NAT',
    marks: 1,
    negativeMarks: 0,
    topic: 'Group Theory — Lagrange’s Theorem',
    prompt:
      'Let G be a finite group on 84 elements. The size of a largest possible proper subgroup of G is ______.',
    natAnswer: { min: 42, max: 42, display: '42' },
    finalAnswerLabel: '42',
    keyConcept: 'Lagrange’s Theorem',
    steps: [
      {
        id: 'em5-s1',
        title: 'Apply Lagrange’s Theorem',
        formula: '|H| divides |G| = 84,  and  |H| < 84',
        explanation:
          'The order of any subgroup H of a finite group G must divide |G|. A proper subgroup excludes G itself.',
      },
      {
        id: 'em5-s2',
        title: 'Find the largest proper divisor of 84',
        formula: '84 / 2 = 42',
        explanation: 'Divisors of 84 are 1, 2, 3, 4, 6, 7, 12, 14, 21, 28, 42, 84. The largest proper divisor is 42.',
      },
    ],
    commonMistake:
      'Answering 84 forgets the word "proper" — a proper subgroup must have strictly fewer elements than G.',
    suggestedDoubts: [
      'Does a group of order 84 always have a subgroup of order 42?',
      'Explain Lagrange’s theorem in simple Hinglish',
    ],
    initialChat: [
      {
        id: 'em5-m1',
        role: 'assistant',
        text: 'GATE CS 2018 Q.19 (Archive p.115). Largest proper divisor of |G| gives the maximum possible proper subgroup size.',
      },
    ],
  },

  // ===================== 3. DIGITAL LOGIC (dl) =====================
  {
    id: 'dl-1',
    subjectId: 'dl',
    number: 1,
    year: '2016 Set-1',
    paperRef: 'CS Q.6',
    pdfPage: 8,
    keySource: 'official',
    type: 'MCQ',
    marks: 1,
    negativeMarks: 0.33,
    topic: 'Boolean Algebra',
    prompt:
      'Consider the Boolean operator # with the following properties:\nx # 0 = x,  x # 1 = x̄,  x # x = 0,  and  x # x̄ = 1.\nThen x # y is equivalent to:',
    options: [
      { key: 'A', text: 'xȳ + x̄y' },
      { key: 'B', text: 'xȳ + x̄ȳ' },
      { key: 'C', text: 'x̄y + xy' },
      { key: 'D', text: 'xy + x̄ȳ' },
    ],
    correctOptions: ['A'],
    finalAnswerLabel: 'Option A — xȳ + x̄y (XOR)',
    keyConcept: 'Truth Table Identification of XOR',
    steps: [
      {
        id: 'dl1-s1',
        title: 'Build the 4-row truth table for x # y',
        formula: '0#0 = 0,  0#1 = 1,  1#0 = 1,  1#1 = 0',
        explanation:
          'From x#0=x: 0#0=0 and 1#0=1. From x#1=x̄: 0#1=1 and 1#1=0.',
      },
      {
        id: 'dl1-s2',
        title: 'Match with SOP expression',
        formula: 'x # y = x̄y + xȳ = x ⊕ y',
        explanation: 'Output is 1 precisely when x and y differ, which is the XOR gate.',
      },
    ],
    commonMistake:
      'Do not confuse x ⊕ y (Option A) with XNOR x ⊙ y = xy + x̄ȳ (Option D).',
    suggestedDoubts: [
      'Explain all 4 rows of the truth table in Hinglish',
      'What operator gives Option D?',
    ],
    initialChat: [
      {
        id: 'dl1-m1',
        role: 'assistant',
        text: 'Whenever GATE defines a custom Boolean operator like #, plug in (0,0), (0,1), (1,0), (1,1) directly!',
      },
    ],
  },
  {
    id: 'dl-2',
    subjectId: 'dl',
    number: 2,
    year: '2016 Set-1',
    paperRef: 'CS Q.7',
    pdfPage: 8,
    keySource: 'official',
    type: 'NAT',
    marks: 1,
    negativeMarks: 0,
    topic: 'Number Representation — 2’s Complement',
    prompt:
      'The 16-bit 2’s complement representation of an integer is:\n1111 1111 1111 0101\nIts decimal representation is ______.',
    snippet: '1111 1111 1111 0101 (16-bit 2’s complement)',
    natAnswer: { min: -11, max: -11, display: '-11' },
    finalAnswerLabel: '-11',
    keyConcept: 'Converting Negative 2’s Complement to Decimal',
    steps: [
      {
        id: 'dl2-s1',
        title: 'Check the sign bit (MSB)',
        explanation: 'MSB is 1, so the integer is negative.',
      },
      {
        id: 'dl2-s2',
        title: 'Take 1’s complement (flip all bits)',
        formula: '0000 0000 0000 1010 = 10₁₀',
        explanation: 'Flipping every 1 to 0 and every 0 to 1 gives binary 1010 = 8 + 2 = 10.',
      },
      {
        id: 'dl2-s3',
        title: 'Add 1 and apply negative sign',
        formula: '−(10 + 1) = −11',
        explanation: 'Alternatively: leading 1s sign-extend 10101₂ (5-bit) = −16 + 4 + 1 = −11.',
      },
    ],
    commonMistake:
      'Remember to include the minus sign in NAT answers (−11, not 11).',
    suggestedDoubts: [
      'Show the sign-extension shortcut in Hinglish',
      'What is the value if MSB was 0?',
    ],
    initialChat: [
      {
        id: 'dl2-m1',
        role: 'assistant',
        text: 'Flip all bits → add 1 → put a minus sign. Verify: 11 = 0000...1011, flip = 1111...0100, +1 = 1111...0101.',
      },
    ],
  },
  {
    id: 'dl-3',
    subjectId: 'dl',
    number: 3,
    year: '2016 Set-2',
    paperRef: 'CS Q.7',
    pdfPage: 31,
    keySource: 'official',
    type: 'NAT',
    marks: 1,
    negativeMarks: 0,
    topic: 'Combinational Circuits — Ripple-Carry Adder',
    prompt:
      'Consider an eight-bit ripple-carry adder for computing the sum of A and B, where A and B are integers represented in 2’s complement form. If the decimal value of A is one, the decimal value of B that leads to the longest latency for the sum to stabilize is ______.',
    natAnswer: { min: -1, max: -1, display: '-1' },
    finalAnswerLabel: '-1',
    keyConcept: 'Worst-Case Carry Propagation Chain',
    steps: [
      {
        id: 'dl3-s1',
        title: 'Write A = +1 in 8-bit 2’s complement',
        formula: 'A = 0000 0001',
        explanation: 'Only bit 0 (LSB) of A is 1.',
      },
      {
        id: 'dl3-s2',
        title: 'Choose B so every stage propagates a carry',
        formula: 'B = 1111 1111  ⇒  A + B = 0000 0001 + 1111 1111 = (1) 0000 0000',
        explanation:
          'Bit 0 generates carry (1+1). Bits 1 through 7 each have Aᵢ=0, Bᵢ=1 so they propagate the carry all the way across all 8 full adders.',
      },
      {
        id: 'dl3-s3',
        title: 'Convert B back to signed decimal',
        formula: '1111 1111₂ in 2’s complement = −1',
        explanation: 'Therefore B = −1 maximizes carry propagation latency.',
      },
    ],
    commonMistake:
      'Answering 255 forgets that B is in signed 8-bit 2’s complement form (range −128 to +127).',
    suggestedDoubts: [
      'Why does carry ripple through every single bit for B = −1?',
      'Explain generate vs propagate in Hinglish',
    ],
    initialChat: [
      {
        id: 'dl3-m1',
        role: 'assistant',
        text: 'Worst-case delay in a ripple-carry adder happens when a carry born at bit 0 propagates all the way to bit 7!',
      },
    ],
  },
  {
    id: 'dl-4',
    subjectId: 'dl',
    number: 4,
    year: '2016 Set-2',
    paperRef: 'CS Q.8',
    pdfPage: 31,
    keySource: 'official',
    type: 'MCQ',
    marks: 1,
    negativeMarks: 0.33,
    topic: 'XOR Identities',
    prompt:
      'Let x₁ ⊕ x₂ ⊕ x₃ ⊕ x₄ = 0, where x₁, x₂, x₃, x₄ are Boolean variables and ⊕ is the XOR operator. Which one of the following must always be TRUE?',
    options: [
      { key: 'A', text: 'x₁x₂x₃x₄ = 0' },
      { key: 'B', text: 'x₁x₃ + x₂ = 0' },
      { key: 'C', text: 'x̄₁ ⊕ x̄₃ = x̄₂ ⊕ x̄₄' },
      { key: 'D', text: 'x₁ + x₂ + x₃ + x₄ = 0' },
    ],
    correctOptions: ['C'],
    finalAnswerLabel: 'Option C — x̄₁ ⊕ x̄₃ = x̄₂ ⊕ x̄₄',
    keyConcept: 'Commutativity & Complement Cancellation of XOR',
    steps: [
      {
        id: 'dl4-s1',
        title: 'Rearrange the given XOR equation',
        formula: 'x₁ ⊕ x₃ = x₂ ⊕ x₄',
        explanation: 'XOR both sides by (x₂ ⊕ x₄) using A ⊕ A = 0 and associativity.',
      },
      {
        id: 'dl4-s2',
        title: 'Use complement invariance of XOR pairs',
        formula: 'x̄₁ ⊕ x̄₃ = (1 ⊕ x₁) ⊕ (1 ⊕ x₃) = (1 ⊕ 1) ⊕ x₁ ⊕ x₃ = x₁ ⊕ x₃',
        explanation:
          'Complementing BOTH operands of an XOR leaves the result unchanged! So x̄₁ ⊕ x̄₃ = x₁ ⊕ x₃ = x₂ ⊕ x₄ = x̄₂ ⊕ x̄₄.',
      },
    ],
    commonMistake:
      'Option A fails for x₁=x₂=x₃=x₄=1 (their XOR is 0, yet their AND is 1).',
    suggestedDoubts: [
      'Why does complementing both inputs of XOR not change the output?',
      'Explain XOR self-inverse property in Hinglish',
    ],
    initialChat: [
      {
        id: 'dl4-m1',
        role: 'assistant',
        text: 'Quick rule to memorize: x̄ ⊕ ȳ = x ⊕ y (two inversions cancel out in XOR!).',
      },
    ],
  },
  {
    id: 'dl-5',
    subjectId: 'dl',
    number: 5,
    year: '2016 Set-2',
    paperRef: 'CS Q.9',
    pdfPage: 31,
    keySource: 'official',
    type: 'NAT',
    marks: 1,
    negativeMarks: 0,
    topic: 'Signed Integer Representations',
    prompt:
      'Let X be the number of distinct 16-bit integers in 2’s complement representation. Let Y be the number of distinct 16-bit integers in sign-magnitude representation. Then X − Y is ______.',
    natAnswer: { min: 1, max: 1, display: '1' },
    finalAnswerLabel: '1',
    keyConcept: 'Unique Zero vs Dual Zero (+0 / −0)',
    steps: [
      {
        id: 'dl5-s1',
        title: 'Count distinct values in 2’s complement',
        formula: 'X = 2¹⁶ = 65,536  (range: −2¹⁵ to +2¹⁵ − 1)',
        explanation: '2’s complement has a single unique zero, so all 2¹⁶ bit patterns represent distinct integers.',
      },
      {
        id: 'dl5-s2',
        title: 'Count distinct values in sign-magnitude',
        formula: 'Y = 2¹⁶ − 1 = 65,535  (range: −(2¹⁵ − 1) to +(2¹⁵ − 1))',
        explanation: 'Both +0 (000...0) and −0 (100...0) represent the same integer 0, reducing distinct values by 1.',
      },
      {
        id: 'dl5-s3',
        title: 'Subtract',
        formula: 'X − Y = 2¹⁶ − (2¹⁶ − 1) = 1',
        explanation: 'This difference is always 1 for any bit-width n ≥ 2.',
      },
    ],
    commonMistake:
      'Do not compute Y as 2¹⁵ — only zero is duplicated, so it is 2¹⁶ − 1.',
    suggestedDoubts: [
      'Is X − Y = 1 true for 8-bit and 32-bit too?',
      'Explain +0 and −0 issue in Hinglish',
    ],
    initialChat: [
      {
        id: 'dl5-m1',
        role: 'assistant',
        text: 'One of the crispest GATE DL facts: 2’s complement always represents exactly 1 MORE distinct integer than sign-magnitude or 1’s complement.',
      },
    ],
  },

  // ===================== 4. COA (coa) =====================
  {
    id: 'coa-1',
    subjectId: 'coa',
    number: 1,
    year: '2016 Set-1',
    paperRef: 'CS Q.9',
    pdfPage: 8,
    keySource: 'official',
    type: 'NAT',
    marks: 1,
    negativeMarks: 0,
    topic: 'Memory Addressing',
    prompt:
      'A processor can support a maximum memory of 4 GB, where the memory is word-addressable (a word consists of two bytes). The size of the address bus of the processor is at least ______ bits.',
    natAnswer: { min: 31, max: 31, display: '31' },
    finalAnswerLabel: '31 bits',
    keyConcept: 'Byte-Addressable vs Word-Addressable Memory',
    steps: [
      {
        id: 'coa1-s1',
        title: 'Convert total memory capacity to bytes',
        formula: '4 GB = 4 × 2³⁰ bytes = 2³² bytes',
        explanation: 'In computer organization, 1 GB = 2³⁰ bytes.',
      },
      {
        id: 'coa1-s2',
        title: 'Divide by word size (2 bytes)',
        formula: 'Number of words = 2³² / 2 = 2³¹ words',
        explanation: 'Because memory is word-addressable, each unique address points to one 2-byte word.',
      },
      {
        id: 'coa1-s3',
        title: 'Take log₂ to find address bus width',
        formula: 'Address bits = log₂(2³¹) = 31 bits',
        explanation: '31 address lines uniquely identify all 2³¹ words.',
      },
    ],
    commonMistake:
      'Answering 32 bits assumes byte-addressable memory; word-addressable (2B/word) saves 1 address line.',
    suggestedDoubts: [
      'What if a word was 4 bytes instead of 2 bytes?',
      'Explain word-addressable vs byte-addressable in Hinglish',
    ],
    initialChat: [
      {
        id: 'coa1-m1',
        role: 'assistant',
        text: 'Always check whether the question says byte-addressable or word-addressable — that single word changes the answer!',
      },
    ],
  },
  {
    id: 'coa-2',
    subjectId: 'coa',
    number: 2,
    year: '2016 Set-1',
    paperRef: 'CS Q.31',
    pdfPage: 16,
    keySource: 'official',
    type: 'NAT',
    marks: 2,
    negativeMarks: 0,
    topic: 'I/O & DMA Controller',
    prompt:
      'The size of the data count register of a DMA controller is 16 bits. The processor needs to transfer a file of 29,154 kilobytes from disk to main memory. The memory is byte addressable. The minimum number of times the DMA controller needs to get the control of the system bus from the processor to transfer the file from the disk to main memory is ______.',
    natAnswer: { min: 456, max: 456, display: '456' },
    finalAnswerLabel: '456',
    keyConcept: 'Max Block Transfer per DMA Request',
    steps: [
      {
        id: 'coa2-s1',
        title: 'Find max bytes transferable in one DMA burst',
        formula: 'Max bytes per transfer = 2¹⁶ bytes = 65,536 bytes = 64 KB',
        explanation: 'A 16-bit counter can count up to 2¹⁶ = 65,536 bytes in one transfer cycle.',
      },
      {
        id: 'coa2-s2',
        title: 'Divide total file size by 64 KB and round UP',
        formula: '⌈ 29,154 / 64 ⌉ = ⌈ 455.53125 ⌉ = 456',
        explanation: '455 full transfers move 29,120 KB; 1 more partial transfer is needed for the remaining 34 KB.',
      },
    ],
    commonMistake:
      'Rounding down to 455 leaves 34 KB untransferred — always apply the ceiling function ⌈ ⌉.',
    suggestedDoubts: [
      'Why is max count 2¹⁶ and not 2¹⁶ − 1 here?',
      'Explain DMA ceiling logic in Hinglish',
    ],
    initialChat: [
      {
        id: 'coa2-m1',
        role: 'assistant',
        text: 'GATE CS 2016 Set-1 Q.31 (Archive p.16). 2¹⁶ bytes = 64 KB per transfer, so ceil(29154 / 64) = 456!',
      },
    ],
  },
  {
    id: 'coa-3',
    subjectId: 'coa',
    number: 3,
    year: '2016 Set-1',
    paperRef: 'CS Q.32',
    pdfPage: 16,
    keySource: 'official',
    type: 'NAT',
    marks: 2,
    negativeMarks: 0,
    topic: 'Instruction Pipelining',
    prompt:
      'The stage delays in a 4-stage pipeline are 800, 500, 400 and 300 picoseconds. The first stage (with delay 800 picoseconds) is replaced with a functionally equivalent design involving two stages with respective delays 600 and 350 picoseconds. The throughput increase of the pipeline is ______ percent.',
    natAnswer: { min: 33, max: 34, display: '33.33' },
    finalAnswerLabel: '33.33% (key range: 33.0–34.0)',
    keyConcept: 'Pipeline Clock Period & Throughput',
    steps: [
      {
        id: 'coa3-s1',
        title: 'Compute old clock period (bottleneck stage)',
        formula: 'T_old = max(800, 500, 400, 300) = 800 ps',
        explanation: 'Without register delay, the slowest stage sets the clock cycle time.',
      },
      {
        id: 'coa3-s2',
        title: 'Compute new clock period after splitting stage 1',
        formula: 'T_new = max(600, 350, 500, 400, 300) = 600 ps',
        explanation: 'Now the 5-stage pipeline is limited by the 600 ps stage.',
      },
      {
        id: 'coa3-s3',
        title: 'Calculate percentage increase in throughput',
        formula: '% increase = ((1/600 − 1/800) / (1/800)) × 100 = (800 − 600) / 600 × 100 = 33.33%',
        explanation: 'Throughput is inversely proportional to cycle time (1 / T_cycle).',
      },
    ],
    commonMistake:
      'Dividing (800 − 600) by 800 gives 25% — always divide by the OLD throughput (equivalently T_new).',
    suggestedDoubts: [
      'Why do we divide by 600 and not 800?',
      'Explain throughput increase formula in Hinglish',
    ],
    initialChat: [
      {
        id: 'coa3-m1',
        role: 'assistant',
        text: 'Watch the denominator! Throughput_new / Throughput_old = T_old / T_new = 800/600 = 1.3333 → +33.33%.',
      },
    ],
  },
  {
    id: 'coa-4',
    subjectId: 'coa',
    number: 4,
    year: '2016 Set-2',
    paperRef: 'CS Q.32',
    pdfPage: 37,
    keySource: 'official',
    type: 'NAT',
    marks: 2,
    negativeMarks: 0,
    topic: 'Cache Memory — Set-Associative',
    prompt:
      'The width of the physical address on a machine is 40 bits. The width of the tag field in a 512 KB 8-way set associative cache is ______ bits.',
    natAnswer: { min: 24, max: 24, display: '24' },
    finalAnswerLabel: '24 bits',
    keyConcept: 'Tag Bits Independent of Block Size',
    steps: [
      {
        id: 'coa4-s1',
        title: 'Write cache size and associativity in powers of 2',
        formula: 'Cache size = 512 KB = 2¹⁹ B,  Associativity k = 8 = 2³',
        explanation: 'Assume block size is B bytes (unknown).',
      },
      {
        id: 'coa4-s2',
        title: 'Combine Index bits + Block Offset bits',
        formula: 'Number of sets = (Cache size) / (k × B) = 2¹⁹ / (2³ × B) = 2¹⁶ / B',
        explanation:
          'Index bits = 16 − log₂(B). Offset bits = log₂(B). When added, log₂(B) cancels out cleanly: Index + Offset = 16 bits!',
      },
      {
        id: 'coa4-s3',
        title: 'Subtract from physical address width',
        formula: 'Tag bits = 40 − (Index + Offset) = 40 − 16 = 24 bits',
        explanation: 'The tag width is uniquely 24 bits regardless of block size.',
      },
    ],
    commonMistake:
      'Do not panic when block size is omitted — in set-associative caches, Tag = PA − log₂(Cache / Ways).',
    suggestedDoubts: [
      'Why does block size cancel out in tag calculation?',
      'Explain this cache shortcut in Hinglish',
    ],
    initialChat: [
      {
        id: 'coa4-m1',
        role: 'assistant',
        text: 'Super famous GATE shortcut: Tag = PA − log₂(Cache size / Associativity) = 40 − 16 = 24!',
      },
    ],
  },
  {
    id: 'coa-5',
    subjectId: 'coa',
    number: 5,
    year: '2018',
    paperRef: 'CS Q.5',
    pdfPage: 111,
    keySource: 'official',
    type: 'MCQ',
    marks: 1,
    negativeMarks: 0.33,
    topic: 'RISC vs CISC Architecture',
    prompt:
      'Consider the following processor design characteristics:\nI. Register-to-register arithmetic operations only\nII. Fixed-length instruction format\nIII. Hardwired control unit\nWhich of the characteristics above are used in the design of a RISC processor?',
    options: [
      { key: 'A', text: 'I and II only' },
      { key: 'B', text: 'II and III only' },
      { key: 'C', text: 'I and III only' },
      { key: 'D', text: 'I, II and III' },
    ],
    correctOptions: ['D'],
    finalAnswerLabel: 'Option D — I, II and III',
    keyConcept: 'Core Principles of RISC Processors',
    steps: [
      {
        id: 'coa5-s1',
        title: 'Verify Statement I (True)',
        explanation:
          'RISC follows a load-store architecture where ALU operations happen strictly between registers.',
      },
      {
        id: 'coa5-s2',
        title: 'Verify Statement II (True)',
        explanation:
          'Fixed-length instructions simplify decoding and enable efficient pipelining.',
      },
      {
        id: 'coa5-s3',
        title: 'Verify Statement III (True)',
        explanation:
          'Because the instruction set is small and uniform, RISC processors use fast hardwired control units rather than microprogramming.',
      },
    ],
    commonMistake:
      'Microprogrammed control belongs to CISC; hardwired control belongs to RISC.',
    suggestedDoubts: [
      'Why do RISC CPUs prefer hardwired control?',
      'Compare RISC vs CISC quickly in Hinglish',
    ],
    initialChat: [
      {
        id: 'coa5-m1',
        role: 'assistant',
        text: 'All three properties (load-store, fixed length, hardwired control) are textbook RISC features.',
      },
    ],
  },

  // ===================== 5. PROGRAMMING & DS (pds) =====================
  {
    id: 'pds-1',
    subjectId: 'pds',
    number: 1,
    year: '2016 Set-1',
    paperRef: 'CS Q.10',
    pdfPage: 8,
    keySource: 'official',
    type: 'MCQ',
    marks: 1,
    negativeMarks: 0.33,
    topic: 'Queues — Circular Array',
    prompt:
      'A queue is implemented using an array such that ENQUEUE and DEQUEUE operations are performed efficiently. Which one of the following statements is CORRECT (n refers to the number of items in the queue)?',
    options: [
      { key: 'A', text: 'Both operations can be performed in O(1) time' },
      { key: 'B', text: 'At most one operation can be performed in O(1) time but the worst case time for the other operation will be Ω(n)' },
      { key: 'C', text: 'The worst case time complexity for both operations will be Ω(n)' },
      { key: 'D', text: 'Worst case time complexity for both operations will be Ω(log n)' },
    ],
    correctOptions: ['A'],
    finalAnswerLabel: 'Option A — Both in O(1) time',
    keyConcept: 'Circular Queue with Front & Rear Indices',
    steps: [
      {
        id: 'pds1-s1',
        title: 'Maintain two pointers/indices',
        formula: 'rear = (rear + 1) % MAX;  front = (front + 1) % MAX',
        explanation:
          'Using a circular array avoids shifting elements after each DEQUEUE.',
      },
      {
        id: 'pds1-s2',
        title: 'Check complexity',
        explanation:
          'Both ENQUEUE (insert at rear) and DEQUEUE (remove from front) execute a constant number of arithmetic and array steps: O(1) each.',
      },
    ],
    commonMistake:
      'A naive linear array shifts elements on dequeue (O(n)), but a circular array does both operations in O(1).',
    suggestedDoubts: [
      'How do we check full vs empty in a circular queue?',
      'Explain circular array modulo trick in Hinglish',
    ],
    initialChat: [
      {
        id: 'pds1-m1',
        role: 'assistant',
        text: 'Circular queues are the standard efficient array implementation — zero element shifting!',
      },
    ],
  },
  {
    id: 'pds-2',
    subjectId: 'pds',
    number: 2,
    year: '2016 Set-1',
    paperRef: 'CS Q.15',
    pdfPage: 11,
    keySource: 'official',
    type: 'NAT',
    marks: 1,
    negativeMarks: 0,
    topic: 'C Pointers & Parameter Passing',
    prompt: 'What is the output printed by the following C program?',
    snippet:
      '#include <stdio.h>\nvoid mystery(int *ptra, int *ptrb) {\n  int *temp;\n  temp = ptrb;\n  ptrb = ptra;\n  ptra = temp;\n}\nint main() {\n  int a = 2016, b = 0, c = 4, d = 42;\n  mystery(&a, &b);\n  if (a < c) mystery(&c, &a);\n  mystery(&a, &d);\n  printf("%d\\n", a);\n}',
    natAnswer: { min: 2016, max: 2016, display: '2016' },
    finalAnswerLabel: '2016',
    keyConcept: 'Swapping Local Pointer Copies vs Dereferenced Values',
    steps: [
      {
        id: 'pds2-s1',
        title: 'Inspect what mystery() actually swaps',
        explanation:
          'Inside mystery, only the local pointer variables ptra and ptrb are swapped — neither *ptra nor *ptrb is modified.',
      },
      {
        id: 'pds2-s2',
        title: 'Trace main()',
        formula: 'a remains 2016 throughout all calls',
        explanation: 'Therefore printf prints 2016.',
      },
    ],
    commonMistake:
      'To swap the caller’s integers, you must dereference: *temp = *ptrb; *ptrb = *ptra; *ptra = *temp.',
    suggestedDoubts: [
      'What would the output be if mystery swapped *ptra and *ptrb?',
      'Explain pointer copy by value in Hinglish',
    ],
    initialChat: [
      {
        id: 'pds2-m1',
        role: 'assistant',
        text: 'Classic C trap! Look closely — there is no dereference (*) on the left side of any assignment.',
      },
    ],
  },
  {
    id: 'pds-3',
    subjectId: 'pds',
    number: 3,
    year: '2016 Set-1',
    paperRef: 'CS Q.35',
    pdfPage: 17,
    keySource: 'official',
    type: 'MCQ',
    marks: 2,
    negativeMarks: 0.66,
    topic: 'Recursion & Static Variables',
    prompt: 'What will be the output of the following C program?',
    snippet:
      'void count(int n) {\n  static int d = 1;\n  printf("%d ", n);\n  printf("%d ", d);\n  d++;\n  if (n > 1) count(n - 1);\n  printf("%d ", d);\n}\nvoid main() {\n  count(3);\n}',
    options: [
      { key: 'A', text: '3 1 2 2 1 3 4 4 4' },
      { key: 'B', text: '3 1 2 1 1 1 2 2 2' },
      { key: 'C', text: '3 1 2 2 1 3 4' },
      { key: 'D', text: '3 1 2 1 1 1 2' },
    ],
    correctOptions: ['A'],
    finalAnswerLabel: 'Option A — 3 1 2 2 1 3 4 4 4',
    keyConcept: 'Lifetime of Static Local Variables in Recursion',
    steps: [
      {
        id: 'pds3-s1',
        title: 'Trace going DOWN the recursion stack',
        formula: 'count(3): prints 3 1 (d→2) | count(2): prints 2 2 (d→3) | count(1): prints 1 3 (d→4)',
        explanation:
          'static int d is initialized ONCE and shared across every recursive call frame.',
      },
      {
        id: 'pds3-s2',
        title: 'Trace unwinding UP the recursion stack',
        formula: 'count(1) prints 4 → count(2) prints 4 → count(3) prints 4',
        explanation:
          'After returning from the base case, d is already 4, so all three pending printf("%d ", d) statements print 4.',
      },
      {
        id: 'pds3-s3',
        title: 'Combine the full output',
        formula: '3 1 2 2 1 3 4 4 4',
        explanation: 'Exact match with Option A.',
      },
    ],
    commonMistake:
      'Forgetting that static variables persist across frames and only reset when the entire program ends.',
    suggestedDoubts: [
      'What changes if static is removed from int d = 1?',
      'Draw the call stack trace in Hinglish',
    ],
    initialChat: [
      {
        id: 'pds3-m1',
        role: 'assistant',
        text: 'One of the most loved GATE C recursion questions ever! Trace downward prints first, then upward prints.',
      },
    ],
  },
  {
    id: 'pds-4',
    subjectId: 'pds',
    number: 4,
    year: '2016 Set-2',
    paperRef: 'CS Q.12',
    pdfPage: 32,
    keySource: 'official',
    type: 'NAT',
    marks: 1,
    negativeMarks: 0,
    topic: 'C Pointers & Call-by-Value',
    prompt: 'The value printed by the following C program is ______.',
    snippet:
      'void f(int *p, int m) {\n  m = m + 5;\n  *p = *p + m;\n  return;\n}\nvoid main() {\n  int i = 5, j = 10;\n  f(&i, j);\n  printf("%d", i + j);\n}',
    natAnswer: { min: 30, max: 30, display: '30' },
    finalAnswerLabel: '30',
    keyConcept: 'Mixed Call-by-Pointer and Call-by-Value',
    steps: [
      {
        id: 'pds4-s1',
        title: 'Evaluate inside f(&i, j)',
        formula: 'm = 10 + 5 = 15;  *p = i = 5 + 15 = 20',
        explanation:
          'p points directly to i, so modifying *p updates i to 20. m is just a local copy of j.',
      },
      {
        id: 'pds4-s2',
        title: 'Compute i + j in main()',
        formula: 'i + j = 20 + 10 = 30',
        explanation: 'j remains unchanged at 10.',
      },
    ],
    commonMistake:
      'Answering 35 wrongly assumes j was also updated to 15.',
    suggestedDoubts: [
      'Why did i change but j stayed 10?',
      'Explain call by pointer vs value in Hinglish',
    ],
    initialChat: [
      {
        id: 'pds4-m1',
        role: 'assistant',
        text: 'Watch which variable receives an address (&i) and which receives a copy (j).',
      },
    ],
  },
  {
    id: 'pds-5',
    subjectId: 'pds',
    number: 5,
    year: '2018',
    paperRef: 'CS Q.21',
    pdfPage: 115,
    keySource: 'official',
    type: 'NAT',
    marks: 1,
    negativeMarks: 0,
    topic: 'Recursion — Global Counter',
    prompt: 'The output printed by the following C program is ______.',
    snippet:
      '#include <stdio.h>\nint counter = 0;\nint calc(int a, int b) {\n  int c;\n  counter++;\n  if (b == 3) return (a * a * a);\n  else {\n    c = calc(a, b / 3);\n    return (c * c * c);\n  }\n}\nint main() {\n  calc(4, 81);\n  printf("%d", counter);\n}',
    natAnswer: { min: 4, max: 4, display: '4' },
    finalAnswerLabel: '4',
    keyConcept: 'Tracing Recursive Depth with Integer Division',
    steps: [
      {
        id: 'pds5-s1',
        title: 'Trace each call and counter increment',
        formula: 'calc(4,81): 1 → calc(4,27): 2 → calc(4,9): 3 → calc(4,3): 4 (base case)',
        explanation: 'Each call divides b by 3 until b reaches 3.',
      },
      {
        id: 'pds5-s2',
        title: 'Read printed counter',
        formula: 'counter = 4  (log₃ 81 = 4)',
        explanation: 'Notice main prints counter, not the returned cube power.',
      },
    ],
    commonMistake:
      'Forgetting to count the base-case call calc(4, 3) leads to 3 instead of 4.',
    suggestedDoubts: [
      'Why does calc(4, 81) take log₃(81) calls?',
      'Trace this quickly in Hinglish',
    ],
    initialChat: [
      {
        id: 'pds5-m1',
        role: 'assistant',
        text: 'GATE CS 2018 Q.21 (Archive p.115). Note that counter++ runs before the base-case check!',
      },
    ],
  },

  // ===================== 6. ALGORITHMS (algo) =====================
  {
    id: 'algo-1',
    subjectId: 'algo',
    number: 1,
    year: '2016 Set-1',
    paperRef: 'CS Q.13',
    pdfPage: 10,
    keySource: 'official',
    type: 'MCQ',
    marks: 1,
    negativeMarks: 0.33,
    topic: 'Sorting — Time Complexities',
    prompt:
      'The worst-case running times of Insertion sort, Merge sort and Quick sort, respectively, are:',
    options: [
      { key: 'A', text: 'Θ(n log n), Θ(n log n), and Θ(n²)' },
      { key: 'B', text: 'Θ(n²), Θ(n²), and Θ(n log n)' },
      { key: 'C', text: 'Θ(n²), Θ(n log n), and Θ(n log n)' },
      { key: 'D', text: 'Θ(n²), Θ(n log n), and Θ(n²)' },
    ],
    correctOptions: ['D'],
    finalAnswerLabel: 'Option D — Θ(n²), Θ(n log n), and Θ(n²)',
    keyConcept: 'Worst-Case Analysis of Comparison Sorts',
    steps: [
      {
        id: 'algo1-s1',
        title: 'Insertion sort worst case',
        formula: 'T(n) = 1 + 2 + … + (n−1) = Θ(n²)',
        explanation: 'Occurs on reverse-sorted input where every element shifts past all previous elements.',
      },
      {
        id: 'algo1-s2',
        title: 'Merge sort worst case',
        formula: 'T(n) = 2T(n/2) + Θ(n) = Θ(n log n)',
        explanation: 'Always splits evenly regardless of input order.',
      },
      {
        id: 'algo1-s3',
        title: 'Quick sort worst case',
        formula: 'T(n) = T(n−1) + Θ(n) = Θ(n²)',
        explanation: 'Occurs when pivot repeatedly produces a 0 : (n−1) unbalanced split (e.g., already sorted input with last/first pivot).',
      },
    ],
    commonMistake:
      'Confusing Quick sort’s average case Θ(n log n) with its worst case Θ(n²).',
    suggestedDoubts: [
      'When does Quick sort hit Θ(n²)?',
      'Compare best/avg/worst of all 3 sorts in Hinglish',
    ],
    initialChat: [
      {
        id: 'algo1-m1',
        role: 'assistant',
        text: 'Quick memorization: Merge sort is rock-solid Θ(n log n) always; Insertion & Quick sort both hit Θ(n²) in worst case.',
      },
    ],
  },
  {
    id: 'algo-2',
    subjectId: 'algo',
    number: 2,
    year: '2016 Set-1',
    paperRef: 'CS Q.14',
    pdfPage: 10,
    keySource: 'official',
    type: 'MCQ',
    marks: 1,
    negativeMarks: 0.33,
    topic: 'MST & Shortest Paths',
    prompt:
      'Let G be a weighted connected undirected graph with distinct positive edge weights. If every edge weight is increased by the same value, then which of the following statements is/are TRUE?\nP: Minimum spanning tree of G does not change\nQ: Shortest path between any pair of vertices does not change',
    options: [
      { key: 'A', text: 'P only' },
      { key: 'B', text: 'Q only' },
      { key: 'C', text: 'Neither P nor Q' },
      { key: 'D', text: 'Both P and Q' },
    ],
    correctOptions: ['A'],
    finalAnswerLabel: 'Option A — P only',
    keyConcept: 'Relative Ordering vs Path Edge Count',
    steps: [
      {
        id: 'algo2-s1',
        title: 'Analyze P (MST) — TRUE',
        explanation:
          'Every spanning tree has exactly (V − 1) edges. Adding +k to every edge adds (V − 1)k to every spanning tree’s weight and preserves the relative order of edges, so Kruskal’s picks the exact same MST.',
      },
      {
        id: 'algo2-s2',
        title: 'Analyze Q (Shortest Path) — FALSE',
        formula: 'Example: Path A–B–C (1 + 1 = 2) vs Direct A–C (3). Add +10: A–B–C = 22, A–C = 13!',
        explanation:
          'A path with more edges gets penalized more times (+k per edge), so the shortest path can switch to a path with fewer edges.',
      },
    ],
    commonMistake:
      'Thinking scaling (+k) acts like multiplying (×k). Multiplication preserves shortest paths; addition does NOT.',
    suggestedDoubts: [
      'What if every edge weight is multiplied by a positive constant k?',
      'Explain the counterexample for Q in Hinglish',
    ],
    initialChat: [
      {
        id: 'algo2-m1',
        role: 'assistant',
        text: 'One of the best conceptual graph questions in GATE! Always test Q with a 3-vertex triangle counterexample.',
      },
    ],
  },
  {
    id: 'algo-3',
    subjectId: 'algo',
    number: 3,
    year: '2016 Set-1',
    paperRef: 'CS Q.39',
    pdfPage: 18,
    keySource: 'official',
    type: 'NAT',
    marks: 2,
    negativeMarks: 0,
    topic: 'Minimum Spanning Tree (Kruskal’s)',
    prompt:
      'Let G be a complete undirected graph on 4 vertices, having 6 edges with weights being 1, 2, 3, 4, 5, and 6. The maximum possible weight that a minimum weight spanning tree of G can have is ______.',
    natAnswer: { min: 7, max: 7, display: '7' },
    finalAnswerLabel: '7',
    keyConcept: 'Forcing Kruskal’s Algorithm to Skip Edge 3',
    steps: [
      {
        id: 'algo3-s1',
        title: 'Always pick the two lightest edges first',
        explanation: 'Kruskal’s algorithm always picks edges of weight 1 and 2 (they cannot form a cycle).',
      },
      {
        id: 'algo3-s2',
        title: 'Arrange edge 3 to close a triangle (cycle)',
        formula: 'Triangle = {1, 2, 3}  ⇒  Kruskal skips 3!',
        explanation:
          'Putting edge 3 opposite the vertex connecting 1 and 2 makes Kruskal skip weight 3 because it creates a cycle.',
      },
      {
        id: 'algo3-s3',
        title: 'Pick the next smallest connecting edge',
        formula: 'MST edges = {1, 2, 4}  ⇒  Total weight = 1 + 2 + 4 = 7',
        explanation: 'Any edge connecting the 4th vertex avoids cycles, so weight 4 must be included.',
      },
    ],
    commonMistake:
      'You cannot skip edge 4 because only 3 vertices are in the triangle; one of {4, 5, 6} connects the 4th vertex, and Kruskal picks the smallest (4).',
    suggestedDoubts: [
      'Why is weight 8 or 9 impossible?',
      'Draw the K4 triangle trick in Hinglish',
    ],
    initialChat: [
      {
        id: 'algo3-m1',
        role: 'assistant',
        text: 'To maximize an MST’s weight, arrange the smallest remaining edge (3) to close a cycle with (1, 2)!',
      },
    ],
  },
  {
    id: 'algo-4',
    subjectId: 'algo',
    number: 4,
    year: '2016 Set-1',
    paperRef: 'CS Q.40',
    pdfPage: 19,
    keySource: 'official',
    type: 'MCQ',
    marks: 2,
    negativeMarks: 0.66,
    topic: 'MST Cycle Property',
    prompt:
      'G = (V, E) is an undirected simple graph in which each edge has a distinct weight, and e is a particular edge of G. Which of the following statements about the minimum spanning trees (MSTs) of G is/are TRUE?\nI. If e is the lightest edge of some cycle in G, then every MST of G includes e\nII. If e is the heaviest edge of some cycle in G, then every MST of G excludes e',
    options: [
      { key: 'A', text: 'I only' },
      { key: 'B', text: 'II only' },
      { key: 'C', text: 'both I and II' },
      { key: 'D', text: 'neither I nor II' },
    ],
    correctOptions: ['B'],
    finalAnswerLabel: 'Option B — II only',
    keyConcept: 'MST Cycle Property (Heavy Edge Excluded)',
    steps: [
      {
        id: 'algo4-s1',
        title: 'Refute Statement I with a counterexample',
        explanation:
          'Take a graph with two triangles sharing edge e of weight 3, while the other two edges of triangle 1 are (4, 5) and triangle 2 are (1, 2). Edge e (3) is lightest in triangle 1 (3, 4, 5), yet MST takes {1, 2, 4} and excludes 3!',
      },
      {
        id: 'algo4-s2',
        title: 'Prove Statement II (Cycle Property)',
        explanation:
          'If e is the strictly heaviest edge on ANY cycle, adding e to any MST would create that cycle; removing e and adding a lighter cycle edge yields a strictly smaller spanning tree. Contradiction — so e is NEVER in the MST.',
      },
    ],
    commonMistake:
      'Confusing Cut Property (lightest edge across a cut is always included) with Cycle Property (heaviest edge in a cycle is always excluded).',
    suggestedDoubts: [
      'Explain the difference between Cut Property and Cycle Property',
      'Give the 4-vertex counterexample for I in Hinglish',
    ],
    initialChat: [
      {
        id: 'algo4-m1',
        role: 'assistant',
        text: 'Golden rule: Lightest of a CUT is IN; Heaviest of a CYCLE is OUT. Lightest of a cycle is NOT guaranteed!',
      },
    ],
  },
  {
    id: 'algo-5',
    subjectId: 'algo',
    number: 5,
    year: '2016 Set-2',
    paperRef: 'CS Q.14',
    pdfPage: 33,
    keySource: 'official',
    type: 'MCQ',
    marks: 1,
    negativeMarks: 0.33,
    topic: 'Algorithm Paradigms',
    prompt:
      'The Floyd-Warshall algorithm for all-pair shortest paths computation is based on:',
    options: [
      { key: 'A', text: 'Greedy paradigm.' },
      { key: 'B', text: 'Divide-and-Conquer paradigm.' },
      { key: 'C', text: 'Dynamic Programming paradigm.' },
      { key: 'D', text: 'neither Greedy nor Divide-and-Conquer nor Dynamic Programming paradigm.' },
    ],
    correctOptions: ['C'],
    finalAnswerLabel: 'Option C — Dynamic Programming paradigm',
    keyConcept: 'Optimal Substructure in All-Pairs Shortest Paths',
    steps: [
      {
        id: 'algo5-s1',
        title: 'Look at the recurrence relation',
        formula: 'dist[i][j] = min(dist[i][j],  dist[i][k] + dist[k][j])',
        explanation:
          'Floyd-Warshall incrementally builds solutions allowing intermediate vertices {1..k}, reusing previously computed subproblem distances in a table.',
      },
      {
        id: 'algo5-s2',
        title: 'Identify the paradigm',
        explanation: 'Table-based reuse of overlapping subproblems is Dynamic Programming (Θ(V³)).',
      },
    ],
    commonMistake:
      'Dijkstra is Greedy; Floyd-Warshall and Bellman-Ford are Dynamic Programming.',
    suggestedDoubts: [
      'Why is Floyd-Warshall DP while Dijkstra is Greedy?',
      'Explain the k-loop meaning in Hinglish',
    ],
    initialChat: [
      {
        id: 'algo5-m1',
        role: 'assistant',
        text: 'Quick recall: Dijkstra = Greedy, Bellman-Ford = DP, Floyd-Warshall = DP, Merge/Quick Sort = Divide & Conquer.',
      },
    ],
  },
];

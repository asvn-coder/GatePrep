import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MAX_PDF_BASE64_LENGTH = 20 * 1024 * 1024; // ~15 MB PDF binary
const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_MODEL = 'gemini-helium';

async function runWithRetry<T>(fn: () => Promise<T>, retries = 1): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const raw = err instanceof Error ? err.message : String(err);
      const lower = raw.toLowerCase();
      if (lower.includes('403') || lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('429') || lower.includes('resource_exhausted')) {
        throw err;
      }
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 800));
      }
    }
  }
  throw lastErr;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();
  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    return {
      status: 403,
      message: 'API key is missing or invalid. Please check GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429')) {
    return {
      status: 429,
      message: 'Rate limit or quota reached. Please wait a moment and try again.',
    };
  }
  return {
    status: 502,
    message: 'AI service could not complete the request right now. Please try again.',
  };
}

interface TutorRequestBody {
  question?: {
    number?: number;
    type?: string;
    marks?: number;
    topic?: string;
    prompt?: string;
    snippet?: string;
    options?: Array<{ key?: string; text?: string }>;
    finalAnswerLabel?: string;
    keyConcept?: string;
    steps?: Array<{ title?: string; formula?: string; explanation?: string }>;
    commonMistake?: string;
  };
  userMessage?: string;
  userAnswerSummary?: string;
  history?: Array<{ role?: string; text?: string }>;
}

const app = express();
app.use(express.json({ limit: '25mb' }));

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    model: DEFAULT_MODEL,
  });
});

// Live contextual AI Doubt Solver for any GATE question
app.post('/api/tutor', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured yet. Please check Settings > Secrets.',
    });
    return;
  }

  const body = (req.body ?? {}) as TutorRequestBody;
  const userMessage = typeof body.userMessage === 'string' ? body.userMessage.trim() : '';
  if (!userMessage || userMessage.length > 2000) {
    res.status(400).json({ error: 'Please enter a valid doubt message (1–2000 characters).' });
    return;
  }

  const q = body.question;
  if (!q || typeof q.prompt !== 'string' || !q.prompt.trim()) {
    res.status(400).json({ error: 'Question context is missing.' });
    return;
  }

  const optionsText = Array.isArray(q.options)
    ? q.options
        .filter((o) => o && typeof o.key === 'string' && typeof o.text === 'string')
        .map((o) => `${o.key}. ${o.text}`)
        .join('\n')
    : 'N/A (Numerical Answer Type)';

  const stepsText = Array.isArray(q.steps)
    ? q.steps
        .map(
          (s, idx) =>
            `Step ${idx + 1} (${s.title ?? ''}): ${s.formula ? `[${s.formula}] ` : ''}${s.explanation ?? ''}`
        )
        .join('\n')
    : '';

  const historyLines = Array.isArray(body.history)
    ? body.history
        .slice(-8)
        .filter(
          (m): m is { role: 'user' | 'assistant'; text: string } =>
            Boolean(m) &&
            (m.role === 'user' || m.role === 'assistant') &&
            typeof m.text === 'string'
        )
        .map((m) => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.text.slice(0, 1200)}`)
        .join('\n')
    : '';

  const systemInstruction = [
    'You are an expert, friendly GATE exam tutor helping an engineering student deeply understand one specific question and its explanation.',
    'If the student writes in Hinglish (Hindi + English) or asks for Hinglish, reply clearly in simple Hinglish. Otherwise reply in clear, crisp English.',
    'Directly address their exact doubt about the step, formula, or option. Keep explanations intuitive, concise, well-structured, and easy to read. Write clean plain text using simple Unicode math (like n², log₂ n, Θ, Ω) instead of raw $...$ LaTeX or ** markdown asterisks.',
    'Never invent unrelated facts; if a follow-up asks "what if...", solve that variation accurately step by step.',
  ].join(' ');

  const userPrompt = [
    `GATE Question ${q.number ?? ''} (${q.type ?? 'MCQ'}, ${q.marks ?? 1} mark(s), Topic: ${q.topic ?? 'General'})`,
    `Prompt: ${q.prompt.slice(0, 2000)}`,
    q.snippet ? `Expression/Snippet:\n${q.snippet.slice(0, 1000)}` : '',
    `Options:\n${optionsText}`,
    `Official Final Answer: ${q.finalAnswerLabel ?? 'See steps'}`,
    `Key Concept: ${q.keyConcept ?? ''}`,
    `Solution Steps:\n${stepsText}`,
    `Common Mistake: ${q.commonMistake ?? ''}`,
    body.userAnswerSummary ? `Student's Current Attempt: ${body.userAnswerSummary.slice(0, 300)}` : '',
    historyLines ? `\nRecent conversation:\n${historyLines}` : '',
    `\nStudent's new doubt: ${userMessage}`,
  ]
    .filter(Boolean)
    .join('\n\n');

  try {
    const interaction = await runWithRetry(() =>
      ai.interactions.create({
        model: DEFAULT_MODEL,
        system_instruction: systemInstruction,
        input: userPrompt,
        generation_config: { thinking_level: 'low' },
        store: false,
      })
    );

    const rawReply = interaction.output_text?.trim();
    if (!rawReply) {
      res.status(502).json({ error: 'The AI tutor returned an empty response. Please retry.' });
      return;
    }

    const reply = rawReply
      .replace(/\*{2,3}([^*]+)\*{2,3}/g, '$1')
      .replace(/^\s*\*\s+/gm, '• ')
      .trim();

    res.json({ reply, model: DEFAULT_MODEL });
  } catch (err) {
    console.error('[/api/tutor] Gemini error:', err);
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// On-demand step-by-step solver for any GATE question (including Hinglish explanations & custom PDFs)
app.post('/api/solve', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured yet. Please check Settings > Secrets.',
    });
    return;
  }

  const body = (req.body ?? {}) as {
    question?: TutorRequestBody['question'] & { id?: string; pdfPage?: number };
    language?: 'english' | 'hinglish';
  };
  const q = body.question;
  if (!q || typeof q.prompt !== 'string' || !q.prompt.trim()) {
    res.status(400).json({ error: 'Question context is missing.' });
    return;
  }

  const language = body.language === 'hinglish' ? 'hinglish' : 'english';
  const optionsText = Array.isArray(q.options)
    ? q.options
        .filter((o) => o && typeof o.key === 'string' && typeof o.text === 'string')
        .map((o) => `${o.key}. ${o.text}`)
        .join('\n')
    : 'N/A (Numerical Answer Type)';

  const solveSchema = {
    type: 'object',
    properties: {
      correctOptions: {
        type: 'array',
        items: { type: 'string', enum: ['A', 'B', 'C', 'D'] },
      },
      natMin: { type: 'number' },
      natMax: { type: 'number' },
      natUnit: { type: 'string' },
      finalAnswerLabel: { type: 'string' },
      explainable: { type: 'boolean' },
      steps: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            formula: { type: 'string' },
            explanation: { type: 'string' },
          },
          required: ['title', 'explanation'],
        },
      },
      commonMistake: { type: 'string' },
    },
    required: ['finalAnswerLabel', 'explainable', 'steps'],
  };

  const sysInstruction = [
    'You are an expert GATE CS professor.',
    language === 'hinglish'
      ? 'Write every step title, explanation, and commonMistake in clear, simple Hinglish (easy Hindi + English engineering terms).'
      : 'Write every step title, explanation, and commonMistake in crisp, beginner-friendly English.',
    'If a finalAnswerLabel is already provided as an official verified key, derive the solution to match that EXACT answer.',
    'Use simple Unicode math (n², log₂ n, Θ, Ω, →, ¬, ∧, ∨) instead of raw LaTeX.',
    'If the question truly relies on a missing diagram/figure not in text, set explainable=false and still provide the direct answer plus a short 1-step note pointing to the PDF page.',
    'Return strictly valid JSON matching the schema.',
  ].join(' ');

  const prompt = [
    `Question (${q.type ?? 'MCQ'}, ${q.marks ?? 1} mark(s), Topic: ${q.topic ?? 'GATE CS'})`,
    q.pdfPage ? `Archive PDF page: ${q.pdfPage}` : '',
    `Prompt: ${q.prompt.slice(0, 2500)}`,
    q.snippet ? `Expression/Code:\n${q.snippet.slice(0, 1200)}` : '',
    `Options:\n${optionsText}`,
    q.finalAnswerLabel && !/Ask AI Tutor/i.test(q.finalAnswerLabel)
      ? `Known Answer Key: ${q.finalAnswerLabel}`
      : 'No answer key provided yet — solve accurately.',
  ]
    .filter(Boolean)
    .join('\n\n');

  try {
    const interaction = await runWithRetry(() =>
      ai.interactions.create({
        model: DEFAULT_MODEL,
        system_instruction: sysInstruction,
        input: prompt,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: solveSchema,
        },
        generation_config: { thinking_level: 'low' },
        store: false,
      })
    );

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'The AI solver returned an empty solution. Please retry.' });
      return;
    }

    const parsed = JSON.parse(rawText) as {
      correctOptions?: string[];
      natMin?: number;
      natMax?: number;
      natUnit?: string;
      finalAnswerLabel?: string;
      explainable?: boolean;
      steps?: Array<{ title?: string; formula?: string; explanation?: string }>;
      commonMistake?: string;
    };

    const validOpts = new Set(['A', 'B', 'C', 'D']);
    const correctOptions = Array.isArray(parsed.correctOptions)
      ? [...new Set(parsed.correctOptions.map((o) => String(o).toUpperCase()).filter((o) => validOpts.has(o)))]
      : undefined;

    const natAnswer =
      typeof parsed.natMin === 'number' && Number.isFinite(parsed.natMin)
        ? {
            min: parsed.natMin,
            max:
              typeof parsed.natMax === 'number' && Number.isFinite(parsed.natMax)
                ? Math.max(parsed.natMin, parsed.natMax)
                : parsed.natMin,
            display:
              parsed.natMax === undefined || parsed.natMin === parsed.natMax
                ? String(parsed.natMin)
                : `${parsed.natMin} to ${parsed.natMax}`,
            unit: typeof parsed.natUnit === 'string' && parsed.natUnit.trim() ? parsed.natUnit.trim() : undefined,
          }
        : undefined;

    const steps = Array.isArray(parsed.steps)
      ? parsed.steps
          .slice(0, 6)
          .filter((s) => s && typeof s.explanation === 'string' && s.explanation.trim())
          .map((s, idx) => ({
            id: `ai-s${idx + 1}`,
            title: typeof s.title === 'string' && s.title.trim() ? s.title.trim() : `Step ${idx + 1}`,
            ...(typeof s.formula === 'string' && s.formula.trim() ? { formula: s.formula.trim() } : {}),
            explanation: s.explanation!.trim(),
          }))
      : [];

    res.json({
      correctOptions: correctOptions && correctOptions.length > 0 ? correctOptions : undefined,
      natAnswer,
      finalAnswerLabel:
        typeof parsed.finalAnswerLabel === 'string' && parsed.finalAnswerLabel.trim()
          ? parsed.finalAnswerLabel.trim()
          : q.finalAnswerLabel || 'See steps',
      explainable: parsed.explainable !== false,
      steps:
        steps.length > 0
          ? steps
          : [
              {
                id: 'ai-s1',
                title: 'Direct Answer',
                explanation: parsed.finalAnswerLabel || q.finalAnswerLabel || 'Answer generated.',
              },
            ],
      commonMistake:
        typeof parsed.commonMistake === 'string' && parsed.commonMistake.trim()
          ? parsed.commonMistake.trim()
          : undefined,
      model: DEFAULT_MODEL,
      fallbackModelAvailable: Boolean(FALLBACK_MODEL),
    });
  } catch (err) {
    console.error('[/api/solve] Gemini error:', err);
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// Multimodal PDF -> Subject-Wise GATE Questions + Step-by-Step Solutions
app.post('/api/parse-pdf', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured yet. Please check Settings > Secrets.',
    });
    return;
  }

  const body = (req.body ?? {}) as {
    fileName?: unknown;
    mimeType?: unknown;
    base64Data?: unknown;
  };

  const fileName =
    typeof body.fileName === 'string' && body.fileName.trim()
      ? path.basename(body.fileName).slice(0, 120)
      : 'gate-paper.pdf';
  const mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim() : '';
  const base64Data = typeof body.base64Data === 'string' ? body.base64Data.trim() : '';

  if (mimeType !== 'application/pdf') {
    res.status(400).json({ error: 'Only PDF files are supported.' });
    return;
  }

  if (!base64Data || base64Data.length > MAX_PDF_BASE64_LENGTH) {
    res.status(400).json({ error: 'PDF must be non-empty and under 15 MB.' });
    return;
  }

  const pdfSchema = {
    type: 'object',
    properties: {
      subjects: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            shortCode: { type: 'string' },
            summary: { type: 'string' },
            weightageHint: { type: 'string' },
          },
          required: ['id', 'name', 'shortCode', 'summary', 'weightageHint'],
        },
      },
      questions: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            subjectId: { type: 'string' },
            type: { type: 'string', enum: ['MCQ', 'MSQ', 'NAT'] },
            marks: { type: 'integer' },
            negativeMarks: { type: 'number' },
            topic: { type: 'string' },
            prompt: { type: 'string' },
            snippet: { type: 'string' },
            options: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  key: { type: 'string', enum: ['A', 'B', 'C', 'D'] },
                  text: { type: 'string' },
                },
                required: ['key', 'text'],
              },
            },
            correctOptions: {
              type: 'array',
              items: { type: 'string', enum: ['A', 'B', 'C', 'D'] },
            },
            natMin: { type: 'number' },
            natMax: { type: 'number' },
            natUnit: { type: 'string' },
            finalAnswerLabel: { type: 'string' },
            keyConcept: { type: 'string' },
            steps: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  formula: { type: 'string' },
                  explanation: { type: 'string' },
                },
                required: ['title', 'explanation'],
              },
            },
            commonMistake: { type: 'string' },
            suggestedDoubts: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: [
            'subjectId',
            'type',
            'marks',
            'topic',
            'prompt',
            'finalAnswerLabel',
            'keyConcept',
            'steps',
            'commonMistake',
          ],
        },
      },
    },
    required: ['subjects', 'questions'],
  };

  const extractionPrompt = [
    'Read this uploaded GATE / engineering exam PDF carefully.',
    'Extract EVERY question present in the PDF and organize them strictly SUBJECT-WISE (e.g., Algorithms, Operating Systems, DBMS, Computer Networks, Engineering Mathematics, General Aptitude, etc. based on what is actually inside the PDF).',
    'For every question:',
    '1. Identify its type accurately: MCQ (single correct option), MSQ (multiple correct options), or NAT (numerical answer).',
    '2. Set marks (1 or 2) and negativeMarks (0.33 for 1-mark MCQ, 0.66 for 2-mark MCQ, 0 for MSQ/NAT).',
    '3. Copy the question prompt and any formula/code snippet accurately.',
    '4. For MCQ/MSQ, provide options A–D and accurate correctOptions. For NAT, provide natMin, natMax, and optional natUnit.',
    '5. Solve the question carefully and provide a crystal-clear, beginner-friendly step-by-step explanation (2–5 steps) with formulas where relevant.',
    '6. Include keyConcept, one commonMistake students make in GATE, and 2–3 short suggestedDoubts (include one in simple Hinglish, e.g., "Explain Step 2 in simple Hinglish").',
    'Return strictly valid JSON matching the provided schema. If a PDF is very long, extract as many complete questions as cleanly possible without truncating the JSON.',
  ].join('\n');

  try {
    const interaction = await ai.interactions.create({
      model: DEFAULT_MODEL,
      input: [
        {
          type: 'document',
          mime_type: 'application/pdf',
          data: base64Data,
        },
        {
          type: 'text',
          text: extractionPrompt,
        },
      ],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: pdfSchema,
      },
      store: false,
    });

    const jsonText = interaction.output_text?.trim();
    if (!jsonText) {
      res.status(502).json({ error: 'Could not extract text from this PDF. Please try a clearer PDF.' });
      return;
    }

    const parsed = JSON.parse(jsonText) as {
      subjects?: unknown[];
      questions?: unknown[];
    };

    if (!Array.isArray(parsed.subjects) || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
      res.status(422).json({
        error: 'No readable GATE questions were found in this PDF. Please verify the file contains text or clear scanned questions.',
      });
      return;
    }

    res.json({
      fileName,
      subjects: parsed.subjects,
      questions: parsed.questions,
    });
  } catch (err) {
    console.error('[/api/parse-pdf] Gemini error:', err);
    if (err instanceof SyntaxError) {
      res.status(502).json({ error: 'The PDF response was incomplete. Try a smaller PDF (fewer pages per upload).' });
      return;
    }
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

async function start() {
  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');
  const publicDir = path.resolve(__dirname, 'public');

  // Always serve version.json fresh with no-store and never fall back to SPA HTML
  app.get('/version.json', (_req: Request, res: Response) => {
    const candidates = isProd
      ? [path.join(distDir, 'version.json'), path.join(publicDir, 'version.json')]
      : [path.join(publicDir, 'version.json'), path.join(distDir, 'version.json')];
    const target = candidates.find((p) => fs.existsSync(p));
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    if (!target) {
      res.status(404).json({ error: 'version.json not found' });
      return;
    }
    res.sendFile(target);
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    if (fs.existsSync(distDir)) {
      app.use(
        express.static(distDir, {
          setHeaders(res, filePath) {
            if (filePath.endsWith(`${path.sep}sw.js`)) {
              res.setHeader('Cache-Control', 'no-cache');
              res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
            } else if (filePath.endsWith('.webmanifest')) {
              res.setHeader('Cache-Control', 'no-cache');
              res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
            } else if (filePath.endsWith(`${path.sep}version.json`)) {
              res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
            }
          },
        })
      );
      app.get('*', (req, res) => {
        if (req.path === '/version.json') {
          res.status(404).json({ error: 'version.json not found' });
          return;
        }
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GatePrep server running on http://0.0.0.0:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

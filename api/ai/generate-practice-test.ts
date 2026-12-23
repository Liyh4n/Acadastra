import { GoogleGenAI } from '@google/genai';

const GEMINI_MODEL = 'gemini-3.5-flash-lite';

function parseBody(req: any): Record<string, any> {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
}

function formatError(err: any): { status: number; message: string } {
  const rawStatus = Number(err?.status || err?.statusCode || 0);
  const rawMessage = String(err?.message || 'AI generation failed.');
  if (rawStatus === 400 || rawStatus === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(rawMessage)) {
    return {
      status: rawStatus || 403,
      message: 'The Gemini API key appears invalid or lacks permission. Please verify GEMINI_API_KEY in Vercel Environment Variables.',
    };
  }
  if (rawStatus === 429 || /RESOURCE_EXHAUSTED|quota/i.test(rawMessage)) {
    return {
      status: 429,
      message: 'Gemini API quota or rate limit was reached. Please wait a moment and try again.',
    };
  }
  if (/timed out/i.test(rawMessage)) {
    return {
      status: 504,
      message: 'Gemini AI took too long to respond. Please try again.',
    };
  }
  return {
    status: rawStatus >= 400 && rawStatus < 600 ? rawStatus : 502,
    message: rawMessage,
  };
}

async function withRetry<T>(fn: () => Promise<T>): Promise<T> {
  const runOnce = async (ms: number): Promise<T> => {
    let timer: ReturnType<typeof setTimeout>;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('AI generation timed out')), ms);
    });
    try {
      return await Promise.race([fn(), timeout]);
    } finally {
      clearTimeout(timer!);
    }
  };
  try {
    return await runOnce(22000);
  } catch (err: any) {
    const status = Number(err?.status || err?.statusCode || 0);
    const msg = String(err?.message || '');
    const retryable = /timed out|ECONNRESET|ETIMEDOUT|fetch failed/i.test(msg) || status === 429 || status >= 500;
    if (!retryable) throw err;
    await new Promise((r) => setTimeout(r, 400));
    return runOnce(28000);
  }
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const {
    subject,
    topic,
    questionCount = 4,
    difficulty = 'Intermediate',
    educationLevel,
  } = parseBody(req);
  const levelLabel =
    typeof educationLevel === 'string' && educationLevel.trim()
      ? educationLevel.trim()
      : 'Grade 10';
  const count = Math.min(Math.max(Number(questionCount) || 4, 1), 10);

  if (!subject || !topic) {
    return res.status(400).json({ error: 'Subject and topic are required.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY is not configured in Vercel Environment Variables.',
    });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const prompt = `Generate an interactive ${count}-question multiple-choice practice quiz for a ${levelLabel} student:
Subject: "${subject}"
Topic: "${topic}"
Student Level: "${levelLabel}"
Target Difficulty within ${levelLabel}: "${difficulty}"

Instructions:
- Calibrate every question, vocabulary word, and answer option strictly for a ${levelLabel} student.
- Match question style to the subject naturally.
- Provide exactly 4 answer options per question, with exactly one clearly correct answer (correctIndex 0-3).
- Give a helpful hint and clear explanation for each question.`;

    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: GEMINI_MODEL,
        system_instruction:
          'You are Acadastra AI, an adaptive assessment specialist covering every school and college subject. Always return valid JSON matching the requested schema.',
        input: prompt,
        generation_config: { thinking_level: 'minimal' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              difficulty: { type: 'string' },
              questions: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    question: { type: 'string' },
                    options: { type: 'array', items: { type: 'string' } },
                    correctIndex: { type: 'integer' },
                    hint: { type: 'string' },
                    explanation: { type: 'string' },
                  },
                  required: [
                    'id',
                    'question',
                    'options',
                    'correctIndex',
                    'hint',
                    'explanation',
                  ],
                },
              },
            },
            required: ['title', 'difficulty', 'questions'],
          },
        },
        store: false,
      })
    );

    const text = interaction.output_text?.trim() || '{}';
    const parsed = JSON.parse(text);
    if (
      !parsed ||
      !Array.isArray(parsed.questions) ||
      parsed.questions.length === 0
    ) {
      return res.status(502).json({
        error: 'Gemini returned an empty quiz. Please try again.',
      });
    }
    return res.status(200).json({ test: parsed });
  } catch (err) {
    console.error('Gemini practice test error:', err);
    const { status, message } = formatError(err);
    return res.status(status).json({ error: message });
  }
}

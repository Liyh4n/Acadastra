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
    imageBase64,
    mimeType = 'image/jpeg',
    sampleType,
    educationLevel,
  } = parseBody(req);
  const levelLabel =
    typeof educationLevel === 'string' && educationLevel.trim()
      ? educationLevel.trim()
      : 'Grade 10';

  if (sampleType === 'math-quiz') {
    return res.status(200).json({
      subject: 'Mathematics',
      topic: 'Polynomial Equations',
      activityType: 'Quiz',
      score: 7,
      total: 10,
      detectedTitle: 'Polynomials & Quadratic Functions Unit Quiz',
      missedConcepts: [
        'Question 4: Sign error when distributing negative into (-b ± √Δ)',
        'Question 8: Incomplete factoring of non-monic quadratic (3x² - 10x + 3)',
      ],
      feedback:
        'Solid conceptual grasp of quadratic roots; recommend reviewing negative sign distribution and discriminant verification.',
    });
  }

  if (sampleType === 'physics-lab') {
    return res.status(200).json({
      subject: 'Physics',
      topic: 'Kinematics',
      activityType: 'Lab Activity',
      score: 6,
      total: 10,
      detectedTitle: '1D Motion & Acceleration Experimental Worksheet',
      missedConcepts: [
        'Problem 2: Unit conversion error (km/h to m/s)',
        'Problem 5: Substituted t into v² = v₀² + 2aΔx instead of Δx = v₀t + ½at²',
      ],
      feedback:
        'Good experimental data collection; focus on double-checking kinematics formula selection based on known variables.',
    });
  }

  if (sampleType === 'chem-worksheet') {
    return res.status(200).json({
      subject: 'Chemistry',
      topic: 'Organic Reactions',
      activityType: 'Homework Worksheet',
      score: 8,
      total: 10,
      detectedTitle: 'Stoichiometry & Reaction Balancing Problem Set',
      missedConcepts: [
        'Item 3: Molar mass calculation missed the subscript for oxygen (O₂ vs O)',
      ],
      feedback:
        'Excellent stoichiometric ratios; be mindful of diatomic gas molar mass calculations.',
    });
  }

  if (!imageBase64) {
    return res
      .status(400)
      .json({ error: 'Image data is required for scanning.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY is not configured in Vercel Environment Variables.',
    });
  }

  try {
    const cleanBase64 = String(imageBase64).replace(
      /^data:image\/[a-zA-Z0-9+.-]+;base64,/,
      ''
    );
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const prompt = `Carefully examine this image of a ${levelLabel} student's classroom paper (Quiz, In-Class Activity, Homework Worksheet, Problem Set, or Lab Exercise).

Extract:
1. "subject": The academic subject (e.g., Mathematics, Physics, Chemistry, Biology, English, History, Computer Science).
2. "topic": The specific chapter or topic.
3. "activityType": Exactly one of "Quiz", "Activity / Worksheet", "Homework", "Lab Exercise", "Exam".
4. "score": Numerical points earned (look for teacher markings or count correct answers; estimate if ungraded).
5. "total": Total possible points (default to 10 if not shown).
6. "detectedTitle": The title or heading printed on the paper.
7. "missedConcepts": 1-3 specific questions or concepts where points were lost.
8. "feedback": Constructive 1-2 sentence advice written for a ${levelLabel} student.`;

    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: GEMINI_MODEL,
        system_instruction:
          'You are Acadastra AI, an expert teacher and curriculum assessor. Always return valid JSON matching the requested schema.',
        input: [
          {
            type: 'image',
            mime_type: mimeType || 'image/jpeg',
            data: cleanBase64,
          },
          {
            type: 'text',
            text: prompt,
          },
        ],
        generation_config: { thinking_level: 'minimal' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              subject: { type: 'string' },
              topic: { type: 'string' },
              activityType: {
                type: 'string',
                enum: [
                  'Quiz',
                  'Activity / Worksheet',
                  'Homework',
                  'Lab Exercise',
                  'Exam',
                ],
              },
              score: { type: 'number' },
              total: { type: 'number' },
              detectedTitle: { type: 'string' },
              missedConcepts: { type: 'array', items: { type: 'string' } },
              feedback: { type: 'string' },
            },
            required: [
              'subject',
              'topic',
              'activityType',
              'score',
              'total',
              'detectedTitle',
              'missedConcepts',
              'feedback',
            ],
          },
        },
        store: false,
      })
    );

    const text = interaction.output_text?.trim() || '{}';
    const parsed = JSON.parse(text);
    if (!parsed?.subject || !parsed?.topic) {
      return res.status(502).json({
        error: 'Gemini could not read the paper clearly. Try a sharper photo.',
      });
    }
    return res.status(200).json(parsed);
  } catch (err) {
    console.error('Gemini activity scan error:', err);
    const { status, message } = formatError(err);
    return res.status(status).json({ error: message });
  }
}

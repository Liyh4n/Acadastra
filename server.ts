import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';
import dotenv from 'dotenv';
import { analyzeScore, analyzeHistory } from './src/analysis.ts';
import type { ScoreEntry, ChecklistItem } from './src/types.ts';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const DATA_FILE = path.join(__dirname, 'scores.json');
const CHECKLIST_FILE = path.join(__dirname, 'checklist.json');

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint for Cloud Run and monitoring probes
app.get('/health', (_req, res) => {
  res.status(200).send('OK');
});

// 15 Hackathon Team Deliverables updated for Multimodal Activity Scanner & Gemini AI
const INITIAL_CHECKLIST: ChecklistItem[] = [
  // UI/UX Designer
  {
    id: 'chk-1',
    role: 'UI/UX Designer',
    task: 'Design accessible academic color scheme & visual tokens',
    completed: true,
    deliverable: 'Tailwind tokens with high-contrast semantics',
  },
  {
    id: 'chk-2',
    role: 'UI/UX Designer',
    task: 'Create responsive camera scanner & image preview layout',
    completed: true,
    deliverable: 'Scanner dropzone, preview badges & diagnostic card',
  },
  {
    id: 'chk-3',
    role: 'UI/UX Designer',
    task: 'Design interactive AI Study Guide & Practice Test modals',
    completed: true,
    deliverable: 'GeminiStudyModal & AuthModal dialog flows',
  },

  // Frontend Developer
  {
    id: 'chk-4',
    role: 'Frontend Developer',
    task: 'Build client-side camera capture & base64 image pipeline',
    completed: true,
    deliverable: 'File input handler with mobile environment capture',
  },
  {
    id: 'chk-5',
    role: 'Frontend Developer',
    task: 'Auto-populate score form & error pattern badges from scan',
    completed: true,
    deliverable: 'Form state synchronization & auto-fill hooks',
  },
  {
    id: 'chk-6',
    role: 'Frontend Developer',
    task: 'Connect real-time Firestore sync and Auth state listeners',
    completed: true,
    deliverable: 'onSnapshot() & onAuthStateChanged() integration',
  },

  // Backend Developer
  {
    id: 'chk-7',
    role: 'Backend Developer',
    task: 'Build POST /api/ai/scan-activity multimodal vision endpoint',
    completed: true,
    deliverable: 'Express image proxy with 10MB payload support',
  },
  {
    id: 'chk-8',
    role: 'Backend Developer',
    task: 'Implement Firestore security rules & dual-port Cloud Run listener',
    completed: true,
    deliverable: 'firestore.rules deployment & server.ts 3000/8080 handler',
  },
  {
    id: 'chk-9',
    role: 'Backend Developer',
    task: 'Deploy AI timeout resiliency with instant sample judge demos',
    completed: true,
    deliverable: 'generateWithTimeout() & instant mock payloads',
  },

  // Researcher / AI Designer
  {
    id: 'chk-10',
    role: 'Researcher / AI Designer',
    task: 'Engineer Gemini 3.8 Flash Vision prompt for OCR & rubric extraction',
    completed: true,
    deliverable: 'Multimodal vision schema detecting subject, score & errors',
  },
  {
    id: 'chk-11',
    role: 'Researcher / AI Designer',
    task: 'Develop 3-tier pedagogical drill framework with real equations',
    completed: true,
    deliverable: 'curatedContent.ts with foundational, intermediate & challenge tiers',
  },
  {
    id: 'chk-12',
    role: 'Researcher / AI Designer',
    task: 'Formulate mastery thresholds (<60%, 60-79%, >=80%) and trend vectors',
    completed: true,
    deliverable: 'analysis.ts mathematical evaluation engine',
  },

  // Diagram Creator
  {
    id: 'chk-13',
    role: 'Diagram Creator',
    task: 'Map multimodal image scanning & Gemini vision sequence flow',
    completed: true,
    deliverable: 'Camera-to-Cloud Run data pipeline flowchart',
  },
  {
    id: 'chk-14',
    role: 'Diagram Creator',
    task: 'Design full-stack system architecture diagram (Web, Express, Firestore, AI)',
    completed: true,
    deliverable: 'System block diagram & component topology',
  },
  {
    id: 'chk-15',
    role: 'Diagram Creator',
    task: 'Build responsive SVG Performance Trend Chart with benchmark lines',
    completed: true,
    deliverable: 'Interactive SVG chart with 60% & 80% threshold guides',
  },
];

function readScores(): ScoreEntry[] {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Error reading scores:', error);
    return [];
  }
}

function saveScores(scores: ScoreEntry[]): void {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(scores, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing scores:', error);
  }
}

function readChecklist(): ChecklistItem[] {
  try {
    if (!fs.existsSync(CHECKLIST_FILE)) {
      fs.writeFileSync(
        CHECKLIST_FILE,
        JSON.stringify(INITIAL_CHECKLIST, null, 2),
        'utf-8'
      );
      return INITIAL_CHECKLIST;
    }
    const raw = fs.readFileSync(CHECKLIST_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return INITIAL_CHECKLIST;
  }
}

function saveChecklist(items: ChecklistItem[]): void {
  try {
    fs.writeFileSync(CHECKLIST_FILE, JSON.stringify(items, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error saving checklist:', error);
  }
}

// REST API Endpoints

// 1. GET /api/scores
app.get('/api/scores', (_req, res) => {
  try {
    const scores = readScores();
    res.json(scores);
  } catch {
    res.status(500).json({ error: 'Could not load scores.' });
  }
});

// 2. POST /api/scores
app.post('/api/scores', (req, res) => {
  try {
    const { subject, topic, score, total } = req.body;

    if (
      typeof subject !== 'string' ||
      typeof topic !== 'string' ||
      !subject.trim() ||
      !topic.trim() ||
      subject.trim().length > 100 ||
      topic.trim().length > 100
    ) {
      return res.status(400).json({
        error: 'Enter a valid subject and topic (max 100 characters).',
      });
    }

    const numScore = Number(score);
    const numTotal = Number(total);

    if (
      !Number.isInteger(numScore) ||
      !Number.isInteger(numTotal) ||
      numTotal <= 0 ||
      numScore < 0 ||
      numScore > numTotal
    ) {
      return res.status(400).json({
        error: 'Please enter a valid integer score and positive total items.',
      });
    }

    const result = analyzeScore(numScore, numTotal);

    const entry: ScoreEntry = {
      id: randomUUID(),
      subject: subject.trim(),
      topic: topic.trim(),
      score: numScore,
      total: numTotal,
      percentage: result.percentage,
      date: new Date().toISOString(),
    };

    const scores = readScores();
    scores.push(entry);
    saveScores(scores);

    res.status(201).json({
      entry,
      result,
      history: analyzeHistory(scores),
      scores,
    });
  } catch (error: any) {
    console.error('Save error:', error);
    res.status(400).json({
      error: error.message || 'Could not save the practice score.',
    });
  }
});

// 3. DELETE /api/scores/:id
app.delete('/api/scores/:id', (req, res) => {
  try {
    const { id } = req.params;
    let scores = readScores();
    const initialLen = scores.length;
    scores = scores.filter((item) => item.id !== id);

    if (scores.length === initialLen) {
      return res.status(404).json({ error: 'Record not found.' });
    }

    saveScores(scores);
    res.json({
      message: 'Record removed successfully.',
      scores,
      history: analyzeHistory(scores),
    });
  } catch {
    res.status(500).json({ error: 'Could not delete score record.' });
  }
});

// 4. POST /api/scores/seed
app.post('/api/scores/seed', (_req, res) => {
  try {
    const seed: ScoreEntry[] = [
      {
        id: randomUUID(),
        subject: 'Mathematics',
        topic: 'Polynomial Equations',
        score: 5,
        total: 10,
        percentage: 50,
        date: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
      {
        id: randomUUID(),
        subject: 'Mathematics',
        topic: 'Polynomial Equations',
        score: 7,
        total: 10,
        percentage: 70,
        date: new Date(Date.now() - 86400000 * 1).toISOString(),
      },
      {
        id: randomUUID(),
        subject: 'Mathematics',
        topic: 'Polynomial Equations',
        score: 9,
        total: 10,
        percentage: 90,
        date: new Date().toISOString(),
      },
      {
        id: randomUUID(),
        subject: 'Physics',
        topic: 'Kinematics',
        score: 9,
        total: 10,
        percentage: 90,
        date: new Date(Date.now() - 86400000 * 1.5).toISOString(),
      },
      {
        id: randomUUID(),
        subject: 'Physics',
        topic: 'Kinematics',
        score: 6,
        total: 10,
        percentage: 60,
        date: new Date().toISOString(),
      },
      {
        id: randomUUID(),
        subject: 'Chemistry',
        topic: 'Organic Reactions',
        score: 4,
        total: 10,
        percentage: 40,
        date: new Date().toISOString(),
      },
    ];
    saveScores(seed);
    res.json({
      message: 'Sample demo scores reloaded.',
      scores: seed,
      history: analyzeHistory(seed),
    });
  } catch {
    res.status(500).json({ error: 'Could not reset demo scores.' });
  }
});

// 5. POST /api/scores/clear
app.post('/api/scores/clear', (_req, res) => {
  try {
    saveScores([]);
    res.json({
      message: 'All scores cleared.',
      scores: [],
      history: [],
    });
  } catch {
    res.status(500).json({ error: 'Could not clear scores.' });
  }
});

// 6. GET /api/analysis
app.get('/api/analysis', (_req, res) => {
  try {
    const scores = readScores();
    res.json({
      history: analyzeHistory(scores),
      scores,
    });
  } catch {
    res.status(500).json({
      error: 'Could not analyze academic progress.',
    });
  }
});

// 7. GET /api/checklist
app.get('/api/checklist', (_req, res) => {
  res.json(readChecklist());
});

// 8. POST /api/checklist/toggle
app.post('/api/checklist/toggle', (req, res) => {
  try {
    const { id } = req.body;
    const items = readChecklist();
    const target = items.find((item) => item.id === id);
    if (target) {
      target.completed = !target.completed;
      saveChecklist(items);
    }
    res.json(items);
  } catch {
    res.status(500).json({ error: 'Could not toggle checklist item.' });
  }
});

// Shared singleton Gemini client and model configuration
const GEMINI_MODEL = 'gemini-3.5-flash-lite';
let cachedGeminiClient: GoogleGenAI | null = null;
let cachedGeminiKey: string | null = null;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!cachedGeminiClient || cachedGeminiKey !== apiKey) {
    cachedGeminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    cachedGeminiKey = apiKey;
  }
  return cachedGeminiClient;
}

function formatGeminiError(err: any): { status: number; message: string } {
  const rawStatus = Number(err?.status || err?.statusCode || 0);
  const rawMessage = String(err?.message || 'AI generation failed.');
  if (rawStatus === 400 || rawStatus === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(rawMessage)) {
    return {
      status: rawStatus || 403,
      message: 'The Gemini API key appears invalid or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.',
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

// Helper with single automatic retry to smooth out occasional Gemini latency spikes
async function generateWithTimeout<T>(
  task: (() => Promise<T>) | Promise<T>,
  timeoutMs = 20000
): Promise<T> {
  const runOnce = async (ms: number): Promise<T> => {
    let timer: NodeJS.Timeout;
    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('AI generation timed out')), ms);
    });
    try {
      const p = typeof task === 'function' ? task() : task;
      return await Promise.race([p, timeoutPromise]);
    } finally {
      clearTimeout(timer!);
    }
  };

  if (typeof task !== 'function') {
    return runOnce(timeoutMs);
  }

  try {
    return await runOnce(Math.min(timeoutMs, 18000));
  } catch (err: any) {
    const status = Number(err?.status || err?.statusCode || 0);
    const msg = String(err?.message || '');
    const retryable =
      /timed out|ECONNRESET|ETIMEDOUT|fetch failed/i.test(msg) ||
      status === 429 ||
      status >= 500;
    if (!retryable) throw err;
    await new Promise((r) => setTimeout(r, 400));
    return runOnce(25000);
  }
}

// 9. POST /api/ai-drill (Targeted 3-part quick practice drill for ANY subject & topic)
app.post('/api/ai-drill', async (req, res) => {
  const { subject, topic, priority, educationLevel } = req.body;
  const levelLabel = typeof educationLevel === 'string' && educationLevel.trim() ? educationLevel.trim() : 'Grade 10';

  if (!subject || !topic) {
    return res.status(400).json({ error: 'Subject and topic are required.' });
  }

  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
  }

  try {
    const prompt = `Generate an authentic 3-question practice drill calibrated specifically for a ${levelLabel} student studying:
Subject: "${subject}"
Topic: "${topic}"
Current Urgency Priority: "${priority || 'Medium'}".
Student Level: "${levelLabel}".

Instructions:
- Match vocabulary, concepts, depth, and difficulty strictly to a ${levelLabel} learner.
- Tailor the format to fit the subject naturally (real calculations/equations for STEM; passages, grammar, or literary analysis for English/languages; source/event analysis for history/social studies; code/logic problems for computer science; real-world scenarios for business/arts/general subjects).
- Generate real, solvable questions (no generic meta-advice).
- Question 1 (Foundational): Core idea at a comfortable ${levelLabel} starting level.
- Question 2 (Intermediate): Multi-step or applied question appropriate for ${levelLabel} quizzes.
- Question 3 (Challenge): Higher-order question pushing a ${levelLabel} student toward mastery.`;

    const interaction = await generateWithTimeout(
      () =>
        ai.interactions.create({
        model: GEMINI_MODEL,
        system_instruction: 'You are Acadastra AI, a clear, accurate tutor covering every school and college subject. Always return valid JSON matching the requested schema.',
        input: prompt,
        generation_config: { thinking_level: 'minimal' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                question: { type: 'string' },
                hint: { type: 'string' },
                solution: { type: 'string' },
                difficulty: { type: 'string', enum: ['Foundational', 'Intermediate', 'Challenge'] },
              },
              required: ['question', 'hint', 'solution', 'difficulty'],
            },
          },
        },
        store: false,
      }),
      45000
    );

    const text = interaction.output_text?.trim() || '[]';
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return res.status(502).json({ error: 'Gemini returned an empty drill response. Please try again.' });
    }
    return res.json({ drills: parsed });
  } catch (err) {
    console.error('Gemini quick drill generation error:', err);
    const { status, message } = formatGeminiError(err);
    return res.status(status).json({ error: message });
  }
});

// 10. POST /api/ai/generate-study-guide (Comprehensive academic guide for ANY subject & topic)
app.post('/api/ai/generate-study-guide', async (req, res) => {
  const { subject, topic, currentStatus, currentAverage, educationLevel } = req.body;
  const levelLabel = typeof educationLevel === 'string' && educationLevel.trim() ? educationLevel.trim() : 'Grade 10';

  if (!subject || !topic) {
    return res.status(400).json({ error: 'Subject and topic are required.' });
  }

  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
  }

  try {
    const prompt = `Create a clear, high-impact Student Study Guide tailored specifically for a ${levelLabel} student:
Subject: "${subject}"
Topic: "${topic}"
Student Level: "${levelLabel}"
Student Current Status: "${currentStatus || 'Needs Review'}" (${currentAverage ? currentAverage + '%' : 'untested'}).

Instructions:
- Match reading level, explanation depth, worked example complexity, and key concepts strictly to a ${levelLabel} student.
- Adapt naturally to the subject: formulas and worked math for STEM; grammar rules, literary devices, passages, timelines, or concrete examples for humanities, languages, arts, and social studies.
- In "workedExample", provide a real, solvable example with step-by-step walkthrough tailored to ${levelLabel}.
- In "keyFormulas", list 3-5 essential rules, formulas, frameworks, or key facts relevant to ${topic} at the ${levelLabel} level.`;

    const interaction = await generateWithTimeout(
      () =>
        ai.interactions.create({
        model: GEMINI_MODEL,
        system_instruction: 'You are Acadastra AI, an expert tutor covering every academic subject. Always return valid JSON matching the requested schema.',
        input: prompt,
        generation_config: { thinking_level: 'minimal' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              overview: { type: 'string' },
              corePrinciples: { type: 'array', items: { type: 'string' } },
              workedExample: {
                type: 'object',
                properties: {
                  problem: { type: 'string' },
                  steps: { type: 'array', items: { type: 'string' } },
                  answer: { type: 'string' },
                },
                required: ['problem', 'steps', 'answer'],
              },
              pitfalls: { type: 'array', items: { type: 'string' } },
              keyFormulas: { type: 'array', items: { type: 'string' } },
              examTip: { type: 'string' },
            },
            required: ['title', 'overview', 'corePrinciples', 'workedExample', 'pitfalls', 'keyFormulas', 'examTip'],
          },
        },
        store: false,
      }),
      45000
    );

    const text = interaction.output_text?.trim() || '{}';
    const parsed = JSON.parse(text);
    if (!parsed?.title || !parsed?.overview) {
      return res.status(502).json({ error: 'Gemini returned an incomplete study guide. Please try again.' });
    }
    return res.json({ guide: parsed });
  } catch (err) {
    console.error('Gemini study guide generation error:', err);
    const { status, message } = formatGeminiError(err);
    return res.status(status).json({ error: message });
  }
});

// 11. POST /api/ai/generate-practice-test (Interactive test for ANY subject & topic)
app.post('/api/ai/generate-practice-test', async (req, res) => {
  const { subject, topic, questionCount = 4, difficulty = 'Intermediate', educationLevel } = req.body;
  const levelLabel = typeof educationLevel === 'string' && educationLevel.trim() ? educationLevel.trim() : 'Grade 10';
  const count = Math.min(Math.max(Number(questionCount) || 4, 1), 10);

  if (!subject || !topic) {
    return res.status(400).json({ error: 'Subject and topic are required.' });
  }

  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
  }

  try {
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

    const interaction = await generateWithTimeout(
      () =>
        ai.interactions.create({
        model: GEMINI_MODEL,
        system_instruction: 'You are Acadastra AI, an adaptive assessment specialist covering every school and college subject. Always return valid JSON matching the requested schema.',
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
                  required: ['id', 'question', 'options', 'correctIndex', 'hint', 'explanation'],
                },
              },
            },
            required: ['title', 'difficulty', 'questions'],
          },
        },
        store: false,
      }),
      45000
    );

    const text = interaction.output_text?.trim() || '{}';
    const parsed = JSON.parse(text);
    if (!parsed || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
      return res.status(502).json({ error: 'Gemini returned an empty quiz. Please try again.' });
    }
    return res.json({ test: parsed });
  } catch (err) {
    console.error('Gemini practice test generation error:', err);
    const { status, message } = formatGeminiError(err);
    return res.status(status).json({ error: message });
  }
});

// 12. POST /api/ai/scan-activity (Multimodal assessment of classroom quiz, worksheet, activity, or lab)
app.post('/api/ai/scan-activity', async (req, res) => {
  const { imageBase64, mimeType = 'image/jpeg', sampleType, educationLevel } = req.body;
  const levelLabel = typeof educationLevel === 'string' && educationLevel.trim() ? educationLevel.trim() : 'Grade 10';

  // Instant sample demos when user explicitly clicks a sample button
  if (sampleType === 'math-quiz') {
    return res.json({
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
      feedback: 'Solid conceptual grasp of quadratic roots; recommend reviewing negative sign distribution and discriminant verification.',
    });
  }

  if (sampleType === 'physics-lab') {
    return res.json({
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
      feedback: 'Good experimental data collection; focus on double-checking kinematics formula selection based on known variables.',
    });
  }

  if (sampleType === 'chem-worksheet') {
    return res.json({
      subject: 'Chemistry',
      topic: 'Organic Reactions',
      activityType: 'Homework Worksheet',
      score: 8,
      total: 10,
      detectedTitle: 'Stoichiometry & Reaction Balancing Problem Set',
      missedConcepts: [
        'Item 3: Molar mass calculation missed the subscript for oxygen (O₂ vs O)',
      ],
      feedback: 'Excellent stoichiometric ratios; be mindful of diatomic gas molar mass calculations.',
    });
  }

  if (!imageBase64) {
    return res.status(400).json({ error: 'Image data is required for scanning.' });
  }

  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
  }

  try {
    const cleanBase64 = String(imageBase64).replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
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

    const interaction = await generateWithTimeout(
      () =>
        ai.interactions.create({
        model: GEMINI_MODEL,
        system_instruction: 'You are Acadastra AI, an expert teacher and curriculum assessor. Always return valid JSON matching the requested schema.',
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
                enum: ['Quiz', 'Activity / Worksheet', 'Homework', 'Lab Exercise', 'Exam'],
              },
              score: { type: 'number' },
              total: { type: 'number' },
              detectedTitle: { type: 'string' },
              missedConcepts: { type: 'array', items: { type: 'string' } },
              feedback: { type: 'string' },
            },
            required: ['subject', 'topic', 'activityType', 'score', 'total', 'detectedTitle', 'missedConcepts', 'feedback'],
          },
        },
        store: false,
      }),
      45000
    );

    const text = interaction.output_text?.trim() || '{}';
    const parsed = JSON.parse(text);
    if (!parsed?.subject || !parsed?.topic) {
      return res.status(502).json({ error: 'Gemini could not read the paper clearly. Try a sharper photo.' });
    }
    return res.json(parsed);
  } catch (err) {
    console.error('Gemini activity scan error:', err);
    const { status, message } = formatGeminiError(err);
    return res.status(status).json({ error: message });
  }
});

if (!process.env.VERCEL) {
  // Static asset serving and SPA routing
  const distPath = path.join(__dirname, 'dist');
  const indexHtmlPath = path.join(distPath, 'index.html');
  const isDev =
    process.env.npm_lifecycle_event === 'dev' ||
    (process.env.NODE_ENV === 'development' && !fs.existsSync(indexHtmlPath));

  if (!isDev && fs.existsSync(indexHtmlPath)) {
    // Synchronous static file serving for production Cloud Run deployment
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(indexHtmlPath);
    });
  } else if (isDev) {
    // Mount Vite middleware asynchronously in development
    import('vite')
      .then(({ createServer }) => {
        return createServer({
          server: { middlewareMode: true },
          appType: 'spa',
        });
      })
      .then((vite) => {
        app.use(vite.middlewares);
      })
      .catch((err) => {
        console.warn('Vite dev middleware could not be loaded:', err);
        if (fs.existsSync(indexHtmlPath)) {
          app.use(express.static(distPath));
          app.get('*', (_req, res) => res.sendFile(indexHtmlPath));
        }
      });
  } else {
    // Graceful fallback if dist is building
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
    }
    app.get('*', (_req, res) => {
      if (fs.existsSync(indexHtmlPath)) {
        res.sendFile(indexHtmlPath);
      } else {
        res.send(
          '<!DOCTYPE html><html><head><title>Acadastra</title></head><body><div id="root">Acadastra is loading...</div></body></html>'
        );
      }
    });
  }

  // Start listening immediately on 0.0.0.0:PORT (default 3000 as configured by Cloud Run)
  const PORT = Number(process.env.PORT) || 3000;

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Acadastra server successfully listening on 0.0.0.0:${PORT}`);
  });

  server.on('error', (err: any) => {
    console.error(`Server error on port ${PORT}:`, err);
  });
}

export default app;

// server.ts
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";
import dotenv from "dotenv";

// src/analysis.ts
function analyzeScore(score, total) {
  if (typeof score !== "number" || typeof total !== "number" || !Number.isFinite(score) || !Number.isFinite(total) || total <= 0 || score < 0 || score > total) {
    throw new Error("Please enter a valid score and total.");
  }
  const percentage = Math.round(score / total * 100);
  let status;
  let priority;
  let activity;
  if (percentage < 60) {
    status = "Needs Review";
    priority = "High";
    activity = "Review your lesson, study worked examples, and answer five guided practice questions.";
  } else if (percentage < 80) {
    status = "Making Progress";
    priority = "Medium";
    activity = "Practice similar questions and review the mistakes from your last attempt.";
  } else {
    status = "Good Progress";
    priority = "Maintenance";
    activity = "Try challenging questions and schedule a short review to maintain your progress.";
  }
  return {
    percentage,
    status,
    priority,
    activity
  };
}
function analyzeHistory(scores) {
  const groups = {};
  for (const entry of scores) {
    const key = entry.subject.trim().toLowerCase() + "|" + entry.topic.trim().toLowerCase();
    if (!groups[key]) {
      groups[key] = {
        subject: entry.subject.trim(),
        topic: entry.topic.trim(),
        attempts: []
      };
    }
    groups[key].attempts.push(entry);
  }
  return Object.values(groups).map((group) => {
    const attempts = group.attempts;
    const latest = attempts[attempts.length - 1];
    const average = Math.round(
      attempts.reduce((sum, item) => sum + item.percentage, 0) / attempts.length
    );
    let trend = "First attempt";
    if (attempts.length >= 2) {
      const previous = attempts[attempts.length - 2];
      if (latest.percentage > previous.percentage) {
        trend = "Improving";
      } else if (latest.percentage < previous.percentage) {
        trend = "Declining";
      } else {
        trend = "Steady";
      }
    }
    const singleResult = analyzeScore(latest.score, latest.total);
    return {
      subject: group.subject,
      topic: group.topic,
      average,
      latest: latest.percentage,
      trend,
      attemptCount: attempts.length,
      attempts,
      ...singleResult
    };
  });
}

// server.ts
import { GoogleGenAI } from "@google/genai";
dotenv.config();
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var app = express();
var DATA_FILE = path.join(__dirname, "scores.json");
var CHECKLIST_FILE = path.join(__dirname, "checklist.json");
app.use(express.json({ limit: "50kb" }));
app.get("/health", (_req, res) => {
  res.status(200).send("OK");
});
var INITIAL_CHECKLIST = [
  {
    id: "chk-1",
    role: "UI/UX Designer",
    task: "Finalize academic color scheme & CSS tokens",
    completed: true,
    deliverable: "style.css & component theme tokens"
  },
  {
    id: "chk-2",
    role: "UI/UX Designer",
    task: "Review mobile responsive layout & card grid",
    completed: true,
    deliverable: "Responsive flex/grid rules"
  },
  {
    id: "chk-3",
    role: "Frontend Developer",
    task: "Build interactive student dashboard view",
    completed: true,
    deliverable: "Overview cards & form layout"
  },
  {
    id: "chk-4",
    role: "Frontend Developer",
    task: "Connect score entry form & progress trend chart",
    completed: true,
    deliverable: "Live interactive chart & API hooks"
  },
  {
    id: "chk-5",
    role: "Backend Developer",
    task: "Set up Express API & JSON persistence",
    completed: true,
    deliverable: "server.ts with /api/scores endpoints"
  },
  {
    id: "chk-6",
    role: "Backend Developer",
    task: "Implement input validation & error boundaries",
    completed: true,
    deliverable: "Score boundaries & character limits"
  },
  {
    id: "chk-7",
    role: "Researcher / AI Designer",
    task: "Test explainable score evaluation rules (<60, 60-79, >=80)",
    completed: true,
    deliverable: "analysis.ts analyzeScore logic"
  },
  {
    id: "chk-8",
    role: "Researcher / AI Designer",
    task: "Check historical topic trends & priority ranking",
    completed: true,
    deliverable: "analyzeHistory with multi-attempt comparison"
  },
  {
    id: "chk-9",
    role: "Diagram Creator",
    task: "Finalize end-to-end system architecture diagram",
    completed: true,
    deliverable: "Interactive SVG / Mermaid architecture map"
  },
  {
    id: "chk-10",
    role: "Diagram Creator",
    task: "Document data flow & program execution flowchart",
    completed: true,
    deliverable: "Interactive step-by-step flowchart simulator"
  }
];
function readScores() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (error) {
    console.error("Error reading scores:", error);
    return [];
  }
}
function saveScores(scores) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(scores, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing scores:", error);
  }
}
function readChecklist() {
  try {
    if (!fs.existsSync(CHECKLIST_FILE)) {
      fs.writeFileSync(
        CHECKLIST_FILE,
        JSON.stringify(INITIAL_CHECKLIST, null, 2),
        "utf-8"
      );
      return INITIAL_CHECKLIST;
    }
    const raw = fs.readFileSync(CHECKLIST_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return INITIAL_CHECKLIST;
  }
}
function saveChecklist(items) {
  try {
    fs.writeFileSync(CHECKLIST_FILE, JSON.stringify(items, null, 2), "utf-8");
  } catch (error) {
    console.error("Error saving checklist:", error);
  }
}
app.get("/api/scores", (_req, res) => {
  try {
    const scores = readScores();
    res.json(scores);
  } catch {
    res.status(500).json({ error: "Could not load scores." });
  }
});
app.post("/api/scores", (req, res) => {
  try {
    const { subject, topic, score, total } = req.body;
    if (typeof subject !== "string" || typeof topic !== "string" || !subject.trim() || !topic.trim() || subject.trim().length > 100 || topic.trim().length > 100) {
      return res.status(400).json({
        error: "Enter a valid subject and topic (max 100 characters)."
      });
    }
    const numScore = Number(score);
    const numTotal = Number(total);
    if (!Number.isInteger(numScore) || !Number.isInteger(numTotal) || numTotal <= 0 || numScore < 0 || numScore > numTotal) {
      return res.status(400).json({
        error: "Please enter a valid integer score and positive total items."
      });
    }
    const result = analyzeScore(numScore, numTotal);
    const entry = {
      id: randomUUID(),
      subject: subject.trim(),
      topic: topic.trim(),
      score: numScore,
      total: numTotal,
      percentage: result.percentage,
      date: (/* @__PURE__ */ new Date()).toISOString()
    };
    const scores = readScores();
    scores.push(entry);
    saveScores(scores);
    res.status(201).json({
      entry,
      result,
      history: analyzeHistory(scores),
      scores
    });
  } catch (error) {
    console.error("Save error:", error);
    res.status(400).json({
      error: error.message || "Could not save the practice score."
    });
  }
});
app.delete("/api/scores/:id", (req, res) => {
  try {
    const { id } = req.params;
    let scores = readScores();
    const initialLen = scores.length;
    scores = scores.filter((item) => item.id !== id);
    if (scores.length === initialLen) {
      return res.status(404).json({ error: "Record not found." });
    }
    saveScores(scores);
    res.json({
      message: "Record removed successfully.",
      scores,
      history: analyzeHistory(scores)
    });
  } catch {
    res.status(500).json({ error: "Could not delete score record." });
  }
});
app.post("/api/scores/seed", (_req, res) => {
  try {
    const seed = [
      {
        id: randomUUID(),
        subject: "Mathematics",
        topic: "Polynomial Equations",
        score: 5,
        total: 10,
        percentage: 50,
        date: new Date(Date.now() - 864e5 * 2).toISOString()
      },
      {
        id: randomUUID(),
        subject: "Mathematics",
        topic: "Polynomial Equations",
        score: 7,
        total: 10,
        percentage: 70,
        date: new Date(Date.now() - 864e5 * 1).toISOString()
      },
      {
        id: randomUUID(),
        subject: "Mathematics",
        topic: "Polynomial Equations",
        score: 9,
        total: 10,
        percentage: 90,
        date: (/* @__PURE__ */ new Date()).toISOString()
      },
      {
        id: randomUUID(),
        subject: "Physics",
        topic: "Kinematics",
        score: 9,
        total: 10,
        percentage: 90,
        date: new Date(Date.now() - 864e5 * 1.5).toISOString()
      },
      {
        id: randomUUID(),
        subject: "Physics",
        topic: "Kinematics",
        score: 6,
        total: 10,
        percentage: 60,
        date: (/* @__PURE__ */ new Date()).toISOString()
      },
      {
        id: randomUUID(),
        subject: "Chemistry",
        topic: "Organic Reactions",
        score: 4,
        total: 10,
        percentage: 40,
        date: (/* @__PURE__ */ new Date()).toISOString()
      }
    ];
    saveScores(seed);
    res.json({
      message: "Sample demo scores reloaded.",
      scores: seed,
      history: analyzeHistory(seed)
    });
  } catch {
    res.status(500).json({ error: "Could not reset demo scores." });
  }
});
app.post("/api/scores/clear", (_req, res) => {
  try {
    saveScores([]);
    res.json({
      message: "All scores cleared.",
      scores: [],
      history: []
    });
  } catch {
    res.status(500).json({ error: "Could not clear scores." });
  }
});
app.get("/api/analysis", (_req, res) => {
  try {
    const scores = readScores();
    res.json({
      history: analyzeHistory(scores),
      scores
    });
  } catch {
    res.status(500).json({
      error: "Could not analyze academic progress."
    });
  }
});
app.get("/api/checklist", (_req, res) => {
  res.json(readChecklist());
});
app.post("/api/checklist/toggle", (req, res) => {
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
    res.status(500).json({ error: "Could not toggle checklist item." });
  }
});
app.post("/api/ai/generate-study-guide", async (req, res) => {
  const { subject, topic, currentStatus, currentAverage } = req.body;
  if (!subject || !topic) {
    return res.status(400).json({ error: "Subject and topic are required." });
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are Acadastra AI, an expert academic tutor and curriculum strategist.
Create a high-impact, crystal-clear Student Study Guide for:
Subject: "${subject}"
Topic: "${topic}"
Student Current Score/Status: "${currentStatus || "Needs Review"}" (${currentAverage ? currentAverage + "%" : "untested"}).

Return ONLY a valid JSON object (no markdown fences, no backticks, raw JSON only) adhering to this schema:
{
  "title": "Comprehensive Study Guide: ${topic}",
  "overview": "A 2-3 sentence overview explaining why this topic matters and its fundamental intuition.",
  "corePrinciples": ["Principle or concept 1", "Principle or concept 2", "Principle or concept 3"],
  "workedExample": {
    "problem": "Clear realistic test problem prompt",
    "steps": ["Step 1 explanation", "Step 2 explanation", "Step 3 final calculation"],
    "answer": "Final verified answer with units"
  },
  "pitfalls": ["Common mistake 1 and how to avoid it", "Common mistake 2 and how to avoid it"],
  "keyFormulas": ["Formula or rule 1", "Formula or rule 2"],
  "examTip": "High-yield test-taking advice for this specific topic"
}`;
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt
      });
      const text = response.text?.trim() || "";
      const cleanJson = text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
      const parsed = JSON.parse(cleanJson);
      return res.json({ guide: parsed });
    } catch (err) {
      console.warn("Gemini study guide generation failed, using pedagogical fallback:", err);
    }
  }
  const fallbackGuide = {
    title: `Comprehensive Study Guide: ${topic}`,
    overview: `${topic} is a cornerstone concept in ${subject}. Developing systematic mastery here guarantees confidence on cumulative assessments and practical problem-solving.`,
    corePrinciples: [
      `Deconstruct the problem into given givens and required targets before writing equations.`,
      `Verify conservation laws, dimensional consistency, and constraints at every step.`,
      `Structure scratch work sequentially to facilitate quick auditing during exams.`
    ],
    workedExample: {
      problem: `Apply the fundamental theorems of ${topic} to determine the unknown target value when baseline parameters are given.`,
      steps: [
        `Identify and write down given variables and constraints in ${subject}.`,
        `Choose the governing relation for ${topic} that links knowns to the desired output.`,
        `Isolate the target variable algebraically before numerical substitution to prevent rounding drift.`
      ],
      answer: `Final validated result verified against standard boundary conditions.`
    },
    pitfalls: [
      `Rushing numerical calculation without unit cancellation check.`,
      `Misinterpreting reciprocal or sign conventions in intermediate transformations.`
    ],
    keyFormulas: [
      `Fundamental relation: f(x) = standard expression for ${topic}`,
      `Error-check boundary constraint: check limit at bounds 0 and infinity`
    ],
    examTip: `Spend the first 30 seconds of an exam problem categorizing the question type before choosing your solution path.`
  };
  res.json({ guide: fallbackGuide });
});
app.post("/api/ai/generate-practice-test", async (req, res) => {
  const { subject, topic, questionCount = 4, difficulty = "Intermediate" } = req.body;
  if (!subject || !topic) {
    return res.status(400).json({ error: "Subject and topic are required." });
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are Acadastra AI, an adaptive assessment specialist.
Generate an interactive ${questionCount}-question practice quiz for:
Subject: "${subject}"
Topic: "${topic}"
Target Difficulty: "${difficulty}"

Return ONLY a valid JSON object (no markdown fences, no backticks, raw JSON only) adhering to this schema:
{
  "title": "${subject} Practice Quiz: ${topic}",
  "difficulty": "${difficulty}",
  "questions": [
    {
      "id": "q1",
      "question": "Question text here?",
      "options": ["Option A text", "Option B text", "Option C text", "Option D text"],
      "correctIndex": 0,
      "hint": "Helpful conceptual hint",
      "explanation": "Why Option A is correct and why other options fail."
    }
  ]
}`;
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt
      });
      const text = response.text?.trim() || "";
      const cleanJson = text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
      const parsed = JSON.parse(cleanJson);
      return res.json({ test: parsed });
    } catch (err) {
      console.warn("Gemini practice test generation failed, using pedagogical fallback:", err);
    }
  }
  const fallbackTest = {
    title: `${subject} Practice Quiz: ${topic}`,
    difficulty,
    questions: [
      {
        id: "q1",
        question: `When analyzing problems in ${topic}, which of the following is the most critical first step?`,
        options: [
          `State governing assumptions and list known variables with units`,
          `Immediately plug numbers into any memorized equation`,
          `Skip to the answer key without attempting setup`,
          `Assume all variable coefficients are negligible`
        ],
        correctIndex: 0,
        hint: `Think about foundational scientific method and problem setup.`,
        explanation: `Stating governing assumptions and tracking units prevents the vast majority of test calculation errors.`
      },
      {
        id: "q2",
        question: `In ${subject}, how is the behavior of ${topic} evaluated under extreme or boundary conditions?`,
        options: [
          `By testing values as variables approach limits or zero`,
          `Boundary testing is never used in this field`,
          `Only by guessing without formal validation`,
          `By disregarding signs and powers`
        ],
        correctIndex: 0,
        hint: `What happens when you substitute 0 or very large numbers?`,
        explanation: `Limiting-case analysis verifies that formulas do not produce nonsensical infinities or negative values.`
      },
      {
        id: "q3",
        question: `Which common pitfall causes students to lose points in ${topic}?`,
        options: [
          `Algebraic sign errors and failing to convert units into consistent SI/standard format`,
          `Drawing clear diagrams that represent the scenario`,
          `Writing out all intermediate steps clearly`,
          `Checking that answers match physical reality`
        ],
        correctIndex: 0,
        hint: `Look for the error that frequently creeps into multi-step problems.`,
        explanation: `Sign inversions and inconsistent units are the leading causes of arithmetic point deductions on exams.`
      },
      {
        id: "q4",
        question: `To verify that a solution for a ${topic} problem is correct, a student should:`,
        options: [
          `Check dimensional homogeneity and re-solve using an alternate method if possible`,
          `Erase all scratch work and submit the first number computed`,
          `Ignore unit mismatches if the number is close`,
          `Assume any formula found online is unconditionally valid`
        ],
        correctIndex: 0,
        hint: `How do professionals audit calculations?`,
        explanation: `Dimensional homogeneity ensures the equation is physically meaningful, and back-substitution validates precision.`
      }
    ]
  };
  res.json({ test: fallbackTest });
});
var distPath = path.join(__dirname, "dist");
var indexHtmlPath = path.join(distPath, "index.html");
var isDev = process.env.npm_lifecycle_event === "dev" || process.env.NODE_ENV === "development" && !fs.existsSync(indexHtmlPath);
if (!isDev && fs.existsSync(indexHtmlPath)) {
  app.use(express.static(distPath));
  app.get("*", (_req, res) => {
    res.sendFile(indexHtmlPath);
  });
} else if (isDev) {
  import("vite").then(({ createServer }) => {
    return createServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
  }).then((vite) => {
    app.use(vite.middlewares);
  }).catch((err) => {
    console.warn("Vite dev middleware could not be loaded:", err);
    if (fs.existsSync(indexHtmlPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => res.sendFile(indexHtmlPath));
    }
  });
} else {
  if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
  }
  app.get("*", (_req, res) => {
    if (fs.existsSync(indexHtmlPath)) {
      res.sendFile(indexHtmlPath);
    } else {
      res.send(
        '<!DOCTYPE html><html><head><title>Acadastra</title></head><body><div id="root">Acadastra is loading...</div></body></html>'
      );
    }
  });
}
var PORT = Number(process.env.PORT) || 3e3;
var server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`Acadastra server successfully listening on 0.0.0.0:${PORT}`);
});
server.on("error", (err) => {
  console.error(`Server error on port ${PORT}:`, err);
});

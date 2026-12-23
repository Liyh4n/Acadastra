import React, { useState, useEffect } from 'react';
import { ChecklistItem } from '../types.ts';

interface HackathonRolesHubProps {
  onOpenGeminiModal?: () => void;
}

interface RoleData {
  id: string;
  tabLabel: string;
  title: string;
  memberName?: string;
  icon: string;
  primaryFiles: string[];
  sections: {
    heading: string;
    items: string[];
  }[];
}

const ROLES_SPEC: RoleData[] = [
  {
    id: 'backend',
    tabLabel: '⚙️ BACKEND',
    title: 'BACKEND ENGINEERING',
    icon: '⚙️',
    primaryFiles: ['server.ts', 'firebase-applet-config.json', 'firestore.rules', 'scores.json'],
    sections: [
      {
        heading: 'Server Runtime',
        items: [
          'Built on Node.js (v22) and Express.',
          'Configured with dual-port listening (PORT 3000 locally and Cloud Run environment ports) for zero-downtime deployment.',
          'Supports up to 10MB JSON payloads for seamless base64 camera image uploads.',
        ],
      },
      {
        heading: 'REST API Endpoints',
        items: [
          'GET /api/analysis: Retrieves historical test scores and passes them through the pedagogical analysis engine.',
          'POST /api/scores: Handles new score submissions, calculates percentages, and stores records.',
          'POST /api/ai-drill: Generates 3-tier reinforcement practice drills with real mathematical equations.',
          'POST /api/ai/generate-study-guide: Formats structured, exam-aligned study guides via Gemini 3.8 Flash.',
          'POST /api/ai/generate-practice-test: Returns interactive multi-question quizzes with instant grading.',
          'POST /api/ai/scan-activity: Multimodal vision endpoint analyzing photos of classroom quizzes, worksheets, problem sets, and lab exercises.',
        ],
      },
      {
        heading: 'Database & Auth Integration',
        items: [
          'Connects directly to Google Cloud Firestore (ai-studio-acadastra-31c12588-def9-45ff-ae7f-9966db4ec9de).',
          'Enforces user isolation via firestore.rules (request.auth.uid == userId) for private data protection.',
          'Features a fallback file-backed store (scores.json) so judges can test guest mode without authentication friction.',
        ],
      },
      {
        heading: 'Resiliency & Timeout Handling',
        items: [
          'Wrapped external AI calls with a 3-second / 6-second generateWithTimeout() Promise.race wrapper to guarantee instant responses during live hackathon demos.',
          'Features instant pre-calibrated sample payloads for Math, Physics, and Chemistry so offline judging never fails.',
        ],
      },
    ],
  },
  {
    id: 'frontend',
    tabLabel: '💻 FRONTEND',
    title: 'FRONTEND ENGINEERING',
    icon: '💻',
    primaryFiles: [
      'src/App.tsx',
      'src/types.ts',
      'src/components/ScoreForm.tsx',
      'src/components/PracticeHistory.tsx',
      'src/components/AuthModal.tsx',
    ],
    sections: [
      {
        heading: 'Framework & State',
        items: [
          'Developed in React 19 with TypeScript and bundled via Vite for fast HMR and sub-second builds.',
          'Centralized reactive state in App.tsx managing authentication, test logs, AI modals, and real-time streams.',
        ],
      },
      {
        heading: 'Real-Time Cloud Synchronization',
        items: [
          'Utilizes Firestore’s onSnapshot() inside useEffect in App.tsx.',
          'When a user logs in, any new score or completed AI quiz instantly syncs across all open tabs and devices without needing a page refresh.',
          'Seamless guest mode fallback ensuring visitors can evaluate the product immediately without login walls.',
        ],
      },
      {
        heading: 'Form & Input Validation',
        items: [
          'ScoreForm.tsx enforces positive point values, validates that earned score does not exceed total possible items, and offers one-click quick-fill topics.',
          'Integrated camera and file picker (<input type="file" capture="environment" />) with client-side FileReader base64 pipeline.',
        ],
      },
      {
        heading: 'Modals & Component Decoupling',
        items: [
          'Modular dialogs (AuthModal.tsx and GeminiStudyModal.tsx) keep the main application tree lightweight and performant.',
          'Interactive quiz taking with instant answer validation, hint reveals, and 1-click progress recording.',
        ],
      },
    ],
  },
  {
    id: 'ui-ux',
    tabLabel: '🎨 UI/UX DESIGN (Dae)',
    title: 'UI/UX DESIGN',
    memberName: 'Dae',
    icon: '🎨',
    primaryFiles: [
      'src/index.css',
      'src/components/Header.tsx',
      'src/components/AcademicOverview.tsx',
    ],
    sections: [
      {
        heading: 'Visual Identity & Color Palette',
        items: [
          'Brand Primary: Royal Blue (#4169e1 / #3457c5) conveying academic focus, trust, and confidence.',
          'Deep Charcoal: #202b45 for high-contrast, accessible typography with zero eye fatigue.',
          'Surface Backgrounds: Soft slate #f5f7fb and cool tinted #edf2ff to create depth without visual clutter.',
          'Status Semantics: Red (#dc2626 / High Priority - Needs Review), Amber (#d97706 / Making Progress), Emerald (#16865c / Good Progress).',
        ],
      },
      {
        heading: 'Information Architecture',
        items: [
          'Top-Level KPI Cards: Summary stats (Average Score %, Total Attempts, Weak Topics) give students immediate clarity in under 5 seconds.',
          'Progressive Disclosure: Detailed answer derivations and hints are hidden behind clickable toggles ("Reveal Solution" / "💡 Hint") so students are not overwhelmed.',
          'Multimodal Scanner Banner: High-visibility gradient banner with camera action button, drag-and-drop dropzone, and error diagnostics callout.',
        ],
      },
      {
        heading: 'Responsive Layout',
        items: [
          'Fluid breakpoints (sm, md, lg) adapt seamlessly from mobile smartphones to widescreen projection displays.',
          'Mobile sticky navigation bar with quick anchors to Overview, Trend, Study Guide, Scanner, and Team Roles.',
        ],
      },
    ],
  },
  {
    id: 'research-ai',
    tabLabel: '🔬 RESEARCH & AI (Zhack)',
    title: 'RESEARCH & PEDAGOGICAL AI DESIGN',
    memberName: 'Zhack',
    icon: '🔬',
    primaryFiles: [
      'src/analysis.ts',
      'src/curatedContent.ts',
      '@google/genai in server.ts',
    ],
    sections: [
      {
        heading: 'Mastery Thresholds Algorithm',
        items: [
          'Evaluates student retention against standard academic mastery tiers:',
          '• Score < 60% ⟹ Needs Review (High Urgency Priority)',
          '• 60% ≤ Score < 80% ⟹ Making Progress (Medium Priority)',
          '• Score ≥ 80% ⟹ Good Progress (Maintenance Priority)',
        ],
      },
      {
        heading: 'Trajectory Trend Engine',
        items: [
          'Tracks historical attempt windows per topic to calculate dynamic trend vectors:',
          '• Improving (↗): Latest attempt score exceeds prior attempt',
          '• Declining (↘): Score dropped below recent average',
          '• Steady (→): Consistent retention across tests',
          '• First attempt (★): Baseline benchmark establishing initial mastery status',
        ],
      },
      {
        heading: 'Pedagogical 3-Tier Drill Methodology',
        items: [
          'Level 1 (Foundational): Tests fundamental formulas and definitions (e.g., v = v₀ + at, Δ = b² - 4ac, molar ratios).',
          'Level 2 (Intermediate): Multi-step calculation with exact numerical substitution, radicals, and unit cancellation.',
          'Level 3 (Challenge): Exam-level mistake-audit problems designed to train students to catch boundary errors and sign inversions before test day.',
        ],
      },
      {
        heading: 'Gemini Prompt Engineering',
        items: [
          'Pinned to Gemini 3.8 Flash with strict JSON schemas ensuring raw, verifiable mathematical equations rather than vague advice.',
          'Multimodal OCR Vision rubric extracting subject, topic, points earned, total points, and specific error patterns from student papers.',
        ],
      },
    ],
  },
  {
    id: 'diagram-architecture',
    tabLabel: '📊 DIAGRAM & DATA FLOW',
    title: 'DIAGRAM & DATA FLOW ARCHITECTURE',
    icon: '📊',
    primaryFiles: [
      'src/components/PerformanceTrendChart.tsx',
      'SVG Visualizations',
    ],
    sections: [
      {
        heading: 'The Performance Trend Chart (PerformanceTrendChart.tsx)',
        items: [
          'Custom Responsive SVG: Dynamically calculates viewBox coordinates based on chronological test dates and percentages.',
          'Target Benchmark Lines: Green dashed reference line at 80% (Mastery Target) and Amber dashed reference line at 60% (Passing Threshold).',
          'Interactive Tooltips: Hovering over any data point reveals the exact score, date, and percentage.',
          'Subject Filter Pills: Allows students to isolate their trajectory in Mathematics, Physics, Chemistry, etc.',
        ],
      },
      {
        heading: 'System Architecture Data Flow Tab',
        items: [
          'See dedicated "System Architecture Data Flow" visualization below mapping camera input to Cloud Run, Gemini 3.8 Flash Vision, and Firestore synchronization.',
        ],
      },
    ],
  },
];

export const HackathonRolesHub: React.FC<HackathonRolesHubProps> = ({ onOpenGeminiModal }) => {
  const [activeTab, setActiveTab] = useState<string>('all');
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadChecklist = async () => {
    try {
      const res = await fetch('/api/checklist');
      if (res.ok) {
        const data = await res.json();
        setChecklist(data);
      }
    } catch (err) {
      console.warn('Could not load checklist:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChecklist();
  }, []);

  const handleToggle = async (id: string) => {
    // Optimistic UI update
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
    );

    try {
      await fetch('/api/checklist/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
    } catch (err) {
      console.error('Failed to toggle item:', err);
      loadChecklist();
    }
  };

  const completedCount = checklist.filter((item) => item.completed).length;
  const totalCount = checklist.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <section id="roles-section" className="bg-white border border-[#e2e7f0] rounded-xl p-6 shadow-xs mb-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#e2e7f0] mb-5 gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#202b45] flex items-center gap-2">
            🏆 Hackathon Team Roles & Architecture Hub
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-[#4169e1]">
              5 Roles Verified
            </span>
          </h2>
          <p className="text-xs text-[#68738a] mt-0.5">
            Complete technical division of labor, primary source files, and engineering deliverables
          </p>
        </div>

        {/* Readiness Metric */}
        <div className="flex items-center gap-3 bg-[#edf2ff] px-3.5 py-1.5 rounded-xl border border-blue-200">
          <div className="text-right">
            <span className="block text-[10px] text-[#68738a] uppercase font-bold tracking-wider">
              Hackathon Readiness
            </span>
            <span className="text-sm font-bold text-[#4169e1]">
              {completedCount} / {totalCount} Deliverables ({progressPercent}%)
            </span>
          </div>
          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center font-bold text-xs text-[#4169e1] border border-blue-200 shadow-2xs">
            {progressPercent}%
          </div>
        </div>
      </div>

      {/* Primary Role Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 mb-6 pb-3 border-b border-slate-100">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'all'
              ? 'bg-[#4169e1] text-white shadow-xs'
              : 'bg-slate-100 text-[#68738a] hover:bg-slate-200 hover:text-[#202b45]'
          }`}
        >
          <span>🌟 All 5 Roles Overview</span>
        </button>

        {ROLES_SPEC.map((role) => {
          const isSelected = activeTab === role.id;
          return (
            <button
              key={role.id}
              type="button"
              onClick={() => setActiveTab(role.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-[#4169e1] text-white shadow-xs'
                  : 'bg-slate-100 text-[#68738a] hover:bg-slate-200 hover:text-[#202b45]'
              }`}
            >
              <span>{role.tabLabel}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setActiveTab('diagram-architecture')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'diagram-architecture'
              ? 'bg-[#4169e1] text-white shadow-xs'
              : 'bg-blue-50 text-[#4169e1] hover:bg-blue-100'
          }`}
        >
          <span>📊 System Architecture Data Flow Tab</span>
        </button>
      </div>

      {/* Tab: All 5 Roles Cards Grid */}
      {activeTab === 'all' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {ROLES_SPEC.map((role) => (
            <div
              key={role.id}
              className="bg-[#fcfdfe] border border-[#e2e7f0] rounded-xl p-5 hover:border-blue-300 transition-all flex flex-col justify-between shadow-2xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{role.icon}</span>
                    <h3 className="text-sm font-bold text-[#202b45]">
                      {role.title} {role.memberName && <span className="text-xs font-semibold text-[#4169e1]">({role.memberName})</span>}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab(role.id)}
                    className="text-[11px] font-bold text-[#4169e1] hover:underline cursor-pointer"
                  >
                    View Details →
                  </button>
                </div>

                {/* Primary Files Pills */}
                <div className="mb-3">
                  <span className="text-[10px] font-bold text-[#68738a] uppercase tracking-wider block mb-1">
                    PRIMARY FILES:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {role.primaryFiles.map((f) => (
                      <span
                        key={f}
                        className="px-2 py-0.5 bg-slate-100 border border-slate-200 text-[#202b45] text-[11px] font-mono rounded"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </div>

                {/* First key section highlights */}
                <div className="space-y-1.5 text-xs text-[#68738a]">
                  <strong className="text-[#202b45] block font-semibold">
                    {role.sections[0]?.heading}:
                  </strong>
                  <p className="text-[11px] leading-relaxed line-clamp-3">
                    {role.sections[0]?.items.join(' ')}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-[#68738a]">
                  {role.sections.length} Core Sub-areas
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab(role.id)}
                  className="px-2.5 py-1 text-xs font-semibold text-[#4169e1] bg-[#edf2ff] hover:bg-[#dbe6ff] rounded-md transition-colors cursor-pointer"
                >
                  Explore Role
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab: Individual Role Detailed Deep Dive */}
      {activeTab !== 'all' && (
        <div className="space-y-6">
          {ROLES_SPEC.filter((r) => r.id === activeTab).map((role) => (
            <div
              key={role.id}
              className="bg-white border border-[#d0dcfa] rounded-xl p-5 sm:p-6 shadow-xs space-y-6 animate-in fade-in duration-200"
            >
              {/* Role Title & Primary Files */}
              <div className="border-b border-[#e2e7f0] pb-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{role.icon}</span>
                    <h3 className="text-lg font-bold text-[#202b45]">
                      {role.title} {role.memberName && <span className="text-sm font-semibold text-[#4169e1]">({role.memberName})</span>}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('all')}
                    className="text-xs text-[#68738a] hover:text-[#4169e1] self-start sm:self-auto cursor-pointer"
                  >
                    ← Back to All Roles
                  </button>
                </div>

                {/* Primary Files Header */}
                <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
                    PRIMARY FILES:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {role.primaryFiles.map((file) => (
                      <span
                        key={file}
                        className="px-2.5 py-1 bg-white border border-slate-300 text-[#4169e1] text-xs font-mono font-medium rounded-md shadow-2xs"
                      >
                        {file}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Structured Sections */}
              <div className="space-y-5">
                {role.sections.map((sec, idx) => (
                  <div key={idx} className="bg-[#fcfdfe] border border-[#e2e7f0] rounded-xl p-4 space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#202b45] flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#4169e1]" />
                      <span>{sec.heading}</span>
                    </h4>
                    <ul className="space-y-1.5 text-xs text-[#202b45]">
                      {sec.items.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 pl-1 leading-relaxed">
                          <span className="text-[#4169e1] font-bold shrink-0">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* System Architecture Data Flow Tab (Original Form & Multimodal Pipeline) */}
      <div id="architecture-flow-tab" className="mt-6 pt-6 border-t border-[#e2e7f0]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#202b45] flex items-center gap-2">
              <span>📊</span> System Architecture Data Flow (Original Form)
            </h3>
            <p className="text-xs text-[#68738a] mt-0.5">
              End-to-end architectural topology connecting the Client SPA, Firebase Auth, Firestore Cloud DB, Node.js Express API, Rule-Based Analysis Engine, and Google Gemini 3.8 AI
            </p>
          </div>
          {onOpenGeminiModal && (
            <button
              type="button"
              onClick={onOpenGeminiModal}
              className="px-3.5 py-1.5 text-xs font-semibold text-[#4169e1] bg-[#edf2ff] hover:bg-[#dbe6ff] rounded-lg transition-colors cursor-pointer self-start sm:self-auto flex items-center gap-1.5 shadow-2xs"
            >
              <span>✨</span>
              <span>Launch Gemini AI Studio →</span>
            </button>
          )}
        </div>

        {/* Original Form System Architecture Diagram */}
        <div className="bg-slate-900 text-slate-100 rounded-xl p-5 sm:p-6 font-mono text-xs overflow-x-auto shadow-xl leading-relaxed mb-5 border border-slate-800">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800 text-emerald-400 font-bold text-xs">
            <span>// ACADASTRA FULL-STACK SYSTEM ARCHITECTURE (ORIGINAL FORM)</span>
            <span className="text-[10px] text-slate-400 font-normal">React 19 · Node 22 · Cloud Firestore · Gemini 3.8</span>
          </div>

          <pre className="text-slate-200 text-[11px] sm:text-xs leading-5">
{`+---------------------------------------------------------------------------------------------------+
|                                      STUDENT / CLIENT LAYER                                       |
|  [React 19 SPA] · [Score Form + Presets] · [Camera/Photo Scanner] · [Interactive Quiz Runner]     |
+-------------------------------------------------+-------------------------------------------------+
                                                  |
                 +--------------------------------+-------------------------------+
                 |                                                                |
                 v (1. Real-Time Cloud Auth)                                      v (2. REST / Multimodal Payloads)
+------------------------------------+                         +------------------------------------+
|          FIREBASE AUTH             |                         |        NODE.JS EXPRESS SERVER      |
|  - Email / Password Registration   |                         |  - server.ts running on Port 3000   |
|  - Instant 1-Click Demo Profiles   |                         |  - Dual-Port Cloud Run (8080/3000)  |
|  - Private Session Tokens          |                         |  - 10MB JSON Buffer (Image Scans)  |
+-----------------+------------------+                         |  - Resilient Timeout Guardrails   |
                  |                                            +------------------+-----------------+
                  v (3. Isolated Security Rules)                                  |
+------------------------------------+                                            |
|    GOOGLE CLOUD FIRESTORE DB       |                                            |
|  - /users/{userId} (Profiles)      |<-------------------+                       |
|  - /users/{userId}/scores (Tests)  | (Real-Time Sync)   |                       |
|  - Real-Time onSnapshot() Stream   |                    |                       |
+------------------------------------+                    |                       |
                                                          |                       |
                 +----------------------------------------+-----------------------+
                 |
                 +--------------------------------+-------------------------------+
                                                  |
                 +--------------------------------+-------------------------------+
                 |                                                                |
                 v (4. Score Diagnostics)                                         v (5. Intelligent Generation)
+------------------------------------+                         +------------------------------------+
|    RULE-BASED ANALYSIS ENGINE      |                         |       GOOGLE GEMINI 3.8 AI         |
|  (src/analysis.ts)                 |                         |  (@google/genai SDK)               |
|  - Percentage & Average Logic      |                         |  - Multimodal Vision Paper OCR     |
|  - Thresholds: <60%, 60-79%, >=80% |                         |  - 3-Tier Real Equation Drills     |
|  - Trajectory Vectors (↗, ↘, →)   |                         |  - Structured Study Guide Builder  |
|  - Lowest-Score Priority Sorter    |                         |  - Adaptive Practice Quiz Engine   |
+-----------------+------------------+                         +------------------+-----------------+
                  |                                                               |
                  +-------------------------------+-------------------------------+
                                                  |
                                                  v
+-------------------------------------------------+-------------------------------------------------+
|                                 DYNAMIC UI PRESENTATION LAYER                                     |
|  [Academic Overview (KPIs)]   ·   [Performance Trend Chart (SVG)]   ·   [Personalized Study Guide] |
|  - Average Mastery Score %        - 80% Mastery Benchmark Line          - Prescriptive Action Tasks|
|  - Attempt Count & Weak Topics    - 60% Passing Reference Line          - 3-Tier Interactive Drills|
+---------------------------------------------------------------------------------------------------+`}
          </pre>
        </div>

        {/* 5 Architecture Layer Breakdown Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mb-5 text-xs">
          <div className="p-4 bg-[#fcfdfe] border border-[#e2e7f0] rounded-xl shadow-2xs space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-md bg-blue-100 text-[#4169e1] flex items-center justify-center font-bold text-xs">
                1
              </span>
              <h4 className="font-bold text-[#202b45]">Client & Presentation Layer</h4>
            </div>
            <p className="text-[11px] text-[#68738a] leading-relaxed">
              Vite + React 19 single-page app hosting the Score Form, preset buttons, responsive SVG Trend Chart, and progressive disclosure cards.
            </p>
          </div>

          <div className="p-4 bg-[#fcfdfe] border border-[#e2e7f0] rounded-xl shadow-2xs space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-md bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                2
              </span>
              <h4 className="font-bold text-[#202b45]">Express API & Multimodal Server</h4>
            </div>
            <p className="text-[11px] text-[#68738a] leading-relaxed">
              Express entry point (<code className="text-[#4169e1]">server.ts</code>) orchestrating dual-port Cloud Run deployment, 10MB camera uploads, and REST routes.
            </p>
          </div>

          <div className="p-4 bg-[#fcfdfe] border border-[#e2e7f0] rounded-xl shadow-2xs space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-md bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
                3
              </span>
              <h4 className="font-bold text-[#202b45]">Cloud Firestore & Auth Layer</h4>
            </div>
            <p className="text-[11px] text-[#68738a] leading-relaxed">
              Isolated user partitions under <code className="text-[#4169e1]">/users/&#123;uid&#125;/scores</code> with real-time <code className="text-[#4169e1]">onSnapshot()</code> stream updating charts across all devices.
            </p>
          </div>

          <div className="p-4 bg-[#fcfdfe] border border-[#e2e7f0] rounded-xl shadow-2xs space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-md bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-xs">
                4
              </span>
              <h4 className="font-bold text-[#202b45]">Rule-Based Analysis Engine</h4>
            </div>
            <p className="text-[11px] text-[#68738a] leading-relaxed">
              Pure deterministic engine (<code className="text-[#4169e1]">analysis.ts</code>) evaluating mastery thresholds (&lt;60%, 60-79%, &ge;80%) and calculating dynamic trend vectors (↗, ↘, →).
            </p>
          </div>

          <div className="p-4 bg-[#fcfdfe] border border-[#e2e7f0] rounded-xl shadow-2xs space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-md bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs">
                5
              </span>
              <h4 className="font-bold text-[#202b45]">Google Gemini 3.8 AI Intelligence</h4>
            </div>
            <p className="text-[11px] text-[#68738a] leading-relaxed">
              Multimodal Vision OCR evaluating physical student papers, generating 3-tier math/physics drills, study guides, and interactive quizzes.
            </p>
          </div>

          <div className="p-4 bg-[#fcfdfe] border border-[#e2e7f0] rounded-xl shadow-2xs space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-md bg-slate-200 text-slate-800 flex items-center justify-center font-bold text-xs">
                ✓
              </span>
              <h4 className="font-bold text-[#202b45]">Offline Fallback Guarantee</h4>
            </div>
            <p className="text-[11px] text-[#68738a] leading-relaxed">
              <code className="text-[#4169e1]">generateWithTimeout()</code> and curated question banks in <code className="text-[#4169e1]">curatedContent.ts</code> guarantee zero-latency responses during live judging.
            </p>
          </div>
        </div>

        {/* Step-by-Step Execution Sequence */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-2">
          <span className="font-bold text-[#202b45] uppercase tracking-wider text-[11px] block">
            Step-by-Step Program Execution Flow:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 text-[11px]">
            <div className="p-2.5 bg-white border border-slate-200 rounded-lg">
              <strong className="block text-[#4169e1] mb-0.5">Step 1: Input / Capture</strong>
              Student submits test score manually or snaps a photo of their quiz/worksheet.
            </div>
            <div className="p-2.5 bg-white border border-slate-200 rounded-lg">
              <strong className="block text-[#4169e1] mb-0.5">Step 2: API & Vision</strong>
              Express processes payload; Gemini Vision extracts marks, topic, and error patterns.
            </div>
            <div className="p-2.5 bg-white border border-slate-200 rounded-lg">
              <strong className="block text-[#4169e1] mb-0.5">Step 3: Algorithmic Tiers</strong>
              Analysis engine evaluates mastery status, priority, and chronological trend vector.
            </div>
            <div className="p-2.5 bg-white border border-slate-200 rounded-lg">
              <strong className="block text-[#4169e1] mb-0.5">Step 4: Cloud Real-Time</strong>
              Firestore writes document to user's collection; real-time listener pushes updates.
            </div>
            <div className="p-2.5 bg-white border border-slate-200 rounded-lg">
              <strong className="block text-[#4169e1] mb-0.5">Step 5: Dynamic UI</strong>
              SVG Trend Chart graphs progress; study guide presents customized equation drills.
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Deliverables Checklist Grid */}
      <div className="mt-8 pt-6 border-t border-[#e2e7f0]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#202b45]">
              Interactive Hackathon Team Checklist ({completedCount}/{totalCount} Completed)
            </h3>
            <p className="text-[11px] text-[#68738a]">
              Click any item to toggle deliverable verification status across the team
            </p>
          </div>
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md self-start sm:self-auto">
            ✓ Production Ready
          </span>
        </div>

        <div className="space-y-2.5">
          {loading ? (
            <div className="py-6 text-center text-xs text-[#68738a]">
              Loading checklist...
            </div>
          ) : (
            checklist.map((item) => (
              <div
                key={item.id}
                className={`p-3 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                  item.completed
                    ? 'bg-[#fcfdfe] border-[#e2e7f0]'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => handleToggle(item.id)}
                    className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors cursor-pointer ${
                      item.completed
                        ? 'bg-[#4169e1] border-[#4169e1] text-white'
                        : 'bg-white border-slate-300 hover:border-[#4169e1]'
                    }`}
                  >
                    {item.completed && <span className="text-xs font-bold">✓</span>}
                  </button>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-[#202b45]">
                        {item.task}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-slate-100 text-[#68738a] border border-slate-200">
                        {item.role}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#68738a] mt-0.5 font-mono">
                      <span className="text-slate-400">Deliverable:</span>{' '}
                      <span className="text-[#4169e1] font-medium">{item.deliverable}</span>
                    </div>
                  </div>
                </div>

                <span
                  className={`self-end sm:self-center px-2 py-0.5 text-[10px] font-bold rounded ${
                    item.completed
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}
                >
                  {item.completed ? '✓ Verified' : 'Pending'}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
};

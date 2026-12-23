import { StudyGuideData, PracticeTestData } from './types.ts';

export interface DrillItem {
  question: string;
  hint: string;
  solution: string;
  difficulty: 'Foundational' | 'Intermediate' | 'Challenge';
}

function isElementaryLevel(level?: string): boolean {
  if (!level) return false;
  return /^grade\s*[1-6]\b/i.test(level.trim());
}

function isMathTopic(subject: string, topic: string): boolean {
  const s = `${subject} ${topic}`.toLowerCase();
  return (
    s.includes('polynomial') ||
    s.includes('quadratic') ||
    s.includes('algebra') ||
    s.includes('calculus') ||
    s.includes('geometry') ||
    s.includes('math') ||
    s.includes('trigonometry')
  );
}

function isPhysicsTopic(subject: string, topic: string): boolean {
  const s = `${subject} ${topic}`.toLowerCase();
  return (
    s.includes('kinematic') ||
    s.includes('motion') ||
    s.includes('physics') ||
    s.includes('velocity') ||
    s.includes('force')
  );
}

function isChemTopic(subject: string, topic: string): boolean {
  const s = `${subject} ${topic}`.toLowerCase();
  return (
    s.includes('organic') ||
    s.includes('reaction') ||
    s.includes('stoichiometry') ||
    s.includes('chemistry') ||
    s.includes('molecule')
  );
}

export function getCuratedDrills(
  subject: string,
  topic: string,
  educationLevel?: string
): DrillItem[] {
  const level = educationLevel?.trim() || 'your level';
  const normSubject = subject.toLowerCase().trim();
  const normTopic = topic.toLowerCase().trim();

  // Elementary-friendly math practice
  if (isElementaryLevel(educationLevel) && isMathTopic(subject, topic)) {
    return [
      {
        question: `(${level} · ${topic}) If you have 3/4 of a pizza and eat 1/4 of it, what fraction of the pizza is left? Simplify your answer.`,
        hint: `Since both fractions share the same bottom number (4), subtract the top numbers: 3 - 1.`,
        solution: `1. Subtract: 3/4 - 1/4 = 2/4.\n2. Simplify by dividing top and bottom by 2: 2/4 = 1/2.\nAnswer: 1/2 of the pizza is left.`,
        difficulty: 'Foundational',
      },
      {
        question: `(${level} · ${topic}) A student reads 12 pages each day for 5 days. How many pages does the student read in total?`,
        hint: `Multiply 12 × 5 by splitting 12 into 10 + 2.`,
        solution: `1. 10 × 5 = 50.\n2. 2 × 5 = 10.\n3. Add together: 50 + 10 = 60 pages.`,
        difficulty: 'Intermediate',
      },
      {
        question: `(${level} · ${topic}) You buy 3 notebooks at 25 each and pay with a 100 bill. How much change should you get back?`,
        hint: `Find the total cost first, then subtract it from 100.`,
        solution: `1. Total cost: 3 × 25 = 75.\n2. Change: 100 - 75 = 25.\nAnswer: 25 in change.`,
        difficulty: 'Challenge',
      },
    ];
  }

  // Polynomial / quadratic specific drills
  if (
    !isElementaryLevel(educationLevel) &&
    (normTopic.includes('polynomial') || normTopic.includes('quadratic'))
  ) {
    return [
      {
        question: `Given P(x) = 2x² - 7x + 3 = 0, compute the discriminant Δ = b² - 4ac and find both roots using x = (-b ± √Δ) / (2a).`,
        hint: `a = 2, b = -7, c = 3. Notice Δ = (-7)² - 4(2)(3) is a perfect square.`,
        solution: `1. Δ = 49 - 24 = 25.\n2. x = (7 ± 5) / 4.\n3. Roots: x₁ = 3 and x₂ = 1/2.`,
        difficulty: 'Foundational',
      },
      {
        question: `Solve the cubic equation x³ - 6x² + 11x - 6 = 0 for all real roots, given that x = 1 is a root.`,
        hint: `Divide by (x - 1) using synthetic division to get x² - 5x + 6.`,
        solution: `1. Quotient: x² - 5x + 6 = 0.\n2. Factor: (x - 2)(x - 3) = 0.\n3. Real roots: x = 1, 2, 3.`,
        difficulty: 'Intermediate',
      },
      {
        question: `For what values of k does 3x² + kx + 12 = 0 have exactly one repeated real root? Solve for x when k > 0.`,
        hint: `Set discriminant Δ = b² - 4ac = 0.`,
        solution: `1. k² - 144 = 0 → k = ±12.\n2. For k = 12: 3(x + 2)² = 0.\n3. Repeated root: x = -2.`,
        difficulty: 'Challenge',
      },
    ];
  }

  // Physics: Kinematics
  if (!isElementaryLevel(educationLevel) && isPhysicsTopic(subject, topic)) {
    return [
      {
        question: `A car accelerates uniformly from v₀ = 10.0 m/s to v = 26.0 m/s in t = 4.0 s. Find the acceleration a and displacement Δx.`,
        hint: `Use a = (v - v₀) / t, then Δx = v₀t + ½at².`,
        solution: `1. a = (26 - 10) / 4 = 4.0 m/s².\n2. Δx = (10)(4) + 0.5(4)(16) = 72.0 m.`,
        difficulty: 'Foundational',
      },
      {
        question: `A ball is thrown straight up at v₀ = 29.4 m/s (g = 9.8 m/s²). Calculate its maximum height.`,
        hint: `At peak height, velocity v = 0. Use v² = v₀² - 2gy.`,
        solution: `1. 0 = 29.4² - 19.6y.\n2. y = 864.36 / 19.6 = 44.1 m.`,
        difficulty: 'Intermediate',
      },
      {
        question: `A train moving at 30.0 m/s decelerates at -2.5 m/s². Find its stopping distance.`,
        hint: `Set v = 0 in v² = v₀² + 2aΔx.`,
        solution: `1. 0 = 900 - 5Δx.\n2. Δx = 180.0 m.`,
        difficulty: 'Challenge',
      },
    ];
  }

  // Chemistry: Organic / Reactions
  if (!isElementaryLevel(educationLevel) && isChemTopic(subject, topic)) {
    return [
      {
        question: `Balance the combustion equation: C₃H₈ + __ O₂ → __ CO₂ + __ H₂O and state the O₂:C₃H₈ molar ratio.`,
        hint: `Balance C first (3), then H (4 H₂O), then count O atoms on the right.`,
        solution: `1. C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O.\n2. Molar ratio: 5 moles O₂ per 1 mole C₃H₈.`,
        difficulty: 'Foundational',
      },
      {
        question: `How many grams of CO₂ (44.01 g/mol) are produced by burning 88.2 g of propane (44.10 g/mol) in excess oxygen?`,
        hint: `Find moles of propane, multiply by 3 for CO₂, then multiply by molar mass.`,
        solution: `1. n(C₃H₈) = 88.2 / 44.10 = 2.00 mol.\n2. n(CO₂) = 6.00 mol.\n3. Mass = 6.00 × 44.01 = 264.06 g CO₂.`,
        difficulty: 'Intermediate',
      },
      {
        question: `For esterification with K_c = 4.0 starting with 2.00 mol each of acid and alcohol in 1.0 L, solve for equilibrium yield x.`,
        hint: `Take the square root of both sides of x² / (2.00 - x)² = 4.0.`,
        solution: `1. x / (2.00 - x) = 2.0.\n2. 3x = 4.00 → x ≈ 1.33 mol/L.`,
        difficulty: 'Challenge',
      },
    ];
  }

  // Universal subject-agnostic drills (works for English, History, Biology, Arts, Languages, etc.)
  const subjectLabel = subject || 'General Studies';
  const topicLabel = topic || 'Core Concepts';
  return [
    {
      question: `(${level} · ${subjectLabel}) In your own words, explain the main idea of "${topicLabel}" and give one everyday example that shows how it works.`,
      hint: `Focus on the simplest explanation first—imagine teaching it to a classmate who missed today's lesson.`,
      solution: `1. State the core definition of ${topicLabel} in one clear sentence.\n2. Connect it to a concrete example from class or daily life.\n3. Check that your explanation matches ${normSubject || 'the subject'} vocabulary for ${level}.`,
      difficulty: 'Foundational',
    },
    {
      question: `(${level} · ${subjectLabel}) Compare two key parts, causes, or rules within "${topicLabel}." How are they similar, and where do students usually mix them up?`,
      hint: `List one clear similarity and one key difference side by side.`,
      solution: `1. Identify two core elements inside ${topicLabel}.\n2. Contrast how each behaves or applies in a real question.\n3. Write a one-line memory cue to avoid confusing them on tests.`,
      difficulty: 'Intermediate',
    },
    {
      question: `(${level} · ${subjectLabel}) Create a short exam-style scenario involving "${topicLabel}," solve or answer it completely, and explain why one common wrong answer would be incorrect.`,
      hint: `Think about the trickiest mistake someone could make when rushing through a quiz on ${topicLabel}.`,
      solution: `1. Build a realistic prompt testing ${topicLabel} at ${level} depth.\n2. Present the complete, well-supported answer.\n3. Identify the likely distractor error and clearly explain why it fails.`,
      difficulty: 'Challenge',
    },
  ];
}

export function getCuratedStudyGuide(
  subject: string,
  topic: string,
  educationLevel?: string
): StudyGuideData {
  const level = educationLevel?.trim() || 'your level';
  const normTopic = topic.toLowerCase().trim();

  if (
    !isElementaryLevel(educationLevel) &&
    (normTopic.includes('polynomial') || normTopic.includes('quadratic'))
  ) {
    return {
      title: `Study Guide: Polynomial & Quadratic Equations`,
      overview: `Polynomial equations model curved relationships across algebra and science. Mastery comes from switching cleanly between standard form, factored form, and discriminant analysis.`,
      corePrinciples: [
        `Standard Form: ax² + bx + c = 0 (a ≠ 0). Move all terms to one side before factoring.`,
        `Discriminant: Δ = b² - 4ac tells you the roots: Δ > 0 (two real), Δ = 0 (one repeated), Δ < 0 (two complex).`,
        `Vieta's Formulas: Sum of roots = -b/a and product of roots = c/a.`,
      ],
      workedExample: {
        problem: `Find all real roots of 3x² - 10x + 3 = 0.`,
        steps: [
          `Coefficients: a = 3, b = -10, c = 3.`,
          `Discriminant: Δ = (-10)² - 4(3)(3) = 100 - 36 = 64.`,
          `Formula: x = (10 ± 8) / 6.`,
          `Solutions: x₁ = 18/6 = 3 and x₂ = 2/6 = 1/3.`,
        ],
        answer: `x = 3 and x = 1/3.`,
      },
      pitfalls: [
        `Sign error on -b: when b = -10, -b is +10.`,
        `Dividing by 2 instead of 2a.`,
      ],
      keyFormulas: [
        `x = [-b ± √(b² - 4ac)] / (2a)`,
        `Δ = b² - 4ac`,
        `Vertex h = -b / (2a)`,
      ],
      examTip: `Check if the quadratic factors quickly before reaching for the full quadratic formula.`,
    };
  }

  // Universal subject-agnostic study guide (fits any topic from Grade 1 to 4th Year College)
  return {
    title: `Study Guide: ${topic}`,
    overview: `This ${level} guide breaks down "${topic}" in ${subject} into simple core ideas, a practical walkthrough, and common traps to watch for on your next quiz or assignment.`,
    corePrinciples: [
      `Core Focus: Identify the main question, rule, or theme that "${topic}" is built around before memorizing small details.`,
      `Key Connections: Link each idea in "${topic}" to earlier lessons in ${subject} so you can recall it naturally under exam pressure.`,
      `Active Check: Test yourself by explaining "${topic}" out loud or writing a short example without looking at your notes.`,
    ],
    workedExample: {
      problem: `Break down a typical ${level} question on "${topic}" in ${subject}.`,
      steps: [
        `Read the prompt carefully and highlight the key terms tied to "${topic}".`,
        `Choose the matching rule, concept, or evidence from ${subject} that directly answers what is asked.`,
        `Review your answer against the prompt to make sure every part is clearly explained and accurate.`,
      ],
      answer: `A complete answer clearly states the main concept, backs it up with a concrete example or proof, and directly addresses the prompt.`,
    },
    pitfalls: [
      `Memorizing definitions without practicing how to apply "${topic}" in a real question.`,
      `Rushing past qualifiers, instructions, or closely related terms in ${subject}.`,
    ],
    keyFormulas: [
      `Define → Explain why → Give one concrete example`,
      `Check: Does my answer actually fit the question?`,
    ],
    examTip: `Before a quiz on "${topic}", write down the 3 most important takeaways on a blank sheet from memory, then check what you missed.`,
  };
}

export function getCuratedPracticeTest(
  subject: string,
  topic: string,
  educationLevel?: string
): PracticeTestData {
  const level = educationLevel?.trim() || 'Intermediate';
  const normTopic = topic.toLowerCase().trim();

  if (
    !isElementaryLevel(educationLevel) &&
    (normTopic.includes('polynomial') || normTopic.includes('quadratic'))
  ) {
    return {
      title: `Mathematics Practice Quiz: Polynomial Equations`,
      difficulty: level,
      questions: [
        {
          id: 'q1',
          question: `What are the exact roots of x² - 5x + 6 = 0?`,
          options: [
            `x = 2 and x = 3`,
            `x = -2 and x = -3`,
            `x = 1 and x = 6`,
            `x = -1 and x = -6`,
          ],
          correctIndex: 0,
          hint: `Find two numbers that multiply to +6 and add to -5.`,
          explanation: `(x - 2)(x - 3) = 0 gives x = 2 and x = 3.`,
        },
        {
          id: 'q2',
          question: `For 2x² + 4x + 5 = 0, what is the discriminant Δ = b² - 4ac?`,
          options: [
            `Δ = -24 (no real solutions)`,
            `Δ = 24 (two real roots)`,
            `Δ = 0 (one repeated root)`,
            `Δ = 56 (two irrational roots)`,
          ],
          correctIndex: 0,
          hint: `Compute 4² - 4(2)(5).`,
          explanation: `16 - 40 = -24 < 0, so there are no real roots.`,
        },
        {
          id: 'q3',
          question: `Which quadratic equation has roots r₁ = 4 and r₂ = -1/2?`,
          options: [
            `2x² - 7x - 4 = 0`,
            `2x² + 7x - 4 = 0`,
            `x² - 3.5x + 2 = 0`,
            `2x² - 8x + 1 = 0`,
          ],
          correctIndex: 0,
          hint: `Expand (x - 4)(2x + 1) = 0.`,
          explanation: `(x - 4)(2x + 1) = 2x² + x - 8x - 4 = 2x² - 7x - 4 = 0.`,
        },
        {
          id: 'q4',
          question: `What is the remainder when P(x) = 2x³ - 3x² + x - 7 is divided by (x - 2)?`,
          options: [`-1`, `3`, `-7`, `11`],
          correctIndex: 0,
          hint: `Evaluate P(2).`,
          explanation: `P(2) = 16 - 12 + 2 - 7 = -1.`,
        },
      ],
    };
  }

  // Universal subject-agnostic quiz fallback
  return {
    title: `${subject} Practice Check: ${topic}`,
    difficulty: level,
    questions: [
      {
        id: 'q1',
        question: `What is the strongest first step when studying "${topic}" in ${subject}?`,
        options: [
          `Understand the core idea and link it to a real example`,
          `Memorize random sentences without context`,
          `Skip practice questions until exam morning`,
          `Ignore mistakes from previous quizzes`,
        ],
        correctIndex: 0,
        hint: `Active understanding lasts much longer than passive rereading.`,
        explanation: `Connecting the main idea of "${topic}" to a concrete example helps you apply it to unfamiliar exam questions.`,
      },
      {
        id: 'q2',
        question: `When you miss a question about "${topic}," what helps you improve fastest?`,
        options: [
          `Identify the exact mistake and retry a similar question`,
          `Only look at the final score percentage`,
          `Move on immediately without checking the solution`,
          `Rewrite the chapter title repeatedly`,
        ],
        correctIndex: 0,
        hint: `Think about how feedback closes knowledge gaps.`,
        explanation: `Spotting why an answer went wrong and testing yourself on a similar problem builds lasting accuracy.`,
      },
      {
        id: 'q3',
        question: `How can you tell you truly understand "${topic}" at the ${level} level?`,
        options: [
          `You can explain it clearly in your own words and apply it accurately`,
          `You recognize the word on a page`,
          `You highlighted every line of the textbook`,
          `You guessed correctly once`,
        ],
        correctIndex: 0,
        hint: `Teaching a concept reveals whether any pieces are still fuzzy.`,
        explanation: `Explaining and applying a concept accurately is the clearest sign of mastery.`,
      },
    ],
  };
}

import { MockExam } from '../types';

export const MOCK_EXAMS: MockExam[] = [
  {
    id: 'mock-final-1',
    title: 'Mock Final Exam #1 — Full SET 112 Simulation',
    subtitle: 'Weighted heavily toward post-midterm topics (Loops, 1D/2D Arrays, Functions) + Dr. Mayar’s signature trace traps.',
    durationMinutes: 60,
    totalMarks: 40,
    sections: [
      {
        title: 'Q1: What is the output of the following C++ programs?',
        marks: 12,
        instructions: 'Trace carefully! Watch out for short-circuiting, loop bounds, backward shifts, comma-returns, and pass-by-reference. (2 marks each)',
        traceIds: [
          't-short-circuit',
          't-for-post-vs-pre',
          't-break-continue',
          't-arr-shift-bwd',
          't-func-comma-ret',
          't-func-val-vs-ref',
        ],
      },
      {
        title: 'Q2: Validity, Expressions, Rewrites & Bug Spotting',
        marks: 12,
        instructions: 'Select the single best answer for each question. (1.5 marks each)',
        drillIds: ['d-o1', 'd-s2', 'd-s4', 'd-l2', 'd-l5', 'd-a1', 'd-2d1', 'd-f2'],
      },
      {
        title: 'Q3: Write Complete C++ Programs & Functions',
        marks: 16,
        instructions: 'Complete the key lines (Fill-in-the-Blanks) or draft on paper, then self-grade honestly against Dr. Mayar’s checklist. (8 marks each)',
        blueprintIds: ['bp-2d-diagonals', 'bp-func-comb'],
      },
    ],
  },
  {
    id: 'mock-final-2',
    title: 'Mock Final Exam #2 — Boss-Level Trap Gauntlet',
    subtitle: 'Tests every remaining Sheet 3/4 & Lab 6–8 pattern: nested loops, digit reversal, C-strings, matrix indexing, overloading, Taylor series & linear search.',
    durationMinutes: 60,
    totalMarks: 40,
    sections: [
      {
        title: 'Q1: Advanced Code Tracing',
        marks: 12,
        instructions: 'Predict exact output with zero guesswork. (2 marks each)',
        traceIds: [
          't-nested-sc-tricky',
          't-chained-rel',
          't-nested-count',
          't-dowhile-reverse',
          't-cstring-buffer',
          't-func-defaults-overload',
        ],
      },
      {
        title: 'Q2: Rapid Concept & Debugging Audit',
        marks: 12,
        instructions: 'Check rules from Lec 1–10 and Labs 1–8. (1.5 marks each)',
        drillIds: ['d-b6', 'd-o2', 'd-s3', 'd-l6', 'd-a3', 'd-2d2', 'd-f1', 'd-f7'],
      },
      {
        title: 'Q3: Coding Challenges',
        marks: 16,
        instructions: 'Master the two highest-frequency loop & array coding problems. (8 marks each)',
        blueprintIds: ['bp-taylor-sin', 'bp-1d-search-rev'],
      },
    ],
  },
];

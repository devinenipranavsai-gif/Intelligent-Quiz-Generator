import { PerformanceTier, QuizScoreSummary, TableRowData } from "../types";

/**
 * Text Preprocessing Pipeline
 * 1. Removes null bytes (\0)
 * 2. Normalizes carriage returns and line feeds
 * 3. Collapses excessive tabs/spaces
 * 4. Trims leading/trailing whitespace
 */
export function cleanText(input: string): string {
  if (!input) return "";
  return input
    .replace(/\0/g, "")
    .replace(/\r\n|\r/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n\s*\n+/g, "\n\n")
    .trim();
}

/**
 * Evaluates performance tier based on percentage:
 * - 80–100% → Excellent
 * - 60–79%  → Good
 * - 40–59%  → Average
 * - 0–39%   → Needs Improvement
 */
export function calculatePerformanceTier(percentage: number): PerformanceTier {
  if (percentage >= 80) return "Excellent";
  if (percentage >= 60) return "Good";
  if (percentage >= 40) return "Average";
  return "Needs Improvement";
}

/**
 * Generates an RFC-4180 compliant CSV string representing the Pandas Results DataFrame
 */
export function exportToCSV(data: TableRowData[], summary: QuizScoreSummary): void {
  const headers = [
    "Question Number",
    "Question Text",
    "Selected Answer",
    "Correct Answer",
    "Result",
    "Explanation",
  ];

  const escapeCSV = (val: string | number) => {
    const str = String(val ?? "").replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = data.map((row) => [
    row.questionNumber,
    escapeCSV(row.questionText),
    escapeCSV(row.selectedAnswer || "Unanswered"),
    escapeCSV(row.correctAnswer),
    escapeCSV(row.result),
    escapeCSV(row.explanation),
  ]);

  const summarySection = [
    ["\n# Performance Summary"],
    [`Total Questions,${summary.totalQuestions}`],
    [`Correct Answers,${summary.correctAnswers}`],
    [`Wrong Answers,${summary.wrongAnswers}`],
    [`Unanswered,${summary.unansweredQuestions}`],
    [`Score,${summary.score} / ${summary.totalQuestions}`],
    [`Percentage,${summary.percentage}%`],
    [`Classification,${summary.performanceTier}`],
    [`Timestamp,${summary.submittedAt}`],
  ];

  const csvContent = [
    headers.join(","),
    ...rows.map((r) => r.join(",")),
    ...summarySection.map((s) => s.join(",")),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `quiz_results_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

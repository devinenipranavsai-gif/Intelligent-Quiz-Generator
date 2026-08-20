import React, { useEffect, useState } from "react";
import { Question, QuizScoreSummary, TableRowData } from "../types";
import { exportToCSV } from "../utils/textProcessing";
import confetti from "canvas-confetti";
import {
  Trophy,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Download,
  RotateCcw,
  PlusCircle,
  Table,
  PieChart,
  Lightbulb,
  FileSpreadsheet,
  Check,
  AlertCircle,
  Award,
} from "lucide-react";

interface ResultsViewProps {
  questions: Question[];
  summary: QuizScoreSummary;
  tableData: TableRowData[];
  onRetake: () => void;
  onNewQuiz: () => void;
  sourceTitle: string;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  questions,
  summary,
  tableData,
  onRetake,
  onNewQuiz,
  sourceTitle,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterResult, setFilterResult] = useState<"All" | "Correct" | "Wrong" | "Unanswered">("All");

  // Trigger celebration confetti on high score
  useEffect(() => {
    if (summary.percentage >= 80) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {
        // Fallback gracefully
      }
    }
  }, [summary.percentage]);

  const filteredRows = tableData.filter((row) => {
    const matchesSearch =
      row.questionText.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.selectedAnswer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.correctAnswer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterResult === "All" || row.result === filterResult;
    return matchesSearch && matchesFilter;
  });

  // Calculate donut chart angles
  const total = summary.totalQuestions;
  const correctPct = (summary.correctAnswers / total) * 100;
  const wrongPct = (summary.wrongAnswers / total) * 100;
  const unansPct = (summary.unansweredQuestions / total) * 100;

  // Tier color themes
  const tierConfig = {
    Excellent: {
      bg: "bg-emerald-50",
      border: "border-emerald-200",
      text: "text-emerald-800",
      badge: "bg-emerald-600 text-white",
      desc: "Outstanding performance! You demonstrated thorough mastery of the material.",
    },
    Good: {
      bg: "bg-blue-50",
      border: "border-blue-200",
      text: "text-blue-800",
      badge: "bg-blue-600 text-white",
      desc: "Solid understanding with minor conceptual gaps to review.",
    },
    Average: {
      bg: "bg-amber-50",
      border: "border-amber-200",
      text: "text-amber-800",
      badge: "bg-amber-600 text-white",
      desc: "Fair grasp of key concepts. Review the detailed explanations below to strengthen weaknesses.",
    },
    "Needs Improvement": {
      bg: "bg-rose-50",
      border: "border-rose-200",
      text: "text-rose-800",
      badge: "bg-rose-600 text-white",
      desc: "Recommend re-reading the source text carefully and retaking the quiz.",
    },
  }[summary.performanceTier];

  return (
    <div className="space-y-8">
      {/* 1. Performance Hero Banner */}
      <div className={`rounded-3xl border ${tierConfig.border} ${tierConfig.bg} p-6 sm:p-8 shadow-xs`}>
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${tierConfig.badge}`}>
                {summary.performanceTier} Performance
              </span>
              <span className="text-xs text-slate-500 font-medium">
                {sourceTitle || "Grounded Assessment"}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Score: {summary.score} / {summary.totalQuestions} ({summary.percentage}%)
            </h2>
            <p className={`text-sm ${tierConfig.text} max-w-xl`}>{tierConfig.desc}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              id="btn-export-csv"
              onClick={() => exportToCSV(tableData, summary)}
              className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-800 rounded-xl text-sm font-semibold border border-slate-300 shadow-xs transition-colors"
            >
              <Download className="w-4 h-4 text-indigo-600" />
              <span>Download quiz_results.csv</span>
            </button>

            <button
              onClick={onRetake}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-semibold shadow-xs transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retake Quiz</span>
            </button>
          </div>
        </div>

        {/* 4 Quick Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-200/70">
          <div className="bg-white/90 backdrop-blur-xs rounded-xl p-3.5 border border-slate-200 shadow-xs">
            <span className="text-xs text-slate-500 font-medium">Total Questions</span>
            <div className="text-xl font-bold text-slate-900 mt-0.5">{summary.totalQuestions}</div>
          </div>
          <div className="bg-white/90 backdrop-blur-xs rounded-xl p-3.5 border border-emerald-200 shadow-xs">
            <span className="text-xs text-emerald-700 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Correct
            </span>
            <div className="text-xl font-bold text-emerald-700 mt-0.5">{summary.correctAnswers}</div>
          </div>
          <div className="bg-white/90 backdrop-blur-xs rounded-xl p-3.5 border border-rose-200 shadow-xs">
            <span className="text-xs text-rose-700 font-medium flex items-center gap-1">
              <XCircle className="w-3.5 h-3.5" /> Wrong
            </span>
            <div className="text-xl font-bold text-rose-700 mt-0.5">{summary.wrongAnswers}</div>
          </div>
          <div className="bg-white/90 backdrop-blur-xs rounded-xl p-3.5 border border-amber-200 shadow-xs">
            <span className="text-xs text-amber-700 font-medium flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5" /> Unanswered
            </span>
            <div className="text-xl font-bold text-amber-700 mt-0.5">{summary.unansweredQuestions}</div>
          </div>
        </div>
      </div>

      {/* 2. Visual Analytics Section (Plotly Style Charts) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Donut Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <PieChart className="w-4 h-4 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900">Answer Breakdown (Plotly Donut)</h3>
            </div>
            <span className="text-xs font-mono text-slate-500">{summary.totalQuestions} Questions</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-8 py-4">
            {/* SVG Donut Chart */}
            <div className="relative w-44 h-44 shrink-0">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                {/* Background Ring */}
                <circle
                  cx="18"
                  cy="18"
                  r="15.915"
                  fill="transparent"
                  stroke="#f1f5f9"
                  strokeWidth="4"
                />
                {/* Correct Segment */}
                {correctPct > 0 && (
                  <circle
                    cx="18"
                    cy="18"
                    r="15.915"
                    fill="transparent"
                    stroke="#22c55e"
                    strokeWidth="4"
                    strokeDasharray={`${correctPct} ${100 - correctPct}`}
                    strokeDashoffset="0"
                    className="transition-all duration-700"
                  />
                )}
                {/* Wrong Segment */}
                {wrongPct > 0 && (
                  <circle
                    cx="18"
                    cy="18"
                    r="15.915"
                    fill="transparent"
                    stroke="#ef4444"
                    strokeWidth="4"
                    strokeDasharray={`${wrongPct} ${100 - wrongPct}`}
                    strokeDashoffset={`${-correctPct}`}
                    className="transition-all duration-700"
                  />
                )}
                {/* Unanswered Segment */}
                {unansPct > 0 && (
                  <circle
                    cx="18"
                    cy="18"
                    r="15.915"
                    fill="transparent"
                    stroke="#f59e0b"
                    strokeWidth="4"
                    strokeDasharray={`${unansPct} ${100 - unansPct}`}
                    strokeDashoffset={`${-(correctPct + wrongPct)}`}
                    className="transition-all duration-700"
                  />
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-extrabold text-slate-900">{summary.percentage}%</span>
                <span className="text-[10px] font-semibold text-slate-500 uppercase">Accuracy</span>
              </div>
            </div>

            {/* Custom Interactive Legend */}
            <div className="space-y-3 w-full sm:w-auto">
              <div className="flex items-center justify-between gap-4 p-2 rounded-lg bg-emerald-50/60 border border-emerald-100">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="text-xs font-semibold text-slate-800">Correct Answers</span>
                </div>
                <span className="text-xs font-bold text-emerald-700">
                  {summary.correctAnswers} ({Math.round(correctPct)}%)
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 p-2 rounded-lg bg-rose-50/60 border border-rose-100">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500" />
                  <span className="text-xs font-semibold text-slate-800">Wrong Answers</span>
                </div>
                <span className="text-xs font-bold text-rose-700">
                  {summary.wrongAnswers} ({Math.round(wrongPct)}%)
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 p-2 rounded-lg bg-amber-50/60 border border-amber-100">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-amber-500" />
                  <span className="text-xs font-semibold text-slate-800">Unanswered</span>
                </div>
                <span className="text-xs font-bold text-amber-700">
                  {summary.unansweredQuestions} ({Math.round(unansPct)}%)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Chart 2: Gauge & Benchmark */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900">Score Gauge & Classification</h3>
            </div>
            <span className="text-xs font-semibold text-indigo-600">{summary.performanceTier}</span>
          </div>

          <div className="space-y-4 py-2">
            {/* Horizontal Gauge Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium text-slate-600">
                <span>0%</span>
                <span>Needs Imp. (&lt;40%)</span>
                <span>Average (40-60%)</span>
                <span>Good (60-80%)</span>
                <span>Excellent (80%+)</span>
                <span>100%</span>
              </div>
              <div className="relative h-6 bg-slate-100 rounded-xl overflow-hidden border border-slate-200 flex">
                <div className="w-[40%] bg-rose-100/70 border-r border-slate-200" title="Needs Improvement" />
                <div className="w-[20%] bg-amber-100/70 border-r border-slate-200" title="Average" />
                <div className="w-[20%] bg-blue-100/70 border-r border-slate-200" title="Good" />
                <div className="w-[20%] bg-emerald-100/70" title="Excellent" />

                {/* Score Needle / Bar Marker */}
                <div
                  className="absolute top-0 bottom-0 w-2 bg-indigo-600 shadow-md transform -translate-x-1/2 transition-all duration-1000"
                  style={{ left: `${Math.min(Math.max(summary.percentage, 2), 98)}%` }}
                />
              </div>
            </div>

            {/* Performance Rubric Cards */}
            <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
              <div className={`p-2.5 rounded-xl border ${summary.percentage >= 80 ? "bg-emerald-50 border-emerald-300 font-bold" : "bg-slate-50 border-slate-200 text-slate-600"}`}>
                <span className="block text-[11px] text-emerald-700">80–100%</span>
                <span>🟢 Excellent</span>
              </div>
              <div className={`p-2.5 rounded-xl border ${summary.percentage >= 60 && summary.percentage < 80 ? "bg-blue-50 border-blue-300 font-bold" : "bg-slate-50 border-slate-200 text-slate-600"}`}>
                <span className="block text-[11px] text-blue-700">60–79%</span>
                <span>🔵 Good</span>
              </div>
              <div className={`p-2.5 rounded-xl border ${summary.percentage >= 40 && summary.percentage < 60 ? "bg-amber-50 border-amber-300 font-bold" : "bg-slate-50 border-slate-200 text-slate-600"}`}>
                <span className="block text-[11px] text-amber-700">40–59%</span>
                <span>🟡 Average</span>
              </div>
              <div className={`p-2.5 rounded-xl border ${summary.percentage < 40 ? "bg-rose-50 border-rose-300 font-bold" : "bg-slate-50 border-slate-200 text-slate-600"}`}>
                <span className="block text-[11px] text-rose-700">0–39%</span>
                <span>🔴 Needs Improvement</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Pandas Results DataFrame Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Pandas Performance DataFrame</h3>
              <p className="text-xs text-slate-500">Structured tabulation matching pd.DataFrame output</p>
            </div>
          </div>

          {/* Table Filters & Search */}
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              placeholder="Search table..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <div className="flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-medium">
              {(["All", "Correct", "Wrong", "Unanswered"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFilterResult(tab)}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    filterResult === tab
                      ? "bg-slate-900 text-white font-semibold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* The Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-800">
            <thead className="bg-slate-100/80 text-slate-600 font-semibold uppercase tracking-wider text-[11px] border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 w-12 text-center">#</th>
                <th className="py-3 px-4">Question Text</th>
                <th className="py-3 px-4">Your Selected Choice</th>
                <th className="py-3 px-4">Grounded Correct Answer</th>
                <th className="py-3 px-4 w-28 text-center">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {filteredRows.map((row) => {
                const isCorrect = row.result === "Correct";
                const isWrong = row.result === "Wrong";
                return (
                  <tr key={row.questionNumber} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-center text-slate-500">
                      {row.questionNumber}
                    </td>
                    <td className="py-3.5 px-4 font-sans font-medium text-slate-900 max-w-sm">
                      {row.questionText}
                    </td>
                    <td className={`py-3.5 px-4 font-sans font-medium ${isCorrect ? "text-emerald-700" : isWrong ? "text-rose-700" : "text-amber-700"}`}>
                      {row.selectedAnswer}
                    </td>
                    <td className="py-3.5 px-4 font-sans font-medium text-emerald-800">
                      {row.correctAnswer}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-sans font-semibold ${
                          isCorrect
                            ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                            : isWrong
                            ? "bg-rose-100 text-rose-800 border border-rose-200"
                            : "bg-amber-100 text-amber-800 border border-amber-200"
                        }`}
                      >
                        {isCorrect && <CheckCircle2 className="w-3 h-3" />}
                        {isWrong && <XCircle className="w-3 h-3" />}
                        {row.result}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Comprehensive Answer Review with Explanations */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            <h3 className="text-base font-bold text-slate-900">Detailed Answer Review & AI Explanations</h3>
          </div>
          <span className="text-xs text-slate-500">Grounded strictly in source context</span>
        </div>

        <div className="space-y-4">
          {questions.map((q, idx) => {
            const tableRow = tableData[idx];
            const isCorrect = tableRow?.result === "Correct";
            const isWrong = tableRow?.result === "Wrong";

            return (
              <div
                key={idx}
                className={`rounded-2xl border p-5 sm:p-6 transition-all ${
                  isCorrect
                    ? "bg-white border-emerald-200 shadow-xs"
                    : isWrong
                    ? "bg-white border-rose-200 shadow-xs"
                    : "bg-white border-amber-200 shadow-xs"
                }`}
              >
                <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-100">
                  <div className="space-y-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                      Question {idx + 1}
                    </span>
                    <h4 className="text-base font-bold text-slate-900">{q.question}</h4>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold shrink-0 ${
                      isCorrect
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : isWrong
                        ? "bg-rose-50 text-rose-700 border border-rose-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}
                  >
                    {isCorrect ? <Check className="w-3.5 h-3.5" /> : isWrong ? <XCircle className="w-3.5 h-3.5" /> : null}
                    {tableRow?.result}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-4">
                  <div className={`p-3 rounded-xl border ${isCorrect ? "bg-emerald-50/60 border-emerald-200" : isWrong ? "bg-rose-50/60 border-rose-200" : "bg-amber-50/60 border-amber-200"}`}>
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Your Answer:</span>
                    <p className="text-sm font-bold text-slate-900 mt-0.5">
                      {tableRow?.selectedAnswer || "No answer chosen"}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl border bg-emerald-50/60 border-emerald-200">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Correct Answer:</span>
                    <p className="text-sm font-bold text-emerald-900 mt-0.5">{q.answer}</p>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-xs">
                  <span className="font-semibold text-indigo-700 flex items-center gap-1">
                    <Lightbulb className="w-3.5 h-3.5" /> Contextual AI Explanation:
                  </span>
                  <p className="text-slate-700 leading-relaxed">{q.explanation}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-6 bg-slate-900 text-white rounded-3xl">
        <div>
          <h4 className="text-base font-bold">Ready to practice with more material?</h4>
          <p className="text-xs text-slate-300 mt-0.5">
            Load another PDF document, scrape a new webpage, or paste custom notes.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onNewQuiz}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-colors shadow-xs"
          >
            Create New Quiz
          </button>
        </div>
      </div>
    </div>
  );
};

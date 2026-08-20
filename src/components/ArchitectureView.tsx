import React from "react";
import {
  FileText,
  Globe,
  AlignLeft,
  Sparkles,
  Shuffle,
  PlaySquare,
  CheckCircle2,
  Table,
  PieChart,
  ArrowDown,
  Layers,
  Cpu,
  ShieldCheck,
  Check,
} from "lucide-react";

export const ArchitectureView: React.FC = () => {
  const steps = [
    {
      id: 1,
      title: "1. Multi-Source Content Ingestion",
      desc: "Handles uploaded .pdf files (PyPDF2), webpage URLs (Requests & BeautifulSoup), or pasted notes.",
      tech: "PyPDF2 • Requests • BeautifulSoup4",
      icon: <FileText className="w-5 h-5 text-indigo-600" />,
      color: "border-indigo-200 bg-indigo-50/40",
    },
    {
      id: 2,
      title: "2. Text Preprocessing & Cleaning",
      desc: "Sanitizes null characters, normalizes line breaks, collapses excess whitespace, and verifies meaningful length.",
      tech: "Custom Sanitizer Pipeline",
      icon: <Layers className="w-5 h-5 text-blue-600" />,
      color: "border-blue-200 bg-blue-50/40",
    },
    {
      id: 3,
      title: "3. Grounded LLM Question Generation",
      desc: "Sends prompt to LLM requiring JSON format with exactly 4 options, 1 unambiguous correct answer, and context-based explanation.",
      tech: "Gemini / OpenAI API (Structured JSON Schema)",
      icon: <Sparkles className="w-5 h-5 text-purple-600" />,
      color: "border-purple-200 bg-purple-50/40",
    },
    {
      id: 4,
      title: "4. Manual Fisher–Yates Shuffle",
      desc: "Permutes option ordering backwards from n-1 to 1 in O(n) time, preserving value-based logical answer mapping.",
      tech: "Fisher–Yates (Knuth) Algorithm",
      icon: <Shuffle className="w-5 h-5 text-amber-600" />,
      color: "border-amber-200 bg-amber-50/40",
    },
    {
      id: 5,
      title: "5. Interactive Streamlit Assessment",
      desc: "Renders clean multiple-choice interface with session state protection against unnecessary reruns.",
      tech: "Streamlit Session State / React Engine",
      icon: <PlaySquare className="w-5 h-5 text-emerald-600" />,
      color: "border-emerald-200 bg-emerald-50/40",
    },
    {
      id: 6,
      title: "6. Performance Evaluation & Classification",
      desc: "Calculates Score, Percentage, and assigns tier: 80–100% (Excellent), 60–79% (Good), 40–59% (Average), 0–39% (Needs Improvement).",
      tech: "Scoring Engine",
      icon: <CheckCircle2 className="w-5 h-5 text-teal-600" />,
      color: "border-teal-200 bg-teal-50/40",
    },
    {
      id: 7,
      title: "7. Pandas Performance Dataset & Export",
      desc: "Constructs a DataFrame with Question, Selected, Correct, and Result. Exports clean quiz_results.csv with 1-click.",
      tech: "Pandas DataFrame • CSV Generator",
      icon: <Table className="w-5 h-5 text-cyan-600" />,
      color: "border-cyan-200 bg-cyan-50/40",
    },
    {
      id: 8,
      title: "8. Plotly Visual Analytics Dashboard",
      desc: "Generates interactive Donut charts (Correct vs Wrong vs Unanswered) and score accuracy gauge visualizers.",
      tech: "Plotly Express & Graph Objects",
      icon: <PieChart className="w-5 h-5 text-rose-600" />,
      color: "border-rose-200 bg-rose-50/40",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200">
              Architecture Blueprint
            </span>
            <span className="text-xs text-slate-500 font-semibold">PS-02 Complete Pipeline</span>
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            End-to-End System Dataflow & Technology Mapping
          </h2>
          <p className="text-sm text-slate-600 max-w-3xl">
            Clean architectural separation where content extraction, algorithmic shuffling, AI generation, and visual analytics each handle dedicated responsibilities.
          </p>
        </div>
      </div>

      {/* Step Cards Flow */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {steps.map((step) => (
          <div
            key={step.id}
            className={`rounded-2xl border p-5 sm:p-6 space-y-3 transition-all bg-white hover:shadow-md ${step.color}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-xs">
                  {step.icon}
                </div>
                <h3 className="text-sm font-bold text-slate-900">{step.title}</h3>
              </div>
              <span className="text-xs font-mono font-bold text-slate-400">Step 0{step.id}</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{step.desc}</p>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-slate-500">Technology:</span>
              <span className="font-mono font-bold text-indigo-700">{step.tech}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

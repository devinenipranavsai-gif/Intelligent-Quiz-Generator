import React from "react";
import { DifficultyLevel } from "../types";
import { Sliders, Sparkles, AlertCircle, Zap, ShieldCheck } from "lucide-react";

interface QuizConfigProps {
  numQuestions: number;
  setNumQuestions: (num: number) => void;
  difficulty: DifficultyLevel;
  setDifficulty: (level: DifficultyLevel) => void;
  isGenerating: boolean;
  onGenerate: () => void;
  hasSourceText: boolean;
  errorMessage: string | null;
}

export const QuizConfig: React.FC<QuizConfigProps> = ({
  numQuestions,
  setNumQuestions,
  difficulty,
  setDifficulty,
  isGenerating,
  onGenerate,
  hasSourceText,
  errorMessage,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-6">
      <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
        <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
          <Sliders className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-slate-900">Quiz Configuration</h2>
          <p className="text-xs text-slate-500">Tune question count, cognitive complexity, and format</p>
        </div>
      </div>

      {/* Number of Questions Slider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label htmlFor="num-questions-slider" className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
            Number of Questions
          </label>
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold text-sm">
            {numQuestions}
          </span>
        </div>
        <input
          id="num-questions-slider"
          type="range"
          min={3}
          max={15}
          step={1}
          value={numQuestions}
          onChange={(e) => setNumQuestions(Number(e.target.value))}
          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus:outline-none"
        />
        <div className="flex justify-between text-[11px] text-slate-400 font-mono">
          <span>3 min</span>
          <span>5 standard</span>
          <span>10 comprehensive</span>
          <span>15 max</span>
        </div>
      </div>

      {/* Difficulty Level Buttons */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
          Cognitive Difficulty
        </label>
        <div className="grid grid-cols-3 gap-2">
          {(["Easy", "Medium", "Hard"] as DifficultyLevel[]).map((level) => {
            const isSelected = difficulty === level;
            return (
              <button
                key={level}
                type="button"
                id={`difficulty-${level.toLowerCase()}`}
                onClick={() => setDifficulty(level)}
                className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all text-center ${
                  isSelected
                    ? level === "Easy"
                      ? "bg-emerald-50 border-emerald-300 text-emerald-800 shadow-xs ring-2 ring-emerald-500/20"
                      : level === "Medium"
                      ? "bg-blue-50 border-blue-300 text-blue-800 shadow-xs ring-2 ring-blue-500/20"
                      : "bg-purple-50 border-purple-300 text-purple-800 shadow-xs ring-2 ring-purple-500/20"
                    : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                <div>{level}</div>
                <div className="text-[10px] font-normal opacity-75 mt-0.5">
                  {level === "Easy" ? "Direct Recall" : level === "Medium" ? "Conceptual" : "Deep Analysis"}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quiz Format Box */}
      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-700">Quiz Format:</span>
          <span className="text-xs font-medium px-2 py-0.5 rounded bg-white text-indigo-700 border border-slate-200">
            Multiple Choice Questions (4 Options)
          </span>
        </div>
        <p className="text-[11px] text-slate-500">
          Architecture supports future True/False & Fill-in-the-blanks extensions.
        </p>
      </div>

      {/* Error display */}
      {errorMessage && (
        <div className="flex items-start gap-2.5 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Primary Generate Button */}
      <button
        id="btn-generate-quiz"
        type="button"
        disabled={!hasSourceText || isGenerating}
        onClick={onGenerate}
        className={`w-full py-3.5 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2.5 transition-all shadow-md ${
          !hasSourceText
            ? "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
            : isGenerating
            ? "bg-indigo-500 text-white cursor-wait"
            : "bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white shadow-indigo-200 hover:shadow-indigo-300"
        }`}
      >
        {isGenerating ? (
          <>
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            <span>Analyzing Document & Generating Questions...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            <span>Generate Quiz with AI</span>
          </>
        )}
      </button>

      <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
        <span>Grounded strictly on source content • Manual Fisher–Yates shuffled</span>
      </div>
    </div>
  );
};

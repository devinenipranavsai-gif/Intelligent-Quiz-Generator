import React, { useState } from "react";
import { Question, ShuffleLog } from "../types";
import {
  CheckCircle,
  HelpCircle,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  Send,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Info,
} from "lucide-react";

interface QuizPlayerProps {
  questions: Question[];
  userAnswers: Record<number, string>;
  setUserAnswers: React.Dispatch<React.SetStateAction<Record<number, string>>>;
  onSubmit: () => void;
  onReset: () => void;
  shuffleLogs: ShuffleLog[];
  sourceTitle: string;
}

export const QuizPlayer: React.FC<QuizPlayerProps> = ({
  questions,
  userAnswers,
  setUserAnswers,
  onSubmit,
  onReset,
  shuffleLogs,
  sourceTitle,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showShuffleAudit, setShowShuffleAudit] = useState(false);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);

  const totalQuestions = questions.length;
  const answeredCount = Object.keys(userAnswers).length;
  const unansweredCount = totalQuestions - answeredCount;
  const currentQuestion = questions[currentIndex];

  const handleSelectOption = (option: string) => {
    setUserAnswers((prev) => ({
      ...prev,
      [currentIndex]: option,
    }));
  };

  const optionLetters = ["A", "B", "C", "D"];

  return (
    <div className="space-y-6">
      {/* Top Banner & Progress */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                Active Assessment
              </span>
              <span className="text-xs text-slate-500 font-medium truncate max-w-xs">
                {sourceTitle || "Grounded Learning Material"}
              </span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 mt-1">
              Question {currentIndex + 1} of {totalQuestions}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowShuffleAudit(!showShuffleAudit)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors border border-slate-200"
              title="Inspect manual Fisher-Yates shuffle randomization algorithm"
            >
              <Shuffle className="w-3.5 h-3.5 text-indigo-600" />
              <span>Fisher–Yates Audit</span>
            </button>

            <button
              onClick={onReset}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Linear Progress Bar */}
        <div className="mt-4 space-y-2">
          <div className="flex justify-between text-xs font-medium text-slate-600">
            <span>
              {answeredCount} of {totalQuestions} Answered ({Math.round((answeredCount / totalQuestions) * 100)}%)
            </span>
            <span>{unansweredCount} Unanswered</span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-blue-600 transition-all duration-300 rounded-full"
              style={{ width: `${(answeredCount / totalQuestions) * 100}%` }}
            />
          </div>
        </div>

        {/* Question Quick Jump Pills */}
        <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-slate-100">
          {questions.map((_, idx) => {
            const isAnswered = userAnswers[idx] !== undefined;
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={idx}
                id={`btn-jump-q-${idx + 1}`}
                onClick={() => setCurrentIndex(idx)}
                className={`w-8 h-8 rounded-lg text-xs font-semibold transition-all ${
                  isCurrent
                    ? "bg-indigo-600 text-white shadow-xs scale-105"
                    : isAnswered
                    ? "bg-indigo-100 text-indigo-800 border border-indigo-200 hover:bg-indigo-200"
                    : "bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200"
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Fisher-Yates Audit Drawer */}
      {showShuffleAudit && (
        <div className="bg-slate-900 text-slate-100 rounded-2xl p-5 border border-slate-800 space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div className="flex items-center gap-2 text-indigo-400 font-bold">
              <Shuffle className="w-4 h-4" />
              <span>Fisher–Yates Manual Randomization Execution Trace</span>
            </div>
            <button
              onClick={() => setShowShuffleAudit(false)}
              className="text-slate-400 hover:text-white text-xs"
            >
              Close
            </button>
          </div>
          <p className="text-slate-400 text-[11px] leading-relaxed">
            The algorithm swapped elements backwards from array length - 1 down to 1 using uniform pseudo-random integers.
            The correct answer mapping remains logically tied to the answer text rather than its index position.
          </p>
          <div className="max-h-52 overflow-y-auto space-y-2 bg-slate-950 p-3 rounded-lg border border-slate-800">
            {shuffleLogs.map((log, i) => (
              <div key={i} className="space-y-1 pb-2 border-b border-slate-800/80 last:border-0">
                <div className="text-indigo-300 font-semibold">Q{log.questionIndex}: {log.question}</div>
                <div className="text-emerald-400">Correct Target Value: "{log.correctAnswer}"</div>
                <div className="text-slate-400 text-[10px]">
                  Original Ordering: [{log.originalOptions.map((o) => `"${o}"`).join(", ")}]
                </div>
                <div className="text-blue-300 text-[10px]">
                  Shuffled Ordering: [{log.shuffledOptions.map((o) => `"${o}"`).join(", ")}]
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Current Active Question Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
              Question {currentIndex + 1}
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
            {currentQuestion.question}
          </h3>
        </div>

        {/* 4 Multiple Choice Options */}
        <div className="space-y-3">
          {currentQuestion.options.map((option, optIdx) => {
            const letter = optionLetters[optIdx] || String(optIdx + 1);
            const isSelected = userAnswers[currentIndex] === option;

            return (
              <button
                key={optIdx}
                id={`option-q${currentIndex + 1}-${letter}`}
                onClick={() => handleSelectOption(option)}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-start gap-3.5 group ${
                  isSelected
                    ? "bg-indigo-50/80 border-indigo-600 text-slate-900 shadow-xs ring-2 ring-indigo-500/20"
                    : "bg-slate-50/60 border-slate-200/90 hover:border-slate-300 hover:bg-slate-100/70 text-slate-800"
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 transition-colors ${
                    isSelected
                      ? "bg-indigo-600 text-white"
                      : "bg-white border border-slate-300 text-slate-600 group-hover:border-indigo-400 group-hover:text-indigo-600"
                  }`}
                >
                  {letter}
                </span>
                <span className="text-sm font-medium pt-0.5 leading-relaxed flex-1">
                  {option}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bottom Navigation & Submit Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              id="btn-prev-question"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <button
              id="btn-next-question"
              disabled={currentIndex === totalQuestions - 1}
              onClick={() => setCurrentIndex((prev) => Math.min(totalQuestions - 1, prev + 1))}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="w-full sm:w-auto">
            <button
              id="btn-submit-quiz"
              onClick={() => {
                if (unansweredCount > 0) {
                  setShowConfirmSubmit(true);
                } else {
                  onSubmit();
                }
              }}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold shadow-md shadow-emerald-200 hover:shadow-emerald-300 transition-all"
            >
              <Send className="w-4 h-4" />
              <span>Submit Assessment</span>
            </button>
          </div>
        </div>
      </div>

      {/* Unanswered Confirmation Modal */}
      {showConfirmSubmit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-amber-600">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Unanswered Questions</h3>
                <p className="text-xs text-slate-500">
                  You still have {unansweredCount} unanswered question{unansweredCount > 1 ? "s" : ""}.
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-600">
              Are you sure you want to submit now? Unanswered questions will be scored as 0.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                onClick={() => setShowConfirmSubmit(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 border border-slate-200"
              >
                Keep Answering
              </button>
              <button
                onClick={() => {
                  setShowConfirmSubmit(false);
                  onSubmit();
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
              >
                Confirm & Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

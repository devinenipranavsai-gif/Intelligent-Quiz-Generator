import React from "react";
import { Sparkles, Code2, Play, GitBranch, Layers } from "lucide-react";

interface NavbarProps {
  activeTab: "app" | "code" | "pipeline";
  setActiveTab: (tab: "app" | "code" | "pipeline") => void;
  hasActiveQuiz: boolean;
  isSubmitted: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  hasActiveQuiz,
  isSubmitted,
}) => {
  return (
    <header className="border-b border-slate-200 bg-white/95 backdrop-blur-sm sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-500 flex items-center justify-center text-white shadow-md shadow-indigo-100">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-lg tracking-tight">QuizGenius AI</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                  PS-02 Prototype
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Intelligent Quiz Generator from Document / PDF / URL
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100/90 rounded-xl border border-slate-200/80">
            <button
              id="nav-tab-app"
              onClick={() => setActiveTab("app")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === "app"
                  ? "bg-white text-slate-900 shadow-xs font-semibold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
              }`}
            >
              <Play className="w-4 h-4 text-indigo-600" />
              <span>Interactive Quiz App</span>
              {hasActiveQuiz && !isSubmitted && (
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              )}
              {isSubmitted && (
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
              )}
            </button>

            <button
              id="nav-tab-code"
              onClick={() => setActiveTab("code")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === "code"
                  ? "bg-white text-slate-900 shadow-xs font-semibold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
              }`}
            >
              <Code2 className="w-4 h-4 text-blue-600" />
              <span>Python Code & VS Code Guide</span>
            </button>

            <button
              id="nav-tab-pipeline"
              onClick={() => setActiveTab("pipeline")}
              className={`hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === "pipeline"
                  ? "bg-white text-slate-900 shadow-xs font-semibold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
              }`}
            >
              <Layers className="w-4 h-4 text-purple-600" />
              <span>PS-02 Pipeline</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

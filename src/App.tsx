import React, { useState } from "react";
import { SourceMode, DifficultyLevel, Question, QuizScoreSummary, TableRowData, ShuffleLog } from "./types";
import { SAMPLE_MATERIALS } from "./data/sampleMaterials";
import { cleanText, calculatePerformanceTier } from "./utils/textProcessing";
import { shuffleQuizQuestions } from "./utils/shuffle";
import { Navbar } from "./components/Navbar";
import { SourceInput } from "./components/SourceInput";
import { QuizConfig } from "./components/QuizConfig";
import { QuizPlayer } from "./components/QuizPlayer";
import { ResultsView } from "./components/ResultsView";
import { PythonProjectExport } from "./components/PythonProjectExport";
import { ArchitectureView } from "./components/ArchitectureView";
import { BookOpen, Sparkles, CheckCircle2, ArrowRight } from "lucide-react";

export default function App() {
  // Navigation & View Tabs
  const [activeNavTab, setActiveNavTab] = useState<"app" | "code" | "pipeline">("app");

  // Source Input State (Defaults to Computer Architecture sample)
  const [sourceMode, setSourceMode] = useState<SourceMode>("text");
  const [rawText, setRawText] = useState<string>(SAMPLE_MATERIALS[0].content);
  const [sourceTitle, setSourceTitle] = useState<string>(SAMPLE_MATERIALS[0].title);
  const [sourceMetadata, setSourceMetadata] = useState<{
    pageCount?: number;
    fileName?: string;
    url?: string;
    charCount: number;
    wordCount: number;
  }>({
    fileName: `${SAMPLE_MATERIALS[0].title}.txt`,
    charCount: SAMPLE_MATERIALS[0].content.length,
    wordCount: SAMPLE_MATERIALS[0].content.split(/\s+/).filter(Boolean).length,
  });

  // Quiz Configuration State
  const [numQuestions, setNumQuestions] = useState<number>(5);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>("Medium");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Active Quiz State
  const [questions, setQuestions] = useState<Question[]>([]);
  const [shuffleLogs, setShuffleLogs] = useState<ShuffleLog[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  // Results State
  const [quizSummary, setQuizSummary] = useState<QuizScoreSummary | null>(null);
  const [resultsTableData, setResultsTableData] = useState<TableRowData[]>([]);

  // Action: Generate Quiz from Backend
  const handleGenerateQuiz = async () => {
    const cleaned = cleanText(rawText);
    if (!cleaned || cleaned.length < 40) {
      setGenerationError("Please provide at least 40 characters of meaningful source text.");
      return;
    }

    setIsGenerating(true);
    setGenerationError(null);

    try {
      const res = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceText: cleaned,
          numQuestions,
          difficulty,
          quizType: "Multiple Choice Questions",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate quiz.");
      }

      if (!data.questions || !Array.isArray(data.questions) || data.questions.length === 0) {
        throw new Error("No questions were returned by the AI model.");
      }

      // Apply Fisher-Yates manual shuffle to option ordering & question sequence
      const { shuffledQuestions, logs } = shuffleQuizQuestions(data.questions);

      setQuestions(shuffledQuestions);
      setShuffleLogs(logs);
      setUserAnswers({});
      setIsSubmitted(false);
      setQuizSummary(null);
      setResultsTableData([]);

      // Auto-scroll into quiz player smoothly
      window.scrollTo({ top: 400, behavior: "smooth" });
    } catch (err: any) {
      console.error("Quiz generation error:", err);
      setGenerationError(err.message || "An error occurred while generating questions.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Action: Submit and Evaluate Answers
  const handleSubmitQuiz = () => {
    const total = questions.length;
    let correctCount = 0;
    const tableData: TableRowData[] = [];

    questions.forEach((q, idx) => {
      const selected = userAnswers[idx];
      const isAnswered = selected !== undefined && selected !== null && selected !== "";
      const isCorrect = isAnswered && selected.trim() === q.answer.trim();

      if (isCorrect) {
        correctCount += 1;
      }

      tableData.push({
        questionNumber: idx + 1,
        questionText: q.question,
        selectedAnswer: selected || "Unanswered",
        correctAnswer: q.answer,
        result: isCorrect ? "Correct" : isAnswered ? "Wrong" : "Unanswered",
        explanation: q.explanation || "Derived strictly from source text.",
      });
    });

    const answeredCount = Object.keys(userAnswers).length;
    const wrongCount = total - correctCount - (total - answeredCount);
    const unansweredCount = total - answeredCount;
    const percentage = Math.round((correctCount / total) * 100);
    const tier = calculatePerformanceTier(percentage);

    const summary: QuizScoreSummary = {
      totalQuestions: total,
      answeredCount,
      correctAnswers: correctCount,
      wrongAnswers: Math.max(0, wrongCount),
      unansweredQuestions: Math.max(0, unansweredCount),
      score: correctCount,
      percentage,
      performanceTier: tier,
      submittedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setQuizSummary(summary);
    setResultsTableData(tableData);
    setIsSubmitted(true);

    window.scrollTo({ top: 300, behavior: "smooth" });
  };

  // Action: Retake Same Quiz
  const handleRetakeQuiz = () => {
    setUserAnswers({});
    setIsSubmitted(false);
    setQuizSummary(null);
    setResultsTableData([]);
    window.scrollTo({ top: 300, behavior: "smooth" });
  };

  // Action: Reset Everything for New Source
  const handleNewQuiz = () => {
    setQuestions([]);
    setUserAnswers({});
    setIsSubmitted(false);
    setQuizSummary(null);
    setResultsTableData([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col selection:bg-indigo-100 selection:text-indigo-900">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeNavTab}
        setActiveTab={setActiveNavTab}
        hasActiveQuiz={questions.length > 0}
        isSubmitted={isSubmitted}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* VIEW 1: INTERACTIVE QUIZ APP */}
        {activeNavTab === "app" && (
          <div className="space-y-8">
            {/* When Quiz is NOT yet generated or when editing source */}
            {questions.length === 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Column: Source Material Ingestion */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="space-y-1">
                    <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                      Step 1: Provide Learning Material
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500">
                      Upload any PDF document, enter a webpage URL, or paste your study notes.
                    </p>
                  </div>

                  <SourceInput
                    sourceMode={sourceMode}
                    setSourceMode={setSourceMode}
                    rawText={rawText}
                    setRawText={setRawText}
                    sourceTitle={sourceTitle}
                    setSourceTitle={setSourceTitle}
                    sourceMetadata={sourceMetadata}
                    setSourceMetadata={setSourceMetadata}
                  />
                </div>

                {/* Right Column: Quiz Configuration & Generator */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="space-y-1">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                      Step 2: Configure & Generate
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500">
                      Specify questions and cognitive difficulty level.
                    </p>
                  </div>

                  <QuizConfig
                    numQuestions={numQuestions}
                    setNumQuestions={setNumQuestions}
                    difficulty={difficulty}
                    setDifficulty={setDifficulty}
                    isGenerating={isGenerating}
                    onGenerate={handleGenerateQuiz}
                    hasSourceText={Boolean(rawText && rawText.trim().length >= 40)}
                    errorMessage={generationError}
                  />
                </div>
              </div>
            )}

            {/* When Quiz is Generated and User is taking the Quiz */}
            {questions.length > 0 && !isSubmitted && (
              <div className="max-w-4xl mx-auto space-y-6">
                <QuizPlayer
                  questions={questions}
                  userAnswers={userAnswers}
                  setUserAnswers={setUserAnswers}
                  onSubmit={handleSubmitQuiz}
                  onReset={handleNewQuiz}
                  shuffleLogs={shuffleLogs}
                  sourceTitle={sourceTitle}
                />
              </div>
            )}

            {/* When Quiz is Submitted and Results are Calculated */}
            {questions.length > 0 && isSubmitted && quizSummary && (
              <div className="max-w-5xl mx-auto space-y-6">
                <ResultsView
                  questions={questions}
                  summary={quizSummary}
                  tableData={resultsTableData}
                  onRetake={handleRetakeQuiz}
                  onNewQuiz={handleNewQuiz}
                  sourceTitle={sourceTitle}
                />
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: PYTHON CODE & WINDOWS VS CODE GUIDE */}
        {activeNavTab === "code" && <PythonProjectExport />}

        {/* VIEW 3: SYSTEM ARCHITECTURE & PIPELINE */}
        {activeNavTab === "pipeline" && <ArchitectureView />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© PS-02: Intelligent Quiz Generator • Python, Streamlit, PyPDF2, Pandas, Plotly & Gemini AI</p>
          <div className="flex items-center gap-4 text-slate-600 font-medium">
            <span>Windows VS Code Ready</span>
            <span>•</span>
            <span>Manual Fisher–Yates Randomization</span>
            <span>•</span>
            <span>CSV DataFrame Export</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

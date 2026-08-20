import React, { useState } from "react";
import { PYTHON_PROJECT_FILES, PythonFileItem } from "../data/pythonProjectFiles";
import {
  Code2,
  Copy,
  Check,
  Download,
  Terminal,
  FileCode2,
  FolderTree,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  Info,
} from "lucide-react";

export const PythonProjectExport: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<PythonFileItem>(PYTHON_PROJECT_FILES[0]);
  const [copied, setCopied] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyCommand = (cmd: string, id: string) => {
    navigator.clipboard.writeText(cmd);
    setCopiedCmd(id);
    setTimeout(() => setCopiedCmd(null), 2000);
  };

  const handleDownloadFile = (file: PythonFileItem) => {
    const blob = new Blob([file.content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadAll = () => {
    PYTHON_PROJECT_FILES.forEach((file, index) => {
      setTimeout(() => {
        handleDownloadFile(file);
      }, index * 200);
    });
  };

  return (
    <div className="space-y-8">
      {/* Overview Header */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                Windows VS Code Ready
              </span>
              <span className="text-xs text-slate-500 font-semibold">Python 3.10+ • Streamlit</span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              PS-02 Complete Python Streamlit Project Codebase
            </h2>
            <p className="text-sm text-slate-600 max-w-3xl">
              Download and inspect the standalone Python codebase implementing the entire PS-02 specification with PyPDF2, BeautifulSoup, OpenAI API, manual Fisher–Yates shuffling, Pandas, and Plotly.
            </p>
          </div>

          <button
            onClick={handleDownloadAll}
            className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-200 transition-all shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Download All 6 Project Files</span>
          </button>
        </div>
      </div>

      {/* VS Code Windows Terminal Guide */}
      <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 sm:p-8 text-white shadow-xl space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
          <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-100">Windows VS Code Execution Quick Guide</h3>
            <p className="text-xs text-slate-400">Execute these commands in your VS Code integrated terminal</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          {/* Step 1 */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 space-y-2">
            <div className="flex items-center justify-between text-slate-400">
              <span className="font-sans font-semibold text-indigo-400">Step 1: Create Virtual Environment</span>
              <button
                onClick={() => handleCopyCommand("python -m venv venv", "cmd1")}
                className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1"
              >
                {copiedCmd === "cmd1" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedCmd === "cmd1" ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <div className="text-emerald-400 bg-slate-900 p-2.5 rounded-lg">python -m venv venv</div>
          </div>

          {/* Step 2 */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 space-y-2">
            <div className="flex items-center justify-between text-slate-400">
              <span className="font-sans font-semibold text-indigo-400">Step 2: Activate Virtual Environment</span>
              <button
                onClick={() => handleCopyCommand("venv\\Scripts\\activate", "cmd2")}
                className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1"
              >
                {copiedCmd === "cmd2" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedCmd === "cmd2" ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <div className="text-emerald-400 bg-slate-900 p-2.5 rounded-lg">venv\Scripts\activate</div>
          </div>

          {/* Step 3 */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 space-y-2">
            <div className="flex items-center justify-between text-slate-400">
              <span className="font-sans font-semibold text-indigo-400">Step 3: Install Required Dependencies</span>
              <button
                onClick={() => handleCopyCommand("pip install -r requirements.txt", "cmd3")}
                className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1"
              >
                {copiedCmd === "cmd3" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedCmd === "cmd3" ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <div className="text-emerald-400 bg-slate-900 p-2.5 rounded-lg">pip install -r requirements.txt</div>
          </div>

          {/* Step 4 */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 space-y-2">
            <div className="flex items-center justify-between text-slate-400">
              <span className="font-sans font-semibold text-indigo-400">Step 4: Launch Streamlit App</span>
              <button
                onClick={() => handleCopyCommand("streamlit run app.py", "cmd4")}
                className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1"
              >
                {copiedCmd === "cmd4" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedCmd === "cmd4" ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <div className="text-emerald-400 bg-slate-900 p-2.5 rounded-lg">streamlit run app.py</div>
          </div>
        </div>
      </div>

      {/* Code Browser & Editor Viewer */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        {/* File Tabs */}
        <div className="border-b border-slate-200 bg-slate-50/80 p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {PYTHON_PROJECT_FILES.map((file) => {
              const isSelected = selectedFile.filename === file.filename;
              return (
                <button
                  key={file.filename}
                  onClick={() => setSelectedFile(file)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold font-mono transition-all ${
                    isSelected
                      ? "bg-slate-900 text-white shadow-xs"
                      : "bg-white text-slate-700 hover:bg-slate-200/60 border border-slate-200"
                  }`}
                >
                  <FileCode2 className={`w-3.5 h-3.5 ${isSelected ? "text-indigo-400" : "text-slate-400"}`} />
                  <span>{file.filename}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyCode}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors shadow-xs"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-600">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>Copy File Code</span>
                </>
              )}
            </button>

            <button
              onClick={() => handleDownloadFile(selectedFile)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download {selectedFile.filename}</span>
            </button>
          </div>
        </div>

        {/* File Description Header */}
        <div className="p-4 bg-indigo-50/40 border-b border-indigo-100 flex items-center justify-between text-xs text-indigo-900">
          <span className="font-medium">{selectedFile.description}</span>
          <span className="font-mono text-slate-500">{selectedFile.content.split("\n").length} lines</span>
        </div>

        {/* Syntax-Highlighted Code Pre Block */}
        <div className="p-4 sm:p-6 bg-slate-950 text-slate-200 overflow-x-auto font-mono text-xs leading-relaxed max-h-[600px] overflow-y-auto">
          <pre>
            <code>{selectedFile.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};

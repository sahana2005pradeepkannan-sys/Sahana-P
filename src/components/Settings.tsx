import { useState } from "react";
import { Settings as SettingsIcon, Shield, Sliders, Database, Eye, RefreshCw, User, CheckCircle, Info } from "lucide-react";

interface SettingsProps {
  user: { fullName: string; email: string; username: string } | null;
  onClearHistory: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export default function Settings({ user, onClearHistory, darkMode, onToggleDarkMode }: SettingsProps) {
  const [companyTarget, setCompanyTarget] = useState<"FAANG" | "Startup" | "Enterprise">("FAANG");
  const [assessmentStyle, setAssessmentStyle] = useState<"standard" | "tough" | "supportive">("standard");
  const [llmEngine, setLlmEngine] = useState("gemini-3.5-flash");
  const [saveConfirmation, setSaveConfirmation] = useState(false);

  const handleSave = () => {
    setSaveConfirmation(true);
    setTimeout(() => setSaveConfirmation(false), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-6 space-y-6 pb-16">
      {/* Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-blue-600 animate-spin" style={{ animationDuration: "10s" }} />
          Preparation Settings
        </h2>
        <p className="text-xs text-slate-500">
          Personalize AI persona parameters, assessment toughness, company targets, and local database storage.
        </p>
      </div>

      {/* Main Settings Card */}
      <div className="bg-white border border-slate-100 rounded-2xl p-5 md:p-6 shadow-sm space-y-6">
        
        {/* Profile Details Block */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide flex items-center gap-2 pb-2 border-b border-slate-50">
            <User className="w-4 h-4 text-slate-400" /> User Profile Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <span className="text-[10px] text-slate-400 font-mono">FULL NAME</span>
              <p className="text-xs font-bold text-slate-800 bg-slate-50 border border-slate-100/50 px-3.5 py-2.5 rounded-xl">{user?.fullName || "Candidate User"}</p>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] text-slate-400 font-mono">EMAIL ADDRESS</span>
              <p className="text-xs font-bold text-slate-800 bg-slate-50 border border-slate-100/50 px-3.5 py-2.5 rounded-xl">{user?.email || "candidate@prepsys.local"}</p>
            </div>
          </div>
        </div>

        {/* AI Parameters Block */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide flex items-center gap-2 pb-2 border-b border-slate-50">
            <Sliders className="w-4 h-4 text-slate-400" /> AI Interrogator Tuning
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Target Tier selection */}
            <div className="space-y-1.5">
              <span className="text-[10px] text-slate-400 font-mono">TARGET COMPANY STYLE</span>
              <div className="grid grid-cols-3 gap-2">
                {(["FAANG", "Startup", "Enterprise"] as const).map((style) => (
                  <button
                    key={style}
                    onClick={() => setCompanyTarget(style)}
                    className={`p-2.5 rounded-xl text-xs font-bold font-sans border transition-all cursor-pointer ${
                      companyTarget === style
                        ? "bg-blue-50 border-blue-200 text-blue-700 shadow-sm"
                        : "bg-white border-slate-100 text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            {/* Assessment strictness */}
            <div className="space-y-1.5">
              <span className="text-[10px] text-slate-400 font-mono">INTERACTION TOUGHNESS</span>
              <div className="grid grid-cols-3 gap-2">
                {(["standard", "tough", "supportive"] as const).map((style) => (
                  <button
                    key={style}
                    onClick={() => setAssessmentStyle(style)}
                    className={`p-2.5 rounded-xl text-xs font-bold font-sans border transition-all capitalize cursor-pointer ${
                      assessmentStyle === style
                        ? "bg-blue-50 border-blue-200 text-blue-700 shadow-sm"
                        : "bg-white border-slate-100 text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Theme Settings Block */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <Eye className="w-4 h-4 text-slate-400" /> Interface Customization
          </h3>
          <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 p-4 rounded-xl">
            <div>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Application UI Theme</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">Toggle between professional clean light mode and eye-safe deep slate dark mode.</p>
            </div>
            <button
              onClick={onToggleDarkMode}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                darkMode ? "bg-indigo-600" : "bg-slate-300"
               }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  darkMode ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Environment Secrets Info Block */}
        <div className="space-y-4 bg-blue-50/30 border border-blue-100 rounded-2xl p-5">
          <h3 className="text-xs font-bold text-blue-900 uppercase tracking-wide flex items-center gap-2 pb-1">
            <Shield className="w-4 h-4 text-blue-600" /> Privacy & API Key Protection
          </h3>
          <p className="text-xs text-blue-800 leading-relaxed font-sans">
            Your API keys and uploaded resumes are stored and processed safely. In compliance with high security standards, all Gemini LLM requests are run server-side via the backend proxy so that your API credentials are never exposed directly to client-side browsers.
          </p>
          <div className="bg-white/80 border border-blue-100 rounded-xl p-3 text-[11px] font-mono text-blue-700 space-y-1">
            <span className="font-bold">Active Configuration:</span>
            <div className="flex items-center justify-between mt-1">
              <span>Primary Model: <span className="font-bold text-slate-800">{llmEngine}</span></span>
              <span className="text-emerald-600 font-bold flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" /> SECURE ROOT PROXY
              </span>
            </div>
          </div>
        </div>

        {/* Action Triggers */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100">
          {/* Danger zone delete */}
          <button
            onClick={() => {
              if (confirm("Are you sure you want to purge all mock interview transcripts, resume caches, and diagnostic progress stats? This is irreversible.")) {
                onClearHistory();
                alert("Storage cleared successfully.");
              }
            }}
            className="px-4 py-2 text-xs font-bold font-mono uppercase text-red-500 hover:bg-red-50 border border-red-200 rounded-xl cursor-pointer transition-all w-full sm:w-auto text-center"
          >
            Clear Local Cached Transcripts
          </button>

          <button
            onClick={handleSave}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 font-sans text-xs font-bold text-white rounded-xl shadow-sm hover:shadow-md transition-all w-full sm:w-auto text-center cursor-pointer flex items-center justify-center gap-2"
          >
            {saveConfirmation ? (
              <>
                <CheckCircle className="w-4 h-4" /> Tuning Applied
              </>
            ) : (
              "Save Preferences"
            )}
          </button>
        </div>

      </div>
    </div>
  );
}

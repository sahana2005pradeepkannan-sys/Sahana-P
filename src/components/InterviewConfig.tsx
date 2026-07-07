import React, { useState } from "react";
import { Play, Settings, BookOpen, Clock, Layers, Sparkles, Building, Volume2, Shield, Info } from "lucide-react";
import { InterviewConfig as IConfig } from "../types";

interface InterviewConfigProps {
  onStart: (config: IConfig) => void;
  hasResume: boolean;
}

export default function InterviewConfig({ onStart, hasResume }: InterviewConfigProps) {
  const [jobRole, setJobRole] = useState("Software Engineer");
  const [programmingLanguage, setProgrammingLanguage] = useState("Python");
  const [experienceLevel, setExperienceLevel] = useState<IConfig["experienceLevel"]>("Mid Level");
  const [difficulty, setDifficulty] = useState<IConfig["difficulty"]>("Medium");
  const [interviewType, setInterviewType] = useState<IConfig["interviewType"]>("Technical");
  const [numberOfQuestions, setNumberOfQuestions] = useState(5);
  
  // Advanced parameters
  const [interviewMode, setInterviewMode] = useState("Full Mock Interview");
  const [company, setCompany] = useState("Google");
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  const interviewModes = [
    "Full Mock Interview",
    "HR Interview",
    "Technical Interview",
    "Coding Interview",
    "Behavioral Interview",
    "System Design Interview",
    "Aptitude & Logical Reasoning",
    "Group Discussion Practice",
    "Company-Specific Interview"
  ];

  const companies = [
    "Google",
    "Microsoft",
    "Amazon",
    "TCS",
    "Infosys",
    "Accenture",
    "Cognizant",
    "Wipro",
    "Zoho",
    "Capgemini",
    "Generic Tech"
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStart({
      jobRole,
      programmingLanguage,
      experienceLevel,
      difficulty,
      interviewType: interviewType,
      numberOfQuestions,
      interviewMode,
      company,
      voiceEnabled,
    });
  };

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-6 space-y-6">
      <div className="space-y-2 text-center md:text-left">
        <div className="flex items-center justify-center md:justify-start gap-2">
          <Sparkles className="w-5 h-5 text-blue-600 animate-pulse" />
          <h2 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight">Configure Your Mock Interview Suite</h2>
        </div>
        <p className="text-xs text-slate-500 font-sans leading-relaxed">
          Select your target company, interview mode, difficulty metrics, and toggle voice interactions for a fully immersive virtual recruiter simulation.
        </p>
      </div>

      {!hasResume && (
        <div className="bg-amber-50 text-amber-900 border border-amber-200 text-xs p-4 rounded-2xl space-y-1.5 font-sans shadow-sm">
          <p className="font-bold flex items-center gap-1.5">
            <Info className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Unlock Personalized Resume RAG Grounding</span>
          </p>
          <p className="text-amber-800/95 leading-relaxed">
            You haven't uploaded a resume yet. While you can continue with standard questioning,
            uploading a resume first allows the interviewer to probe you on your actual projects,
            languages, and duration achievements.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white border border-slate-100 rounded-2xl p-5 md:p-6 space-y-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Mock Interview Mode Selector */}
          <div className="space-y-1.5 col-span-1 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-blue-500" />
              <span>Mock Interview Mode</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {interviewModes.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setInterviewMode(mode);
                    // Automatically adjust interviewType based on mode
                    if (mode.includes("HR") || mode.includes("Behavioral")) {
                      setInterviewType("HR");
                    } else if (mode.includes("Technical") || mode.includes("System Design") || mode.includes("Coding")) {
                      setInterviewType("Technical");
                    } else {
                      setInterviewType("Hybrid");
                    }
                  }}
                  className={`p-2.5 rounded-xl text-xs font-bold border transition-all text-left cursor-pointer ${
                    interviewMode === mode
                      ? "bg-blue-50 border-blue-200 text-blue-700 shadow-sm"
                      : "bg-white border-slate-100 text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Target Company Selector */}
          <div className="space-y-1.5 col-span-1 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Building className="w-3.5 h-3.5 text-blue-500" />
              <span>Target Company Framework</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {companies.map((co) => (
                <button
                  key={co}
                  type="button"
                  onClick={() => setCompany(co)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    company === co
                      ? "bg-blue-50 border-blue-200 text-blue-700 shadow-sm"
                      : "bg-white border-slate-100 text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  🏢 {co}
                </button>
              ))}
            </div>
          </div>

          {/* Job Role Input */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Settings className="w-3.5 h-3.5 text-slate-400" />
              <span>Job Role</span>
            </label>
            <select
              value={jobRole}
              onChange={(e) => setJobRole(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-xs font-semibold text-slate-700 outline-none cursor-pointer focus:bg-white"
            >
              <option value="Software Engineer">Software Engineer</option>
              <option value="Frontend Developer">Frontend Developer</option>
              <option value="Backend Developer">Backend Developer</option>
              <option value="Data Scientist">Data Scientist</option>
              <option value="DevOps Engineer">DevOps Engineer</option>
              <option value="Product Manager">Product Manager</option>
              <option value="Business Analyst">Business Analyst</option>
            </select>
          </div>

          {/* Programming Language Selector */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-slate-400" />
              <span>Technology / Core Stack</span>
            </label>
            <select
              value={programmingLanguage}
              onChange={(e) => setProgrammingLanguage(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-xs font-semibold text-slate-700 outline-none cursor-pointer focus:bg-white"
            >
              <option value="Python">Python</option>
              <option value="Java">Java</option>
              <option value="SQL">SQL</option>
              <option value="JavaScript">JavaScript / TypeScript</option>
              <option value="C++">C++</option>
              <option value="Go">Go</option>
              <option value="Agnostic/None">Agnostic / None</option>
            </select>
          </div>

          {/* Experience level */}
          <div className="space-y-1.5 col-span-1 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-slate-400" />
              <span>Experience level</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["Entry Level", "Mid Level", "Senior Level"] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setExperienceLevel(level)}
                  className={`py-2.5 text-xs font-bold border transition-all rounded-xl cursor-pointer ${
                    experienceLevel === level
                      ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                      : "bg-white border-slate-100 text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty Level */}
          <div className="space-y-1.5 col-span-1 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-slate-400" />
              <span>Expected Round Rigidity (Difficulty)</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["Easy", "Medium", "Hard"] as const).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setDifficulty(diff)}
                  className={`py-2.5 text-xs font-bold border transition-all rounded-xl cursor-pointer ${
                    difficulty === diff
                      ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                      : "bg-white border-slate-100 text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>

          {/* Question Limit Slider */}
          <div className="space-y-1.5 col-span-1 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Simulation Turn Threshold</span>
              </span>
              <span className="text-xs text-blue-600 font-bold">{numberOfQuestions} Turns/Questions</span>
            </label>
            <input
              type="range"
              min="3"
              max="10"
              value={numberOfQuestions}
              onChange={(e) => setNumberOfQuestions(parseInt(e.target.value))}
              className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600 border border-slate-100 mt-2"
            />
          </div>

          {/* Voice Interaction Flag */}
          <div className="space-y-1.5 col-span-1 md:col-span-2 bg-blue-50/20 border border-blue-100/30 p-4 rounded-xl flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Volume2 className="w-4 h-4 text-blue-600" /> Voice-Interactive Recruiter Mode
              </h4>
              <p className="text-[10px] text-slate-500">
                Enables advanced Text-to-Speech synthesizer & real-time Speech-to-Text dictation.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setVoiceEnabled(!voiceEnabled)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                voiceEnabled
                  ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                  : "bg-white border-slate-100 text-slate-400 hover:bg-slate-50"
              }`}
            >
              {voiceEnabled ? "ENABLED" : "DISABLED"}
            </button>
          </div>

        </div>

        <button
          type="submit"
          className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-sans text-xs font-bold uppercase rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm hover:shadow"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>Launch Recruiter Simulation Room</span>
        </button>
      </form>
    </div>
  );
}

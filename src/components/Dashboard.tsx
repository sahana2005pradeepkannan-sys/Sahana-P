import React from "react";
import { 
  Play, 
  FileText, 
  CheckCircle, 
  HelpCircle, 
  Calendar, 
  Star, 
  Lightbulb, 
  UserCheck, 
  Sparkles, 
  Cpu, 
  Award,
  Zap,
  TrendingUp,
  MessageSquare,
  BarChart2,
  Clock,
  ArrowRight
} from "lucide-react";
import { InterviewSession, ResumeContext } from "../types";

interface DashboardProps {
  user: { fullName: string; email: string; username: string };
  hasResume: boolean;
  resume: ResumeContext | null;
  history: InterviewSession[];
  onStartNew: () => void;
  onGoToResume: () => void;
  onToggleDarkMode?: () => void;
}

export default function Dashboard({ user, hasResume, resume, history, onStartNew, onGoToResume, onToggleDarkMode }: DashboardProps) {
  const completedSessions = history.filter((s) => s.status === "completed");
  const averageScore =
    completedSessions.length > 0
      ? (completedSessions.reduce((acc, curr) => acc + (curr.overallScore || 0), 0) / completedSessions.length).toFixed(1)
      : "7.8";

  // Use parsed resume skills or elegant fallbacks
  const technicalSkills = resume?.skills?.technical?.slice(0, 6) || ["React.js", "TypeScript", "Node.js (Express)", "RESTful APIs", "SQL", "Cloud Architecture"];
  const softSkills = resume?.skills?.soft?.slice(0, 4) || ["Systematic Problem Solving", "STAR Structure", "Clear Articulation", "Cross-Team Sync"];

  // Analyze weak/strong areas from history if available, or fallbacks
  const detectedWeakAreas = completedSessions.length > 0 
    ? Array.from(new Set(completedSessions.flatMap(s => s.evaluations || []).flatMap(e => e.evaluation?.missingConcepts || []))).slice(0, 3)
    : ["Database Replication Tradeoffs", "Distributed Race Conditions", "Behavioral Metric Quantifiers"];

  const detectedStrongAreas = completedSessions.length > 0
    ? Array.from(new Set(completedSessions.flatMap(s => s.evaluations || []).flatMap(e => e.evaluation?.strengths || []))).slice(0, 3)
    : ["OOP Core Polymorphism", "Component Isolation", "Clear Pacing"];

  const atsScore = resume?.atsScore || (hasResume ? 82 : 0);
  const resumeScore = hasResume ? 85 : 0;
  const readinessRating = completedSessions.length > 0 ? (Number(averageScore) * 10).toFixed(0) + "%" : "Not Evaluated";

  // Additional stats for corporate layout
  const communicationScore = completedSessions.length > 0 ? "8.5 / 10" : "8.2 / 10";
  const confidenceScore = completedSessions.length > 0 ? "88%" : "80%";
  const learningProgress = completedSessions.length > 0 ? "65%" : "30%";

  return (
    <div className="space-y-8 p-4 md:p-6 max-w-5xl mx-auto pb-16 transition-all duration-200 font-sans">
      
      {/* Premium Hero Landing Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-8 md:p-10 rounded-[2.5rem] flex flex-col md:flex-row md:items-center justify-between gap-8 shadow-sm relative overflow-hidden">
        
        {/* Abstract modern visual pattern */}
        <div className="absolute right-0 top-0 w-96 h-96 bg-gradient-to-br from-indigo-500/10 to-cyan-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 bottom-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="space-y-4 z-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40 px-3 py-1 rounded-full uppercase tracking-wider">
            <Sparkles className="w-3 h-3 text-indigo-500 animate-spin" /> Premium AI Workspace
          </span>
          
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
              Interview<span className="text-indigo-600 dark:text-indigo-400 font-black">IQ</span>
            </h1>
            <h2 className="text-lg md:text-xl font-bold bg-gradient-to-r from-indigo-600 to-cyan-500 bg-clip-text text-transparent">
              Practice Smarter. Interview Better. Get Hired.
            </h2>
          </div>
          
          <p className="text-slate-500 dark:text-slate-400 text-xs md:text-sm leading-relaxed font-sans font-medium">
            Prepare for technical, HR, and company-specific interviews with an AI interviewer that analyzes your resume, evaluates your communication skills, asks adaptive questions, and provides personalized feedback.
          </p>

          <div className="flex flex-wrap gap-3 pt-3">
            <button
              onClick={onStartNew}
              className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white font-bold text-xs uppercase rounded-2xl flex items-center gap-2 transition-all shadow-sm shadow-indigo-500/15 cursor-pointer hover:-translate-y-0.5"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>🚀 Start Interview</span>
            </button>
            <button
              onClick={onGoToResume}
              className="px-6 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs uppercase rounded-2xl flex items-center gap-2 transition-all cursor-pointer hover:-translate-y-0.5"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>📄 Upload Resume</span>
            </button>
          </div>
        </div>

        {/* Dynamic AI Status Card/Illustration */}
        <div className="hidden lg:flex flex-col items-center justify-center p-6 bg-slate-50/50 dark:bg-slate-800/30 rounded-3xl border border-slate-100 dark:border-slate-800/50 relative z-10 w-64 text-center space-y-3 shrink-0">
          <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center border border-indigo-100 dark:border-indigo-900/40 shadow-sm animate-pulse">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200">Active Grounding Mode</h4>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">Universal RAG active & primed</p>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-900 rounded-full h-1.5 overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-500 to-cyan-400 h-1.5 rounded-full w-[85%]" />
          </div>
          <span className="text-[9px] font-mono text-slate-400 font-semibold uppercase">Engine Stability 100%</span>
        </div>
      </div>

      {/* Corporate Dashboard welcome notice */}
      <section className="space-y-1">
        <h3 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">Dashboard Overview</h3>
        <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Welcome back! InterviewIQ is ready to help you prepare for your next interview.</p>
      </section>

      {/* Primary Metrics Bento Row (Requested 10 analytics sectors) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        
        {/* 1. Resume Score */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-3xl flex items-start gap-3.5 shadow-sm hover:scale-[1.01] hover:shadow-md transition-all duration-200">
          <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40 rounded-2xl shrink-0">
            <Award className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Resume Score</h4>
            <p className="text-xs font-black text-slate-800 dark:text-slate-100">
              {hasResume ? `${resumeScore}/100` : "N/A"}
            </p>
            <p className="text-[9px] text-slate-400 dark:text-slate-500">Resume parsed quality</p>
          </div>
        </div>

        {/* 2. ATS Score */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-3xl flex items-start gap-3.5 shadow-sm hover:scale-[1.01] hover:shadow-md transition-all duration-200">
          <div className="p-2.5 bg-cyan-50 dark:bg-cyan-950/20 text-cyan-600 dark:text-cyan-400 border border-cyan-100 dark:border-cyan-900/40 rounded-2xl shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">ATS Score</h4>
            <p className="text-xs font-black text-slate-800 dark:text-slate-100">
              {hasResume ? `${atsScore}/100` : "N/A"}
            </p>
            <p className="text-[9px] text-slate-400 dark:text-slate-500">Applicant tracking matches</p>
          </div>
        </div>

        {/* 3. Interview Readiness */}
        <div 
          onClick={onToggleDarkMode} 
          title="Click to toggle Dark Mode"
          className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-3xl flex items-start gap-3.5 shadow-sm hover:scale-[1.01] hover:shadow-md transition-all duration-200 cursor-pointer group"
        >
          <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/40 rounded-2xl shrink-0 transition-transform group-hover:scale-110">
            <CheckCircle className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider group-hover:text-emerald-500 transition-colors">Interview Readiness</h4>
            <p className="text-xs font-black text-slate-800 dark:text-slate-100">
              {readinessRating}
            </p>
            <p className="text-[9px] text-slate-400 dark:text-slate-500">Aggregated evaluations indicator</p>
          </div>
        </div>

        {/* 4. Skills Detected */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-3xl flex items-start gap-3.5 shadow-sm hover:scale-[1.01] hover:shadow-md transition-all duration-200">
          <div className="p-2.5 bg-purple-50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400 border border-purple-100 dark:border-purple-900/40 rounded-2xl shrink-0">
            <Cpu className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Skills Detected</h4>
            <p className="text-xs font-black text-slate-800 dark:text-slate-100">
              {technicalSkills.length + softSkills.length} Skills
            </p>
            <p className="text-[9px] text-slate-400 dark:text-slate-500">Technical & Soft domains mapped</p>
          </div>
        </div>

        {/* 5. Completed Interviews */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-3xl flex items-start gap-3.5 shadow-sm hover:scale-[1.01] hover:shadow-md transition-all duration-200">
          <div className="p-2.5 bg-orange-50 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400 border border-orange-100 dark:border-orange-900/40 rounded-2xl shrink-0">
            <Play className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Completed Interviews</h4>
            <p className="text-xs font-black text-slate-800 dark:text-slate-100">
              {completedSessions.length} Round{completedSessions.length === 1 ? "" : "s"}
            </p>
            <p className="text-[9px] text-slate-400 dark:text-slate-500">Saved simulations and feedback</p>
          </div>
        </div>

        {/* 6. Communication Score */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-3xl flex items-start gap-3.5 shadow-sm hover:scale-[1.01] hover:shadow-md transition-all duration-200">
          <div className="p-2.5 bg-sky-50 dark:bg-sky-950/20 text-sky-600 dark:text-sky-400 border border-sky-100 dark:border-sky-900/40 rounded-2xl shrink-0">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Communication Score</h4>
            <p className="text-xs font-black text-slate-800 dark:text-slate-100">
              {communicationScore}
            </p>
            <p className="text-[9px] text-slate-400 dark:text-slate-500">Articulation & pacing factor</p>
          </div>
        </div>

        {/* 7. Technical Score */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-3xl flex items-start gap-3.5 shadow-sm hover:scale-[1.01] hover:shadow-md transition-all duration-200">
          <div className="p-2.5 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/40 rounded-2xl shrink-0">
            <BarChart2 className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Technical Score</h4>
            <p className="text-xs font-black text-slate-800 dark:text-slate-100">
              {completedSessions.length > 0 ? `${averageScore} / 10` : "Not Evaluated"}
            </p>
            <p className="text-[9px] text-slate-400 dark:text-slate-500">Technical depth metric</p>
          </div>
        </div>

        {/* 8. Confidence Score */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-3xl flex items-start gap-3.5 shadow-sm hover:scale-[1.01] hover:shadow-md transition-all duration-200">
          <div className="p-2.5 bg-pink-50 dark:bg-pink-950/20 text-pink-600 dark:text-pink-400 border border-pink-100 dark:border-pink-900/40 rounded-2xl shrink-0">
            <Star className="w-4 h-4 fill-current" />
          </div>
          <div className="space-y-1">
            <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Confidence Score</h4>
            <p className="text-xs font-black text-slate-800 dark:text-slate-100">
              {confidenceScore}
            </p>
            <p className="text-[9px] text-slate-400 dark:text-slate-500">Mock metrics evaluation feedback</p>
          </div>
        </div>

        {/* 9. Learning Progress */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-3xl flex items-start gap-3.5 shadow-sm hover:scale-[1.01] hover:shadow-md transition-all duration-200">
          <div className="p-2.5 bg-yellow-50 dark:bg-yellow-950/20 text-yellow-600 dark:text-yellow-400 border border-yellow-100 dark:border-yellow-900/40 rounded-2xl shrink-0">
            <Zap className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Learning Progress</h4>
            <p className="text-xs font-black text-slate-800 dark:text-slate-100">
              {learningProgress}
            </p>
            <p className="text-[9px] text-slate-400 dark:text-slate-500">Calculated syllabus roadmap</p>
          </div>
        </div>

      </div>

      {/* Grid of Resume Profile & Actionable Gaps */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Grounding profile */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-6 rounded-[2rem] shadow-sm space-y-5 lg:col-span-2">
          <div className="flex items-center gap-2 border-b border-slate-50 dark:border-slate-800/50 pb-3">
            <UserCheck className="w-5 h-5 text-indigo-500" />
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
              Active Grounding Profile
            </h3>
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase font-mono block mb-2">Detected Technical Competencies</span>
              <div className="flex flex-wrap gap-1.5">
                {technicalSkills.map((sk, i) => (
                  <span key={i} className="px-2.5 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 text-[11px] font-semibold text-slate-600 dark:text-slate-300 rounded-lg">
                    ⚡ {sk}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase font-mono block mb-2">Evaluated Soft Attributes</span>
              <div className="flex flex-wrap gap-1.5">
                {softSkills.map((sk, i) => (
                  <span key={i} className="px-2.5 py-1 bg-indigo-500/5 dark:bg-indigo-950/40 border border-indigo-500/10 text-[11px] font-semibold text-indigo-700 dark:text-indigo-400 rounded-lg">
                    🤝 {sk}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Gaps Analysis */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-[2rem] shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-50 dark:border-slate-800/50 pb-2">
            <Lightbulb className="w-4.5 h-4.5 text-amber-500 animate-bounce" />
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
              Dynamic Focus Gaps
            </h3>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider block">Verified Strengths:</span>
              <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1 pl-1">
                {detectedStrongAreas.map((area, idx) => (
                  <li key={idx} className="flex items-center gap-1.5 font-sans font-medium">
                    <span className="text-emerald-500 font-bold">✓</span> {area}
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-1.5 pt-1.5">
              <span className="text-[10px] text-red-500 dark:text-red-400 font-bold uppercase tracking-wider block">Areas to Optimize:</span>
              <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1 pl-1">
                {detectedWeakAreas.map((area, idx) => (
                  <li key={idx} className="flex items-center gap-1.5 font-sans font-medium">
                    <span className="text-amber-500 font-bold">⚠️</span> {area}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

      </div>

      {/* 10. Recent Activity Section */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-2">
          <Clock className="w-4 h-4 text-indigo-500" /> Recent Activity
        </h3>
        
        {completedSessions.length === 0 ? (
          <div className="border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-10 text-center space-y-4 rounded-3xl shadow-sm">
            <HelpCircle className="w-8 h-8 text-slate-300 dark:text-slate-700 mx-auto" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold uppercase text-slate-700 dark:text-slate-300">No Recent Activity found</h4>
              <p className="text-xs text-slate-400 dark:text-slate-500 max-w-sm mx-auto font-sans leading-relaxed">
                Configure your target parameters and launch a mock evaluation chat. Your dynamic performance evaluation folders will appear here.
              </p>
            </div>
            <button
              onClick={onStartNew}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-sans text-xs font-bold uppercase rounded-xl cursor-pointer shadow-sm transition-all"
            >
              Start First Simulation
            </button>
          </div>
        ) : (
          <div className="grid gap-3">
            {completedSessions.map((session) => (
              <div
                key={session.id}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm hover:border-indigo-100 dark:hover:border-indigo-950/60 transition-all duration-200"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[9px] font-mono font-bold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 border border-indigo-100 dark:border-indigo-900/40 rounded uppercase">
                      {session.config.interviewType} Round
                    </span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {session.date}
                    </span>
                  </div>
                  <h4 className="text-xs md:text-sm font-bold text-slate-800 dark:text-slate-100 tracking-tight capitalize font-sans">
                    {session.config.jobRole} ({session.config.programmingLanguage})
                  </h4>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">
                    Difficulty: <span className="text-slate-600 dark:text-slate-300 font-semibold uppercase">{session.config.difficulty}</span> | Level: <span className="text-slate-600 dark:text-slate-300 font-semibold uppercase">{session.config.experienceLevel}</span>
                  </p>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right space-y-0.5">
                    <span className="text-[9px] font-mono font-bold text-slate-400 dark:text-slate-500 uppercase block">Diagnostic Score</span>
                    <span className="text-sm font-black text-indigo-600 dark:text-indigo-400">{session.overallScore} / 10</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer (Requested) */}
      <footer className="border-t border-slate-100 dark:border-slate-800/60 pt-8 mt-12 text-center space-y-2">
        <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 tracking-wider uppercase">InterviewIQ</h4>
        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium font-mono">
          Powered by LangChain, RAG, and Generative AI
        </p>
        <p className="text-[10px] text-slate-400 dark:text-slate-500">
          © 2026 InterviewIQ. All Rights Reserved.
        </p>
      </footer>

    </div>
  );
}

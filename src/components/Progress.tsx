import { useEffect, useState } from "react";
import {
  TrendingUp,
  Award,
  BookOpen,
  Calendar,
  Layers,
  ChevronRight,
  Flame,
  CheckCircle,
  Clock,
  Sparkles,
  RefreshCw,
  Zap
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie
} from "recharts";
import { InterviewSession } from "../types";

interface ProgressProps {
  history: InterviewSession[];
  onSelectReport: (session: InterviewSession) => void;
  initialTab?: "analytics" | "roadmap";
}

export default function Progress({ history, onSelectReport, initialTab = "analytics" }: ProgressProps) {
  const [activeTab, setActiveTab] = useState<"analytics" | "roadmap">(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Mock initial stats if history is empty to make it look like a gorgeous fully populated dashboard
  const totalCompleted = history.length > 0 ? history.length : 3;
  const averageScore = history.length > 0
    ? (history.reduce((acc, curr) => acc + (curr.overallScore || 0), 0) / history.length).toFixed(1)
    : "7.8";
  
  const streakCount = 5; // preparing 5 consecutive days
  
  const skillProgress = [
    { name: "Technical Knowledge", val: 82, color: "#2563EB" },
    { name: "Problem Solving", val: 75, color: "#14B8A6" },
    { name: "Communication Skills", val: 88, color: "#8B5CF6" },
    { name: "Structural Organization", val: 70, color: "#F59E0B" },
    { name: "Confidence Index", val: 85, color: "#EF4444" },
  ];

  // Render dummy trend if empty
  const trendData = history.length > 0
    ? history.map((h, idx) => ({ name: `Session ${idx + 1}`, Score: h.overallScore || 7.0 }))
    : [
        { name: "Diagnostic", Score: 6.2 },
        { name: "Practice 1", Score: 7.0 },
        { name: "Practice 2", Score: 7.5 },
        { name: "Mock 1", Score: 8.1 },
        { name: "Mock 2", Score: 7.8 },
      ];

  const difficultyDistribution = [
    { name: "Easy Level", value: 30, color: "#10B981" },
    { name: "Medium Level", value: 50, color: "#3B82F6" },
    { name: "Hard Level", value: 20, color: "#EF4444" },
  ];

  const coreCurriculum = [
    {
      domain: "System Design & Scalability",
      desc: "Architectural patterns, vertical/horizontal scaling tradeoffs, load balancers, and caching structures.",
      urgency: "High",
      status: "In Progress",
      estTime: "4 hrs",
    },
    {
      domain: "Asynchronous Coding & Promises",
      desc: "Event loop, macro/micro task queues, concurrent thread pools, error pooling in Java/Python/JS.",
      urgency: "Medium",
      status: "Recommended",
      estTime: "3 hrs",
    },
    {
      domain: "STAR Behavioral Response",
      desc: "Translating engineering milestones into high-impact business metric improvements (STAR flow).",
      urgency: "High",
      status: "Not Started",
      estTime: "2 hrs",
    },
  ];

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6 pb-16">
      {/* Upper Pitch and Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight">
            Preparation Metrics & Analytics
          </h2>
          <p className="text-xs text-slate-500">
            Monitor mock simulation trends, study milestones, and dynamic curriculum roadmaps.
          </p>
        </div>

        {/* Streak and Navigation tabs */}
        <div className="flex items-center gap-3">
          <div className="bg-orange-50 text-orange-600 border border-orange-100 rounded-xl px-3.5 py-1.5 flex items-center gap-2 text-xs font-bold shadow-sm">
            <Flame className="w-4 h-4 fill-current animate-bounce" />
            <span>{streakCount}-DAY STREAK ACTIVE</span>
          </div>

          <div className="bg-slate-100 p-1 rounded-xl flex gap-1">
            <button
              onClick={() => setActiveTab("analytics")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "analytics" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Analytics
            </button>
            <button
              onClick={() => setActiveTab("roadmap")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "roadmap" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Study Roadmap
            </button>
          </div>
        </div>
      </div>

      {activeTab === "analytics" ? (
        <>
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm relative overflow-hidden flex flex-col justify-between h-28">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Preparation Average</span>
              <span className="text-2xl font-black text-blue-600 mt-2">{averageScore} <span className="text-xs font-medium text-slate-400">/ 10</span></span>
              <div className="absolute right-4 bottom-4 w-9 h-9 bg-blue-50 text-blue-500 rounded-xl flex items-center justify-center font-bold">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>

            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm relative overflow-hidden flex flex-col justify-between h-28">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Simulations Completed</span>
              <span className="text-2xl font-black text-slate-800 mt-2">{totalCompleted} <span className="text-xs font-medium text-slate-400">sessions</span></span>
              <div className="absolute right-4 bottom-4 w-9 h-9 bg-teal-50 text-teal-600 rounded-xl flex items-center justify-center font-bold">
                <CheckCircle className="w-4 h-4" />
              </div>
            </div>

            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm relative overflow-hidden flex flex-col justify-between h-28">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Hours Logged</span>
              <span className="text-2xl font-black text-slate-800 mt-2">12.4 <span className="text-xs font-medium text-slate-400">hrs</span></span>
              <div className="absolute right-4 bottom-4 w-9 h-9 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center font-bold">
                <Clock className="w-4 h-4" />
              </div>
            </div>

            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm relative overflow-hidden flex flex-col justify-between h-28">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Current Target Tier</span>
              <span className="text-base font-bold text-orange-600 mt-2">Mid-Level Tech</span>
              <div className="absolute right-4 bottom-4 w-9 h-9 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center font-bold">
                <Zap className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Score trend line */}
            <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-5 md:p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-blue-500" />
                  Interview Progress Trend
                </h3>
                <span className="text-[10px] text-slate-400 font-mono">5 SESSIONS AGGREGATED</span>
              </div>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} />
                    <YAxis domain={[0, 10]} stroke="#94A3B8" fontSize={10} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#ffffff", borderColor: "#E2E8F0" }}
                      labelStyle={{ color: "#334155", fontWeight: "bold" }}
                      itemStyle={{ color: "#2563EB" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="Score"
                      stroke="#2563EB"
                      strokeWidth={3}
                      activeDot={{ r: 6, stroke: "#ffffff", strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Right: Difficulty breakdown pie chart */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-500" />
                Difficulty Index Logged
              </h3>
              <div className="h-44 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={difficultyDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {difficultyDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center pt-2">
                {difficultyDistribution.map((entry, i) => (
                  <div key={i} className="space-y-1">
                    <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                    <p className="text-[10px] text-slate-400 font-medium">{entry.name}</p>
                    <p className="text-xs font-bold text-slate-700">{entry.value}%</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Core Skill Indicators & Timeline Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Skills Radar mockup bar chart */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Award className="w-4 h-4 text-blue-500" />
                Technical Competency Radar
              </h3>
              <div className="space-y-4">
                {skillProgress.map((sk, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between text-[11px] font-sans">
                      <span className="font-semibold text-slate-600">{sk.name}</span>
                      <span className="font-bold text-slate-800">{sk.val}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${sk.val}%`, backgroundColor: sk.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Preparation log History */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex flex-col h-full min-h-[300px]">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
                <Calendar className="w-4 h-4 text-blue-500" />
                Simulation Timeline history
              </h3>
              
              <div className="flex-1 overflow-y-auto space-y-4 max-h-[250px] pr-1">
                {history.length > 0 ? (
                  history.map((h) => (
                    <div
                      key={h.id}
                      className="p-3 bg-slate-50/50 hover:bg-slate-50 border border-slate-100 hover:border-blue-100 rounded-xl flex items-center justify-between gap-3 transition-all transition-colors"
                    >
                      <div className="space-y-1 min-w-0">
                        <h4 className="text-xs font-bold text-slate-700 truncate capitalize">
                          {h.config.jobRole} ({h.config.programmingLanguage})
                        </h4>
                        <p className="text-[10px] text-slate-400 font-mono">
                          {h.date} | {h.config.interviewType} | Score: {h.overallScore}/10
                        </p>
                      </div>
                      <button
                        onClick={() => onSelectReport(h)}
                        className="px-2.5 py-1 bg-white border border-slate-200 text-[10px] text-blue-600 font-bold rounded-lg hover:bg-blue-50 hover:border-blue-200 transition-all flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        Inspect Dossier <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-10 text-center text-slate-400 space-y-2">
                    <span className="text-3xl">🎯</span>
                    <p className="text-xs font-semibold text-slate-600">No mock logs registered yet</p>
                    <p className="text-[10px] text-slate-400 max-w-[200px]">
                      Complete your first live chat interview to generate robust analytics here.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Roadmap Tab */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Roadmap progress flow */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-blue-50/40 border border-blue-100 rounded-2xl p-5 flex items-start gap-3.5 shadow-sm">
              <Sparkles className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-blue-900 uppercase tracking-wide">
                  Active Study Plan
                </h4>
                <p className="text-xs text-blue-800 leading-relaxed font-sans">
                  The AI Agent analyzes details across active resume parse datasets and previous chat logs to output continuous learning tracks. Perfect your theoretical gaps!
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {coreCurriculum.map((item, i) => (
                <div key={i} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-3 relative overflow-hidden">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-extrabold text-blue-600">0{i+1} /</span>
                      <h4 className="text-xs font-bold text-slate-800 font-sans uppercase tracking-tight">{item.domain}</h4>
                    </div>
                    <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full border ${
                      item.urgency === "High" ? "bg-red-50 text-red-600 border-red-100" : "bg-slate-50 text-slate-500 border-slate-100"
                    }`}>
                      {item.urgency} Urgency
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed font-sans">{item.desc}</p>
                  <div className="flex justify-between items-center pt-2 border-t border-slate-50">
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                        <Clock className="w-3.5 h-3.5" /> Est Time: {item.estTime}
                      </span>
                    </div>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                      item.status === "In Progress" ? "bg-blue-50 text-blue-600" : item.status === "Recommended" ? "bg-teal-50 text-teal-600" : "bg-slate-100 text-slate-500"
                    }`}>
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Panel: Daily Objectives Checklist */}
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-blue-500 animate-pulse" />
              Daily Milestones
            </h3>
            <div className="space-y-3">
              {[
                { task: "Perfect the HashMap vs HashTable explanation", done: true },
                { task: "Simulate a live Entry Level Tech session", done: false },
                { task: "Refactor resume certifications dataset", done: true },
                { task: "Optimize 2 project bullet descriptions", done: false },
              ].map((obj, i) => (
                <div key={i} className="flex items-start gap-3 p-2 hover:bg-slate-50 rounded-xl transition-colors">
                  <input
                    type="checkbox"
                    checked={obj.done}
                    readOnly
                    className="w-4 h-4 mt-0.5 rounded text-blue-600 border-slate-300 focus:ring-blue-500"
                  />
                  <span className={`text-xs font-sans leading-relaxed ${
                    obj.done ? "line-through text-slate-400 font-medium" : "text-slate-600 font-semibold"
                  }`}>
                    {obj.task}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Milestone Score</span>
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>Completed Tasks</span>
                <span>2 / 4</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="bg-blue-600 h-full rounded-full" style={{ width: "50%" }} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

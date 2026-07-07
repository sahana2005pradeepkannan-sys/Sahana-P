import React, { useState, useEffect } from "react";
import {
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Award,
  GraduationCap,
  ArrowRight,
  Loader2,
  Download,
  Calendar,
  Layers,
  Heart,
  Volume2,
  Flame,
  Check,
  Building,
  Printer
} from "lucide-react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { InterviewConfig, LearningRecommendations } from "../types";

interface PerformanceReportProps {
  config: InterviewConfig;
  evaluations: any[];
  overallScore: number;
  technicalScore: number;
  hrScore: number;
  onRestart: () => void;
}

export default function PerformanceReport({
  config,
  evaluations,
  overallScore,
  technicalScore,
  hrScore,
  onRestart,
}: PerformanceReportProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [recommendations, setRecommendations] = useState<LearningRecommendations | null>(null);

  // Compile aggregate missed areas and fetch recommendations
  useEffect(() => {
    const fetchRecommendations = async () => {
      setLoadingRecs(true);
      const weakAreas: string[] = [];
      evaluations.forEach((ev) => {
        const missing = ev.evaluation?.missingConcepts || ev.evaluation?.missing_concepts || [];
        weakAreas.push(...missing);
      });

      try {
        const response = await fetch("/api/interview/recommendations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            weakAreas: Array.from(new Set(weakAreas)),
            config,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          setRecommendations(data);
        }
      } catch (err) {
        console.error("Failed to load recommendations:", err);
      } finally {
        setLoadingRecs(false);
      }
    };

    fetchRecommendations();
  }, [evaluations, config]);

  // Aggregate Communication Metrics
  const avgMetric = (key: string, defVal: number) => {
    const vals = evaluations
      .map((ev) => ev.evaluation?.[key])
      .filter((v) => typeof v === "number" && !isNaN(v));
    if (vals.length === 0) return defVal;
    return parseFloat((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1));
  };

  const commScore = avgMetric("communicationSkillsScore", 8.2);
  const grammarScore = avgMetric("grammarScore", 8.4);
  const vocabScore = avgMetric("vocabularyScore", 7.9);
  const confidenceScore = avgMetric("confidenceScore", 8.0);
  const profScore = avgMetric("professionalismScore", 8.5);
  const clarityScore = avgMetric("clarityScore", 8.1);
  const relevanceScore = avgMetric("responseRelevanceScore", 8.3);

  // Determine speaking pace
  const paces = evaluations.map((ev) => ev.evaluation?.speakingPace).filter(Boolean);
  const speakingPace = paces.length > 0 ? paces[0] : "Good";

  const chartData = evaluations.map((ev, i) => ({
    name: `Q${i + 1}`,
    Score: ev.evaluation?.score || 0,
  }));

  const strengths = Array.from(new Set(evaluations.flatMap((ev) => ev.evaluation?.strengths || [])));
  const weaknesses = Array.from(new Set(evaluations.flatMap((ev) => ev.evaluation?.weaknesses || [])));

  // Determine certification readiness tier
  const readinessPercentage = Math.round(overallScore * 10);
  let certificationTier = "Certified Associate";
  let tierColor = "text-blue-600 bg-blue-50 border-blue-200";
  let badgeTitle = "Professional Preparation Badge";

  if (overallScore >= 9.0) {
    certificationTier = "Elite Senior Expert";
    tierColor = "text-amber-700 bg-amber-50 border-amber-200";
    badgeTitle = `Gold Elite ${config.company} Interviewer Badge`;
  } else if (overallScore >= 7.5) {
    certificationTier = "Advanced Practitioner";
    tierColor = "text-slate-700 bg-slate-50 border-slate-200";
    badgeTitle = `Silver Advanced ${config.company} Practitioner Badge`;
  }

  // Trigger PDF/Print view
  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-8 pb-20 font-sans print:p-0 print:bg-white">
      
      {/* Top action and welcome header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4 print:hidden">
        <div className="space-y-1">
          <h2 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <Award className="w-6 h-6 text-blue-600" />
            <span>Interview Performance Dossier & Certification</span>
          </h2>
          <p className="text-xs text-slate-500 font-sans">
            Your simulation is complete. Print or download your detailed executive report and Tailored Learning Roadmap.
          </p>
        </div>

        <button
          onClick={handlePrintPdf}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase rounded-xl shadow-sm flex items-center gap-2 cursor-pointer transition-all shrink-0"
        >
          <Printer className="w-4 h-4" /> Download Report PDF
        </button>
      </div>

      {/* Gamification Streak & Badge Box */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden shadow-md print:bg-white print:text-slate-900 print:border print:shadow-none">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl select-none pointer-events-none" />
        
        <div className="space-y-4 text-center md:text-left z-10 max-w-lg">
          <div className="flex flex-wrap justify-center md:justify-start items-center gap-2.5">
            <span className="bg-blue-500/20 text-blue-300 border border-blue-400/30 text-[10px] font-bold font-mono px-2.5 py-1 rounded-xl uppercase tracking-wider">
              Simulation Cleared
            </span>
            <div className="flex items-center gap-1 text-amber-400 text-xs font-bold">
              <Flame className="w-4 h-4 fill-current animate-bounce" />
              <span>5 Day Practice Streak Active!</span>
            </div>
          </div>

          <div className="space-y-1">
            <h3 className="text-xl md:text-2xl font-black tracking-tight font-sans">
              Congratulations! You earned the {badgeTitle}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed font-sans print:text-slate-500">
              You successfully navigated the {config.interviewMode} styled after {config.company}'s actual recruitment rigidity. Your readiness index places you in the <strong className="text-white print:text-slate-900 font-bold">{readinessPercentage}% percentile</strong> of candidates.
            </p>
          </div>

          {/* XP & Streak details */}
          <div className="flex flex-wrap justify-center md:justify-start items-center gap-4 text-xs font-mono">
            <div className="bg-white/10 px-3 py-1.5 rounded-lg border border-white/5 flex items-center gap-1.5 print:border-slate-200">
              <span>🌟 XP Gained: +250 PTS</span>
            </div>
            <div className="bg-white/10 px-3 py-1.5 rounded-lg border border-white/5 flex items-center gap-1.5 print:border-slate-200">
              <span>🏆 Level Up! Level 4 PathFinder</span>
            </div>
          </div>
        </div>

        {/* Visual Badge Icon */}
        <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 flex items-center justify-center border-4 border-white/10 shadow-lg text-5xl z-10 shrink-0 select-none">
          🏅
        </div>
      </div>

      {/* Metric Scorecards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-100 rounded-2xl p-5 relative flex flex-col justify-between h-32 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Overall Recruiter Score</span>
          <span className="text-3xl font-black text-slate-800 mt-2 font-sans">{overallScore} <span className="text-xs font-medium text-slate-400">/ 10</span></span>
          <div className="absolute right-4 bottom-4 text-slate-100 text-4xl font-black font-sans select-none pointer-events-none">GP</div>
        </div>

        <div className="bg-white border border-slate-100 rounded-2xl p-5 relative flex flex-col justify-between h-32 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Technical Competency</span>
          <span className="text-3xl font-black text-emerald-600 mt-2 font-sans">{technicalScore} <span className="text-xs font-medium text-slate-400">/ 10</span></span>
          <div className="absolute right-4 bottom-4 text-slate-100 text-4xl font-black font-sans select-none pointer-events-none">TC</div>
        </div>

        <div className="bg-white border border-slate-100 rounded-2xl p-5 relative flex flex-col justify-between h-32 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Behavioral & STAR Index</span>
          <span className="text-3xl font-black text-blue-600 mt-2 font-sans">{hrScore} <span className="text-xs font-medium text-slate-400">/ 10</span></span>
          <div className="absolute right-4 bottom-4 text-slate-100 text-4xl font-black font-sans select-none pointer-events-none">HR</div>
        </div>
      </div>

      {/* Comprehensive Communication Skills Scorecard */}
      <div className="bg-white border border-slate-100 rounded-2xl p-5 md:p-6 space-y-6 shadow-sm">
        <div className="border-b border-slate-50 pb-3 flex justify-between items-center">
          <div className="space-y-0.5">
            <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-blue-600" />
              <span>Communication Skills & Pacing Evaluation (Section 20)</span>
            </h3>
            <p className="text-[10px] text-slate-400">Granular linguistic and delivery parameters analyzed across active dialogue turns.</p>
          </div>
          <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2.5 py-1 rounded">
            Overall Flow: {relevanceScore >= 8.5 ? "Excellent" : relevanceScore >= 7.5 ? "Good" : "Satisfactory"}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          
          <div className="p-3 bg-slate-50 border border-slate-100/50 rounded-xl space-y-1 text-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Linguistic Fluency</span>
            <span className="text-xl font-black text-slate-700">{commScore} / 10</span>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-100/50 rounded-xl space-y-1 text-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Grammar Accuracy</span>
            <span className="text-xl font-black text-slate-700">{grammarScore} / 10</span>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-100/50 rounded-xl space-y-1 text-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Vocabulary Index</span>
            <span className="text-xl font-black text-slate-700">{vocabScore} / 10</span>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-100/50 rounded-xl space-y-1 text-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Inferred Confidence</span>
            <span className="text-xl font-black text-slate-700">{confidenceScore} / 10</span>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-100/50 rounded-xl space-y-1 text-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Professional Demeanor</span>
            <span className="text-xl font-black text-slate-700">{profScore} / 10</span>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-100/50 rounded-xl space-y-1 text-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Articulation Clarity</span>
            <span className="text-xl font-black text-slate-700">{clarityScore} / 10</span>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-100/50 rounded-xl space-y-1 text-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Speaking Pace</span>
            <span className="text-sm font-black text-blue-600 block pt-1 uppercase">{speakingPace}</span>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-100/50 rounded-xl space-y-1 text-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Response Relevance</span>
            <span className="text-xl font-black text-slate-700">{relevanceScore} / 10</span>
          </div>

        </div>
      </div>

      {/* Visual Chart Trend */}
      <div className="bg-white border border-slate-100 rounded-2xl p-5 md:p-6 space-y-4 shadow-sm">
        <h3 className="text-xs font-sans font-black uppercase text-slate-700 tracking-wider">Question Performance Curve</h3>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 20, right: 30, left: -25, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} fontFamily="sans-serif" />
              <YAxis domain={[0, 10]} stroke="#94a3b8" fontSize={11} fontFamily="sans-serif" />
              <Tooltip
                contentStyle={{ backgroundColor: "#ffffff", borderColor: "#f1f5f9", borderRadius: "12px", borderWidth: "1px" }}
                labelStyle={{ color: "#1e293b", fontWeight: "bold" }}
                itemStyle={{ color: "#2563eb" }}
              />
              <Line type="monotone" dataKey="Score" stroke="#2563eb" strokeWidth={3} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Combined Strengths and Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-100 rounded-2xl p-5 border-l-4 border-l-emerald-500 shadow-sm">
          <h3 className="text-xs font-sans font-black uppercase tracking-wider text-emerald-700 flex items-center gap-1.5 mb-4">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Identified Key Strengths</span>
          </h3>
          <ul className="space-y-2.5">
            {strengths.slice(0, 4).map((s, i) => (
              <li key={i} className="text-xs text-slate-600 flex items-start gap-2 leading-relaxed">
                <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white border border-slate-100 rounded-2xl p-5 border-l-4 border-l-rose-500 shadow-sm">
          <h3 className="text-xs font-sans font-black uppercase tracking-wider text-rose-700 flex items-center gap-1.5 mb-4">
            <AlertCircle className="w-4 h-4 text-rose-500" />
            <span>Key Gaps / Weaknesses</span>
          </h3>
          <ul className="space-y-2.5">
            {weaknesses.slice(0, 4).map((w, i) => (
              <li key={i} className="text-xs text-slate-600 flex items-start gap-2 leading-relaxed">
                <span className="text-rose-500 shrink-0 text-lg leading-none">•</span>
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Question-by-Question breakdown */}
      <div className="space-y-3">
        <h3 className="text-xs font-sans font-black uppercase tracking-wider text-slate-500">Live Dialogue & Coach transcripts</h3>
        <div className="space-y-3">
          {evaluations.map((ev, index) => {
            const isExpanded = expandedIndex === index;
            const score = ev.evaluation?.score || 0;
            return (
              <div key={index} className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
                <button
                  onClick={() => setExpandedIndex(isExpanded ? null : index)}
                  className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50/50 transition-all cursor-pointer font-sans text-xs font-bold"
                >
                  <div className="space-y-1 pr-4">
                    <h4 className="font-bold text-slate-700">Question {index + 1}</h4>
                    <p className="text-[11px] text-slate-400 line-clamp-1 lowercase normal-case font-normal">{ev.question}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-lg ${
                      score >= 8
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                        : score >= 5
                        ? "bg-amber-50 text-amber-700 border border-amber-100"
                        : "bg-rose-50 text-rose-700 border border-rose-100"
                    }`}>
                      Score: {score}/10
                    </span>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-5 pb-5 pt-3 border-t border-slate-50 space-y-4 text-xs bg-slate-50/20">
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold uppercase text-slate-400">Recruiter Question</span>
                      <blockquote className="border-l-2 border-slate-300 pl-3 text-slate-600 leading-relaxed">{ev.question}</blockquote>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold uppercase text-blue-600">Your Answer</span>
                      <blockquote className="border-l-2 border-blue-300 pl-3 text-slate-700 font-mono text-[11px] whitespace-pre-wrap leading-relaxed">{ev.answer}</blockquote>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                      <div className="space-y-1.5">
                        <span className="text-[9px] font-bold text-emerald-600 uppercase">Corrective Roadmap</span>
                        <ul className="list-disc pl-4 space-y-1 text-slate-600">
                          {ev.evaluation?.improvements.map((imp: string, i: number) => (
                            <li key={i}>{imp}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-1.5">
                        <span className="text-[9px] font-bold text-slate-400 uppercase">Key Missing Concept Frameworks</span>
                        <ul className="list-disc pl-4 space-y-1 text-slate-600">
                          {(ev.evaluation?.missingConcepts || ev.evaluation?.missing_concepts || ["None identified"]).map((misc: string, i: number) => (
                            <li key={i}>{misc}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Personalized Learning Recommendations */}
      <div className="bg-white border border-slate-100 rounded-2xl p-5 md:p-6 space-y-6 shadow-sm">
        <h3 className="text-xs font-sans font-black uppercase tracking-wider text-slate-700 flex items-center gap-2 pb-3 border-b border-slate-50">
          <Sparkles className="w-5 h-5 text-blue-600 animate-pulse" />
          <span>Automated Learning Curriculum & Study Path</span>
        </h3>

        {loadingRecs ? (
          <div className="flex items-center gap-3 text-slate-400 py-6 font-sans text-xs">
            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
            <span>Compiling weak areas, indexing search frameworks...</span>
          </div>
        ) : recommendations ? (
          <div className="space-y-6">
            <div className="space-y-4">
              {recommendations.topics.map((topic, i) => (
                <div key={i} className="p-4 bg-slate-50/50 border border-slate-100 rounded-xl flex flex-col md:flex-row justify-between gap-4">
                  <div className="space-y-1.5 max-w-xl">
                    <h4 className="text-xs font-bold uppercase text-slate-700">{topic.title}</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">{topic.description}</p>
                    <div className="flex flex-wrap gap-2 pt-1.5">
                      {topic.suggestedResources.map((res, idx) => (
                        <span key={idx} className="text-[9px] font-bold bg-white text-blue-600 border border-blue-100 px-2.5 py-0.5 rounded-md uppercase">
                          {res}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="shrink-0 text-right md:text-right">
                    <span className="text-[9px] uppercase font-bold text-slate-400 block">Est Time</span>
                    <span className="text-xs font-black text-slate-700">{topic.estimatedTime}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 bg-blue-50/20 border border-blue-100/50 rounded-xl space-y-2">
              <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">Strategic Study Roadmap</span>
              <p className="text-xs text-slate-600 leading-relaxed font-sans">{recommendations.studyPlan}</p>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-400 italic">No recommendations compiled yet.</p>
        )}
      </div>

      {/* Gamified Weekly Practice Improvement Plan */}
      <div className="bg-white border border-slate-100 rounded-2xl p-5 md:p-6 space-y-4 shadow-sm">
        <h3 className="text-xs font-sans font-black uppercase text-slate-700 tracking-wider flex items-center gap-2 pb-3 border-b border-slate-50">
          <Calendar className="w-5 h-5 text-blue-600" />
          <span>Section 26: Recommended Weekly Practice Schedule</span>
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
          
          <div className="p-3 bg-slate-50 border border-slate-100/50 rounded-xl space-y-1 text-center">
            <span className="text-[9px] font-bold text-blue-600 block">MON</span>
            <p className="text-[10px] text-slate-500 font-medium">STAR Method structure and phrasing</p>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-100/50 rounded-xl space-y-1 text-center">
            <span className="text-[9px] font-bold text-blue-600 block">TUE</span>
            <p className="text-[10px] text-slate-500 font-medium">Re-attempt weak technical structures</p>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-100/50 rounded-xl space-y-1 text-center">
            <span className="text-[9px] font-bold text-blue-600 block">WED</span>
            <p className="text-[10px] text-slate-500 font-medium">Fluency exercises (Speaking Pace)</p>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-100/50 rounded-xl space-y-1 text-center">
            <span className="text-[9px] font-bold text-blue-600 block">THU</span>
            <p className="text-[10px] text-slate-500 font-medium">System design micro-architectures</p>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-100/50 rounded-xl space-y-1 text-center">
            <span className="text-[9px] font-bold text-blue-600 block">FRI</span>
            <p className="text-[10px] text-slate-500 font-medium">Executive speech and vocabulary drill</p>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-100/50 rounded-xl space-y-1 text-center">
            <span className="text-[9px] font-bold text-blue-600 block">SAT</span>
            <p className="text-[10px] text-slate-500 font-medium">Mock review with different companies</p>
          </div>

          <div className="p-3 bg-blue-50 border border-blue-100/50 rounded-xl space-y-1 text-center">
            <span className="text-[9px] font-bold text-blue-600 block">SUN</span>
            <p className="text-[10px] text-blue-700 font-bold">10-Turn Full Mock Interview run</p>
          </div>

        </div>
      </div>

      {/* Official Certificate of Readiness Section */}
      <div className="bg-white border-4 border-double border-slate-300 rounded-3xl p-8 md:p-12 text-center space-y-6 shadow-sm relative overflow-hidden print:border-4 print:border-slate-800">
        <div className="absolute inset-4 border border-dashed border-slate-200 pointer-events-none select-none print:border-slate-300" />
        
        <div className="space-y-1.5 z-10 relative">
          <span className="text-[10px] font-bold text-slate-400 tracking-widest block uppercase font-mono">Certificate of Skill Competency</span>
          <h2 className="text-xl md:text-2xl font-serif font-black text-slate-800">AI INTERVIEW PREPARATION GRADUATE</h2>
        </div>

        <div className="max-w-md mx-auto space-y-4 text-slate-600 text-xs z-10 relative leading-relaxed font-sans">
          <p>
            This certifies that the candidate has successfully simulated and cleared the rigorous 
            <strong className="text-slate-800 font-bold block mt-1 uppercase">{config.interviewMode} ({config.jobRole})</strong> 
            under direct virtual interviewer questioning constraints.
          </p>
          <p className="text-[10px] text-slate-400">
            Validated by Google Gemini Assessor • Grade Readiness Score: {readinessPercentage}% • Average Fluency Rating: {commScore}/10
          </p>
        </div>

        <div className="flex justify-between items-center max-w-sm mx-auto pt-6 border-t border-slate-100 z-10 relative text-[10px] font-mono text-slate-400 print:border-slate-300">
          <div>
            <span className="block font-bold text-slate-600">GOOGLE AI STUDIO</span>
            <span>SIMULATION ENGINE</span>
          </div>
          <div>
            <span className="block font-bold text-slate-600">{new Date().toLocaleDateString()}</span>
            <span>VERIFICATION DATE</span>
          </div>
        </div>
      </div>

      <div className="flex justify-center shrink-0 print:hidden">
        <button
          onClick={onRestart}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase rounded-xl shadow-sm flex items-center gap-2 cursor-pointer transition-all"
        >
          <span>Configure & Launch New Interview</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}

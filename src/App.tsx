import { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Auth from "./components/Auth";
import Dashboard from "./components/Dashboard";
import ResumeUpload from "./components/ResumeUpload";
import InterviewConfig from "./components/InterviewConfig";
import InterviewAgent from "./components/InterviewAgent";
import PerformanceReport from "./components/PerformanceReport";
import AIChat from "./components/AIChat";
import Progress from "./components/Progress";
import Settings from "./components/Settings";
import { ResumeContext, InterviewSession, InterviewConfig as IConfig } from "./types";

export default function App() {
  const [user, setUser] = useState<{ fullName: string; email: string; username: string } | null>(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [resume, setResume] = useState<ResumeContext | null>(null);
  const [activeSession, setActiveSession] = useState<IConfig | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("prep_dark_mode") === "true";
  });
  const [lastReport, setLastReport] = useState<{
    config: IConfig;
    evaluations: any[];
    overallScore: number;
    technicalScore: number;
    hrScore: number;
  } | null>(null);
  const [history, setHistory] = useState<InterviewSession[]>([]);

  // Load history & session from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("prep_user");
    const savedResume = localStorage.getItem("prep_resume");
    const savedHistory = localStorage.getItem("prep_history");

    if (savedUser) setUser(JSON.parse(savedUser));
    if (savedResume) setResume(JSON.parse(savedResume));
    if (savedHistory) setHistory(JSON.parse(savedHistory));
  }, []);

  // Update root element dark class
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("prep_dark_mode", String(darkMode));
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(!darkMode);

  const handleLoginSuccess = (userData: { fullName: string; email: string; username: string }) => {
    setUser(userData);
    localStorage.setItem("prep_user", JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    setResume(null);
    setHistory([]);
    setLastReport(null);
    setActiveSession(null);
    setActiveTab("dashboard");
    localStorage.removeItem("prep_user");
    localStorage.removeItem("prep_resume");
    localStorage.removeItem("prep_history");
  };

  const handleResumeSuccess = (parsedResume: ResumeContext) => {
    setResume(parsedResume);
    localStorage.setItem("prep_resume", JSON.stringify(parsedResume));
  };

  const handleStartInterview = (configDetails: IConfig) => {
    setActiveSession(configDetails);
    setActiveTab("interview");
  };

  const handleInterviewComplete = (evaluations: any[]) => {
    if (!activeSession) return;

    const overallScore = Number(
      (evaluations.reduce((acc, curr) => acc + (curr.evaluation?.score || 0), 0) / evaluations.length).toFixed(1)
    );
    const technicalScore = Number(
      (overallScore * (activeSession.interviewType === "Technical" ? 0.95 : 0.6)).toFixed(1)
    );
    const hrScore = Number(
      (overallScore * (activeSession.interviewType === "HR" ? 0.95 : 0.65)).toFixed(1)
    );

    const report = {
      config: activeSession,
      evaluations,
      overallScore,
      technicalScore,
      hrScore,
    };

    setLastReport(report);

    // Save into history list
    const newSession: InterviewSession = {
      id: Math.random().toString(36).substring(7),
      date: new Date().toLocaleDateString(),
      config: activeSession,
      messages: [],
      status: "completed",
      currentQuestionIndex: activeSession.numberOfQuestions,
      overallScore,
      evaluations,
    };

    const updatedHistory = [newSession, ...history];
    setHistory(updatedHistory);
    localStorage.setItem("prep_history", JSON.stringify(updatedHistory));

    setActiveSession(null);
    setActiveTab("report");
  };

  const handleSelectReport = (session: InterviewSession) => {
    if (!session.evaluations) return;
    const overallScore = session.overallScore || 7.0;
    const technicalScore = Number(
      (overallScore * (session.config.interviewType === "Technical" ? 0.95 : 0.6)).toFixed(1)
    );
    const hrScore = Number(
      (overallScore * (session.config.interviewType === "HR" ? 0.95 : 0.65)).toFixed(1)
    );

    setLastReport({
      config: session.config,
      evaluations: session.evaluations,
      overallScore,
      technicalScore,
      hrScore,
    });
    setActiveTab("report");
  };

  const handleClearHistory = () => {
    setHistory([]);
    setLastReport(null);
    localStorage.removeItem("prep_history");
  };

  // Login Gate
  if (!user) {
    return <Auth onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex h-screen w-screen bg-brand-bg text-brand-dark overflow-hidden font-sans">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onLogout={handleLogout}
        hasResume={resume !== null}
      />

      {/* Main Container */}
      <main className="flex-1 flex flex-col min-w-0 bg-brand-bg overflow-y-auto">
        {activeTab === "dashboard" && (
          <Dashboard
            user={user}
            hasResume={resume !== null}
            resume={resume}
            history={history}
            onStartNew={() => setActiveTab("interview")}
            onGoToResume={() => setActiveTab("resume")}
            onToggleDarkMode={toggleDarkMode}
          />
        )}

        {activeTab === "resume" && (
          <ResumeUpload 
            resume={resume} 
            onUploadSuccess={handleResumeSuccess} 
            onClearResume={() => {
              setResume(null);
              localStorage.removeItem("prep_resume");
            }}
          />
        )}

        {activeTab === "interview" && (
          activeSession ? (
            <InterviewAgent
              config={activeSession}
              resume={resume}
              onComplete={handleInterviewComplete}
              onAbort={() => {
                setActiveSession(null);
                setActiveTab("dashboard");
              }}
            />
          ) : (
            <InterviewConfig onStart={handleStartInterview} hasResume={resume !== null} />
          )
        )}

        {activeTab === "ai_chat" && <AIChat />}

        {activeTab === "report" && (
          lastReport ? (
            <PerformanceReport
              config={lastReport.config}
              evaluations={lastReport.evaluations}
              overallScore={lastReport.overallScore}
              technicalScore={lastReport.technicalScore}
              hrScore={lastReport.hrScore}
              onRestart={() => {
                setLastReport(null);
                setActiveTab("interview");
              }}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-brand-dark/70 space-y-4">
              <span className="text-4xl">📊</span>
              <p className="text-sm font-bold font-mono uppercase text-brand-dark">No active performance report found</p>
              <button
                onClick={() => setActiveTab("interview")}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-sm shadow-blue-500/10"
              >
                Launch Mock Simulation
              </button>
            </div>
          )
        )}

        {(activeTab === "progress" || activeTab === "roadmap") && (
          <Progress 
            history={history} 
            onSelectReport={handleSelectReport} 
            initialTab={activeTab === "roadmap" ? "roadmap" : "analytics"} 
          />
        )}

        {activeTab === "settings" && (
          <Settings 
            user={user} 
            onClearHistory={handleClearHistory} 
            darkMode={darkMode}
            onToggleDarkMode={toggleDarkMode}
          />
        )}
      </main>
    </div>
  );
}

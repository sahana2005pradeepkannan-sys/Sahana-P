import React, { useState } from "react";
import { Lock, Mail, User, ArrowRight, Sparkles } from "lucide-react";

interface AuthProps {
  onLoginSuccess: (user: { fullName: string; email: string; username: string }) => void;
}

export default function Auth({ onLoginSuccess }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("prepper_pro");
  const [password, setPassword] = useState("password123");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (isLogin) {
      if (!username || !password) {
        setError("Please fill out all fields.");
        return;
      }
      onLoginSuccess({
        fullName: username === "prepper_pro" ? "Professional Candidate" : username,
        email: username === "prepper_pro" ? "candidate@interviewiq.ai" : `${username}@gmail.com`,
        username,
      });
    } else {
      if (!fullName || !email || !username || !password) {
        setError("Please fill out all fields.");
        return;
      }
      onLoginSuccess({
        fullName,
        email,
        username,
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 transition-colors duration-200 font-sans">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-8 rounded-[2rem] shadow-xl dark:shadow-slate-950/40 space-y-6 relative overflow-hidden">
        {/* Ambient background decoration */}
        <div className="absolute -right-20 -top-20 w-48 h-48 bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 w-48 h-48 bg-cyan-500/10 dark:bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Brand / Title */}
        <div className="text-center space-y-3 relative z-10">
          <div className="inline-flex p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40 rounded-2xl mb-1 shadow-sm">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
            Interview<span className="text-indigo-600 dark:text-indigo-400 font-black">IQ</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Practice Smarter. Interview Better. Get Hired.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/30 text-xs px-4 py-3 rounded-2xl font-medium text-center">
            {error}
          </div>
        )}

        {/* Auth Forms */}
        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          {!isLogin && (
            <>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider pl-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="E.g., Sahana Pradeep Kannan"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 rounded-2xl focus:border-indigo-500/50 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider pl-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 rounded-2xl focus:border-indigo-500/50 outline-none transition-all"
                  />
                </div>
              </div>
            </>
          )}

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider pl-1">Username</label>
            <div className="relative">
              <User className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="prepper_pro"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 rounded-2xl focus:border-indigo-500/50 outline-none transition-all"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider pl-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 rounded-2xl focus:border-indigo-500/50 outline-none transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white font-bold text-xs uppercase tracking-wider rounded-2xl flex items-center justify-center gap-2 transition-all mt-6 cursor-pointer hover:shadow-lg hover:shadow-indigo-500/25 hover:-translate-y-0.5"
          >
            <span>{isLogin ? "Sign In to Workspace" : "Create Workspace"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-2 relative z-10">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
            }}
            className="text-xs text-indigo-600 dark:text-indigo-400 font-bold hover:underline transition-colors"
          >
            {isLogin
              ? "New to InterviewIQ? Create an account"
              : "Already have an account? Sign in here"}
          </button>
        </div>
      </div>
    </div>
  );
}

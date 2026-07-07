import React, { useState, useEffect, useRef } from "react";
import {
  Send,
  Loader2,
  Sparkles,
  CheckCircle,
  AlertCircle,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Maximize2,
  Minimize2,
  Clock,
  HelpCircle,
  User,
  Layout,
  BookOpen,
  Sliders,
  Sparkle,
  Type as FontIcon,
  ChevronRight,
  Flame,
  Award
} from "lucide-react";
import { InterviewConfig, Message, ResumeContext } from "../types";

interface InterviewAgentProps {
  config: InterviewConfig;
  resume: ResumeContext | null;
  onComplete: (evaluations: any[]) => void;
  onAbort: () => void;
}

export default function InterviewAgent({ config, resume, onComplete, onAbort }: InterviewAgentProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(1);
  const [evaluations, setEvaluations] = useState<any[]>([]);
  const [lastCoaching, setLastCoaching] = useState<any | null>(null);
  
  // Custom states for Voice-Based Interview
  const [micActive, setMicActive] = useState(false);
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [voiceGender, setVoiceGender] = useState<"male" | "female">("female");
  const [isSpeechSupported, setIsSpeechSupported] = useState(false);
  const [speechError, setSpeechError] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Meeting Room Environmental States
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fontSize, setFontSize] = useState<"sm" | "base" | "lg">("base");
  const [xpPoints, setXpPoints] = useState(10); // starting xp

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Soundwave animation elements
  const soundWaveBars = Array.from({ length: 12 }, (_, i) => i);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Handle meeting clock timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format meeting duration
  const formatTime = (secs: number) => {
    const mm = String(Math.floor(secs / 60)).padStart(2, "0");
    const ss = String(secs % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  };

  // Check speech synthesis support on mount
  useEffect(() => {
    if ("speechSynthesis" in window) {
      setIsSpeechSupported(true);
    }
  }, []);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";

      rec.onstart = () => {
        setMicActive(true);
        setSpeechError("");
      };

      rec.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        if (text) {
          setInputValue((prev) => (prev ? prev + " " + text : text));
        }
      };

      rec.onerror = (e: any) => {
        console.error("Speech Recognition Error:", e);
        setSpeechError("Voice input timed out or permission denied. Please try again.");
        setMicActive(false);
      };

      rec.onend = () => {
        setMicActive(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  // Trigger Speech Synthesis for AI question read-aloud
  const speakText = (text: string) => {
    if (!isSpeechSupported || voiceMuted) return;
    try {
      window.speechSynthesis.cancel();
      // Remove symbols/markdown for cleaner TTS reading
      const cleanText = text.replace(/[*_#`~[\]]/g, "");
      const utterance = new SpeechSynthesisUtterance(cleanText);
      const voices = window.speechSynthesis.getVoices();

      if (voiceGender === "female") {
        const femaleVoice = voices.find(
          (v) =>
            v.name.toLowerCase().includes("female") ||
            v.name.toLowerCase().includes("zira") ||
            v.name.toLowerCase().includes("samantha") ||
            v.name.toLowerCase().includes("google us english")
        );
        if (femaleVoice) utterance.voice = femaleVoice;
        utterance.pitch = 1.15;
        utterance.rate = 1.0;
      } else {
        const maleVoice = voices.find(
          (v) =>
            v.name.toLowerCase().includes("male") ||
            v.name.toLowerCase().includes("david") ||
            v.name.toLowerCase().includes("google uk english male")
        );
        if (maleVoice) utterance.voice = maleVoice;
        utterance.pitch = 0.85;
        utterance.rate = 0.95;
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.error("TTS Error:", e);
    }
  };

  // Trigger speech whenever a new assistant message comes in
  const speakLastAIMessage = (msgs: Message[]) => {
    const aiMsgs = msgs.filter((m) => m.role === "assistant");
    if (aiMsgs.length > 0) {
      speakText(aiMsgs[aiMsgs.length - 1].content);
    }
  };

  // Replay question handler
  const handleReplayQuestion = () => {
    const aiMsgs = messages.filter((m) => m.role === "assistant");
    if (aiMsgs.length > 0) {
      speakText(aiMsgs[aiMsgs.length - 1].content);
    }
  };

  // Speech Recognition Mic click handler
  const handleMicToggle = () => {
    if (!recognitionRef.current) {
      alert("Speech-to-Text is not supported on this browser context. Please type manually.");
      return;
    }
    if (micActive) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error(e);
      }
    }
  };

  // Initial greeting and first question from Gemini
  useEffect(() => {
    const startInterview = async () => {
      setLoading(true);
      try {
        const response = await fetch("/api/interview/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            config,
            resumeContext: resume,
            history: [],
            lastAnswer: "",
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to contact Interview Agent.");
        }

        const data = await response.json();
        const initialMsgs: Message[] = [
          {
            role: "assistant",
            content: data.text,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ];
        setMessages(initialMsgs);
        
        // Trigger spoken read-aloud
        setTimeout(() => {
          speakLastAIMessage(initialMsgs);
        }, 500);

      } catch (err: any) {
        const defaultMsgs: Message[] = [
          {
            role: "assistant",
            content: `Welcome to your official ${config.company || "Enterprise"} recruiter room. Let's begin the ${config.interviewMode || "simulation"}. Please introduce yourself, your core technology stack, and summarize your primary professional achievements.`,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ];
        setMessages(defaultMsgs);
        setTimeout(() => {
          speakLastAIMessage(defaultMsgs);
        }, 500);
      } finally {
        setLoading(false);
      }
    };

    startInterview();
  }, [config, resume]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || loading || evaluating) return;

    // Stop speaking and stop mic
    if (recognitionRef.current && micActive) {
      recognitionRef.current.stop();
    }
    try {
      window.speechSynthesis.cancel();
    } catch (err) {}

    const answerText = inputValue.trim();
    setInputValue("");

    // Append user message
    const userMessage: Message = {
      role: "user",
      content: answerText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((prev) => [...prev, userMessage]);

    // Calculate gamified experience points
    setXpPoints((prev) => prev + Math.min(25, Math.floor(answerText.length / 10)));

    // 1. Evaluate this answer in the background
    setEvaluating(true);
    const lastQuestionText = messages[messages.length - 1]?.content || "";
    let evalResult: any = null;

    try {
      const evalResponse = await fetch("/api/interview/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: lastQuestionText,
          answer: answerText,
          config,
        }),
      });

      if (evalResponse.ok) {
        evalResult = await evalResponse.json();
        if (evalResult && evalResult.coaching) {
          setLastCoaching(evalResult.coaching);
        }
      }
    } catch (err) {
      console.error("Evaluation error:", err);
    } finally {
      setEvaluating(false);
    }

    // Save evaluation block
    const updatedEvaluations = [
      ...evaluations,
      {
        question: lastQuestionText,
        answer: answerText,
        evaluation: evalResult || {
          score: 7,
          strengths: ["Expressed solution with technical parameters."],
          weaknesses: ["Analysis timed out."],
          improvements: ["Structure definitions more cleanly."],
          missingConcepts: [],
          communicationQuality: "Clear articulation.",
          confidenceText: "Moderate confidence.",
          communicationSkillsScore: 8.0,
          grammarScore: 8.5,
          vocabularyScore: 7.8,
          confidenceScore: 8.0,
          professionalismScore: 8.5,
          clarityScore: 7.9,
          speakingPace: "Good",
          overallCommunication: "Good",
          responseRelevanceScore: 8.0,
          coaching: {
            betterWording: "Try starting with a clear engineering summary.",
            strongerVocabulary: "Use active state vocabulary.",
            conciseness: "Keep sentence limits structures.",
            starUsage: "Break details into structured STAR actions.",
            confidenceTips: "Hold clear steady phrasing.",
            commonMistakesToAvoid: "Avoid repeating standard acronyms.",
            improvedAnswer: "Here is an optimized alternative template."
          }
        },
      },
    ];
    setEvaluations(updatedEvaluations);

    // 2. Decide: Ask next question or wrap up
    if (currentQuestionIndex < config.numberOfQuestions) {
      setLoading(true);
      try {
        const historyPayload = messages.map((m) => ({
          role: m.role,
          content: m.content,
        }));

        const response = await fetch("/api/interview/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            config,
            resumeContext: resume,
            history: historyPayload,
            lastAnswer: answerText,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to generate next question.");
        }

        const data = await response.json();
        const nextMsgs = [
          ...messages,
          userMessage,
          {
            role: "assistant",
            content: data.text,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ];

        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.text,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
        
        setCurrentQuestionIndex((prev) => prev + 1);

        // Read question out loud
        setTimeout(() => {
          speakText(data.text);
        }, 300);

      } catch (err: any) {
        const defaultFollowUp = "Excellent points. Let's move onto our next core focus area. Can you describe how you isolate state changes and scale deployment workloads under sudden request surges?";
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: defaultFollowUp,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
        setCurrentQuestionIndex((prev) => prev + 1);

        setTimeout(() => {
          speakText(defaultFollowUp);
        }, 300);
      } finally {
        setLoading(false);
      }
    } else {
      // Complete!
      setLoading(true);
      setTimeout(() => {
        onComplete(updatedEvaluations);
        setLoading(false);
      }, 1000);
    }
  };

  return (
    <div className={`flex flex-col h-full bg-slate-50 transition-all ${isFullscreen ? "fixed inset-0 z-50 p-6 bg-slate-900" : "max-w-6xl mx-auto p-4 md:p-6 pb-16"}`}>
      
      {/* Top Meeting Header */}
      <div className={`flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border pb-4 px-4 pt-3.5 rounded-2xl ${isFullscreen ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-100 shadow-sm"}`}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-rose-600 rounded-full animate-ping" />
            <h3 className="text-xs font-black uppercase tracking-tight text-slate-800 flex items-center gap-2">
              <span className={isFullscreen ? "text-white" : "text-slate-800"}>{config.company} Recruitment Simulation Panel</span>
            </h3>
            <span className="text-[10px] font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
              {config.interviewMode}
            </span>
          </div>
          <p className="text-[10px] text-slate-500 font-mono">
            LANG: <span className="text-blue-600 font-bold">{config.programmingLanguage}</span> | TIER: <span className="font-bold">{config.experienceLevel}</span> | DIFFICULTY: <span className="text-amber-600 font-bold uppercase">{config.difficulty}</span>
          </p>
        </div>

        {/* Environmental Indicators */}
        <div className="flex flex-wrap items-center gap-3">
          {/* XP Gamified Indicator */}
          <div className="bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1">
            <Award className="w-3.5 h-3.5" />
            <span>XP: {xpPoints} PTS</span>
          </div>

          {/* Meeting Clock */}
          <div className="bg-slate-100 text-slate-700 text-[11px] font-mono font-bold px-3 py-1 rounded-xl flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-500 animate-spin" style={{ animationDuration: "12s" }} />
            <span>DURATION: {formatTime(secondsElapsed)}</span>
          </div>

          {/* Font Controls */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-slate-600">
            <button
              onClick={() => setFontSize("sm")}
              title="Small Text"
              className={`p-1 rounded cursor-pointer ${fontSize === "sm" ? "bg-white shadow-sm" : ""}`}
            >
              <FontIcon className="w-3 h-3" />
            </button>
            <button
              onClick={() => setFontSize("base")}
              title="Normal Text"
              className={`p-1 rounded cursor-pointer ${fontSize === "base" ? "bg-white shadow-sm" : ""}`}
            >
              <FontIcon className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setFontSize("lg")}
              title="Large Text"
              className={`p-1 rounded cursor-pointer ${fontSize === "lg" ? "bg-white shadow-sm" : ""}`}
            >
              <FontIcon className="w-4 h-4" />
            </button>
          </div>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl cursor-pointer transition-all"
            title="Toggle Theater Mode"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Grid: Split feeds on top, chat dialog & coaching beneath */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6 flex-1 min-h-0">
        
        {/* Left column (col-span-2 in desktop): Video feeds & dialogue */}
        <div className="lg:col-span-2 flex flex-col space-y-4 min-h-0">
          
          {/* Split Meeting Feeds: Recruiter & Candidate */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Recruiter Video mockup box */}
            <div className={`relative rounded-2xl overflow-hidden aspect-video border flex flex-col justify-between p-4 ${isFullscreen ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100 shadow-sm"}`}>
              {/* Profile badge upper */}
              <div className="flex justify-between items-center z-10">
                <span className="text-[10px] font-mono font-bold bg-slate-900/80 text-white px-2.5 py-1 rounded-lg backdrop-blur-sm flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${isSpeaking ? "bg-emerald-500 animate-pulse" : "bg-slate-400"}`} />
                  {isSpeaking ? "RECRUITER SPEAKING" : "LIVE FEED"}
                </span>
                
                {/* Voice preference settings */}
                <div className="flex items-center gap-1.5 bg-slate-900/80 p-1 rounded-lg backdrop-blur-sm text-white">
                  <button
                    onClick={() => {
                      setVoiceGender(voiceGender === "female" ? "male" : "female");
                      setTimeout(() => speakText("Voice accent updated successfully."), 200);
                    }}
                    title="Change voice style"
                    className="text-[9px] font-bold font-mono px-2 py-0.5 uppercase hover:bg-white/20 rounded cursor-pointer"
                  >
                    👱‍♀️ {voiceGender === "female" ? "FEMALE VOICE" : "MALE VOICE"}
                  </button>
                  <button
                    onClick={() => setVoiceMuted(!voiceMuted)}
                    title="Mute / Unmute"
                    className="p-1 hover:bg-white/20 rounded cursor-pointer text-white"
                  >
                    {voiceMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
                  </button>
                </div>
              </div>

              {/* Avatar Center block */}
              <div className="flex flex-col items-center justify-center py-6">
                <div className="w-20 h-20 rounded-full bg-slate-100 border-2 border-blue-500 flex items-center justify-center text-4xl shadow-md relative">
                  {isSpeaking ? "👩‍💻" : "💼"}
                  {/* Glowing speaking rings */}
                  {isSpeaking && (
                    <span className="absolute inset-0 rounded-full border-2 border-blue-400 animate-ping opacity-60" />
                  )}
                </div>
                <h4 className={`text-xs font-black font-sans uppercase mt-3 ${isFullscreen ? "text-slate-300" : "text-slate-700"}`}>
                  AI Lead Recruiter ({config.company})
                </h4>
                <p className="text-[9px] text-slate-400 font-mono">AUTHORIZED VIRTUAL INTERVIEWER</p>
              </div>

              {/* Lower audio signal visualizer */}
              <div className="flex items-center justify-between z-10">
                <span className="text-[10px] font-bold text-slate-400">FPS: 60 | HQ STREAM</span>
                
                {/* Replay spoken questions button */}
                <button
                  onClick={handleReplayQuestion}
                  className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-[9px] font-bold uppercase rounded-lg shadow-sm flex items-center gap-1 cursor-pointer transition-all"
                  title="Speak last question again"
                >
                  <RotateCcw className="w-2.5 h-2.5" /> REPLAY VOICE
                </button>
              </div>
            </div>

            {/* Candidate Video mockup box */}
            <div className={`relative rounded-2xl overflow-hidden aspect-video border flex flex-col justify-between p-4 ${isFullscreen ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100 shadow-sm"}`}>
              <div className="flex justify-between items-center z-10">
                <span className="text-[10px] font-mono font-bold bg-slate-900/80 text-white px-2.5 py-1 rounded-lg backdrop-blur-sm flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${micActive ? "bg-red-500 animate-ping" : "bg-amber-500"}`} />
                  {micActive ? "STT TRANSCRIBING..." : "CANDIDATE STREAM"}
                </span>
                
                <span className="text-[10px] font-bold text-white bg-slate-900/80 px-2.5 py-1 rounded-lg backdrop-blur-sm uppercase">
                  Turn {currentQuestionIndex} of {config.numberOfQuestions}
                </span>
              </div>

              {/* Avatar Center Candidate */}
              <div className="flex flex-col items-center justify-center py-6">
                <div className={`w-20 h-20 rounded-full flex items-center justify-center text-4xl border-2 shadow-md relative ${micActive ? "bg-red-50 border-red-500" : "bg-slate-50 border-slate-200"}`}>
                  🧑‍💻
                  {micActive && (
                    <span className="absolute inset-0 rounded-full border-2 border-red-400 animate-ping opacity-60" />
                  )}
                </div>
                <h4 className={`text-xs font-black font-sans uppercase mt-3 ${isFullscreen ? "text-slate-300" : "text-slate-700"}`}>
                  Candidate User
                </h4>
                <p className="text-[9px] text-slate-400 font-mono">ACTIVE PARTICIPANT</p>
              </div>

              {/* Dictation audio level bars animation */}
              <div className="flex items-end justify-between z-10">
                <div className="flex gap-0.5 items-end h-4">
                  {soundWaveBars.map((b) => (
                    <div
                      key={b}
                      className={`w-0.5 rounded-full transition-all duration-150 ${micActive ? "bg-red-500" : "bg-slate-300"}`}
                      style={{
                        height: micActive
                          ? `${Math.max(20, Math.floor(Math.random() * 100))}%`
                          : "15%",
                      }}
                    />
                  ))}
                </div>
                
                <span className="text-[10px] font-bold text-slate-400">STT STATUS: {micActive ? "LISTENING" : "READY"}</span>
              </div>
            </div>

          </div>

          {/* Turn progress bar */}
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200/50">
            <div
              className="bg-blue-600 h-full transition-all duration-500"
              style={{ width: `${(currentQuestionIndex / config.numberOfQuestions) * 100}%` }}
            />
          </div>

          {/* Conversations dialogue box */}
          <div className={`flex-1 overflow-y-auto min-h-[250px] max-h-[450px] p-4 md:p-5 rounded-2xl border flex flex-col space-y-4 ${isFullscreen ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100 shadow-sm"}`}>
            
            {messages.map((msg, index) => {
              const isAI = msg.role === "assistant";
              return (
                <div key={index} className={`flex gap-3.5 ${isAI ? "" : "flex-row-reverse"}`}>
                  <div className={`w-8 h-8 rounded-full border flex items-center justify-center font-bold text-xs shrink-0 ${isAI ? "bg-slate-100 border-slate-200 text-slate-700" : "bg-blue-100 border-blue-200 text-blue-700"}`}>
                    {isAI ? "🤖" : "👤"}
                  </div>

                  <div className="space-y-1.5 max-w-[80%]">
                    <div className={`flex items-center gap-2 ${isAI ? "" : "justify-end"}`}>
                      <span className={`text-[10px] font-bold uppercase ${isAI ? "text-slate-500" : "text-blue-600"}`}>
                        {isAI ? `AI Recruiter (${config.company})` : "You"}
                      </span>
                      <span className="text-[9px] text-slate-400">{msg.timestamp}</span>
                    </div>

                    <div
                      className={`px-4 py-3 rounded-2xl text-slate-800 leading-relaxed font-sans ${
                        isAI
                          ? "bg-slate-50 border border-slate-100 rounded-tl-none"
                          : "bg-blue-50/50 border border-blue-100/50 rounded-tr-none font-mono"
                      } ${fontSize === "sm" ? "text-xs" : fontSize === "lg" ? "text-base" : "text-sm"}`}
                    >
                      {msg.content}
                    </div>

                    {/* Show quick scores if turn is evaluated */}
                    {msg.evaluated && (
                      <div className="p-2 bg-slate-50/50 border border-slate-100 rounded-xl space-y-1 mt-1 text-[10px] font-sans text-slate-500">
                        <div className="flex justify-between font-bold text-slate-700">
                          <span>Communication Score</span>
                          <span>{msg.evaluated.communicationSkillsScore || 8.0}/10</span>
                        </div>
                        <div className="flex gap-2 text-[9px] text-slate-400">
                          <span>Grammar: {msg.evaluated.grammarScore || 8.5}</span>
                          <span>•</span>
                          <span>Pace: {msg.evaluated.speakingPace || "Good"}</span>
                          <span>•</span>
                          <span>Vocabulary: {msg.evaluated.vocabularyScore || 8.0}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs shrink-0">
                  🤖
                </div>
                <div className="space-y-1.5 max-w-[80%]">
                  <span className="text-[10px] font-bold uppercase text-slate-400">AI Recruiter</span>
                  <div className="bg-slate-50 border border-slate-100 px-4 py-2.5 rounded-2xl flex items-center gap-2.5">
                    <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
                    <span className="text-[11px] font-mono font-bold uppercase text-slate-500">Recruiter is parsing answer...</span>
                  </div>
                </div>
              </div>
            )}

            {evaluating && (
              <div className="flex justify-end gap-3">
                <div className="space-y-1 text-right max-w-[80%]">
                  <span className="text-[10px] font-bold uppercase text-slate-400">AI Speech Evaluator</span>
                  <div className="bg-emerald-50/40 border border-emerald-100 px-4 py-2 rounded-xl flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 animate-pulse text-emerald-600" />
                    <span className="text-[10px] font-mono text-emerald-700 font-semibold uppercase">Analyzing syntax, pacing, and vocabulary metrics...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Micro STT Error banner if any */}
          {speechError && (
            <div className="bg-rose-50 border border-rose-100 p-2.5 rounded-xl text-[10px] text-rose-600 font-sans flex items-center gap-1.5 shrink-0">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{speechError}</span>
            </div>
          )}

          {/* Shortcuts row and speech button triggers */}
          <div className="space-y-2 shrink-0">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setInputValue((prev) => (prev ? prev + "\n" : "") + "SITUATION: [Context]\nTASK: [Responsibilities]\nACTION: [Your Code/Actions]\nRESULT: [Metrics achieved]")}
                  type="button"
                  className="px-2.5 py-1 bg-white border border-slate-200 text-[10px] font-sans font-bold text-slate-600 rounded-lg hover:bg-slate-50 hover:border-slate-300 cursor-pointer flex items-center gap-1"
                >
                  📐 Format as STAR Method
                </button>
                <button
                  onClick={() => setInputValue((prev) => (prev ? prev + "\n" : "") + "TECHNICAL MECHANICS: [How it works]\nTRADE-OFFS: [Complexity/Performance compromises]")}
                  type="button"
                  className="px-2.5 py-1 bg-white border border-slate-200 text-[10px] font-sans font-bold text-slate-600 rounded-lg hover:bg-slate-50 hover:border-slate-300 cursor-pointer flex items-center gap-1"
                >
                  🛠️ Technical Architecture Spec
                </button>
              </div>

              {inputValue.trim() && (
                <div className="text-[10px] font-mono text-slate-400">
                  {inputValue.split(/\s+/).filter(Boolean).length} words | {
                    inputValue.split(/\s+/).filter(Boolean).length < 15 ? "Needs more detail ⚠️" : "Excellent structure 👍"
                  }
                </div>
              )}
            </div>

            {/* Main Interactive Form with integrated Dictation trigger */}
            <form onSubmit={handleSend} className="flex gap-2">
              {/* Dictation Trigger button */}
              <button
                type="button"
                onClick={handleMicToggle}
                className={`px-3.5 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                  micActive
                    ? "bg-red-500 border-red-500 text-white animate-pulse"
                    : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200"
                }`}
                title={micActive ? "Stop transcription" : "Speak your answer (Speech-to-Text)"}
              >
                {micActive ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5 text-slate-500" />}
              </button>

              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={loading || evaluating}
                rows={2}
                placeholder={loading ? "Interviewer is preparing..." : micActive ? "Dictating spoken words... Review in this box and edit if needed!" : "Speak using the microphone button or type your professional response..."}
                className="flex-1 px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500/50 placeholder-slate-400 resize-none"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend(e);
                  }
                }}
              />

              <button
                type="submit"
                disabled={!inputValue.trim() || loading || evaluating}
                className="px-5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl flex items-center justify-center cursor-pointer transition-all shadow-sm"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="flex justify-between text-[10px] font-mono uppercase text-slate-400 px-1">
              <span>Press Enter to send. Use Shift+Enter for multiple paragraph breaks.</span>
              <button onClick={onAbort} className="hover:text-red-500 font-bold transition-all cursor-pointer">
                Exit Recruiter Room
              </button>
            </div>
          </div>

        </div>

        {/* Right column: Dynamic Career Coach Panel */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-4 flex flex-col h-full overflow-hidden">
          <div className="pb-3 border-b border-slate-50 shrink-0">
            <h4 className="text-xs font-black uppercase text-slate-700 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-500" />
              AI Speech & Communication Coach
            </h4>
            <p className="text-[10px] text-slate-400 mt-1">
              Constructive suggestions, metric improvements, and rewording templates computed after each turn.
            </p>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 pr-1 text-slate-600">
            {lastCoaching ? (
              <div className="space-y-4 text-xs font-sans">
                
                {/* Better Wording block */}
                <div className="p-3 bg-blue-50/30 border border-blue-100/50 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-blue-600 font-mono block">🗣️ IMPROVED PHRASING STRUCTURING</span>
                  <p className="text-slate-700 leading-relaxed">{lastCoaching.betterWording}</p>
                </div>

                {/* Vocabulary block */}
                <div className="p-3 bg-slate-50 border border-slate-100/50 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-slate-600 font-mono block">📚 STRONGER VOCABULARY SUGGESTIONS</span>
                  <p className="text-slate-700 leading-relaxed">{lastCoaching.strongerVocabulary}</p>
                </div>

                {/* STAR usage guidance */}
                <div className="p-3 bg-slate-50 border border-slate-100/50 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-slate-600 font-mono block">📐 STAR METHOD COMPLIANCE INDEX</span>
                  <p className="text-slate-700 leading-relaxed">{lastCoaching.starUsage}</p>
                </div>

                {/* Common Mistakes */}
                <div className="p-3 bg-amber-50/40 border border-amber-100/50 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-amber-700 font-mono block">⚠️ FILLERS & ERRORS TO BYPASS</span>
                  <p className="text-amber-800 leading-relaxed">{lastCoaching.commonMistakesToAvoid}</p>
                </div>

                {/* Confidence & Presence */}
                <div className="p-3 bg-slate-50 border border-slate-100/50 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-slate-600 font-mono block">🔥 EXECUTIVE PRESENCE TIPS</span>
                  <p className="text-slate-700 leading-relaxed">{lastCoaching.confidenceTips}</p>
                </div>

                {/* Coach's rewritten perfect template */}
                <div className="p-3 bg-emerald-50/40 border border-emerald-100/50 rounded-xl space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-emerald-700 font-mono">🌟 THE PERFECTED COCHING MODEL</span>
                    <button
                      type="button"
                      onClick={() => setInputValue(lastCoaching.improvedAnswer)}
                      className="px-2 py-0.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[9px] font-bold uppercase rounded cursor-pointer transition-colors"
                      title="Insert this perfect wording into input"
                    >
                      Use Model Answer
                    </button>
                  </div>
                  <p className="text-emerald-900 leading-relaxed bg-white/80 p-2.5 rounded-lg border border-emerald-100/50 font-mono text-[11px] whitespace-pre-wrap">{lastCoaching.improvedAnswer}</p>
                </div>

              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center text-slate-400 space-y-3">
                <span className="text-3xl">🧭</span>
                <p className="text-xs font-bold text-slate-600">No responses evaluated yet</p>
                <p className="text-[10px] text-slate-400 max-w-[200px]">
                  Submit your response to the recruiter's prompt to compile instant linguistic diagnostics.
                </p>
              </div>
            )}
          </div>

          {/* Helpful coaching reminder banner */}
          <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-start gap-2 text-[10px] text-slate-400 font-sans shrink-0">
            <HelpCircle className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
            <span>The Coach identifies usage of passive phrasing, fillers (like "um", "basically"), and structures optimal metric-focused alternatives for study.</span>
          </div>

        </div>

      </div>

    </div>
  );
}

import { useState, useRef, useEffect } from "react";
import { Send, Sparkles, MessageSquare, Copy, Check, Info, Mic, Bot, User, Trash2 } from "lucide-react";

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export default function AIChat() {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      content: "Hello! I am your AI Career & Technical Interview Coach. 🚀\n\nAsk me anything! I can help you clarify difficult algorithms, run a quick behavioral prep session, optimize your resume bullet points, or structure technical explanations. What are you preparing for today?",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend || inputValue).trim();
    if (!query) return;

    if (!textToSend) {
      setInputValue("");
    }

    const userMsg: ChatMsg = {
      role: "user",
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const response = await fetch("/api/chat/general", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: query,
          history: messages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to consult AI coach");
      }

      const data = await response.json();
      
      const assistantMsg: ChatMsg = {
        role: "assistant",
        content: data.text || "I apologize, I could not process that request. Let's try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "⚠️ **Service Notice:** All AI model queues are currently experiencing high volume. Let's retry in a second!",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const clearChat = () => {
    setMessages([
      {
        role: "assistant",
        content: "Chat cleared! Let's start fresh. Ask me about custom system designs, mock coding puzzles, or soft-skill responses.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      }
    ]);
  };

  const starterPrompts = [
    { label: "💡 JavaScript Closures", text: "Explain JavaScript closures with a practical coding puzzle." },
    { label: "🤝 Behavioral STAR Method", text: "Walk me through structuring a STAR response for a project conflict." },
    { label: "📐 System Design Outline", text: "Explain the architectural tradeoffs of vertical scaling vs database replication." },
    { label: "📝 Resume Bullet Optimization", text: "How do I rewrite: 'Responsible for writing SQL queries and maintaining database performance' to look senior?" },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-2rem)] max-w-4xl mx-auto p-4 md:p-6 space-y-4">
      {/* Header */}
      <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Sparkles className="w-5 h-5 text-blue-600 animate-pulse" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
              Career & Tech Copilot
              <span className="text-[10px] bg-teal-50 text-teal-600 border border-teal-100 px-2 py-0.5 rounded-full font-mono uppercase font-semibold">
                General Mentor
              </span>
            </h2>
            <p className="text-[11px] text-slate-500 font-sans">
              Powered by fallback-aware Gemini flash models. Ask about system design, coding puzzles, or HR strategy.
            </p>
          </div>
        </div>
        <button
          onClick={clearChat}
          className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-50 transition-colors"
          title="Clear Chat History"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Messages body */}
      <div className="flex-1 overflow-y-auto min-h-0 bg-white border border-slate-100 rounded-2xl p-4 md:p-6 space-y-6">
        {messages.map((msg, index) => {
          const isAI = msg.role === "assistant";
          return (
            <div key={index} className={`flex gap-3 md:gap-4 ${isAI ? "items-start" : "items-start flex-row-reverse"}`}>
              {/* Profile Icon */}
              <div
                className={`w-8 h-8 md:w-9 md:h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                  isAI
                    ? "bg-blue-50 text-blue-600 border border-blue-100"
                    : "bg-teal-50 text-teal-600 border border-teal-100"
                }`}
              >
                {isAI ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>

              {/* Message Block */}
              <div className="space-y-1.5 max-w-[80%] flex flex-col">
                <div className={`flex items-center gap-2 ${isAI ? "justify-start" : "justify-end"}`}>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                    {isAI ? "AI Interview Coach" : "You"}
                  </span>
                  <span className="text-[9px] text-slate-400">{msg.timestamp}</span>
                </div>
                <div
                  className={`px-4 py-3 rounded-2xl text-xs md:text-sm leading-relaxed whitespace-pre-wrap select-text relative group ${
                    isAI
                      ? "bg-slate-50/70 text-slate-800 border border-slate-100/80 rounded-tl-none"
                      : "bg-blue-600 text-white rounded-tr-none shadow-sm shadow-blue-500/10"
                  }`}
                >
                  {msg.content}
                  
                  {isAI && (
                    <button
                      onClick={() => handleCopy(msg.content, index)}
                      className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 rounded transition-all"
                      title="Copy response"
                    >
                      {copiedIndex === index ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex gap-4">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center font-bold text-xs shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="space-y-1 max-w-[75%]">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">AI Interview Coach</span>
              <div className="bg-slate-50/70 border border-slate-100 px-4 py-2.5 rounded-2xl rounded-tl-none text-slate-500 flex items-center gap-3">
                <span className="flex space-x-1.5 items-center">
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </span>
                <span className="text-[11px] font-sans text-slate-500">Synthesizing personalized feedback...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Starter Prompts - if no user history */}
      {messages.length <= 2 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 shrink-0">
          {starterPrompts.map((p, i) => (
            <button
              key={i}
              onClick={() => handleSend(p.text)}
              className="p-3 text-left bg-white border border-slate-100 hover:border-blue-300 hover:bg-blue-50/20 rounded-xl text-xs text-slate-600 hover:text-blue-700 transition-all cursor-pointer font-sans shadow-sm"
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      {/* Input layout */}
      <div className="shrink-0 space-y-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2 items-stretch"
        >
          <div className="flex-1 bg-white border border-slate-100 rounded-xl shadow-sm flex items-center pr-2">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={loading}
              rows={1}
              placeholder={loading ? "Coach is formulating advice..." : "Ask your coach any technical query, behavioral case, or preparation tips..."}
              className="flex-1 px-4 py-3 text-xs md:text-sm text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent resize-none leading-relaxed font-sans"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />
            <button
              type="button"
              className="p-2 text-slate-300 hover:text-blue-500 transition-colors"
              title="Voice Input Mockup"
              onClick={() => alert("🎤 Speech-to-text placeholder is active. Feel free to type comprehensively!")}
            >
              <Mic className="w-4 h-4" />
            </button>
          </div>
          <button
            type="submit"
            disabled={loading || !inputValue.trim()}
            className="px-5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-xl flex items-center justify-center transition-all cursor-pointer shadow-sm shadow-blue-500/10"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <div className="flex items-center gap-1 text-[10px] text-slate-400 px-1 font-sans justify-between">
          <span className="flex items-center gap-1">
            <Info className="w-3.5 h-3.5 text-blue-500 shrink-0" />
            Tip: Type complex questions. Use Shift+Enter for multiple paragraphs.
          </span>
          <span className="hidden md:inline">Shift + Enter for new line</span>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useRef, useEffect } from "react";
import { Bot, Send, X, Sparkles, User, Zap, Brain, Shield, RefreshCw } from "lucide-react";

interface Message {
  role: "user" | "model";
  content: string;
  timestamp: number;
}

interface GeminiChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GeminiChatDrawer: React.FC<GeminiChatDrawerProps> = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      content:
        "Hello! I am your AI Communication Mentor. I can help you prepare for tough interview questions, refine your presentation hooks, overcome filler words, or critique speech phrasing. How can I assist you today?",
      timestamp: Date.now(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState<"gemini-3.5-flash" | "gemini-3.1-pro-preview" | "gemini-3.1-flash-lite">("gemini-3.5-flash");

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const quickPrompts = [
    "How to stop saying filler words like 'um' and 'like'?",
    "Give me an executive STAR framework example for tech lead role",
    "30-second elevator pitch formula for software developers",
    "How to maintain natural eye contact on webcam without staring?",
  ];

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || inputValue;
    if (!text.trim() || isLoading) return;

    const userMsg: Message = { role: "user", content: text, timestamp: Date.now() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputValue("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/coach/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages,
          modelPreference: selectedModel,
        }),
      });
      const data = await response.json();
      if (data.reply) {
        setMessages((prev) => [
          ...prev,
          { role: "model", content: data.reply, timestamp: Date.now() },
        ]);
      } else {
        throw new Error(data.error || "Failed to get reply");
      }
    } catch (e: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          content:
            "I ran into a temporary hiccup connecting to the coaching engine. Remember: taking a steady, diaphragmatic breath before answering is always the best way to regain focus!",
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] bg-[#0F172A] border-l border-slate-700 shadow-2xl flex flex-col backdrop-blur-xl">
      {/* Drawer Header */}
      <div className="p-4 border-b border-slate-700 bg-slate-900 flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-600/30">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center space-x-1.5">
              <span>AI Communication Mentor</span>
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            </h3>
            <p className="text-[11px] text-slate-400">Multi-Turn Coaching & Guidance</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Model Selection Bar */}
      <div className="px-4 py-2.5 bg-slate-900/60 border-b border-slate-700 flex items-center justify-between text-xs">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">AI Model:</span>
        <div className="flex items-center space-x-1.5">
          <button
            onClick={() => setSelectedModel("gemini-3.1-flash-lite")}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
              selectedModel === "gemini-3.1-flash-lite"
                ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/40"
                : "text-slate-400 hover:text-slate-200"
            }`}
            title="Fast low-latency responses"
          >
            ⚡ Lite (Fast)
          </button>
          <button
            onClick={() => setSelectedModel("gemini-3.5-flash")}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
              selectedModel === "gemini-3.5-flash"
                ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/40"
                : "text-slate-400 hover:text-slate-200"
            }`}
            title="General balanced communication tasks"
          >
            ✨ Flash (General)
          </button>
          <button
            onClick={() => setSelectedModel("gemini-3.1-pro-preview")}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
              selectedModel === "gemini-3.1-pro-preview"
                ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/40"
                : "text-slate-400 hover:text-slate-200"
            }`}
            title="Complex deep reasoning & speech critiques"
          >
            🧠 Pro (Complex)
          </button>
        </div>
      </div>

      {/* Chat Messages Thread */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex items-start space-x-2.5 ${
              msg.role === "user" ? "flex-row-reverse space-x-reverse" : ""
            }`}
          >
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                msg.role === "user"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-800 text-indigo-400 border border-slate-700"
              }`}
            >
              {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div
              className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                msg.role === "user"
                  ? "bg-indigo-600 text-white rounded-tr-none shadow-md"
                  : "bg-slate-800/80 text-slate-200 border border-slate-700 rounded-tl-none"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center space-x-2 text-xs text-slate-400 italic p-2">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
            <span>AI Coach is formulating advice...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts */}
      <div className="px-4 py-2.5 border-t border-slate-700 bg-slate-900/60">
        <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400 mb-1.5">Suggested Questions</p>
        <div className="flex overflow-x-auto space-x-1.5 pb-1 no-scrollbar">
          {quickPrompts.map((qp, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(qp)}
              className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 whitespace-nowrap shrink-0 transition-colors"
            >
              {qp}
            </button>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <div className="p-3.5 bg-slate-900 border-t border-slate-700">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center space-x-2"
        >
          <input
            id="gemini-chat-input"
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask your AI speech mentor anything..."
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
          />
          <button
            id="gemini-chat-send-btn"
            type="submit"
            disabled={!inputValue.trim() || isLoading}
            className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white transition-all font-bold shadow-md shadow-indigo-600/30"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

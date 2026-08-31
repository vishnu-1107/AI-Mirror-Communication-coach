import React, { useState } from "react";
import {
  MessageSquare,
  Sparkles,
  Play,
  Volume2,
  Send,
  User,
  Bot,
  RefreshCw,
  Award,
  Clock,
} from "lucide-react";
import { CameraHUD } from "../components/CameraHUD";
import { RealTimeMetrics, CoachAlert } from "../types";
import { speakText } from "../utils/textToSpeech";

const SCENARIOS = [
  {
    id: "networking_coffee",
    title: "Networking & Coffee Chat",
    description: "Connect with a senior engineer at a tech conference. Discuss shared interests and career growth.",
    partnerRole: "Elena (Staff Engineer at CloudScale)",
    partnerOpening:
      "Hi there! Glad you could make it. I caught the keynote on serverless architectures earlier—what did you think of the new database announcements?",
  },
  {
    id: "standup_blocker",
    title: "Agile Standup & Escalating Blockers",
    description: "Report your daily progress clearly and diplomatically explain a blocking dependency to your team lead.",
    partnerRole: "Marcus (Engineering Lead)",
    partnerOpening:
      "Morning team! Let's go around. How is the auth migration going on your end, and is anything blocking the Friday release?",
  },
  {
    id: "negotiation",
    title: "Salary & Scope Negotiation",
    description: "Discuss expanding responsibilities and making a data-backed case for compensation adjustment.",
    partnerRole: "Sarah (Director of Engineering)",
    partnerOpening:
      "Thanks for setting up some 1:1 time today. You mentioned wanting to review your recent impact and growth trajectory. What's on your mind?",
  },
];

interface ConversationViewProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  isCameraActive: boolean;
  isMicActive: boolean;
  metrics: RealTimeMetrics;
  elapsedSeconds: number;
  isRecording: boolean;
  transcript: string;
  currentAlert: CoachAlert | null;
  onToggleCamera: () => void;
  onToggleMic: () => void;
  onStartSession: () => void;
  onEndSession: () => void;
  onAppendManualTranscript: (text: string) => void;
}

export const ConversationView: React.FC<ConversationViewProps> = ({
  videoRef,
  canvasRef,
  isCameraActive,
  isMicActive,
  metrics,
  elapsedSeconds,
  isRecording,
  transcript,
  currentAlert,
  onToggleCamera,
  onToggleMic,
  onStartSession,
  onEndSession,
  onAppendManualTranscript,
}) => {
  const [selectedScenario, setSelectedScenario] = useState(SCENARIOS[0]);
  const [isChatActive, setIsChatActive] = useState(false);
  const [messages, setMessages] = useState<Array<{ role: "user" | "partner"; text: string }>>([]);
  const [isLoadingPartner, setIsLoadingPartner] = useState(false);
  const [inputText, setInputText] = useState("");

  const startConversation = () => {
    setIsChatActive(true);
    const initialMsgs: Array<{ role: "user" | "partner"; text: string }> = [
      { role: "partner", text: selectedScenario.partnerOpening },
    ];
    setMessages(initialMsgs);
    onStartSession();
    speakText(selectedScenario.partnerOpening);
  };

  const handleSendTurn = async () => {
    const textToSend = transcript || inputText;
    if (!textToSend.trim() || isLoadingPartner) return;

    const userMsg = { role: "user" as const, text: textToSend };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInputText("");
    setIsLoadingPartner(true);

    try {
      const res = await fetch("/api/coach/conversation-turn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenarioTitle: selectedScenario.title,
          partnerPersona: selectedScenario.partnerRole,
          conversationHistory: updated.map((m) => ({
            role: m.role === "user" ? "user" : "model",
            content: m.text,
          })),
          userSpokenText: textToSend,
        }),
      });
      const data = await res.json();
      if (data.partnerReply) {
        setMessages((prev) => [...prev, { role: "partner", text: data.partnerReply }]);
        speakText(data.partnerReply);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingPartner(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-700">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-indigo-400 mb-1">
            <MessageSquare className="w-4 h-4" />
            <span>Interactive Conversation Simulation</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Conversation Practice</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Roleplay natural conversations with voice-interactive AI personas while tracking your body language and expressions.
          </p>
        </div>
      </div>

      {!isChatActive ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SCENARIOS.map((sc) => {
              const isSelected = selectedScenario.id === sc.id;
              return (
                <div
                  key={sc.id}
                  onClick={() => setSelectedScenario(sc)}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? "bg-indigo-950/40 border-indigo-500 shadow-xl shadow-indigo-950/50"
                      : "bg-slate-800/50 border-slate-700 hover:border-slate-600 hover:bg-slate-800/80"
                  }`}
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-900 text-indigo-400 border border-indigo-500/30">
                      {sc.partnerRole}
                    </span>
                    <h4 className="text-sm font-bold text-white mt-2.5 mb-1">{sc.title}</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">{sc.description}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-700/80 text-xs font-semibold text-indigo-400">
                    {isSelected ? "Scenario Selected ✓" : "Select Scenario"}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-6 rounded-3xl bg-[#1E293B] border border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
            <div>
              <h4 className="text-base font-bold text-white">Ready for {selectedScenario.title}?</h4>
              <p className="text-xs text-slate-300 mt-0.5">
                The AI will converse back and forth naturally with voice audio.
              </p>
            </div>
            <button
              onClick={startConversation}
              className="flex items-center space-x-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs shadow-lg shadow-indigo-600/30 transition-all hover:scale-105"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>START CONVERSATION</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 space-y-4">
            <CameraHUD
              videoRef={videoRef}
              canvasRef={canvasRef}
              isCameraActive={isCameraActive}
              isMicActive={isMicActive}
              metrics={metrics}
              elapsedSeconds={elapsedSeconds}
              isRecording={isRecording}
              onToggleCamera={onToggleCamera}
              onToggleMic={onToggleMic}
              onStartSession={onStartSession}
              onEndSession={onEndSession}
            />
          </div>

          <div className="lg:col-span-6 space-y-4">
            {/* Conversation Thread */}
            <div className="p-6 rounded-3xl bg-slate-800/50 border border-slate-700 shadow-xl flex flex-col h-[500px]">
              <div className="flex items-center justify-between pb-3 border-b border-slate-700">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">
                    {selectedScenario.partnerRole}
                  </span>
                  <p className="text-[11px] text-slate-400">{selectedScenario.title}</p>
                </div>
              </div>

              {/* Messages list */}
              <div className="flex-1 overflow-y-auto p-2 space-y-3 my-2">
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start space-x-2.5 ${
                      m.role === "user" ? "flex-row-reverse space-x-reverse" : ""
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                        m.role === "user" ? "bg-indigo-600 text-white" : "bg-slate-800 text-indigo-400 border border-slate-700"
                      }`}
                    >
                      {m.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                    </div>
                    <div
                      className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                        m.role === "user"
                          ? "bg-indigo-600 text-white rounded-tr-none shadow-md"
                          : "bg-slate-900 text-slate-200 border border-slate-700 rounded-tl-none"
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
                {isLoadingPartner && (
                  <div className="flex items-center space-x-2 text-xs text-slate-400 italic p-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                    <span>{selectedScenario.partnerRole} is replying...</span>
                  </div>
                )}
              </div>

              {/* Input bar */}
              <div className="pt-3 border-t border-slate-700 flex items-center space-x-2">
                <input
                  type="text"
                  value={inputText || transcript}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Speak via mic or type your turn here..."
                  className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
                <button
                  onClick={handleSendTurn}
                  disabled={isLoadingPartner || (!inputText.trim() && !transcript.trim())}
                  className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold disabled:opacity-40 transition-all shadow-md shadow-indigo-600/30"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

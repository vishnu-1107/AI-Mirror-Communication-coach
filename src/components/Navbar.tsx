import React from "react";
import {
  Sparkles,
  Camera,
  MessageSquare,
  Presentation,
  Briefcase,
  BookOpen,
  TrendingUp,
  Settings,
  ShieldCheck,
  Flame,
  Bot,
  LayoutDashboard,
  Mic,
} from "lucide-react";
import { PracticeMode, UserProfile } from "../types";

interface NavbarProps {
  currentMode: PracticeMode;
  onSelectMode: (mode: PracticeMode) => void;
  profile: UserProfile;
  isSessionActive: boolean;
  onOpenChat: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentMode,
  onSelectMode,
  profile,
  isSessionActive,
  onOpenChat,
}) => {
  const navItems: Array<{ id: PracticeMode; label: string; icon: React.ReactNode }> = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "mirror", label: "AI Mirror", icon: <Camera className="w-4 h-4" /> },
    { id: "interview", label: "Interview", icon: <Briefcase className="w-4 h-4" /> },
    { id: "presentation", label: "Presentation", icon: <Presentation className="w-4 h-4" /> },
    { id: "speaking", label: "Public Speaking", icon: <Mic className="w-4 h-4" /> },
    { id: "conversation", label: "Conversation", icon: <MessageSquare className="w-4 h-4" /> },
    { id: "grammar_vocab", label: "Grammar & Vocab", icon: <BookOpen className="w-4 h-4" /> },
    { id: "progress", label: "Progress", icon: <TrendingUp className="w-4 h-4" /> },
    { id: "admin", label: "Admin", icon: <ShieldCheck className="w-4 h-4" /> },
    { id: "settings", label: "Settings", icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#1E293B]/95 backdrop-blur-md border-b border-slate-700 text-slate-100 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Tagline */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onSelectMode("dashboard")}>
            <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center font-bold text-white shadow-md shadow-indigo-500/25">
              M
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg tracking-tight text-white">AI MIRROR</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                  PRO
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">Executive Communication & Speech Intelligence</p>
            </div>
          </div>

          {/* Center Nav tabs */}
          <nav className="hidden lg:flex items-center space-x-1 overflow-x-auto py-1">
            {navItems.map((item) => {
              const active = currentMode === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-tab-${item.id}`}
                  onClick={() => onSelectMode(item.id)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-xl text-xs font-medium transition-all whitespace-nowrap ${
                    active
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Action Bar */}
          <div className="flex items-center space-x-3">
            {/* Live Indicator */}
            {isSessionActive && (
              <div className="flex items-center space-x-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/50 text-red-500 text-xs font-bold animate-pulse">
                <span className="w-2 h-2 rounded-full bg-red-500"></span>
                <span>REC LIVE</span>
              </div>
            )}

            {/* Streak Badge */}
            <div
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-amber-400 text-xs font-bold"
              title={`${profile.streakDays} Day Practice Streak!`}
            >
              <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span>{profile.streakDays}d Streak</span>
            </div>

            {/* Gemini AI Coach Chatbot Button */}
            <button
              id="open-gemini-chat-btn"
              onClick={onOpenChat}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95"
            >
              <Bot className="w-4 h-4" />
              <span className="hidden sm:inline">AI Mentor</span>
            </button>
          </div>
        </div>

        {/* Mobile Sub Navigation bar */}
        <div className="flex lg:hidden overflow-x-auto space-x-1 py-2 border-t border-slate-700/80 no-scrollbar">
          {navItems.map((item) => {
            const active = currentMode === item.id;
            return (
              <button
                key={item.id}
                id={`mobile-nav-tab-${item.id}`}
                onClick={() => onSelectMode(item.id)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-medium shrink-0 transition-all ${
                  active
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};

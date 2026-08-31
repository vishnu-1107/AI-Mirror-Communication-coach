import React, { useState } from "react";
import { CheckCircle2, AlertTriangle, AlertCircle, Volume2, VolumeX, Eye, EyeOff, Sparkles } from "lucide-react";
import { CoachAlert } from "../types";

interface FloatingCoachProps {
  currentAlert: CoachAlert | null;
  enabled: boolean;
  onToggleEnabled: () => void;
  audioChimeEnabled: boolean;
  onToggleAudioChime: () => void;
}

export const FloatingCoach: React.FC<FloatingCoachProps> = ({
  currentAlert,
  enabled,
  onToggleEnabled,
  audioChimeEnabled,
  onToggleAudioChime,
}) => {
  const [isMinimized, setIsMinimized] = useState(false);

  if (!enabled) {
    return (
      <div className="fixed bottom-6 right-6 z-30">
        <button
          id="toggle-floating-coach-on"
          onClick={onToggleEnabled}
          className="flex items-center space-x-2 px-3 py-2 rounded-full bg-slate-900/90 border border-slate-700 text-slate-400 hover:text-emerald-400 shadow-xl backdrop-blur-md text-xs font-semibold transition-all hover:scale-105"
        >
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>Enable Live AI Coach</span>
        </button>
      </div>
    );
  }

  const alert = currentAlert || {
    id: "default",
    type: "good" as const,
    message: "Coach ready. Speak naturally and maintain steady eye contact.",
    timestamp: Date.now(),
  };

  const typeConfig = {
    good: {
      bg: "bg-indigo-600/95 border-indigo-400/40 text-white shadow-2xl shadow-indigo-950/50",
      pill: "bg-white text-indigo-900 font-bold",
      icon: <CheckCircle2 className="w-4 h-4 text-white shrink-0" />,
      label: "PROMPT",
    },
    improve: {
      bg: "bg-amber-950/90 border-amber-500/40 text-amber-200 shadow-2xl",
      pill: "bg-amber-500 text-slate-950 font-bold",
      icon: <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />,
      label: "IMPROVE",
    },
    attention: {
      bg: "bg-red-950/90 border-red-500/40 text-red-200 shadow-2xl",
      pill: "bg-red-500 text-white font-bold",
      icon: <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />,
      label: "ATTENTION",
    },
  };

  const cfg = typeConfig[alert.type] || typeConfig.good;

  return (
    <div className="fixed bottom-6 right-6 z-30 max-w-sm sm:max-w-md w-full px-4 sm:px-0">
      <div
        className={`rounded-2xl border backdrop-blur-lg shadow-2xl p-3.5 transition-all duration-300 ${cfg.bg}`}
      >
        <div className="flex items-center justify-between pb-2 border-b border-slate-700/50">
          <div className="flex items-center space-x-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Live AI Coach</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded font-bold uppercase bg-slate-800 text-slate-200">
              {cfg.label}
            </span>
          </div>

          <div className="flex items-center space-x-1 text-slate-400">
            <button
              id="coach-toggle-audio"
              onClick={onToggleAudioChime}
              title={audioChimeEnabled ? "Mute audio cues" : "Unmute audio cues"}
              className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
            >
              {audioChimeEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
            <button
              id="coach-minimize-btn"
              onClick={() => setIsMinimized(!isMinimized)}
              className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
              title={isMinimized ? "Expand" : "Minimize"}
            >
              {isMinimized ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            </button>
            <button
              id="coach-close-btn"
              onClick={onToggleEnabled}
              className="text-xs px-1.5 py-0.5 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200"
              title="Disable Coach"
            >
              ✕
            </button>
          </div>
        </div>

        {!isMinimized && (
          <div className="pt-2.5 flex items-start space-x-3">
            {cfg.icon}
            <div className="flex-1">
              <p className="text-sm font-medium leading-snug">{alert.message}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

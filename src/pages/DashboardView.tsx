import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Camera,
  Briefcase,
  Presentation,
  Mic,
  MessageSquare,
  BookOpen,
  ArrowRight,
  TrendingUp,
  Award,
  Clock,
  Flame,
  CheckCircle2,
  Play,
  Volume2,
  Eye,
  Smile,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { PracticeMode, SessionRecord, UserProfile, DailyChallengeData } from "../types";
import { MetricCard } from "../components/MetricCard";
import { speakText } from "../utils/textToSpeech";

interface DashboardViewProps {
  profile: UserProfile;
  sessions: SessionRecord[];
  onSelectMode: (mode: PracticeMode) => void;
  onViewSessionReport: (session: SessionRecord) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  sessions,
  onSelectMode,
  onViewSessionReport,
}) => {
  const [dailyChallenge, setDailyChallenge] = useState<DailyChallengeData | null>(null);
  const [isLoadingChallenge, setIsLoadingChallenge] = useState(false);

  // Compute aggregated scores from recent sessions
  const latestSession = sessions[0] || null;
  const overallAvg =
    sessions.length > 0
      ? Math.round(sessions.reduce((acc, s) => acc + s.overallScore, 0) / sessions.length)
      : 82;

  const eyeAvg =
    sessions.length > 0
      ? Math.round(sessions.reduce((acc, s) => acc + s.scores.eyeContact, 0) / sessions.length)
      : 78;
  const voiceAvg =
    sessions.length > 0
      ? Math.round(sessions.reduce((acc, s) => acc + s.scores.voice, 0) / sessions.length)
      : 85;
  const grammarAvg =
    sessions.length > 0
      ? Math.round(sessions.reduce((acc, s) => acc + s.scores.grammar, 0) / sessions.length)
      : 81;
  const confidenceAvg =
    sessions.length > 0
      ? Math.round(sessions.reduce((acc, s) => acc + s.scores.confidence, 0) / sessions.length)
      : 84;
  const bodyAvg =
    sessions.length > 0
      ? Math.round(sessions.reduce((acc, s) => acc + s.scores.bodyLanguage, 0) / sessions.length)
      : 75;
  const expressionAvg =
    sessions.length > 0
      ? Math.round(sessions.reduce((acc, s) => acc + s.scores.facialExpression, 0) / sessions.length)
      : 88;
  const pronunciationAvg =
    sessions.length > 0
      ? Math.round(sessions.reduce((acc, s) => acc + s.scores.pronunciation, 0) / sessions.length)
      : 86;

  // Fetch daily challenge on mount
  useEffect(() => {
    async function fetchChallenge() {
      setIsLoadingChallenge(true);
      try {
        const res = await fetch("/api/coach/daily-challenge", { method: "POST" });
        const data = await res.json();
        setDailyChallenge(data);
      } catch {
        // Fallback default
      } finally {
        setIsLoadingChallenge(false);
      }
    }
    fetchChallenge();
  }, []);

  const practiceModes = [
    {
      id: "mirror" as PracticeMode,
      title: "AI Mirror Mode",
      desc: "Live webcam posture, gaze direction, speech pacing & real-time HUD coaching.",
      icon: <Camera className="w-5 h-5 text-indigo-400" />,
      color: "border-slate-700 hover:border-indigo-500/60 bg-slate-800/50",
      badge: "Biometric HUD",
    },
    {
      id: "interview" as PracticeMode,
      title: "AI Interview Simulator",
      desc: "HR, Technical, Coding, Placement & Behavioral roleplays with AI grading.",
      icon: <Briefcase className="w-5 h-5 text-blue-400" />,
      color: "border-slate-700 hover:border-blue-500/60 bg-slate-800/50",
      badge: "10+ Tracks",
    },
    {
      id: "presentation" as PracticeMode,
      title: "Presentation Coach",
      desc: "Topic rehearsal with slide visualizer, timing pacing, and structure analysis.",
      icon: <Presentation className="w-5 h-5 text-purple-400" />,
      color: "border-slate-700 hover:border-purple-500/60 bg-slate-800/50",
      badge: "Structure & Flow",
    },
    {
      id: "speaking" as PracticeMode,
      title: "Public Speaking",
      desc: "Stage speech, college seminars, debate practice across 3 difficulty levels.",
      icon: <Mic className="w-5 h-5 text-pink-400" />,
      color: "border-slate-700 hover:border-pink-500/60 bg-slate-800/50",
      badge: "Stage Ready",
    },
    {
      id: "conversation" as PracticeMode,
      title: "Conversation Practice",
      desc: "Dynamic conversational partner for networking, meetings, and client dialogues.",
      icon: <MessageSquare className="w-5 h-5 text-amber-400" />,
      color: "border-slate-700 hover:border-amber-500/60 bg-slate-800/50",
      badge: "Adaptive AI",
    },
    {
      id: "grammar_vocab" as PracticeMode,
      title: "Grammar & Vocab Lab",
      desc: "Speech error corrections, pronunciation coach, and professional word builder.",
      icon: <BookOpen className="w-5 h-5 text-teal-400" />,
      color: "border-slate-700 hover:border-teal-500/60 bg-slate-800/50",
      badge: "Language Skills",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-[#1E293B] border border-slate-700 p-6 sm:p-8 shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-4 h-4" />
              <span>AI Communication Performance Suite</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Welcome back, {profile.name}
            </h1>
            <p className="text-sm text-slate-300 mt-1 max-w-xl">
              Target Track: <span className="text-indigo-400 font-semibold">{profile.targetRole}</span>. You
              have completed <span className="text-white font-bold">{profile.totalPracticeMinutes} minutes</span> of
              camera & voice practice this month.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="dashboard-start-mirror-btn"
              onClick={() => onSelectMode("mirror")}
              className="flex items-center space-x-2.5 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-sm shadow-lg shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95"
            >
              <Camera className="w-4 h-4" />
              <span>Launch AI Mirror</span>
            </button>
            <button
              id="dashboard-start-interview-btn"
              onClick={() => onSelectMode("interview")}
              className="flex items-center space-x-2 px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm border border-slate-600 transition-all"
            >
              <Briefcase className="w-4 h-4 text-indigo-400" />
              <span>Mock Interview</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Scorecard & Category Table Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 cols: Main Score Overview & Breakdown */}
        <div className="lg:col-span-2 rounded-3xl bg-slate-800/50 border border-slate-700 p-6 sm:p-7 shadow-xl">
          <div className="flex items-center justify-between pb-4 border-b border-slate-700">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">Overall Communication Score</h2>
              <p className="text-xs text-slate-400">Aggregated across recent practice sessions</p>
            </div>
            <div className="flex items-baseline space-x-1 px-4 py-1.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
              <span className="text-2xl font-black">{overallAvg}</span>
              <span className="text-xs font-bold text-slate-400">/ 100</span>
            </div>
          </div>

          {/* Metric Category Table */}
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-slate-400 uppercase tracking-widest border-b border-slate-700/80 pb-2">
                  <th className="pb-3 font-semibold">Category</th>
                  <th className="pb-3 font-semibold text-center">Score</th>
                  <th className="pb-3 font-semibold text-right">Performance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50 text-slate-200">
                <tr>
                  <td className="py-3 flex items-center space-x-2">
                    <Eye className="w-4 h-4 text-blue-400" />
                    <span className="font-medium">Eye Contact & Gaze</span>
                  </td>
                  <td className="py-3 text-center font-bold text-blue-400 font-mono">{eyeAvg}%</td>
                  <td className="py-3 text-right">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-blue-500/15 text-blue-300 border border-blue-500/30">
                      Steady Focus
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 flex items-center space-x-2">
                    <Volume2 className="w-4 h-4 text-indigo-400" />
                    <span className="font-medium">Voice & Clarity</span>
                  </td>
                  <td className="py-3 text-center font-bold text-indigo-400 font-mono">{voiceAvg}%</td>
                  <td className="py-3 text-right">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                      Clear Cadence
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 flex items-center space-x-2">
                    <BookOpen className="w-4 h-4 text-emerald-400" />
                    <span className="font-medium">Grammar & Syntax</span>
                  </td>
                  <td className="py-3 text-center font-bold text-emerald-400 font-mono">{grammarAvg}%</td>
                  <td className="py-3 text-right">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      High Accuracy
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 flex items-center space-x-2">
                    <Award className="w-4 h-4 text-purple-400" />
                    <span className="font-medium">Confidence Level</span>
                  </td>
                  <td className="py-3 text-center font-bold text-purple-400 font-mono">{confidenceAvg}%</td>
                  <td className="py-3 text-right">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-purple-500/15 text-purple-300 border border-purple-500/30">
                      Executive Presence
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 flex items-center space-x-2">
                    <ShieldCheck className="w-4 h-4 text-amber-400" />
                    <span className="font-medium">Body Language & Posture</span>
                  </td>
                  <td className="py-3 text-center font-bold text-amber-400 font-mono">{bodyAvg}%</td>
                  <td className="py-3 text-right">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/30">
                      Upright Posture
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 flex items-center space-x-2">
                    <Smile className="w-4 h-4 text-pink-400" />
                    <span className="font-medium">Facial Expression</span>
                  </td>
                  <td className="py-3 text-center font-bold text-pink-400 font-mono">{expressionAvg}%</td>
                  <td className="py-3 text-right">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-pink-500/15 text-pink-300 border border-pink-500/30">
                      Engaged & Warm
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 flex items-center space-x-2">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    <span className="font-medium">Pronunciation</span>
                  </td>
                  <td className="py-3 text-center font-bold text-cyan-400 font-mono">{pronunciationAvg}%</td>
                  <td className="py-3 text-right">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                      Crisp Phonetics
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 1 col: Daily Challenge & Streak widget */}
        <div className="space-y-6">
          {/* Daily Goal Card */}
          <div className="rounded-3xl bg-slate-800/50 border border-slate-700 p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
                <Flame className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span>Daily Practice Goal</span>
              </span>
              <span className="text-xs font-mono font-bold text-indigo-400">12 / 15 mins</span>
            </div>

            <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
              <div className="bg-indigo-500 h-full rounded-full w-[80%]" />
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              Just 3 more minutes today to maintain your 6-day practice streak!
            </p>
          </div>

          {/* Today's AI Challenge */}
          <div className="rounded-3xl bg-slate-800/50 border border-slate-700 p-5 shadow-xl relative">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-indigo-400">
                <Sparkles className="w-4 h-4" />
                <span>Today's Challenge</span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-slate-300 font-mono font-medium">
                2 Mins
              </span>
            </div>

            {isLoadingChallenge ? (
              <div className="py-6 flex items-center justify-center space-x-2 text-xs text-slate-400">
                <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
                <span>Loading daily communication drill...</span>
              </div>
            ) : dailyChallenge ? (
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-white">{dailyChallenge.speakingTopic.title}</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{dailyChallenge.speakingTopic.prompt}</p>

                <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-[11px]">
                  <span className="text-slate-400 font-medium">Coach Focus: </span>
                  <span className="text-indigo-400 font-semibold">{dailyChallenge.speakingTopic.keyFocus}</span>
                </div>

                <div className="flex items-center space-x-2 pt-1">
                  <button
                    onClick={() => onSelectMode("speaking")}
                    className="flex-1 flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-md shadow-indigo-600/25"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Start Speaking Drill</span>
                  </button>
                  <button
                    onClick={() => speakText(dailyChallenge.speakingTopic.prompt)}
                    className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                    title="Listen to topic audio"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Practice Modes Launcher Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Select Practice Mode</h2>
            <p className="text-xs text-slate-400">Choose a focused training exercise to start improving</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {practiceModes.map((mode) => (
            <div
              key={mode.id}
              id={`mode-card-${mode.id}`}
              onClick={() => onSelectMode(mode.id)}
              className={`p-5 rounded-2xl border transition-all duration-200 cursor-pointer shadow-md hover:border-indigo-500/60 hover:bg-slate-800/80 flex flex-col justify-between ${mode.color}`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2 rounded-lg bg-slate-900 border border-slate-700 shadow-sm">
                    {mode.icon}
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-900 text-slate-300 border border-slate-700">
                    {mode.badge}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mb-1">{mode.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{mode.desc}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between text-xs font-semibold text-slate-300 group-hover:text-indigo-400">
                <span>Start Training</span>
                <ArrowRight className="w-4 h-4 text-indigo-400 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Practice Sessions */}
      <div className="rounded-3xl bg-slate-800/50 border border-slate-700 p-6 shadow-xl">
        <div className="flex items-center justify-between pb-4 border-b border-slate-700">
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">Recent Practice Sessions</h2>
            <p className="text-xs text-slate-400">Click any session to view complete AI diagnostic report</p>
          </div>
          <button
            onClick={() => onSelectMode("progress")}
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center space-x-1"
          >
            <span>View Full History</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="mt-4 divide-y divide-slate-700/60">
          {sessions.slice(0, 4).map((sess) => (
            <div
              key={sess.id}
              onClick={() => onViewSessionReport(sess)}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-800/60 px-3 rounded-2xl transition-all cursor-pointer"
            >
              <div className="flex items-center space-x-3.5">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center text-sm font-bold font-mono border ${
                    sess.overallScore >= 80
                      ? "bg-indigo-500/15 text-indigo-400 border-indigo-500/30"
                      : sess.overallScore >= 65
                      ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                      : "bg-red-500/15 text-red-400 border-red-500/30"
                  }`}
                >
                  {sess.overallScore}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">{sess.title}</h4>
                  <div className="flex items-center space-x-3 text-[11px] text-slate-400 mt-0.5">
                    <span className="font-medium text-slate-300">{sess.mode}</span>
                    <span>•</span>
                    <span>{sess.date}</span>
                    <span>•</span>
                    <span className="font-mono">{sess.durationSeconds}s duration</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3 text-xs">
                <div className="text-right hidden md:block">
                  <div className="font-semibold text-slate-200 font-mono">{sess.speechMetrics.wpm} WPM</div>
                  <div className="text-[10px] text-slate-500">{sess.speechMetrics.fillerWordsCount} fillers</div>
                </div>
                <span className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold border border-slate-700 text-xs transition-colors">
                  View Report
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

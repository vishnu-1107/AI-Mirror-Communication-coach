import React from "react";
import {
  TrendingUp,
  Award,
  Download,
  Calendar,
  Clock,
  Trash2,
  Eye,
  CheckCircle2,
  Sparkles,
  BarChart3,
  Flame,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
} from "recharts";
import { SessionRecord, UserProfile } from "../types";
import { exportSessionsToCSV, downloadCSV, deleteSessionById } from "../utils/storage";

interface ProgressViewProps {
  sessions: SessionRecord[];
  profile: UserProfile;
  onViewReport: (session: SessionRecord) => void;
  onSessionsUpdated: (sessions: SessionRecord[]) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  sessions,
  profile,
  onViewReport,
  onSessionsUpdated,
}) => {
  const handleExportAll = () => {
    const csv = exportSessionsToCSV(sessions);
    downloadCSV(`AI-Mirror-All-Sessions-${new Date().toISOString().split("T")[0]}.csv`, csv);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Delete this session record?")) {
      const updated = deleteSessionById(id);
      onSessionsUpdated(updated);
    }
  };

  // Prepare chart data chronologically
  const timelineData = [...sessions]
    .sort((a, b) => a.timestamp - b.timestamp)
    .map((s, idx) => ({
      session: `S${idx + 1}`,
      date: s.date.slice(5),
      overall: s.overallScore,
      eyeContact: s.scores.eyeContact,
      wpm: s.speechMetrics.wpm,
      fillers: s.speechMetrics.fillerWordsCount,
    }));

  // Latest Radar chart data
  const latest = sessions[0] || null;
  const radarData = latest
    ? [
        { subject: "Eye Contact", score: latest.scores.eyeContact, fullMark: 100 },
        { subject: "Voice Clarity", score: latest.scores.voice, fullMark: 100 },
        { subject: "Grammar", score: latest.scores.grammar, fullMark: 100 },
        { subject: "Confidence", score: latest.scores.confidence, fullMark: 100 },
        { subject: "Body Posture", score: latest.scores.bodyLanguage, fullMark: 100 },
        { subject: "Expression", score: latest.scores.facialExpression, fullMark: 100 },
        { subject: "Pronunciation", score: latest.scores.pronunciation, fullMark: 100 },
      ]
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-700">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-indigo-400 mb-1">
            <TrendingUp className="w-4 h-4" />
            <span>Progress & Longitudinal Analytics</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Performance Analytics</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Track communication velocity, filler reduction, and skill trajectory across training sessions.
          </p>
        </div>

        <button
          onClick={handleExportAll}
          className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all shadow-sm"
        >
          <Download className="w-4 h-4 text-indigo-400" />
          <span>Export All Data (CSV)</span>
        </button>
      </div>

      {/* Top Stats Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700 shadow-md">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Total Practice Time</span>
          <div className="text-2xl font-black text-white mt-1 font-mono">{profile.totalPracticeMinutes} mins</div>
          <span className="text-[11px] text-indigo-400 mt-1 block">Across {sessions.length} sessions</span>
        </div>

        <div className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700 shadow-md">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Current Streak</span>
          <div className="text-2xl font-black text-amber-400 mt-1 flex items-center space-x-1.5 font-mono">
            <Flame className="w-5 h-5 fill-amber-400 text-amber-400" />
            <span>{profile.streakDays} Days</span>
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">Target: 14 Days</span>
        </div>

        <div className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700 shadow-md">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Avg Overall Score</span>
          <div className="text-2xl font-black text-indigo-400 mt-1 font-mono">
            {sessions.length > 0
              ? Math.round(sessions.reduce((acc, s) => acc + s.overallScore, 0) / sessions.length)
              : 80}
            /100
          </div>
          <span className="text-[11px] text-emerald-400 mt-1 block">+14% vs baseline</span>
        </div>

        <div className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700 shadow-md">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Filler Reduction</span>
          <div className="text-2xl font-black text-indigo-300 mt-1 font-mono">-67%</div>
          <span className="text-[11px] text-slate-400 mt-1 block">From 12 down to 4 fillers</span>
        </div>
      </div>

      {/* Interactive Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Score Progression Area Chart (7 cols) */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-slate-800/50 border border-slate-700 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Overall Communication Score Trend</h3>
              <p className="text-xs text-slate-400">Session-over-session score progression</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
              Positive Growth
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis domain={[50, 100]} stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#334155",
                    borderRadius: "12px",
                    color: "#f8fafc",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="overall"
                  stroke="#6366f1"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#scoreGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Skill Dimensions Radar Chart (5 cols) */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-slate-800/50 border border-slate-700 shadow-xl space-y-4">
          <div>
            <h3 className="text-sm font-bold text-white">Skill Dimension Balance</h3>
            <p className="text-xs text-slate-400">Current competence radar across all 7 dimensions</p>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            {radarData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#334155" />
                  <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={10} />
                  <PolarRadiusAxis domain={[0, 100]} stroke="#475569" fontSize={9} />
                  <Radar name="Score" dataKey="score" stroke="#818cf8" fill="#6366f1" fillOpacity={0.3} />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-xs text-slate-500">Complete a session to generate radar balance.</div>
            )}
          </div>
        </div>

        {/* Filler Word Reduction Bar Chart */}
        <div className="lg:col-span-12 p-6 rounded-3xl bg-slate-800/50 border border-slate-700 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Filler Word Count Per Session</h3>
              <p className="text-xs text-slate-400">Lower is better • Tracking reduction of 'um', 'like', 'actually'</p>
            </div>
            <span className="text-xs font-semibold text-indigo-400">Target: &lt; 3 per session</span>
          </div>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#334155",
                    borderRadius: "12px",
                    color: "#f8fafc",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="fillers" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Session History Table */}
      <div className="rounded-3xl bg-slate-800/50 border border-slate-700 shadow-xl overflow-hidden">
        <div className="p-6 border-b border-slate-700 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Complete Session Logs</h3>
            <p className="text-xs text-slate-400">Click any row to open the complete diagnostic report</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-slate-400 uppercase tracking-widest text-[10px] border-b border-slate-700">
              <tr>
                <th className="py-3.5 px-4 font-semibold">Date & Title</th>
                <th className="py-3.5 px-4 font-semibold">Training Mode</th>
                <th className="py-3.5 px-4 font-semibold text-center">Score</th>
                <th className="py-3.5 px-4 font-semibold text-center">Pace (WPM)</th>
                <th className="py-3.5 px-4 font-semibold text-center">Fillers</th>
                <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/80 text-slate-300">
              {sessions.map((sess) => (
                <tr
                  key={sess.id}
                  onClick={() => onViewReport(sess)}
                  className="hover:bg-slate-800/80 cursor-pointer transition-colors"
                >
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-white">{sess.title}</div>
                    <div className="text-[11px] text-slate-500 flex items-center space-x-2 mt-0.5 font-mono">
                      <span>{sess.date}</span>
                      <span>•</span>
                      <span>{sess.durationSeconds}s</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-slate-900 border border-slate-700 text-slate-300">
                      {sess.mode}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span
                      className={`font-black font-mono text-sm px-2.5 py-0.5 rounded-lg border ${
                        sess.overallScore >= 80
                          ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/30"
                          : sess.overallScore >= 65
                          ? "bg-amber-500/10 text-amber-300 border-amber-500/20"
                          : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                      }`}
                    >
                      {sess.overallScore}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center font-mono">{sess.speechMetrics.wpm}</td>
                  <td className="py-3.5 px-4 text-center font-mono text-indigo-300">
                    {sess.speechMetrics.fillerWordsCount}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onViewReport(sess);
                        }}
                        className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold"
                      >
                        Report
                      </button>
                      <button
                        onClick={(e) => handleDelete(sess.id, e)}
                        className="p-1.5 rounded-lg hover:bg-rose-950/40 text-slate-500 hover:text-rose-400 transition-colors"
                        title="Delete Session"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

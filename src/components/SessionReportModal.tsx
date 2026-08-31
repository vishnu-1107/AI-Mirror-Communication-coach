import React, { useEffect } from "react";
import {
  Award,
  CheckCircle2,
  AlertTriangle,
  Download,
  Printer,
  Sparkles,
  ArrowRight,
  Clock,
  Volume2,
  Eye,
  Smile,
  ShieldAlert,
  Calendar,
  X,
} from "lucide-react";
import confetti from "canvas-confetti";
import { SessionRecord } from "../types";
import { exportSessionsToCSV, downloadCSV } from "../utils/storage";

interface SessionReportModalProps {
  session: SessionRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onPracticeAgain: (mode?: string) => void;
}

export const SessionReportModal: React.FC<SessionReportModalProps> = ({
  session,
  isOpen,
  onClose,
  onPracticeAgain,
}) => {
  useEffect(() => {
    if (isOpen && session && session.overallScore >= 75) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {}
    }
  }, [isOpen, session]);

  if (!isOpen || !session) return null;

  const handleExportCSV = () => {
    const csv = exportSessionsToCSV([session]);
    downloadCSV(`AI-Mirror-Report-${session.date}-${session.id}.csv`, csv);
  };

  const handlePrint = () => {
    window.print();
  };

  const scoreCategories = [
    { label: "Eye Contact", score: session.scores.eyeContact, icon: <Eye className="w-4 h-4 text-blue-400" /> },
    { label: "Voice & Tone", score: session.scores.voice, icon: <Volume2 className="w-4 h-4 text-teal-400" /> },
    { label: "Grammar & Vocab", score: session.scores.grammar, icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" /> },
    { label: "Confidence", score: session.scores.confidence, icon: <Award className="w-4 h-4 text-purple-400" /> },
    { label: "Body Language", score: session.scores.bodyLanguage, icon: <ShieldAlert className="w-4 h-4 text-amber-400" /> },
    { label: "Facial Expression", score: session.scores.facialExpression, icon: <Smile className="w-4 h-4 text-pink-400" /> },
    { label: "Pronunciation", score: session.scores.pronunciation, icon: <Sparkles className="w-4 h-4 text-cyan-400" /> },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 print:p-0 print:bg-white">
      <div className="relative w-full max-w-4xl bg-[#1E293B] border border-slate-700 rounded-3xl shadow-2xl overflow-hidden print:border-none print:shadow-none print:bg-white text-slate-100 print:text-slate-900 my-8">
        {/* Header Banner */}
        <div className="relative bg-slate-900/90 border-b border-slate-700 p-6 sm:p-8">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-indigo-400 mb-1">
                <Sparkles className="w-4 h-4" />
                <span>AI Performance Diagnostic Report</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white print:text-slate-900 tracking-tight">
                {session.title || "Communication Session"}
              </h2>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-400">
                <span className="flex items-center space-x-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{session.date}</span>
                </span>
                <span className="flex items-center space-x-1 font-mono">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Duration: {session.durationSeconds}s</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-slate-300 font-medium">
                  {session.mode}
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-2 print:hidden">
              <button
                onClick={handlePrint}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                title="Print Report as PDF"
              >
                <Printer className="w-4 h-4" />
              </button>
              <button
                onClick={handleExportCSV}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                title="Export as CSV"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Big Overall Score Card */}
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between p-5 rounded-2xl bg-slate-900 border border-slate-700">
            <div className="flex items-center space-x-5 mb-4 sm:mb-0">
              <div className="relative flex items-center justify-center w-20 h-20 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
                <span className="text-3xl font-black font-mono">{session.overallScore}</span>
                <span className="absolute bottom-1 text-[10px] uppercase font-bold text-slate-400">/ 100</span>
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-200">Overall Communication Score</h4>
                <p className="text-xs text-slate-400 mt-0.5 max-w-sm">
                  {session.overallScore >= 80
                    ? "Excellent performance! Ready for professional interviews & presentations."
                    : session.overallScore >= 65
                    ? "Solid delivery. Implementing the 4-step training plan below will build mastery."
                    : "Good baseline attempt. Focus on pacing and eye contact consistency."}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center w-full sm:w-auto">
              <div className="px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700">
                <div className="text-lg font-bold text-indigo-400 font-mono">{session.speechMetrics.wpm}</div>
                <div className="text-[10px] uppercase text-slate-400 font-semibold tracking-wider">Speaking WPM</div>
              </div>
              <div className="px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700">
                <div className="text-lg font-bold text-amber-400 font-mono">{session.speechMetrics.fillerWordsCount}</div>
                <div className="text-[10px] uppercase text-slate-400 font-semibold tracking-wider">Filler Words</div>
              </div>
              <div className="px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700 col-span-2 sm:col-span-1">
                <div className="text-lg font-bold text-blue-400 font-mono">{session.speechMetrics.totalWords}</div>
                <div className="text-[10px] uppercase text-slate-400 font-semibold tracking-wider">Total Words</div>
              </div>
            </div>
          </div>
        </div>

        {/* Report Body */}
        <div className="p-6 sm:p-8 space-y-8 max-h-[65vh] overflow-y-auto print:max-h-none print:overflow-visible">
          {/* Category Scores Grid */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
              Skill Dimension Breakdown
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {scoreCategories.map((cat) => (
                <div key={cat.label} className="p-3.5 rounded-2xl bg-slate-800/50 border border-slate-700">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-slate-400 font-medium">{cat.label}</span>
                    {cat.icon}
                  </div>
                  <div className="flex items-baseline space-x-1">
                    <span className="text-xl font-bold font-mono text-white">{cat.score}</span>
                    <span className="text-xs text-slate-400">%</span>
                  </div>
                  <div className="mt-2 w-full bg-slate-700 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        cat.score >= 80 ? "bg-indigo-500" : cat.score >= 65 ? "bg-emerald-500" : "bg-amber-500"
                      }`}
                      style={{ width: `${cat.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Strengths & Weaknesses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30">
              <div className="flex items-center space-x-2 text-emerald-400 font-bold text-xs uppercase mb-3">
                <CheckCircle2 className="w-4 h-4" />
                <span>Observed Strengths</span>
              </div>
              <ul className="space-y-2">
                {session.strengths.map((st, i) => (
                  <li key={i} className="text-xs text-slate-300 flex items-start space-x-2">
                    <span className="text-emerald-400 font-bold">•</span>
                    <span>{st}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-500/30">
              <div className="flex items-center space-x-2 text-amber-400 font-bold text-xs uppercase mb-3">
                <AlertTriangle className="w-4 h-4" />
                <span>Priority Growth Areas</span>
              </div>
              <ul className="space-y-2">
                {session.weaknesses.map((wk, i) => (
                  <li key={i} className="text-xs text-slate-300 flex items-start space-x-2">
                    <span className="text-amber-400 font-bold">•</span>
                    <span>{wk}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Mistakes & Exact Corrections */}
          {session.mistakesAndCorrections && session.mistakesAndCorrections.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
                Identified Delivery & Language Corrections
              </h3>
              <div className="space-y-2.5">
                {session.mistakesAndCorrections.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-slate-800/50 border border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 rounded font-bold uppercase text-[10px] bg-slate-900 text-slate-300 border border-slate-700">
                        {item.type}
                      </span>
                      <span className="text-red-400 line-through">"{item.observed}"</span>
                    </div>
                    <div className="flex items-center space-x-2 text-indigo-300 font-medium">
                      <span className="text-slate-500">→</span>
                      <span>{item.correction}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Personalized 4-Step Daily Improvement Plan */}
          {session.personalizedTrainingPlan && session.personalizedTrainingPlan.length > 0 && (
            <div className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700">
              <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-indigo-400 mb-3">
                <Sparkles className="w-4 h-4" />
                <span>Today's Personalized 4-Step Training Plan</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {session.personalizedTrainingPlan.map((plan) => (
                  <div key={plan.step} className="p-3.5 rounded-xl bg-slate-900 border border-slate-700 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-white">
                        Step {plan.step}: {plan.title}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        {plan.duration}
                      </span>
                    </div>
                    <p className="text-slate-400 text-[11px] leading-relaxed">{plan.exercise}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Executive AI Coach Summary */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-700">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">AI Coach Summary</h4>
            <p className="text-xs text-slate-300 leading-relaxed italic">"{session.coachSummary}"</p>
          </div>

          {/* Transcript Snippet */}
          {session.transcript && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Spoken Transcript</h4>
              <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-700 text-xs text-slate-300 font-mono leading-relaxed max-h-32 overflow-y-auto">
                {session.transcript}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="border-t border-slate-700 p-5 bg-slate-900 flex flex-col sm:flex-row items-center justify-between gap-3 print:hidden">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-semibold transition-colors"
          >
            Close Report
          </button>

          <div className="flex items-center space-x-3 w-full sm:w-auto">
            <button
              onClick={handleExportCSV}
              className="flex-1 sm:flex-initial flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 text-xs font-semibold transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={() => {
                onClose();
                onPracticeAgain(session.nextRecommendedMode);
              }}
              className="flex-1 sm:flex-initial flex items-center justify-center space-x-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/30 hover:scale-105"
            >
              <span>Practice Next: {session.nextRecommendedMode || "AI Mirror"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

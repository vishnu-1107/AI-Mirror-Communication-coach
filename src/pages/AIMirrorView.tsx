import React, { useState } from "react";
import {
  Camera,
  Eye,
  Activity,
  Volume2,
  AlertTriangle,
  Award,
  Sparkles,
  Zap,
  CheckCircle2,
  Clock,
  RotateCcw,
  BookOpen,
} from "lucide-react";
import { CameraHUD } from "../components/CameraHUD";
import { MetricCard } from "../components/MetricCard";
import { RealTimeMetrics, CoachAlert } from "../types";

interface AIMirrorViewProps {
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
  cameraError?: string | null;
}

export const AIMirrorView: React.FC<AIMirrorViewProps> = ({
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
  cameraError,
}) => {
  const [manualText, setManualText] = useState("");

  const getWpmStatus = (wpm: number) => {
    if (wpm === 0) return { label: "Silent / Waiting", type: "neutral" as const };
    if (wpm < 115) return { label: "Too Slow", type: "warning" as const };
    if (wpm <= 165) return { label: "Ideal Pace", type: "good" as const };
    if (wpm <= 190) return { label: "Slightly Fast", type: "warning" as const };
    return { label: "Too Fast", type: "danger" as const };
  };

  const wpmStatus = getWpmStatus(metrics.wpm);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualText.trim()) return;
    onAppendManualTranscript(manualText);
    setManualText("");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-indigo-400 mb-1">
            <Sparkles className="w-4 h-4" />
            <span>Biometric & Speech Analysis Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">AI Mirror Mode</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time computer vision & speech recognition analyzing gaze, posture, expression, and pacing.
          </p>
        </div>

        {/* Live Score Counter */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-3 px-4 py-2 rounded-2xl bg-slate-800/60 border border-slate-700">
            <div className="text-right">
              <div className="text-[10px] uppercase font-bold text-slate-400">Live Communication Score</div>
              <div className="text-xl font-extrabold text-indigo-400">{metrics.currentScore} / 100</div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Award className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Split Layout: Left Camera HUD, Right Real-time Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (7 cols): Camera Feed with Computer Vision HUD */}
        <div className="lg:col-span-7 space-y-4">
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
            cameraError={cameraError}
          />

          {/* Real-time Coach Guidance Banner */}
          <div
            className={`p-4 rounded-2xl border backdrop-blur-md transition-all flex items-start space-x-3 shadow-lg ${
              currentAlert?.type === "attention"
                ? "bg-red-950/50 border-red-500/40 text-red-200"
                : currentAlert?.type === "improve"
                ? "bg-amber-950/50 border-amber-500/40 text-amber-200"
                : "bg-indigo-600/90 border-indigo-400/30 text-white"
            }`}
          >
            <div className="p-2 rounded-xl bg-white/10 text-white shrink-0 border border-white/20">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-0.5">
                <span className="text-xs font-bold uppercase tracking-wider text-white/90">
                  AI Real-Time Coach:
                </span>
                {currentAlert?.type === "attention" && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded font-bold bg-red-500 text-white">
                    ATTENTION
                  </span>
                )}
                {currentAlert?.type === "improve" && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded font-bold bg-amber-500 text-slate-950">
                    IMPROVE
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm font-medium leading-relaxed">
                {currentAlert?.message || "Speak naturally. Maintain steady eye contact directly at the camera lens."}
              </p>
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Live Intelligence Metrics & Live Transcript */}
        <div className="lg:col-span-5 space-y-4">
          {/* Top 4 Metrics Grid */}
          <div className="grid grid-cols-2 gap-3">
            {/* Eye Contact Card */}
            <MetricCard
              id="metric-eye-contact"
              title="Eye Contact"
              value={metrics.eyeContact}
              unit="%"
              score={metrics.eyeContact}
              icon={<Eye className="w-4 h-4 text-blue-400" />}
              badgeText={metrics.gazeDirection}
              badgeType={metrics.eyeContact >= 70 ? "good" : "warning"}
              subtitle={
                metrics.eyeContact >= 75
                  ? "Direct camera gaze locked."
                  : "Aim eyes towards the top center lens."
              }
            />

            {/* Speech Speed Card */}
            <MetricCard
              id="metric-wpm"
              title="Speech Speed"
              value={metrics.wpm}
              unit="WPM"
              score={metrics.wpm >= 120 && metrics.wpm <= 165 ? 90 : 65}
              icon={<Volume2 className="w-4 h-4 text-indigo-400" />}
              badgeText={wpmStatus.label}
              badgeType={wpmStatus.type}
              subtitle="Target: 130 - 150 WPM"
            />

            {/* Body Posture Card */}
            <MetricCard
              id="metric-posture"
              title="Body Posture"
              value={metrics.postureScore}
              unit="%"
              score={metrics.postureScore}
              icon={<Activity className="w-4 h-4 text-purple-400" />}
              badgeText={metrics.postureStatus}
              badgeType={metrics.postureScore >= 75 ? "good" : "warning"}
              subtitle={`Shoulders: ${metrics.shoulderAlignment}`}
            />

            {/* Facial Expression Card */}
            <MetricCard
              id="metric-expression"
              title="Expression"
              value={metrics.expressionScore}
              unit="%"
              score={metrics.expressionScore}
              icon={<Zap className="w-4 h-4 text-pink-400" />}
              badgeText={metrics.expression}
              badgeType={metrics.expressionScore >= 75 ? "good" : "warning"}
              subtitle="Engaged & professional"
            />
          </div>

          {/* Filler Word Counter Box */}
          <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700 shadow-md">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Filler Words Detected</span>
              </div>
              <span
                className={`text-sm font-extrabold px-2.5 py-0.5 rounded-full border ${
                  metrics.fillerCount === 0
                    ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                    : metrics.fillerCount < 5
                    ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                    : "bg-red-500/15 text-red-400 border-red-500/30"
                }`}
              >
                {metrics.fillerCount} Fillers
              </span>
            </div>

            {metrics.fillerList && metrics.fillerList.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {metrics.fillerList.map((filler, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-300 border border-amber-500/30"
                  >
                    "{filler}"
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic mt-1">
                No filler words detected yet. Great speech clarity!
              </p>
            )}
          </div>

          {/* Live Transcript Stream */}
          <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700 shadow-md flex flex-col justify-between">
            <div className="flex items-center justify-between pb-2 border-b border-slate-700/80">
              <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                <BookOpen className="w-4 h-4 text-indigo-400" />
                <span>Live Speech Transcript</span>
              </div>
              <span className="text-[11px] font-mono text-slate-400">{metrics.totalWords} spoken words</span>
            </div>

            <div className="my-3 min-h-[100px] max-h-[160px] overflow-y-auto p-3 rounded-xl bg-slate-900 border border-slate-700/80 text-xs text-slate-200 font-mono leading-relaxed">
              {transcript ? (
                <span>{transcript}</span>
              ) : (
                <span className="text-slate-500 italic">
                  Start speaking into microphone or type below. Speech-to-text transcript will appear here in real time...
                </span>
              )}
            </div>

            {/* Manual Text Simulation Input (for testing / backup) */}
            <form onSubmit={handleManualSubmit} className="flex items-center space-x-2 pt-1">
              <input
                id="manual-transcript-input"
                type="text"
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                placeholder="Test or paste spoken text..."
                className="flex-1 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={!manualText.trim()}
                className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-40 text-xs font-bold transition-colors"
              >
                Analyze
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

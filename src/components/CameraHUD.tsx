import React from "react";
import {
  Camera,
  CameraOff,
  Mic,
  MicOff,
  Eye,
  Activity,
  UserCheck,
  Maximize2,
  Volume2,
  RefreshCw,
} from "lucide-react";
import { RealTimeMetrics } from "../types";

interface CameraHUDProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  isCameraActive: boolean;
  isMicActive: boolean;
  metrics: RealTimeMetrics;
  elapsedSeconds: number;
  isRecording: boolean;
  onToggleCamera: () => void;
  onToggleMic: () => void;
  onStartSession: () => void;
  onEndSession: () => void;
  cameraError?: string | null;
}

export const CameraHUD: React.FC<CameraHUDProps> = ({
  videoRef,
  canvasRef,
  isCameraActive,
  isMicActive,
  metrics,
  elapsedSeconds,
  isRecording,
  onToggleCamera,
  onToggleMic,
  onStartSession,
  onEndSession,
  cameraError,
}) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] max-h-[560px] rounded-3xl overflow-hidden bg-slate-900 border border-slate-700 shadow-2xl flex items-center justify-center group">
      {/* Video Element */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`w-full h-full object-cover transform -scale-x-100 ${
          isCameraActive ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Subtle depth gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/60 pointer-events-none" />

      {/* Canvas Overlay for Computer Vision HUD */}
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 w-full h-full object-cover transform -scale-x-100 pointer-events-none ${
          isCameraActive ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Fallback Screen when Camera is off or error */}
      {!isCameraActive && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-900/95">
          <div className="w-20 h-20 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center mb-4 text-indigo-400">
            <CameraOff className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white mb-1">Webcam Standby</h3>
          <p className="text-xs text-slate-400 max-w-sm mb-5">
            {cameraError ||
              "Enable camera access to activate real-time eye-contact tracking, posture analysis, and facial expression coaching."}
          </p>
          <button
            id="start-camera-hud-btn"
            onClick={onToggleCamera}
            className="flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/30 hover:scale-105"
          >
            <Camera className="w-4 h-4" />
            <span>Enable Camera & AI Vision</span>
          </button>
        </div>
      )}

      {/* Top HUD Badges */}
      {isCameraActive && (
        <div className="absolute top-6 left-6 right-6 flex items-center justify-between pointer-events-none z-10">
          <div className="flex items-center space-x-2">
            {/* Live Recording Badge */}
            {isRecording ? (
              <div className="bg-red-500/10 border border-red-500/50 text-red-500 px-3.5 py-1.5 rounded-full flex items-center gap-2 text-xs font-bold animate-pulse pointer-events-auto backdrop-blur-md">
                <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                <span>REC LIVE • {formatTime(elapsedSeconds)}</span>
              </div>
            ) : (
              <div className="bg-slate-800/80 border border-slate-700 px-3.5 py-1.5 rounded-full text-xs font-bold text-slate-300 pointer-events-auto backdrop-blur-md">
                <span>STANDBY</span>
              </div>
            )}

            {/* Face Status Pill */}
            <span className="bg-black/50 backdrop-blur-md px-3 py-1 rounded text-[10px] border border-white/10 uppercase tracking-wider text-slate-300 font-medium">
              {metrics.isFaceDetected ? "Face Detected" : "Searching Face"}
            </span>

            <span className="hidden sm:inline-block bg-black/50 backdrop-blur-md px-3 py-1 rounded text-[10px] border border-white/10 uppercase tracking-wider text-slate-300 font-medium">
              Posture Locked
            </span>
          </div>

          {/* Top Right: Eye Contact & Expression HUD */}
          <div className="flex items-center space-x-2">
            <span className="bg-black/50 backdrop-blur-md px-3 py-1 rounded text-[10px] border border-white/10 uppercase tracking-wider text-slate-300 font-mono">
              GAZE: {metrics.eyeContact}%
            </span>

            <span className="hidden sm:inline-block bg-black/50 backdrop-blur-md px-3 py-1 rounded text-[10px] border border-white/10 uppercase tracking-wider text-slate-300 font-medium">
              {metrics.expression}
            </span>
          </div>
        </div>
      )}

      {/* Bottom Floating Control Bar */}
      <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between z-20">
        {/* Left: Device Controls & Volume Equalizer */}
        <div className="flex items-center space-x-2">
          <button
            id="hud-toggle-camera-btn"
            onClick={onToggleCamera}
            title={isCameraActive ? "Turn off camera" : "Turn on camera"}
            className={`p-2.5 rounded-xl border backdrop-blur-md transition-all ${
              isCameraActive
                ? "bg-slate-800/90 border-slate-600 text-slate-200 hover:bg-slate-700"
                : "bg-red-500/20 border-red-500/40 text-red-300"
            }`}
          >
            {isCameraActive ? <Camera className="w-4 h-4" /> : <CameraOff className="w-4 h-4" />}
          </button>

          <button
            id="hud-toggle-mic-btn"
            onClick={onToggleMic}
            title={isMicActive ? "Mute microphone" : "Unmute microphone"}
            className={`p-2.5 rounded-xl border backdrop-blur-md transition-all ${
              isMicActive
                ? "bg-slate-800/90 border-slate-600 text-slate-200 hover:bg-slate-700"
                : "bg-red-500/20 border-red-500/40 text-red-300"
            }`}
          >
            {isMicActive ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          </button>

          {/* Volume Live Indicator */}
          {isMicActive && (
            <div className="hidden sm:flex items-center space-x-2 px-3 py-2 rounded-xl bg-slate-800/90 border border-slate-700 backdrop-blur-md">
              <Volume2 className="w-3.5 h-3.5 text-slate-400" />
              <div className="w-16 bg-slate-700 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-400 h-full rounded-full transition-all duration-75"
                  style={{ width: `${metrics.volumeLevel}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Center: Main Record / Finish Button */}
        <div>
          {!isRecording ? (
            <button
              id="hud-start-session-btn"
              onClick={onStartSession}
              className="flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95"
            >
              <div className="w-2 h-2 rounded-full bg-white animate-ping"></div>
              <span>START SESSION</span>
            </button>
          ) : (
            <button
              id="hud-end-session-btn"
              onClick={onEndSession}
              className="flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95"
            >
              <div className="w-2 h-2 rounded bg-white"></div>
              <span>FINISH & REPORT</span>
            </button>
          )}
        </div>

        {/* Right: Speaking Cadence Badge */}
        <div className="hidden sm:flex items-center space-x-2">
          <div className="flex items-center space-x-2 px-3 py-2 rounded-xl bg-slate-800/90 border border-slate-700 backdrop-blur-md text-xs font-mono text-slate-300">
            <span
              className={`w-2 h-2 rounded-full ${
                metrics.speakingStatus === "Speaking"
                  ? "bg-emerald-400 animate-pulse"
                  : metrics.speakingStatus === "Pausing"
                  ? "bg-amber-400"
                  : "bg-slate-500"
              }`}
            />
            <span>{metrics.speakingStatus}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

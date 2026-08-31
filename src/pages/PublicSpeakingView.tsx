import React, { useState } from "react";
import {
  Mic,
  Sparkles,
  Play,
  Volume2,
  Clock,
  Award,
  Users,
  CheckCircle2,
  Flame,
  ChevronRight,
} from "lucide-react";
import { CameraHUD } from "../components/CameraHUD";
import { RealTimeMetrics, CoachAlert } from "../types";
import { speakText } from "../utils/textToSpeech";

const TOPICS = [
  {
    id: "impromptu_1",
    title: "1-Minute Impromptu: The Impact of AI on Creative Work",
    category: "Impromptu Speech",
    duration: 60,
    difficulty: "Intermediate",
    prompt:
      "Explain how generative AI tools are altering the balance between human craftsmanship and automated efficiency. Give one concrete example.",
  },
  {
    id: "tech_keynote",
    title: "Keynote: Scaling Systems from 10k to 10M Concurrent Users",
    category: "Technical Keynote",
    duration: 180,
    difficulty: "Advanced",
    prompt:
      "Deliver an engaging opening 3 minutes on mitigating cascading failures, cache thundering herds, and circuit-breaker patterns.",
  },
  {
    id: "debate_persuasion",
    title: "Debate: Remote Work vs In-Office Collaboration",
    category: "Debate & Persuasion",
    duration: 120,
    difficulty: "Intermediate",
    prompt:
      "Present a compelling 2-minute argument defending why asynchronous engineering culture produces higher velocity software deliverables.",
  },
  {
    id: "college_seminar",
    title: "College Seminar: Introduction to Quantum Cryptography",
    category: "Academic Seminar",
    duration: 180,
    difficulty: "Beginner",
    prompt:
      "Introduce quantum key distribution (BB84 protocol) in simple terms that non-physics computer science students can intuitively grasp.",
  },
];

interface PublicSpeakingViewProps {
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

export const PublicSpeakingView: React.FC<PublicSpeakingViewProps> = ({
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
  const [selectedTopic, setSelectedTopic] = useState(TOPICS[0]);
  const [isSpeakingActive, setIsSpeakingActive] = useState(false);

  const startSpeech = () => {
    setIsSpeakingActive(true);
    onStartSession();
    speakText(`Your speech topic is: ${selectedTopic.title}. Begin speaking when ready.`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-700">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-indigo-400 mb-1">
            <Mic className="w-4 h-4" />
            <span>Public Speaking & Impromptu Arena</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Public Speaking Mode</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Stage simulation for conference keynotes, impromptu speeches, and debates with live energy tracking.
          </p>
        </div>
      </div>

      {!isSpeakingActive ? (
        <div className="space-y-6">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight mb-1">Select Speech Scenario</h3>
            <p className="text-xs text-slate-400">Choose a scenario to test spontaneous articulation and stage presence</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {TOPICS.map((topic) => {
              const isSelected = selectedTopic.id === topic.id;
              return (
                <div
                  key={topic.id}
                  onClick={() => setSelectedTopic(topic)}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? "bg-indigo-950/40 border-indigo-500 shadow-xl shadow-indigo-950/50"
                      : "bg-slate-800/50 border-slate-700 hover:border-slate-600 hover:bg-slate-800/80"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-900 text-indigo-400 border border-indigo-500/30">
                        {topic.category}
                      </span>
                      <span className="text-xs text-slate-400 flex items-center space-x-1 font-mono">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{topic.duration}s target</span>
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white mb-2">{topic.title}</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">{topic.prompt}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-700/80 flex items-center justify-between text-xs font-semibold text-indigo-400">
                    <span>{isSelected ? "Selected ✓" : "Select Topic"}</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-6 rounded-3xl bg-[#1E293B] border border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
            <div>
              <h4 className="text-base font-bold text-white">Ready for {selectedTopic.title}?</h4>
              <p className="text-xs text-slate-300 mt-0.5">
                Maintain confident posture, projected vocal resonance, and look straight into the camera.
              </p>
            </div>
            <button
              onClick={startSpeech}
              className="flex items-center space-x-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs shadow-lg shadow-indigo-600/30 transition-all hover:scale-105"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>START PUBLIC SPEECH</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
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
            />
          </div>

          <div className="lg:col-span-5 space-y-4">
            {/* Topic & Energy HUD */}
            <div className="p-6 rounded-3xl bg-slate-800/50 border border-slate-700 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-700">
                <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">
                  {selectedTopic.category}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  Time: {elapsedSeconds} / {selectedTopic.duration}s
                </span>
              </div>

              <h3 className="text-base font-bold text-white">{selectedTopic.title}</h3>
              <p className="text-xs text-slate-300 leading-relaxed p-3.5 rounded-xl bg-slate-900 border border-slate-700">
                {selectedTopic.prompt}
              </p>

              {/* Vocal Projection & Energy Bar */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Stage Vocal Projection</span>
                  <span className="text-indigo-400 font-bold">{metrics.volumeLevel > 20 ? "Projecting Well" : "Soft Volume"}</span>
                </div>
                <div className="w-full bg-slate-900 rounded-full h-2.5 overflow-hidden border border-slate-700">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all duration-75"
                    style={{ width: `${Math.min(100, metrics.volumeLevel * 2)}%` }}
                  />
                </div>
              </div>

              {/* Transcript */}
              <div className="pt-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5 block">
                  Live Spoken Stream
                </span>
                <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-200 font-mono max-h-32 overflow-y-auto leading-relaxed">
                  {transcript || "Speak clearly into your microphone..."}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

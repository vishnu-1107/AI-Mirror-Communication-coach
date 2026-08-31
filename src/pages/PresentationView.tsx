import React, { useState } from "react";
import {
  Presentation as PresentationIcon,
  Sparkles,
  Play,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Award,
  Layers,
  BookOpen,
  Volume2,
} from "lucide-react";
import { CameraHUD } from "../components/CameraHUD";
import { ImageSlideGeneratorModal } from "../components/ImageSlideGeneratorModal";
import { PresentationSlide, RealTimeMetrics, CoachAlert } from "../types";

const DEFAULT_SLIDES: PresentationSlide[] = [
  {
    slideNumber: 1,
    title: "1. Introduction & The Core Problem",
    keyPoints: [
      "Welcome the audience and hook them with a compelling metric",
      "Highlight modern communication latency in distributed engineering teams",
      "Frame the thesis: AI-assisted feedback loops",
    ],
    recommendedSeconds: 60,
  },
  {
    slideNumber: 2,
    title: "2. The AI Mirror Architecture",
    keyPoints: [
      "Computer vision for eye contact & posture analysis",
      "Web speech recognition + natural language processing",
      "Low-latency real-time multimodal feedback",
    ],
    recommendedSeconds: 90,
  },
  {
    slideNumber: 3,
    title: "3. Measurable Impact & Future Roadmap",
    keyPoints: [
      "35% reduction in filler words across 10 sessions",
      "80%+ interview clearance rate for active users",
      "Call to Action & Q&A session opening",
    ],
    recommendedSeconds: 60,
  },
];

interface PresentationViewProps {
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

export const PresentationView: React.FC<PresentationViewProps> = ({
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
  const [slides, setSlides] = useState<PresentationSlide[]>(DEFAULT_SLIDES);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isRehearsing, setIsRehearsing] = useState(false);
  const [isSlideGeneratorOpen, setIsSlideGeneratorOpen] = useState(false);
  const [presentationTopic, setPresentationTopic] = useState("AI in Modern Engineering Communication");

  const currentSlide = slides[activeSlideIndex];

  const handleStartRehearsal = () => {
    setIsRehearsing(true);
    setActiveSlideIndex(0);
    onStartSession();
  };

  const handleNextSlide = () => {
    if (activeSlideIndex < slides.length - 1) {
      setActiveSlideIndex(activeSlideIndex + 1);
    }
  };

  const handlePrevSlide = () => {
    if (activeSlideIndex > 0) {
      setActiveSlideIndex(activeSlideIndex - 1);
    }
  };

  const handleUseSlideImage = (imageUrl: string) => {
    const updated = [...slides];
    updated[activeSlideIndex] = {
      ...updated[activeSlideIndex],
      visualImageUrl: imageUrl,
    };
    setSlides(updated);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-700">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-indigo-400 mb-1">
            <PresentationIcon className="w-4 h-4" />
            <span>Slide & Pitch Rehearsal Studio</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Presentation Coach</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Rehearse slide-by-slide with eye gaze awareness, cadence control, and AI-generated slide visual aids.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            id="open-slide-gen-modal-btn"
            onClick={() => setIsSlideGeneratorOpen(true)}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold transition-all shadow-sm"
          >
            <ImageIcon className="w-4 h-4 text-indigo-400" />
            <span>AI Slide Graphic (1K/2K/4K)</span>
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Col: Camera HUD */}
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

          {/* Presentation Gaze Coach Card */}
          <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700 flex items-center justify-between text-xs shadow-md">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-white block">Audience vs Slide Gaze</span>
                <span className="text-slate-400">
                  {metrics.eyeContact >= 70
                    ? "✓ Great! You are looking at the audience, not down at notes."
                    : "⚠️ Looking down at slides too frequently. Re-engage the camera lens."}
                </span>
              </div>
            </div>
            <span className="font-mono font-extrabold text-indigo-400 text-sm">{metrics.eyeContact}% Audience Gaze</span>
          </div>
        </div>

        {/* Right Col: Slide Deck & Teleprompter Controls */}
        <div className="lg:col-span-6 space-y-4">
          {/* Active Slide Card */}
          <div className="p-6 rounded-3xl bg-slate-800/50 border border-slate-700 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-700">
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                  Slide {activeSlideIndex + 1} of {slides.length}
                </span>
                <span className="text-xs text-slate-400 flex items-center space-x-1 font-mono">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Target: {currentSlide.recommendedSeconds}s</span>
                </span>
              </div>

              {/* Slide Navigation buttons */}
              <div className="flex items-center space-x-1">
                <button
                  onClick={handlePrevSlide}
                  disabled={activeSlideIndex === 0}
                  className="p-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 disabled:opacity-30 hover:bg-slate-700"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNextSlide}
                  disabled={activeSlideIndex === slides.length - 1}
                  className="p-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 disabled:opacity-30 hover:bg-slate-700"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Slide Title */}
            <div>
              <h3 className="text-lg font-bold text-white mb-2">{currentSlide.title}</h3>

              {/* Key Bullet points */}
              <div className="space-y-2 mt-3">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Speaker Talking Points
                </span>
                {currentSlide.keyPoints.map((point, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-200 flex items-start space-x-2"
                  >
                    <span className="text-indigo-400 font-bold">•</span>
                    <span>{point}</span>
                  </div>
                ))}
              </div>

              {/* Visual slide preview if generated */}
              {currentSlide.visualImageUrl && (
                <div className="mt-4 rounded-xl overflow-hidden border border-slate-700 aspect-video">
                  <img
                    src={currentSlide.visualImageUrl}
                    alt="Slide visual"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}
            </div>

            {/* Live Rehearsal Controls */}
            <div className="pt-4 border-t border-slate-700 flex items-center justify-between">
              {!isRehearsing ? (
                <button
                  onClick={handleStartRehearsal}
                  className="w-full flex items-center justify-center space-x-2 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs shadow-lg shadow-indigo-600/30 transition-all hover:scale-105"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>START SLIDE REHEARSAL</span>
                </button>
              ) : (
                <div className="w-full flex items-center justify-between">
                  <span className="text-xs text-emerald-400 font-semibold flex items-center space-x-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    <span>Rehearsing Slide {activeSlideIndex + 1}</span>
                  </span>
                  <button
                    onClick={handleNextSlide}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/25"
                  >
                    Next Slide →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* AI Slide Graphic Modal */}
      <ImageSlideGeneratorModal
        isOpen={isSlideGeneratorOpen}
        onClose={() => setIsSlideGeneratorOpen(false)}
        initialTopic={currentSlide.title}
        onUseSlideImage={handleUseSlideImage}
      />
    </div>
  );
};

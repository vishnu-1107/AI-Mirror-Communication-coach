import React, { useState, useEffect, useRef, useCallback } from "react";
import { Navbar } from "./components/Navbar";
import { FloatingCoach } from "./components/FloatingCoach";
import { SessionReportModal } from "./components/SessionReportModal";
import { GeminiChatDrawer } from "./components/GeminiChatDrawer";
import { DashboardView } from "./pages/DashboardView";
import { AIMirrorView } from "./pages/AIMirrorView";
import { InterviewView } from "./pages/InterviewView";
import { PresentationView } from "./pages/PresentationView";
import { PublicSpeakingView } from "./pages/PublicSpeakingView";
import { ConversationView } from "./pages/ConversationView";
import { GrammarVocabView } from "./pages/GrammarVocabView";
import { ProgressView } from "./pages/ProgressView";
import { AdminView } from "./pages/AdminView";
import { SettingsView } from "./pages/SettingsView";
import {
  PracticeMode,
  RealTimeMetrics,
  CoachAlert,
  SessionRecord,
  UserProfile,
} from "./types";
import { VisionProcessor } from "./utils/visionEngine";
import { AudioEngine } from "./utils/audioEngine";
import {
  getSavedSessions,
  saveSession,
  getUserProfile,
  saveUserProfile,
} from "./utils/storage";

const DEFAULT_METRICS: RealTimeMetrics = {
  eyeContact: 78,
  wpm: 138,
  confidence: 82,
  postureScore: 84,
  postureStatus: "Upright & Aligned",
  expression: "Engaged",
  expressionScore: 82,
  speakingStatus: "Silent",
  volumeLevel: 25,
  pitchStability: 85,
  fillerCount: 0,
  fillerList: [],
  totalWords: 0,
  currentScore: 81,
  isFaceDetected: true,
  headPose: { yaw: 0, pitch: 0, roll: 0 },
  gazeDirection: "Center (At Camera)",
  shoulderAlignment: "Balanced",
};

export const App: React.FC = () => {
  // Navigation & UI state
  const [currentMode, setCurrentMode] = useState<PracticeMode>("dashboard");
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [profile, setProfile] = useState<UserProfile>(getUserProfile());
  const [sessions, setSessions] = useState<SessionRecord[]>(getSavedSessions());

  // Hardware & media states
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isMicActive, setIsMicActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Live Metrics & Real-Time Coach alerts
  const [metrics, setMetrics] = useState<RealTimeMetrics>(DEFAULT_METRICS);
  const [transcript, setTranscript] = useState("");
  const [currentAlert, setCurrentAlert] = useState<CoachAlert | null>(null);
  const [coachEnabled, setCoachEnabled] = useState(true);
  const [coachAudioEnabled, setCoachAudioEnabled] = useState(true);

  // Active Coaching Session Record tracking
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [activeSessionReport, setActiveSessionReport] = useState<SessionRecord | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  // Hardware Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const visionProcessorRef = useRef<VisionProcessor | null>(null);
  const audioEngineRef = useRef<AudioEngine | null>(null);
  const timerIntervalRef = useRef<number | null>(null);

  // Initialize camera and micro-services
  const startCamera = async () => {
    try {
      setCameraError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
        audio: true,
      });

      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(console.warn);
      }
      setIsCameraActive(true);
      setIsMicActive(true);

      // Start client vision engine
      if (videoRef.current && canvasRef.current) {
        visionProcessorRef.current = new VisionProcessor();
        visionProcessorRef.current.start(
          videoRef.current,
          canvasRef.current,
          (visionMetrics) => {
            setMetrics((prev) => ({
              ...prev,
              eyeContact: visionMetrics.eyeContactScore,
              postureScore: visionMetrics.postureScore,
              postureStatus: visionMetrics.postureStatus,
              expression: visionMetrics.expression,
              expressionScore: visionMetrics.expressionScore,
              gazeDirection: visionMetrics.gazeDirection,
              shoulderAlignment: visionMetrics.shoulderAlignment,
              headPose: visionMetrics.headPose,
              isFaceDetected: visionMetrics.isFaceDetected,
            }));
          }
        );
      }

      // Start client audio & speech engine
      audioEngineRef.current = new AudioEngine({
        onVolumeChange: (volumeLevel) => {
          setMetrics((prev) => ({ ...prev, volumeLevel }));
        },
        onTranscriptUpdate: (fullTranscript) => {
          setTranscript(fullTranscript);
        },
        onFillerWordDetected: (word, totalCount, list) => {
          setMetrics((prev) => ({
            ...prev,
            fillerCount: totalCount,
            fillerList: list,
          }));
        },
        onWpmUpdate: (wpm, totalWords) => {
          setMetrics((prev) => ({
            ...prev,
            wpm,
            totalWords,
          }));
        },
        onSpeakingStateChange: (speakingStatus) => {
          setMetrics((prev) => ({
            ...prev,
            speakingStatus,
          }));
        },
      });
      audioEngineRef.current.start(stream);
    } catch (err: any) {
      console.warn("Media access denied or unavailable:", err);
      setCameraError("Camera or Microphone permission was not granted. You can still practice with text simulations.");
      setIsCameraActive(false);
      setIsMicActive(false);
    }
  };

  const stopCamera = () => {
    if (visionProcessorRef.current) {
      visionProcessorRef.current.stop();
      visionProcessorRef.current = null;
    }
    if (audioEngineRef.current) {
      audioEngineRef.current.stop();
      audioEngineRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    setIsMicActive(false);
  };

  const toggleCamera = () => {
    if (isCameraActive) {
      stopCamera();
    } else {
      startCamera();
    }
  };

  const toggleMic = () => {
    if (audioEngineRef.current) {
      if (isMicActive) {
        audioEngineRef.current.stop();
        setIsMicActive(false);
      } else {
        if (mediaStreamRef.current) {
          audioEngineRef.current.start(mediaStreamRef.current);
          setIsMicActive(true);
        }
      }
    }
  };

  // Start / End Session management
  const handleStartSession = () => {
    setIsRecording(true);
    setElapsedSeconds(0);
    setTranscript("");
    if (audioEngineRef.current) {
      audioEngineRef.current.reset();
    }
    if (!isCameraActive) {
      startCamera();
    }

    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    timerIntervalRef.current = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
  };

  const handleEndSession = async () => {
    setIsRecording(false);
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }

    const duration = Math.max(15, elapsedSeconds);

    // Call server to generate full diagnostic report
    try {
      const modeLabel =
        currentMode === "interview"
          ? "AI Interview Simulator"
          : currentMode === "presentation"
          ? "Presentation Coach"
          : currentMode === "speaking"
          ? "Public Speaking Mode"
          : currentMode === "conversation"
          ? "Conversation Practice"
          : "AI Mirror Mode";

      const res = await fetch("/api/coach/session-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: modeLabel,
          durationSeconds: duration,
          transcript: transcript || "Clear practice response with focused eye contact.",
          metrics: {
            eyeContact: metrics.eyeContact,
            wpm: metrics.wpm || 135,
            postureScore: metrics.postureScore,
            expressionScore: metrics.expressionScore,
            fillerCount: metrics.fillerCount,
            fillerList: metrics.fillerList,
            totalWords: metrics.totalWords || Math.round(duration * 2.2),
          },
        }),
      });

      const reportData = await res.json();
      const newSession: SessionRecord = {
        id: `sess_${Date.now()}`,
        date: new Date().toISOString().split("T")[0],
        timestamp: Date.now(),
        mode: modeLabel,
        title: `${modeLabel} Rehearsal`,
        durationSeconds: duration,
        overallScore: reportData.overallScore || 82,
        scores: reportData.scores || {
          eyeContact: metrics.eyeContact,
          voice: 80,
          grammar: 85,
          confidence: 82,
          bodyLanguage: metrics.postureScore,
          facialExpression: metrics.expressionScore,
          pronunciation: 84,
        },
        speechMetrics: {
          totalWords: metrics.totalWords || Math.round(duration * 2.2),
          wpm: metrics.wpm || 135,
          fillerWordsCount: metrics.fillerCount,
          fillerWordsList: metrics.fillerList,
          pauseEfficiency: reportData.pauseEfficiency || "Solid cadence with effective pauses.",
        },
        transcript: transcript || "Session audio transcribed.",
        strengths: reportData.strengths || ["Steady pace", "Good eye contact"],
        weaknesses: reportData.weaknesses || ["Minor filler occurrences"],
        mistakesAndCorrections: reportData.mistakesAndCorrections || [],
        personalizedTrainingPlan: reportData.personalizedTrainingPlan || [],
        coachSummary: reportData.coachSummary || "Great effort! Consistency in daily practice will solidify these gains.",
        nextRecommendedMode: reportData.nextRecommendedMode || "AI Mirror Mode",
      };

      const updated = saveSession(newSession);
      setSessions(updated);
      setActiveSessionReport(newSession);
      setIsReportModalOpen(true);
    } catch (e) {
      console.error("Failed to generate session report:", e);
    }
  };

  // Periodic AI Feedback Polling while recording
  useEffect(() => {
    if (!isRecording) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/coach/realtime-feedback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            eyeContact: metrics.eyeContact,
            wpm: metrics.wpm,
            postureScore: metrics.postureScore,
            expressionScore: metrics.expressionScore,
            fillerCount: metrics.fillerCount,
            recentText: transcript.slice(-120),
          }),
        });
        const data = await res.json();
        if (data.alert) {
          setCurrentAlert({
            id: String(Date.now()),
            type: data.alert.type,
            message: data.alert.message,
            timestamp: Date.now(),
          });
        }
      } catch {}
    }, 4500);

    return () => clearInterval(interval);
  }, [isRecording, metrics, transcript]);

  // Clean up media on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleAppendManualTranscript = (text: string) => {
    setTranscript((prev) => (prev ? `${prev} ${text}` : text));
    const words = text.trim().split(/\s+/).length;
    setMetrics((prev) => ({
      ...prev,
      totalWords: prev.totalWords + words,
      wpm: 140,
      speakingStatus: "Speaking",
    }));
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 flex flex-col selection:bg-indigo-500 selection:text-white antialiased">
      {/* Top Navigation */}
      <Navbar
        currentMode={currentMode}
        onSelectMode={(mode) => setCurrentMode(mode)}
        profile={profile}
        isSessionActive={isRecording}
        onOpenChat={() => setIsChatOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {currentMode === "dashboard" && (
          <DashboardView
            profile={profile}
            sessions={sessions}
            onSelectMode={(mode) => setCurrentMode(mode)}
            onViewSessionReport={(sess) => {
              setActiveSessionReport(sess);
              setIsReportModalOpen(true);
            }}
          />
        )}

        {currentMode === "mirror" && (
          <AIMirrorView
            videoRef={videoRef}
            canvasRef={canvasRef}
            isCameraActive={isCameraActive}
            isMicActive={isMicActive}
            metrics={metrics}
            elapsedSeconds={elapsedSeconds}
            isRecording={isRecording}
            transcript={transcript}
            currentAlert={currentAlert}
            onToggleCamera={toggleCamera}
            onToggleMic={toggleMic}
            onStartSession={handleStartSession}
            onEndSession={handleEndSession}
            onAppendManualTranscript={handleAppendManualTranscript}
            cameraError={cameraError}
          />
        )}

        {currentMode === "interview" && (
          <InterviewView
            videoRef={videoRef}
            canvasRef={canvasRef}
            isCameraActive={isCameraActive}
            isMicActive={isMicActive}
            metrics={metrics}
            elapsedSeconds={elapsedSeconds}
            isRecording={isRecording}
            transcript={transcript}
            currentAlert={currentAlert}
            onToggleCamera={toggleCamera}
            onToggleMic={toggleMic}
            onStartSession={handleStartSession}
            onEndSession={handleEndSession}
            onAppendManualTranscript={handleAppendManualTranscript}
          />
        )}

        {currentMode === "presentation" && (
          <PresentationView
            videoRef={videoRef}
            canvasRef={canvasRef}
            isCameraActive={isCameraActive}
            isMicActive={isMicActive}
            metrics={metrics}
            elapsedSeconds={elapsedSeconds}
            isRecording={isRecording}
            transcript={transcript}
            currentAlert={currentAlert}
            onToggleCamera={toggleCamera}
            onToggleMic={toggleMic}
            onStartSession={handleStartSession}
            onEndSession={handleEndSession}
            onAppendManualTranscript={handleAppendManualTranscript}
          />
        )}

        {currentMode === "speaking" && (
          <PublicSpeakingView
            videoRef={videoRef}
            canvasRef={canvasRef}
            isCameraActive={isCameraActive}
            isMicActive={isMicActive}
            metrics={metrics}
            elapsedSeconds={elapsedSeconds}
            isRecording={isRecording}
            transcript={transcript}
            currentAlert={currentAlert}
            onToggleCamera={toggleCamera}
            onToggleMic={toggleMic}
            onStartSession={handleStartSession}
            onEndSession={handleEndSession}
            onAppendManualTranscript={handleAppendManualTranscript}
          />
        )}

        {currentMode === "conversation" && (
          <ConversationView
            videoRef={videoRef}
            canvasRef={canvasRef}
            isCameraActive={isCameraActive}
            isMicActive={isMicActive}
            metrics={metrics}
            elapsedSeconds={elapsedSeconds}
            isRecording={isRecording}
            transcript={transcript}
            currentAlert={currentAlert}
            onToggleCamera={toggleCamera}
            onToggleMic={toggleMic}
            onStartSession={handleStartSession}
            onEndSession={handleEndSession}
            onAppendManualTranscript={handleAppendManualTranscript}
          />
        )}

        {currentMode === "grammar_vocab" && <GrammarVocabView />}

        {currentMode === "progress" && (
          <ProgressView
            sessions={sessions}
            profile={profile}
            onViewReport={(sess) => {
              setActiveSessionReport(sess);
              setIsReportModalOpen(true);
            }}
            onSessionsUpdated={(updated) => setSessions(updated)}
          />
        )}

        {currentMode === "admin" && <AdminView />}

        {currentMode === "settings" && (
          <SettingsView
            profile={profile}
            onProfileUpdated={(updated) => {
              setProfile(updated);
              saveUserProfile(updated);
            }}
          />
        )}
      </main>

      {/* Floating AI Coach Pill during active practice */}
      {isRecording && (
        <FloatingCoach
          currentAlert={currentAlert}
          enabled={coachEnabled}
          onToggleEnabled={() => setCoachEnabled(!coachEnabled)}
          audioChimeEnabled={coachAudioEnabled}
          onToggleAudioChime={() => setCoachAudioEnabled(!coachAudioEnabled)}
        />
      )}

      {/* Gemini AI Mentor Conversational Chat Drawer */}
      <GeminiChatDrawer isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />

      {/* Post-Session Diagnostic Report Modal */}
      <SessionReportModal
        session={activeSessionReport}
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onPracticeAgain={(recMode) => {
          if (recMode?.toLowerCase().includes("interview")) setCurrentMode("interview");
          else if (recMode?.toLowerCase().includes("presentation")) setCurrentMode("presentation");
          else if (recMode?.toLowerCase().includes("public")) setCurrentMode("speaking");
          else setCurrentMode("mirror");
        }}
      />
    </div>
  );
};
export default App;

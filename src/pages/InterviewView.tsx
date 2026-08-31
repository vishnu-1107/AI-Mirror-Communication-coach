import React, { useState } from "react";
import {
  Briefcase,
  Play,
  Volume2,
  Mic,
  MicOff,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  RefreshCw,
  Award,
  BookOpen,
  Code,
  UserCheck,
  ChevronRight,
} from "lucide-react";
import { CameraHUD } from "../components/CameraHUD";
import { InterviewTrack, InterviewQuestionItem, RealTimeMetrics, CoachAlert } from "../types";
import { speakText, stopSpeaking } from "../utils/textToSpeech";

const INTERVIEW_TRACKS: InterviewTrack[] = [
  {
    id: "software_dev",
    title: "Software Developer",
    roleCategory: "Technical & Architecture",
    description: "System design, coding problem solving, scalable architecture, and debugging workflows.",
    difficulty: "Advanced",
    sampleQuestions: [
      "Tell me about a complex distributed system architecture you engineered.",
      "How do you approach database indexing and query optimization under heavy load?",
    ],
  },
  {
    id: "hr_interview",
    title: "HR & Behavioral",
    roleCategory: "Cultural & Leadership",
    description: "Workplace adaptability, conflict resolution, leadership, and STAR behavioral answers.",
    difficulty: "Intermediate",
    sampleQuestions: [
      "Tell me about yourself and your professional journey.",
      "Describe a time you faced a disagreement with a team member and how you resolved it.",
    ],
  },
  {
    id: "technical_general",
    title: "Technical Interview",
    roleCategory: "Core CS & Algorithms",
    description: "Data structures, concurrency, API design patterns, and asymptotic complexity.",
    difficulty: "Advanced",
    sampleQuestions: [
      "Explain how modern garbage collection algorithms work in managed runtimes.",
      "What trade-offs do you consider between REST and gRPC microservice communication?",
    ],
  },
  {
    id: "java_dev",
    title: "Java Developer",
    roleCategory: "Enterprise Backend",
    description: "JVM internals, Spring Boot microservices, multithreading, and Hibernate ORM.",
    difficulty: "Intermediate",
    sampleQuestions: [
      "How does the JVM memory model manage Heap vs Stack and Garbage Collection?",
      "Explain Spring Boot's dependency injection and transactional management.",
    ],
  },
  {
    id: "python_dev",
    title: "Python Developer",
    roleCategory: "Backend & Data",
    description: "Asyncio, Django/FastAPI, decorators, generators, and memory management.",
    difficulty: "Intermediate",
    sampleQuestions: [
      "How does Python's GIL impact multithreading vs multiprocessing?",
      "Explain how Python generators save memory compared to list comprehensions.",
    ],
  },
  {
    id: "web_dev",
    title: "Web Developer (Full Stack)",
    roleCategory: "Frontend & Full Stack",
    description: "React state lifecycle, SSR/SSG, browser rendering performance, and secure auth.",
    difficulty: "Intermediate",
    sampleQuestions: [
      "How do you optimize critical rendering path and bundle sizes in modern React apps?",
      "Explain OAuth 2.0 PKCE flow and securing JWT tokens in browser storage.",
    ],
  },
  {
    id: "data_analyst",
    title: "Data Analyst",
    roleCategory: "Analytics & SQL",
    description: "Complex SQL window functions, statistical hypothesis testing, and BI visual storytelling.",
    difficulty: "Intermediate",
    sampleQuestions: [
      "Walk me through how you would query customer retention cohorts in SQL.",
      "How do you identify outliers and handle missing data in an analytics pipeline?",
    ],
  },
  {
    id: "fresher_placement",
    title: "College Placement & Fresher",
    roleCategory: "Foundational & Aptitude",
    description: "Campus placements, final-year project explanations, OOPs basics, and problem solving.",
    difficulty: "Beginner",
    sampleQuestions: [
      "Walk me through your college capstone project and the technical challenges you solved.",
      "Explain the 4 pillars of Object-Oriented Programming with practical examples.",
    ],
  },
];

interface InterviewViewProps {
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

export const InterviewView: React.FC<InterviewViewProps> = ({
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
  const [selectedTrack, setSelectedTrack] = useState<InterviewTrack>(INTERVIEW_TRACKS[0]);
  const [isInterviewActive, setIsInterviewActive] = useState(false);
  const [questionsHistory, setQuestionsHistory] = useState<InterviewQuestionItem[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<InterviewQuestionItem>({
    id: 1,
    question: "Tell me about yourself and your primary technical expertise.",
    category: "Introduction & Background",
    tip: "Keep it under 90 seconds. Cover your background, top 2 achievements, and why you are excited for this role.",
  });
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [manualAnswerInput, setManualAnswerInput] = useState("");
  const [interviewComplete, setInterviewComplete] = useState(false);

  const startInterview = () => {
    setIsInterviewActive(true);
    setInterviewComplete(false);
    setQuestionsHistory([]);
    const firstQ: InterviewQuestionItem = {
      id: 1,
      question:
        selectedTrack.id === "fresher_placement"
          ? "Tell me about yourself and walk me through your key academic projects."
          : `Tell me about yourself and your experience relevant to ${selectedTrack.title}.`,
      category: "Introduction & Technical Background",
      tip: "Structure your answer with: 1. Current role/studies, 2. Key impact/projects, 3. Future aspirations.",
    };
    setCurrentQuestion(firstQ);
    onStartSession();
    speakText(`Welcome to your ${selectedTrack.title} interview. Question 1: ${firstQ.question}`);
  };

  const handleEvaluateAndNext = async () => {
    const answerToEvaluate = transcript || manualAnswerInput;
    if (!answerToEvaluate.trim()) return;

    setIsEvaluating(true);
    try {
      const res = await fetch("/api/coach/interview-step", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interviewType: selectedTrack.title,
          roleTitle: selectedTrack.title,
          questionIndex: currentQuestion.id,
          previousQuestions: questionsHistory,
          previousAnswer: answerToEvaluate,
        }),
      });
      const data = await res.json();

      const evaluatedCurrent: InterviewQuestionItem = {
        ...currentQuestion,
        userAnswer: answerToEvaluate,
        evaluation: data.evaluation,
      };

      const updatedHistory = [...questionsHistory, evaluatedCurrent];
      setQuestionsHistory(updatedHistory);

      if (data.isComplete || currentQuestion.id >= 4) {
        setInterviewComplete(true);
        speakText(
          "Great job! You have completed all interview questions. Review your detailed evaluation below."
        );
      } else if (data.nextQuestion) {
        setCurrentQuestion({
          id: currentQuestion.id + 1,
          question: data.nextQuestion.question,
          category: data.nextQuestion.category || "Technical Discussion",
          tip: data.nextQuestion.tip || "Be concise and structure your explanation logically.",
        });
        setManualAnswerInput("");
        speakText(`Question ${currentQuestion.id + 1}: ${data.nextQuestion.question}`);
      }
    } catch (e) {
      console.error("Interview step error:", e);
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-700">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-indigo-400 mb-1">
            <Briefcase className="w-4 h-4" />
            <span>Interactive Interview Simulator</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">AI Interview Mode</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Voice-enabled AI interviewer asking role-specific questions with real-time answer scoring & feedback.
          </p>
        </div>
      </div>

      {!isInterviewActive ? (
        /* Track Selection Screen */
        <div className="space-y-6">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight mb-1">Select Interview Track</h3>
            <p className="text-xs text-slate-400">Choose a specialized role to simulate real interview questions</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {INTERVIEW_TRACKS.map((track) => {
              const isSelected = selectedTrack.id === track.id;
              return (
                <div
                  key={track.id}
                  onClick={() => setSelectedTrack(track)}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? "bg-indigo-950/40 border-indigo-500 shadow-xl shadow-indigo-950/50"
                      : "bg-slate-800/50 border-slate-700 hover:border-slate-600 hover:bg-slate-800/80"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-900 text-indigo-400 border border-indigo-500/30">
                        {track.roleCategory}
                      </span>
                      <span className="text-[10px] font-medium text-slate-400">{track.difficulty}</span>
                    </div>
                    <h4 className="text-sm font-bold text-white mb-1">{track.title}</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">{track.description}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-700/80 flex items-center justify-between text-xs font-semibold text-indigo-400">
                    <span>{isSelected ? "Track Selected ✓" : "Select Track"}</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-6 rounded-3xl bg-[#1E293B] border border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
            <div>
              <h4 className="text-base font-bold text-white">Ready for {selectedTrack.title} Interview?</h4>
              <p className="text-xs text-slate-300 mt-0.5">
                The AI will ask 4 role-specific questions. Answer naturally through your microphone.
              </p>
            </div>
            <button
              id="start-interview-session-btn"
              onClick={startInterview}
              className="flex items-center space-x-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs shadow-lg shadow-indigo-600/30 transition-all hover:scale-105"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>START MOCK INTERVIEW</span>
            </button>
          </div>
        </div>
      ) : (
        /* Active Interview Simulator Layout */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Camera Feed & Biometrics */}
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
          </div>

          {/* Right Column: AI Interviewer Question & Answering Portal */}
          <div className="lg:col-span-6 space-y-4">
            {/* Interview Question Box */}
            <div className="p-6 rounded-3xl bg-slate-800/50 border border-slate-700 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-slate-700">
                <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-indigo-400">
                  <Sparkles className="w-4 h-4" />
                  <span>
                    Question {currentQuestion.id} of 4 • {selectedTrack.title}
                  </span>
                </div>
                <button
                  onClick={() => speakText(currentQuestion.question)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                  title="Read question out loud"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              <div className="my-4">
                <h3 className="text-base sm:text-lg font-bold text-white leading-relaxed">
                  "{currentQuestion.question}"
                </h3>
                <div className="mt-2.5 p-2.5 rounded-xl bg-indigo-950/30 border border-indigo-500/30 text-xs text-indigo-300">
                  <span className="font-semibold">💡 Tip: </span>
                  <span>{currentQuestion.tip}</span>
                </div>
              </div>

              {/* User Live Spoken Answer */}
              <div className="mt-4 pt-4 border-t border-slate-700">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-widest text-slate-300">
                    Your Live Spoken Response
                  </span>
                  <span className="text-[11px] text-indigo-400 font-semibold font-mono">
                    {metrics.wpm} WPM • {metrics.fillerCount} Fillers
                  </span>
                </div>

                <div className="min-h-[90px] max-h-[140px] overflow-y-auto p-3 rounded-2xl bg-slate-900 border border-slate-700 text-xs text-slate-200 font-mono leading-relaxed">
                  {transcript || manualAnswerInput ? (
                    <span>{transcript || manualAnswerInput}</span>
                  ) : (
                    <span className="text-slate-500 italic">
                      Listening... Speak your answer into the microphone or type below.
                    </span>
                  )}
                </div>

                {/* Text backup input */}
                <div className="mt-2 flex items-center space-x-2">
                  <input
                    type="text"
                    value={manualAnswerInput}
                    onChange={(e) => setManualAnswerInput(e.target.value)}
                    placeholder="Or type/paste your answer here..."
                    className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    onClick={() => onAppendManualTranscript(manualAnswerInput)}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-semibold"
                  >
                    Add
                  </button>
                </div>

                {/* Submit & Next Button */}
                <div className="mt-4 flex items-center justify-between">
                  <button
                    onClick={() => {
                      setIsInterviewActive(false);
                      stopSpeaking();
                    }}
                    className="text-xs text-slate-400 hover:text-slate-200"
                  >
                    Cancel Interview
                  </button>

                  <button
                    id="submit-interview-answer-btn"
                    onClick={handleEvaluateAndNext}
                    disabled={isEvaluating || (!transcript.trim() && !manualAnswerInput.trim())}
                    className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/30 disabled:opacity-40 transition-all hover:scale-105"
                  >
                    {isEvaluating ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>AI Grading Answer...</span>
                      </>
                    ) : (
                      <>
                        <span>Submit Answer & Next</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Previous Questions Evaluation Log */}
            {questionsHistory.length > 0 && (
              <div className="p-5 rounded-3xl bg-slate-800/50 border border-slate-700 space-y-3 shadow-xl">
                <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400">
                  Question Evaluation Log
                </h4>
                {questionsHistory.map((q) => (
                  <div key={q.id} className="p-3.5 rounded-2xl bg-slate-900 border border-slate-700 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-white">Q{q.id}: {q.question}</span>
                      {q.evaluation && (
                        <span className="font-extrabold font-mono text-indigo-400 px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/30">
                          {q.evaluation.score} / 100
                        </span>
                      )}
                    </div>
                    {q.evaluation && (
                      <div className="mt-2 space-y-1 text-slate-300 text-[11px]">
                        <p className="text-indigo-300 font-medium">✓ Better Answer Tip: {q.evaluation.betterAnswer}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

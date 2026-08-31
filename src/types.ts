export type PracticeMode =
  | "dashboard"
  | "mirror"
  | "interview"
  | "presentation"
  | "speaking"
  | "conversation"
  | "grammar_vocab"
  | "progress"
  | "admin"
  | "settings";

export interface UserProfile {
  id: string;
  name: string;
  avatarUrl?: string;
  targetRole: string;
  targetWpm: number;
  dailyGoalMinutes: number;
  streakDays: number;
  totalPracticeMinutes: number;
  completedChallenges: string[];
  createdAt: string;
}

export interface RealTimeMetrics {
  eyeContact: number; // 0 - 100%
  wpm: number; // Words Per Minute
  confidence: number; // 0 - 100%
  postureScore: number; // 0 - 100%
  postureStatus: "Upright & Aligned" | "Slouching" | "Head Tilted" | "Off Center" | "Excessive Movement";
  expression: "Engaged" | "Smiling" | "Neutral" | "Serious" | "Distracted";
  expressionScore: number; // 0 - 100%
  speakingStatus: "Speaking" | "Silent" | "Pausing";
  volumeLevel: number; // 0 - 100
  pitchStability: number; // 0 - 100
  fillerCount: number;
  fillerList: string[];
  totalWords: number;
  currentScore: number;
  isFaceDetected: boolean;
  headPose: { yaw: number; pitch: number; roll: number };
  gazeDirection: "Center (At Camera)" | "Looking Down" | "Looking Away" | "Looking Up";
  shoulderAlignment: "Balanced" | "Tilted Left" | "Tilted Right" | "Hunched";
}

export interface ScoreCategoryBreakdown {
  eyeContact: number;
  voice: number;
  grammar: number;
  confidence: number;
  bodyLanguage: number;
  facialExpression: number;
  pronunciation: number;
}

export interface SessionRecord {
  id: string;
  date: string;
  timestamp: number;
  mode: string;
  title: string;
  durationSeconds: number;
  overallScore: number;
  scores: ScoreCategoryBreakdown;
  speechMetrics: {
    totalWords: number;
    wpm: number;
    fillerWordsCount: number;
    fillerWordsList: string[];
    pauseEfficiency: string;
  };
  transcript: string;
  strengths: string[];
  weaknesses: string[];
  mistakesAndCorrections: Array<{
    type: "Grammar" | "Filler" | "Pace" | "Posture" | "Gaze";
    observed: string;
    correction: string;
  }>;
  personalizedTrainingPlan: Array<{
    step: number;
    duration: string;
    title: string;
    exercise: string;
  }>;
  coachSummary: string;
  nextRecommendedMode: string;
}

export interface CoachAlert {
  id: string;
  type: "good" | "improve" | "attention";
  message: string;
  timestamp: number;
  category?: "eye" | "speech" | "posture" | "expression" | "filler";
}

export interface GrammarItem {
  original: string;
  corrected: string;
  explanation: string;
  example: string;
}

export interface VocabularyItem {
  word: string;
  alternatives: string[];
  contextTip: string;
}

export interface DailyChallengeData {
  date: string;
  speakingTopic: {
    title: string;
    prompt: string;
    targetDuration: string;
    keyFocus: string;
  };
  interviewQuestion: {
    question: string;
    category: string;
    proTip: string;
  };
  vocabularyWord: {
    word: string;
    phonetic: string;
    definition: string;
    example: string;
    synonyms: string[];
  };
  pronunciationWord: {
    word: string;
    phonetic: string;
    commonMistake: string;
    correctGuide: string;
  };
  bodyLanguageExercise: {
    title: string;
    instruction: string;
    targetOutcome: string;
  };
}

export interface InterviewTrack {
  id: string;
  title: string;
  roleCategory: string;
  description: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  sampleQuestions: string[];
}

export interface PresentationSlide {
  slideNumber: number;
  title: string;
  keyPoints: string[];
  recommendedSeconds: number;
  visualImageUrl?: string;
}

export interface InterviewQuestionItem {
  id: number;
  question: string;
  category: string;
  tip: string;
  userAnswer?: string;
  evaluation?: {
    score: number;
    relevanceScore: number;
    strengths: string[];
    weaknesses: string[];
    betterAnswer: string;
    feedback: string;
  };
}

export interface ConversationTurn {
  id: string;
  speaker: "user" | "ai";
  text: string;
  timestamp: number;
  coachingTip?: string;
  toneRating?: string;
}

export interface ScoringWeights {
  speechQuality: number; // 20%
  eyeContact: number; // 15%
  confidence: number; // 15%
  grammar: number; // 15%
  bodyLanguage: number; // 10%
  pronunciation: number; // 10%
  facialEngagement: number; // 5%
  vocabulary: number; // 5%
  presentationStructure: number; // 5%
}

export interface AdminStatsData {
  totalSessionsConducted: number;
  totalMinutesPracticed: number;
  activeUsersCount: number;
  averageOverallScore: number;
  modeDistribution: Array<{ mode: string; count: number; percentage: number }>;
  skillAverageScores: {
    eyeContact: number;
    voiceQuality: number;
    grammarAccuracy: number;
    confidence: number;
    postureBodyLanguage: number;
    facialEngagement: number;
    pronunciation: number;
  };
  systemHealth: {
    aiLatencyMs: number;
    visionFpsTarget: number;
    visionEngineStatus: string;
    speechRecognitionEngine: string;
  };
}

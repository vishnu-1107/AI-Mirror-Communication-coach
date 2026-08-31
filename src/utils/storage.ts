import { SessionRecord, UserProfile, ScoringWeights } from "../types";

const SESSIONS_KEY = "ai_mirror_sessions_v1";
const PROFILE_KEY = "ai_mirror_profile_v1";
const WEIGHTS_KEY = "ai_mirror_weights_v1";

export const DEFAULT_WEIGHTS: ScoringWeights = {
  speechQuality: 20,
  eyeContact: 15,
  confidence: 15,
  grammar: 15,
  bodyLanguage: 10,
  pronunciation: 10,
  facialEngagement: 5,
  vocabulary: 5,
  presentationStructure: 5,
};

export const DEFAULT_PROFILE: UserProfile = {
  id: "usr_mirror_01",
  name: "Alex Morgan",
  targetRole: "Senior Software Engineer / Tech Lead",
  targetWpm: 140,
  dailyGoalMinutes: 15,
  streakDays: 6,
  totalPracticeMinutes: 142,
  completedChallenges: [],
  createdAt: new Date().toISOString(),
};

const SEED_SESSIONS: SessionRecord[] = [
  {
    id: "sess_001",
    date: "2026-08-25",
    timestamp: Date.now() - 6 * 86400000,
    mode: "AI Mirror Mode",
    title: "Morning Communication Calibration",
    durationSeconds: 180,
    overallScore: 68,
    scores: {
      eyeContact: 64,
      voice: 72,
      grammar: 75,
      confidence: 65,
      bodyLanguage: 62,
      facialExpression: 70,
      pronunciation: 74,
    },
    speechMetrics: {
      totalWords: 390,
      wpm: 130,
      fillerWordsCount: 12,
      fillerWordsList: ["um", "like", "actually", "um", "like"],
      pauseEfficiency: "Frequent filler words replacing natural pauses.",
    },
    transcript:
      "Hello everyone, um, today I wanted to talk about, like, our architecture redesign. Basically we had some latency issues...",
    strengths: ["Clear topic introduction", "Steady voice modulation"],
    weaknesses: ["High filler word density", "Looking away when formulating technical terms"],
    mistakesAndCorrections: [
      {
        type: "Filler",
        observed: "Repeated 'like' and 'um' 12 times",
        correction: "Take a silent micro-breath before continuing",
      },
    ],
    personalizedTrainingPlan: [
      {
        step: 1,
        duration: "2 mins",
        title: "Silence Over Fillers Drill",
        exercise: "Speak for 60 seconds without a single filler word.",
      },
    ],
    coachSummary: "Good foundation. Focusing on reducing fillers will elevate your presence quickly.",
    nextRecommendedMode: "AI Mirror Mode",
  },
  {
    id: "sess_002",
    date: "2026-08-27",
    timestamp: Date.now() - 4 * 86400000,
    mode: "AI Interview Simulator",
    title: "System Design & Behavioral Rehearsal",
    durationSeconds: 320,
    overallScore: 75,
    scores: {
      eyeContact: 72,
      voice: 78,
      grammar: 79,
      confidence: 76,
      bodyLanguage: 71,
      facialExpression: 80,
      pronunciation: 81,
    },
    speechMetrics: {
      totalWords: 740,
      wpm: 138,
      fillerWordsCount: 7,
      fillerWordsList: ["you know", "actually", "like"],
      pauseEfficiency: "Improved pause duration during key architectural points.",
    },
    transcript:
      "When designing distributed systems, high availability is paramount. We implemented eventual consistency with Kafka queues...",
    strengths: ["Strong technical vocabulary", "Well structured STAR response", "Engaging expression"],
    weaknesses: ["Head tilted slightly to the right during complex explanations", "Slightly rushed conclusion"],
    mistakesAndCorrections: [
      {
        type: "Posture",
        observed: "Tilted head 14 degrees for 40 seconds",
        correction: "Square shoulders and balance head level with the camera lens",
      },
    ],
    personalizedTrainingPlan: [
      {
        step: 1,
        duration: "3 mins",
        title: "Posture Lock & Eye Anchor",
        exercise: "Practice technical explanation with posture score above 85%.",
      },
    ],
    coachSummary: "Noticeable improvement in speech structure and filler reduction!",
    nextRecommendedMode: "Presentation Coach",
  },
  {
    id: "sess_003",
    date: "2026-08-29",
    timestamp: Date.now() - 2 * 86400000,
    mode: "Presentation Coach",
    title: "AI in Product Engineering Pitch",
    durationSeconds: 240,
    overallScore: 82,
    scores: {
      eyeContact: 78,
      voice: 85,
      grammar: 81,
      confidence: 84,
      bodyLanguage: 75,
      facialExpression: 88,
      pronunciation: 86,
    },
    speechMetrics: {
      totalWords: 580,
      wpm: 145,
      fillerWordsCount: 4,
      fillerWordsList: ["so", "like"],
      pauseEfficiency: "Good cadence and natural transitions.",
    },
    transcript:
      "Good morning team. Artificial intelligence is transforming our engineering lifecycle. By automating code reviews and test generation...",
    strengths: [
      "Persuasive opening hook",
      "Warm smiling facial engagement",
      "Excellent speaking pace at 145 WPM",
    ],
    weaknesses: ["Occasional glance at notes instead of lens", "Hand gestures kept below camera frame"],
    mistakesAndCorrections: [
      {
        type: "Gaze",
        observed: "Gaze dipped below camera for 5 seconds during second slide",
        correction: "Keep eye contact locked at the webcam sensor",
      },
    ],
    personalizedTrainingPlan: [
      {
        step: 1,
        duration: "3 mins",
        title: "Camera Direct Contact Drill",
        exercise: "Maintain steady eye contact while introducing 3 distinct concepts.",
      },
    ],
    coachSummary:
      "Outstanding presentation! Clear energy, confident delivery, and crisp articulation.",
    nextRecommendedMode: "Public Speaking Mode",
  },
];

export function getSavedSessions(): SessionRecord[] {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (!raw) {
      localStorage.setItem(SESSIONS_KEY, JSON.stringify(SEED_SESSIONS));
      return SEED_SESSIONS;
    }
    return JSON.parse(raw);
  } catch {
    return SEED_SESSIONS;
  }
}

export function saveSession(session: SessionRecord): SessionRecord[] {
  const current = getSavedSessions();
  const updated = [session, ...current];
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(updated));
    // Update profile practice minutes
    const profile = getUserProfile();
    profile.totalPracticeMinutes += Math.round(session.durationSeconds / 60);
    saveUserProfile(profile);
  } catch (e) {
    console.error("Failed to save session:", e);
  }
  return updated;
}

export function deleteSessionById(id: string): SessionRecord[] {
  const current = getSavedSessions();
  const filtered = current.filter((s) => s.id !== id);
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(filtered));
  } catch (e) {
    console.error("Failed to delete session:", e);
  }
  return filtered;
}

export function deleteAllData(): void {
  try {
    localStorage.removeItem(SESSIONS_KEY);
    localStorage.removeItem(PROFILE_KEY);
    localStorage.removeItem(WEIGHTS_KEY);
  } catch (e) {
    console.error("Failed to clear storage:", e);
  }
}

export function getUserProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(DEFAULT_PROFILE));
      return DEFAULT_PROFILE;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveUserProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch (e) {
    console.error("Failed to save user profile:", e);
  }
}

export function getScoringWeights(): ScoringWeights {
  try {
    const raw = localStorage.getItem(WEIGHTS_KEY);
    if (!raw) {
      localStorage.setItem(WEIGHTS_KEY, JSON.stringify(DEFAULT_WEIGHTS));
      return DEFAULT_WEIGHTS;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_WEIGHTS;
  }
}

export function saveScoringWeights(weights: ScoringWeights): void {
  try {
    localStorage.setItem(WEIGHTS_KEY, JSON.stringify(weights));
  } catch (e) {
    console.error("Failed to save weights:", e);
  }
}

export function exportSessionsToCSV(sessions: SessionRecord[]): string {
  const headers = [
    "ID",
    "Date",
    "Mode",
    "Title",
    "Duration (s)",
    "Overall Score",
    "Eye Contact (%)",
    "Voice (%)",
    "Grammar (%)",
    "Confidence (%)",
    "Body Language (%)",
    "Facial Expression (%)",
    "Pronunciation (%)",
    "WPM",
    "Filler Words Count",
  ];

  const rows = sessions.map((s) => [
    s.id,
    s.date,
    `"${s.mode}"`,
    `"${s.title.replace(/"/g, '""')}"`,
    s.durationSeconds,
    s.overallScore,
    s.scores.eyeContact,
    s.scores.voice,
    s.scores.grammar,
    s.scores.confidence,
    s.scores.bodyLanguage,
    s.scores.facialExpression,
    s.scores.pronunciation,
    s.speechMetrics.wpm,
    s.speechMetrics.fillerWordsCount,
  ]);

  const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  return csvContent;
}

export function downloadCSV(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

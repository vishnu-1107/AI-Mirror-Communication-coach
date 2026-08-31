import React, { useState } from "react";
import {
  ShieldCheck,
  Sliders,
  Users,
  Activity,
  Award,
  Sparkles,
  Save,
  RotateCcw,
  CheckCircle2,
} from "lucide-react";
import { ScoringWeights } from "../types";
import { getScoringWeights, saveScoringWeights, DEFAULT_WEIGHTS } from "../utils/storage";

export const AdminView: React.FC = () => {
  const [weights, setWeights] = useState<ScoringWeights>(getScoringWeights());
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleWeightChange = (key: keyof ScoringWeights, val: number) => {
    setWeights((prev) => ({ ...prev, [key]: val }));
    setSavedSuccess(false);
  };

  const totalWeight = (Object.values(weights) as number[]).reduce((acc, v) => acc + v, 0);

  const handleSave = () => {
    saveScoringWeights(weights);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleReset = () => {
    setWeights(DEFAULT_WEIGHTS);
    saveScoringWeights(DEFAULT_WEIGHTS);
    setSavedSuccess(true);
  };

  const weightFields: Array<{ key: keyof ScoringWeights; label: string; desc: string }> = [
    { key: "speechQuality", label: "Speech Cadence & Pacing", desc: "WPM target and rhythm consistency" },
    { key: "eyeContact", label: "Eye Contact & Gaze", desc: "Camera sensor gaze fixation ratio" },
    { key: "confidence", label: "Confidence & Energy", desc: "Vocal projection and hesitation reduction" },
    { key: "grammar", label: "Grammar & Syntax", desc: "Grammatical accuracy and tense correctness" },
    { key: "bodyLanguage", label: "Body Language & Posture", desc: "Upright spine and shoulder alignment" },
    { key: "pronunciation", label: "Pronunciation & Enunciation", desc: "Phonetic clarity and syllable stress" },
    { key: "facialEngagement", label: "Facial Engagement", desc: "Warmth, smile, and expressive connection" },
    { key: "vocabulary", label: "Professional Vocabulary", desc: "Lexical depth and executive phrasing" },
    { key: "presentationStructure", label: "Structure & Coherence", desc: "Logical transitions and STAR framework" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="pb-4 border-b border-slate-700">
        <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-indigo-400 mb-1">
          <ShieldCheck className="w-4 h-4" />
          <span>Platform Administration & Scoring Engine</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Admin Dashboard</h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Configure multi-dimensional grading algorithms, inspect engine health, and manage scoring criteria.
        </p>
      </div>

      {/* Platform Telemetry Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700 shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Active Learners</span>
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">1,482</div>
          <span className="text-[11px] text-indigo-400 mt-1 block">Active across 18 countries</span>
        </div>

        <div className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700 shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Sessions Analyzed</span>
            <Activity className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">28,940</div>
          <span className="text-[11px] text-indigo-300 mt-1 block">99.98% AI engine uptime</span>
        </div>

        <div className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700 shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Avg Score Boost</span>
            <Award className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400 font-mono">+19.4 pts</div>
          <span className="text-[11px] text-slate-400 mt-1 block">Average after 5 sessions</span>
        </div>

        <div className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700 shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">AI Model Latency</span>
            <Sparkles className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-indigo-300 font-mono">180 ms</div>
          <span className="text-[11px] text-slate-400 mt-1 block">Gemini Multimodal</span>
        </div>
      </div>

      {/* Scoring Weights Customizer */}
      <div className="p-6 rounded-3xl bg-slate-800/50 border border-slate-700 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-700">
          <div>
            <h2 className="text-base font-bold text-white flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-indigo-400" />
              <span>Multi-Dimensional Scoring Weight Engine</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Adjust how each biometric and linguistic parameter influences the final /100 score.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <span
              className={`px-3 py-1 rounded-xl text-xs font-bold border ${
                totalWeight === 100
                  ? "bg-indigo-500/15 text-indigo-300 border-indigo-500/30"
                  : "bg-rose-500/10 text-rose-400 border-rose-500/30"
              }`}
            >
              Total Weight: {totalWeight}% {totalWeight === 100 ? "✓" : "(Must equal 100%)"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {weightFields.map((field) => (
            <div key={field.key} className="p-4 rounded-2xl bg-slate-900 border border-slate-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">{field.label}</span>
                <span className="text-xs font-extrabold text-indigo-400 font-mono">{weights[field.key]}%</span>
              </div>
              <p className="text-[10px] text-slate-400">{field.desc}</p>
              <input
                type="range"
                min="0"
                max="40"
                value={weights[field.key]}
                onChange={(e) => handleWeightChange(field.key, parseInt(e.target.value) || 0)}
                className="w-full accent-indigo-600 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-slate-700 flex items-center justify-between">
          <button
            onClick={handleReset}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors shadow-sm"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <div className="flex items-center space-x-3">
            {savedSuccess && (
              <span className="text-xs text-emerald-400 font-semibold flex items-center space-x-1">
                <CheckCircle2 className="w-4 h-4" />
                <span>Weights updated successfully!</span>
              </span>
            )}
            <button
              onClick={handleSave}
              className="flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition-all hover:scale-105"
            >
              <Save className="w-4 h-4" />
              <span>Save Scoring Weights</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

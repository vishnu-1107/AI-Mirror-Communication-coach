import React, { useState } from "react";
import {
  BookOpen,
  Sparkles,
  Volume2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Award,
  Zap,
  Mic,
} from "lucide-react";
import { speakText } from "../utils/textToSpeech";

const PRONUNCIATION_WORDS = [
  { word: "Asynchronous", ipa: "/eɪˈsɪŋkrənəs/", meaning: "Not occurring at the same time; non-blocking in programming" },
  { word: "Hierarchy", ipa: "/ˈhaɪərɑːrki/", meaning: "A system in which members are ranked according to status" },
  { word: "Ubiquitous", ipa: "/juːˈbɪkwɪtəs/", meaning: "Present, appearing, or found everywhere" },
  { word: "Phenomenon", ipa: "/fəˈnɒmɪnən/", meaning: "A remarkable fact or observed event" },
  { word: "Epitome", ipa: "/ɪˈpɪtəmi/", meaning: "A person or thing that is a perfect example of a quality" },
  { word: "Pseudocode", ipa: "/ˈsjuːdəʊkəʊd/", meaning: "Informal high-level description of an algorithm" },
];

export const GrammarVocabView: React.FC = () => {
  const [inputText, setInputText] = useState(
    "Me and my team has builded a app that do very fast search and it was very good for users."
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<{
    grammarScore: number;
    vocabularyScore: number;
    corrections: Array<{ original: string; corrected: string; reason: string }>;
    enhancedVersion: string;
    executiveVocabularySuggestions: Array<{ basicWord: string; upgradedWord: string; context: string }>;
  } | null>(null);

  const handleAnalyze = async () => {
    if (!inputText.trim() || isAnalyzing) return;
    setIsAnalyzing(true);

    try {
      const res = await fetch("/api/coach/grammar-vocab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: inputText }),
      });
      const data = await res.json();
      setAnalysisResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="pb-4 border-b border-slate-700">
        <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-indigo-400 mb-1">
          <BookOpen className="w-4 h-4" />
          <span>Language Mastery & Pronunciation Clinic</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Grammar & Vocabulary Lab</h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Eliminate syntax errors, elevate colloquial speech into executive phrasing, and master pronunciation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (7 cols): Grammar & Vocab Analyzer */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-3xl bg-slate-800/50 border border-slate-700 shadow-xl space-y-4">
            <h2 className="text-base font-bold text-white flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>Real-Time Speech & Text Grammar Diagnostic</span>
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Spoken or Typed Sentence
              </label>
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                rows={4}
                placeholder="Speak or paste text to analyze grammar and vocabulary..."
                className="w-full p-4 rounded-2xl bg-slate-900 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono leading-relaxed"
              />
            </div>

            <div className="flex items-center justify-between">
              <button
                onClick={() =>
                  setInputText(
                    "Basically me and him was working on that project and we didn't knew how to fix the memory bug."
                  )
                }
                className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                Load Sample Error Text
              </button>

              <button
                id="analyze-grammar-btn"
                onClick={handleAnalyze}
                disabled={isAnalyzing || !inputText.trim()}
                className="flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs shadow-md shadow-indigo-600/30 transition-all hover:scale-105 disabled:opacity-40"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Analyzing Syntax...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Run AI Analysis</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Analysis Results Box */}
          {analysisResult && (
            <div className="p-6 rounded-3xl bg-slate-800/50 border border-slate-700 shadow-xl space-y-5">
              {/* Score Badges */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-700 text-center">
                  <span className="text-2xl font-black text-indigo-400 font-mono">
                    {analysisResult.grammarScore} / 100
                  </span>
                  <span className="block text-[10px] uppercase font-bold text-slate-400 mt-1 tracking-wider">
                    Grammar Accuracy
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-700 text-center">
                  <span className="text-2xl font-black text-indigo-300 font-mono">
                    {analysisResult.vocabularyScore} / 100
                  </span>
                  <span className="block text-[10px] uppercase font-bold text-slate-400 mt-1 tracking-wider">
                    Vocabulary Depth
                  </span>
                </div>
              </div>

              {/* Identified Corrections */}
              {analysisResult.corrections && analysisResult.corrections.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2.5">
                    Grammar Corrections
                  </h3>
                  <div className="space-y-2">
                    {analysisResult.corrections.map((corr, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-2xl bg-slate-900 border border-slate-700 text-xs space-y-1"
                      >
                        <div className="flex items-center space-x-2">
                          <span className="text-rose-400 line-through">"{corr.original}"</span>
                          <span className="text-slate-500">→</span>
                          <span className="text-emerald-400 font-bold">"{corr.corrected}"</span>
                        </div>
                        <p className="text-slate-400 text-[11px]">{corr.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Executive Phrasing */}
              {analysisResult.enhancedVersion && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-indigo-400 mb-2">
                    Executive Phrasing Alternative
                  </h3>
                  <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 text-xs text-indigo-200 leading-relaxed font-medium flex items-start justify-between gap-3">
                    <p>"{analysisResult.enhancedVersion}"</p>
                    <button
                      onClick={() => speakText(analysisResult.enhancedVersion)}
                      className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 border border-indigo-500/30 shrink-0"
                      title="Listen"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Vocabulary Upgrades */}
              {analysisResult.executiveVocabularySuggestions && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                    Professional Vocabulary Upgrades
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {analysisResult.executiveVocabularySuggestions.map((v, i) => (
                      <div key={i} className="p-3 rounded-xl bg-slate-900 border border-slate-700 text-xs">
                        <div className="flex items-center space-x-1.5 text-[11px]">
                          <span className="text-slate-400">{v.basicWord}</span>
                          <span className="text-slate-500">→</span>
                          <span className="text-indigo-400 font-bold">{v.upgradedWord}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1 italic">{v.context}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column (5 cols): Pronunciation Clinic */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-3xl bg-slate-800/50 border border-slate-700 shadow-xl space-y-4">
            <div>
              <h2 className="text-base font-bold text-white flex items-center space-x-2">
                <Volume2 className="w-4 h-4 text-indigo-400" />
                <span>Pronunciation Clinic</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Listen to correct phonetic stress and practice pronunciation clarity.
              </p>
            </div>

            <div className="space-y-3">
              {PRONUNCIATION_WORDS.map((item) => (
                <div
                  key={item.word}
                  className="p-3.5 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-between"
                >
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-bold text-white">{item.word}</span>
                      <span className="text-xs text-indigo-400 font-mono">{item.ipa}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">{item.meaning}</p>
                  </div>

                  <button
                    onClick={() => speakText(item.word)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-400 border border-slate-700 transition-colors"
                    title={`Hear pronunciation of ${item.word}`}
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

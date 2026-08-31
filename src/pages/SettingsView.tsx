import React, { useState } from "react";
import {
  Settings as SettingsIcon,
  User,
  Sliders,
  Shield,
  Volume2,
  Camera,
  Trash2,
  Download,
  Save,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { UserProfile } from "../types";
import { saveUserProfile, deleteAllData, exportSessionsToCSV, downloadCSV, getSavedSessions } from "../utils/storage";

interface SettingsViewProps {
  profile: UserProfile;
  onProfileUpdated: (profile: UserProfile) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ profile, onProfileUpdated }) => {
  const [formData, setFormData] = useState<UserProfile>({ ...profile });
  const [mirrorVideo, setMirrorVideo] = useState(true);
  const [autoVoice, setAutoVoice] = useState(true);
  const [coachChimes, setCoachChimes] = useState(true);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    saveUserProfile(formData);
    onProfileUpdated(formData);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleExportData = () => {
    const sessions = getSavedSessions();
    const csv = exportSessionsToCSV(sessions);
    downloadCSV(`AI-Mirror-UserData-${new Date().toISOString().split("T")[0]}.csv`, csv);
  };

  const handleClearData = () => {
    if (confirm("Are you sure you want to permanently clear all local sessions and cached progress?")) {
      deleteAllData();
      window.location.reload();
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="pb-4 border-b border-slate-700">
        <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-indigo-400 mb-1">
          <SettingsIcon className="w-4 h-4" />
          <span>System & User Preferences</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Application Settings</h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Manage your personal goals, speech targets, hardware preferences, and data privacy.
        </p>
      </div>

      {/* User Profile Form */}
      <form onSubmit={handleSaveProfile} className="p-6 rounded-3xl bg-slate-800/50 border border-slate-700 shadow-xl space-y-5">
        <h2 className="text-base font-bold text-white flex items-center space-x-2">
          <User className="w-4 h-4 text-indigo-400" />
          <span>User Profile & Training Goals</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Full Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Target Job Role / Track</label>
            <input
              type="text"
              value={formData.targetRole}
              onChange={(e) => setFormData({ ...formData, targetRole: e.target.value })}
              placeholder="e.g. Senior Software Engineer / Product Lead"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Target Speaking Pace (WPM)
            </label>
            <input
              type="number"
              value={formData.targetWpm}
              onChange={(e) => setFormData({ ...formData, targetWpm: parseInt(e.target.value) || 140 })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
            />
            <span className="text-[10px] text-slate-500 mt-1 block">Ideal conversational range: 130 - 150 WPM</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Daily Practice Target (Minutes)
            </label>
            <input
              type="number"
              value={formData.dailyGoalMinutes}
              onChange={(e) => setFormData({ ...formData, dailyGoalMinutes: parseInt(e.target.value) || 15 })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
            />
            <span className="text-[10px] text-slate-500 mt-1 block">Recommended: 15 minutes / day</span>
          </div>
        </div>

        <div className="pt-3 flex items-center justify-between border-t border-slate-700">
          {saveSuccess ? (
            <span className="text-xs text-emerald-400 font-semibold flex items-center space-x-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>Profile updated!</span>
            </span>
          ) : <div />}

          <button
            type="submit"
            className="flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition-all hover:scale-105"
          >
            <Save className="w-4 h-4" />
            <span>Save Profile</span>
          </button>
        </div>
      </form>

      {/* Hardware & Coach Audio Settings */}
      <div className="p-6 rounded-3xl bg-slate-800/50 border border-slate-700 shadow-xl space-y-4">
        <h2 className="text-base font-bold text-white flex items-center space-x-2">
          <Volume2 className="w-4 h-4 text-indigo-400" />
          <span>Feedback & Hardware Toggles</span>
        </h2>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-900 border border-slate-700">
            <div>
              <span className="text-xs font-bold text-white block">Auto-Voice Question Reading (TTS)</span>
              <span className="text-[11px] text-slate-400">
                AI interviewer reads out questions with natural browser speech synthesis.
              </span>
            </div>
            <input
              type="checkbox"
              checked={autoVoice}
              onChange={(e) => setAutoVoice(e.target.checked)}
              className="w-4 h-4 accent-indigo-600 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-900 border border-slate-700">
            <div>
              <span className="text-xs font-bold text-white block">Coach Alert Chimes</span>
              <span className="text-[11px] text-slate-400">
                Play subtle auditory tone when critical filler or gaze warning triggers.
              </span>
            </div>
            <input
              type="checkbox"
              checked={coachChimes}
              onChange={(e) => setCoachChimes(e.target.checked)}
              className="w-4 h-4 accent-indigo-600 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-900 border border-slate-700">
            <div>
              <span className="text-xs font-bold text-white block">Horizontally Mirror Webcam Feed</span>
              <span className="text-[11px] text-slate-400">
                Mirror camera stream horizontally like a physical mirror.
              </span>
            </div>
            <input
              type="checkbox"
              checked={mirrorVideo}
              onChange={(e) => setMirrorVideo(e.target.checked)}
              className="w-4 h-4 accent-indigo-600 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Privacy & Governance */}
      <div className="p-6 rounded-3xl bg-slate-800/50 border border-slate-700 shadow-xl space-y-4">
        <h2 className="text-base font-bold text-white flex items-center space-x-2">
          <Shield className="w-4 h-4 text-indigo-400" />
          <span>Data Privacy & Export</span>
        </h2>

        <p className="text-xs text-slate-400 leading-relaxed">
          Your video feed and voice biometric signals are processed client-side via HTML5 Canvas and Web Audio.
          Session logs are stored in your secure browser storage.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={handleExportData}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all shadow-sm"
          >
            <Download className="w-4 h-4 text-indigo-400" />
            <span>Download All Data (CSV)</span>
          </button>

          <button
            onClick={handleClearData}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-rose-950/30 hover:bg-rose-950/60 text-rose-300 text-xs font-semibold border border-rose-500/30 transition-all shadow-sm"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All Local Storage & Logs</span>
          </button>
        </div>
      </div>
    </div>
  );
};

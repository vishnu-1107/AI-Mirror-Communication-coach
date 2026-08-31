# 🪞 AI Mirror Communication Coach

An intelligent, real-time AI-powered communication and speech coaching mirror application. Built with **React 19**, **Vite**, **Tailwind CSS**, and powered by **Google Gemini AI**.

---

## ✨ Key Features

- **🪞 AI Mirror Mode**: Live video feed with head-pose HUD, eye-contact detection, real-time pace/WPM tracker, filler word counter, and instant coaching prompts.
- **🎯 AI Interview Simulator**: Behavioral, technical, and executive interview tracks with STAR-method answer evaluation and adaptive AI follow-ups.
- **📊 Presentation Coach**: Rehearsal studio with slide pacing, delivery breakdown, visual slide generation, and comprehensive scoring.
- **📝 Grammar & Vocabulary Lab**: Real-time spoken grammar analysis, alternative vocabulary suggestions, and correction cards.
- **💬 Gemini AI Coach Drawer**: Multimodal interactive coach chat drawer for personalized communication feedback, roleplay, and advice.
- **🏆 Daily Challenges & Progress Tracking**: Daily speech topics, pronunciation drills, daily interview question, and detailed longitudinal analytics.

---

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- A [Google Gemini API Key](https://aistudio.google.com/app/apikey)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/vishnu-1107/AI-Mirror-Communication-coach.git
   cd AI-Mirror-Communication-coach
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Copy `.env.example` to `.env` and provide your Gemini API Key:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key_here
   PORT=3000
   ```

4. **Run the Development Server:**
   ```bash
   npm run dev
   ```

5. **Open in Browser:**
   Navigate to `http://localhost:3000`

---

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Motion, Lucide Icons, Recharts, Canvas-Confetti
- **Backend / AI Services**: Express.js, `@google/genai` (Gemini API)
- **Computer Vision & Audio**: WebRTC MediaStreams, HTML5 Canvas Vision Processing, Web Speech Recognition API, Web Audio Analyzer

---

## 📄 License
MIT

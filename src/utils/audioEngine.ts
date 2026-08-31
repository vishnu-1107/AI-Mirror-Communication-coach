export interface AudioEngineCallbacks {
  onVolumeChange?: (volume: number) => void;
  onTranscriptUpdate?: (transcript: string, finalChunk: string) => void;
  onFillerWordDetected?: (word: string, totalCount: number, list: string[]) => void;
  onWpmUpdate?: (wpm: number, totalWords: number) => void;
  onSpeakingStateChange?: (state: "Speaking" | "Silent" | "Pausing") => void;
  onError?: (errorMessage: string) => void;
}

export const COMMON_FILLER_WORDS = [
  "um",
  "uh",
  "actually",
  "basically",
  "like",
  "you know",
  "so",
  "ah",
  "er",
  "right",
  "literally",
  "i mean",
  "kind of",
  "sort of",
];

export class AudioEngine {
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private micStream: MediaStream | null = null;
  private recognition: any = null;
  private callbacks: AudioEngineCallbacks = {};

  private isRunning = false;
  private animFrameId: number | null = null;

  // Stats
  private fullTranscript = "";
  private detectedFillers: string[] = [];
  private totalWordCount = 0;
  private speakingStartTime: number | null = null;
  private silenceFrames = 0;
  private pauseCount = 0;

  constructor(callbacks: AudioEngineCallbacks) {
    this.callbacks = callbacks;
  }

  public async start(existingStream?: MediaStream) {
    this.isRunning = true;
    this.fullTranscript = "";
    this.detectedFillers = [];
    this.totalWordCount = 0;
    this.speakingStartTime = null;
    this.pauseCount = 0;

    try {
      if (existingStream) {
        this.micStream = existingStream;
      } else {
        this.micStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
      }

      // Initialize Web Audio
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtxClass) {
        this.audioCtx = new AudioCtxClass();
        if (this.audioCtx.state === "suspended") {
          await this.audioCtx.resume();
        }

        const source = this.audioCtx.createMediaStreamSource(this.micStream);
        this.analyser = this.audioCtx.createAnalyser();
        this.analyser.fftSize = 256;
        source.connect(this.analyser);

        this.startAudioLoop();
      }

      // Initialize Speech Recognition
      this.initSpeechRecognition();
    } catch (err: any) {
      console.error("AudioEngine start error:", err);
      if (this.callbacks.onError) {
        this.callbacks.onError(
          err.name === "NotAllowedError"
            ? "Microphone access was denied. You can still use manual transcript input."
            : "Microphone initialization error: " + err.message
        );
      }
    }
  }

  public stop() {
    this.isRunning = false;
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {}
      this.recognition = null;
    }
    if (this.audioCtx && this.audioCtx.state !== "closed") {
      try {
        this.audioCtx.close();
      } catch {}
      this.audioCtx = null;
    }
    // Only stop tracks if we own them
    if (this.micStream) {
      this.micStream.getAudioTracks().forEach((track) => track.stop());
      this.micStream = null;
    }
  }

  private startAudioLoop = () => {
    if (!this.isRunning || !this.analyser) return;

    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(dataArray);

    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
      sum += dataArray[i];
    }
    const avg = sum / dataArray.length;
    // Map to 0-100 scale
    const volume = Math.min(100, Math.round((avg / 128) * 100));

    if (this.callbacks.onVolumeChange) {
      this.callbacks.onVolumeChange(volume);
    }

    // Voice activity / pause detection
    if (volume > 15) {
      this.silenceFrames = 0;
      if (this.callbacks.onSpeakingStateChange) {
        this.callbacks.onSpeakingStateChange("Speaking");
      }
    } else {
      this.silenceFrames++;
      if (this.silenceFrames > 35) {
        if (this.callbacks.onSpeakingStateChange) {
          this.callbacks.onSpeakingStateChange("Silent");
        }
      } else if (this.silenceFrames > 12) {
        if (this.callbacks.onSpeakingStateChange) {
          this.callbacks.onSpeakingStateChange("Pausing");
        }
      }
    }

    this.animFrameId = requestAnimationFrame(this.startAudioLoop);
  };

  private initSpeechRecognition() {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn("SpeechRecognition not supported natively in this browser.");
      return;
    }

    try {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = "en-US";

      this.recognition.onstart = () => {
        if (!this.speakingStartTime) {
          this.speakingStartTime = Date.now();
        }
      };

      this.recognition.onresult = (event: any) => {
        let interimTranscript = "";
        let finalChunk = "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcriptChunk = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalChunk += transcriptChunk + " ";
            this.fullTranscript += transcriptChunk + " ";
            this.processTextForMetrics(transcriptChunk);
          } else {
            interimTranscript += transcriptChunk;
          }
        }

        const currentDisplay = this.fullTranscript + (interimTranscript ? ` (${interimTranscript})` : "");
        if (this.callbacks.onTranscriptUpdate) {
          this.callbacks.onTranscriptUpdate(currentDisplay.trim(), finalChunk.trim());
        }
      };

      this.recognition.onerror = (event: any) => {
        console.warn("Speech recognition error:", event.error);
        if (event.error === "no-speech") return;
        if (event.error === "not-allowed" && this.callbacks.onError) {
          this.callbacks.onError("Microphone permission denied for speech recognition.");
        }
      };

      this.recognition.onend = () => {
        // Auto-restart if still running
        if (this.isRunning && this.recognition) {
          try {
            this.recognition.start();
          } catch {}
        }
      };

      this.recognition.start();
    } catch (e) {
      console.warn("Could not start SpeechRecognition:", e);
    }
  }

  private processTextForMetrics(text: string) {
    if (!text || text.trim().length === 0) return;

    if (!this.speakingStartTime) {
      this.speakingStartTime = Date.now();
    }

    const lower = text.toLowerCase();
    const words = lower.match(/\b[a-z']+\b/g) || [];
    this.totalWordCount += words.length;

    // Check single-word & multi-word fillers
    COMMON_FILLER_WORDS.forEach((filler) => {
      const regex = new RegExp(`\\b${filler}\\b`, "gi");
      const matches = lower.match(regex);
      if (matches) {
        matches.forEach((m) => {
          this.detectedFillers.push(m.toLowerCase());
          if (this.callbacks.onFillerWordDetected) {
            this.callbacks.onFillerWordDetected(
              m.toLowerCase(),
              this.detectedFillers.length,
              this.detectedFillers
            );
          }
        });
      }
    });

    // Calculate WPM
    const elapsedMinutes = Math.max(0.1, (Date.now() - this.speakingStartTime) / 60000);
    const wpm = Math.round(this.totalWordCount / elapsedMinutes);

    if (this.callbacks.onWpmUpdate) {
      this.callbacks.onWpmUpdate(wpm, this.totalWordCount);
    }
  }

  public appendManualText(text: string) {
    this.fullTranscript += " " + text;
    this.processTextForMetrics(text);
    if (this.callbacks.onTranscriptUpdate) {
      this.callbacks.onTranscriptUpdate(this.fullTranscript.trim(), text.trim());
    }
  }

  public getFullTranscript() {
    return this.fullTranscript.trim();
  }

  public getFillerWords() {
    return {
      count: this.detectedFillers.length,
      list: this.detectedFillers,
    };
  }

  public getTotalWords() {
    return this.totalWordCount;
  }
}

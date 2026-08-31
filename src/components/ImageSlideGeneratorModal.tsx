import React, { useState } from "react";
import { Image as ImageIcon, Sparkles, Download, X, RefreshCw, Check } from "lucide-react";

interface ImageSlideGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTopic?: string;
  onUseSlideImage?: (imageUrl: string) => void;
}

export const ImageSlideGeneratorModal: React.FC<ImageSlideGeneratorModalProps> = ({
  isOpen,
  onClose,
  initialTopic = "",
  onUseSlideImage,
}) => {
  const [prompt, setPrompt] = useState(
    initialTopic ? `Professional presentation slide graphic illustrating ${initialTopic}` : "A modern minimal presentation slide for AI and Automation"
  );
  const [imageSize, setImageSize] = useState<"1K" | "2K" | "4K">("1K");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    setError(null);

    try {
      const res = await fetch("/api/coach/generate-slide-visual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          imageSize,
          aspectRatio: "16:9",
        }),
      });

      const data = await res.json();
      if (data.imageUrl) {
        setGeneratedImageUrl(data.imageUrl);
      } else {
        throw new Error(data.error || "Failed to generate image");
      }
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Failed to generate visual slide. Ensure Gemini API key is configured.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 text-slate-100">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <span>AI Slide & Visual Aid Generator</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  gemini-3.1-flash-image
                </span>
              </h3>
              <p className="text-xs text-slate-400">Generate high-resolution visual slide graphics for rehearsals</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {/* Prompt input */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Slide Concept / Visual Prompt
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={3}
              placeholder="e.g. Modern minimalist chart showing global cloud computing adoption and security pillars"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Image Size Selector (1K, 2K, 4K affordance) */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Resolution / Image Size Quality
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["1K", "2K", "4K"] as const).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setImageSize(size)}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
                    imageSize === size
                      ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/50 shadow-sm"
                      : "bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-slate-200"
                  }`}
                >
                  <span>{size} Quality</span>
                  {imageSize === size && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs">
              {error}
            </div>
          )}

          {/* Generated preview */}
          {generatedImageUrl && (
            <div className="relative rounded-2xl overflow-hidden border border-slate-700 aspect-video bg-slate-950">
              <img
                src={generatedImageUrl}
                alt="Generated slide"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-3 right-3 flex items-center space-x-2">
                <a
                  href={generatedImageUrl}
                  download="ai-slide-graphic.png"
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 text-slate-200 hover:text-white text-xs font-semibold backdrop-blur-md border border-slate-700"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download {imageSize}</span>
                </a>
                {onUseSlideImage && (
                  <button
                    onClick={() => {
                      onUseSlideImage(generatedImageUrl);
                      onClose();
                    }}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-bold"
                  >
                    <span>Use in Presentation</span>
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="pt-2 flex items-center justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300"
            >
              Cancel
            </button>
            <button
              id="generate-slide-btn"
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className="flex items-center space-x-2 px-6 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 text-xs font-bold disabled:opacity-40 transition-all hover:scale-105"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Generating {imageSize} Slide...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generate {imageSize} Slide Graphic</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

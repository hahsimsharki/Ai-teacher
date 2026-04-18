import { useState } from "react";
import { GoogleGenAI } from "@google/genai";
import { Image as ImageIcon, Loader2, Sparkles, Download } from "lucide-react";
import { cn } from "../lib/utils";
import { getApiKey } from "../lib/api-key";

export default function ImageGenerator({ onAuthError }: { onAuthError?: () => void }) {
  const [prompt, setPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "16:9" | "9:16">("1:1");

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsLoading(true);
    setError("");
    
    try {
      const apiKey = getApiKey();
      const ai = new GoogleGenAI({ apiKey });
      
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-image-preview',
        contents: {
          parts: [
            { text: prompt },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio,
            imageSize: "1K"
          },
        },
      });

      const parts = response.candidates?.[0]?.content?.parts || [];
      const newImages: string[] = [];
      
      for (const part of parts) {
        if (part.inlineData) {
          const base64EncodeString = part.inlineData.data;
          const imageUrl = `data:image/jpeg;base64,${base64EncodeString}`;
          newImages.push(imageUrl);
        }
      }

      if (newImages.length > 0) {
        setGeneratedImages(prev => [...newImages, ...prev]);
        setPrompt("");
      } else {
        setError("Failed to generate image. Please try a different prompt.");
      }
      
    } catch (err: any) {
      console.error(err);
      
      const isAuthError = err?.message?.includes("403") || err?.message?.includes("PERMISSION_DENIED") || err?.message?.includes("entity was not found");
      if (isAuthError && onAuthError) {
        onAuthError();
      }
      
      setError(err?.message || "An error occurred while generating the image.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950">
      <header className="h-16 border-b border-white/5 flex items-center px-6 shrink-0 bg-zinc-900/50 backdrop-blur-md sticky top-0 z-10">
        <h2 className="text-lg font-medium flex items-center">
          <ImageIcon className="w-5 h-5 mr-2 text-indigo-400" />
          Image Generation
        </h2>
      </header>

      <div className="flex-1 overflow-y-auto p-6 flex items-start justify-center">
        <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Controls */}
          <div className="lg:col-span-1 space-y-6 bg-zinc-900 rounded-2xl p-6 ring-1 ring-white/5">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Prompt</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A futuristic classroom on mars, hyperrealistic, 4k..."
                className="w-full bg-zinc-800 border border-zinc-700/50 rounded-xl px-4 py-3 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none h-32"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Aspect Ratio</label>
              <div className="grid grid-cols-3 gap-2">
                {["1:1", "16:9", "9:16"].map((ratio) => (
                  <button
                    key={ratio}
                    onClick={() => setAspectRatio(ratio as any)}
                    className={cn(
                      "py-2 px-3 rounded-lg text-sm font-medium transition-colors",
                      aspectRatio === ratio
                        ? "bg-indigo-600 outline outline-1 outline-indigo-500 text-white"
                        : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200"
                    )}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="p-4 rounded-xl bg-red-500/10 text-red-400 text-sm ring-1 ring-red-500/20">
                {error}
              </div>
            )}

            <button
              onClick={handleGenerate}
              disabled={isLoading || !prompt.trim()}
              className="w-full bg-white text-zinc-900 hover:bg-zinc-200 py-3 px-4 rounded-xl font-semibold flex items-center justify-center space-x-2 disabled:opacity-50 disabled:hover:bg-white transition-colors"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Generate Image</span>
                </>
              )}
            </button>
          </div>

          {/* Results */}
          <div className="lg:col-span-2 space-y-6">
            {generatedImages.length === 0 && !isLoading && (
              <div className="h-64 flex flex-col items-center justify-center text-zinc-500 bg-zinc-900/50 rounded-2xl ring-1 ring-white/5 border border-dashed border-zinc-700">
                <ImageIcon className="w-12 h-12 mb-4 opacity-50" />
                <p>Generated images will appear here</p>
              </div>
            )}

            {isLoading && generatedImages.length === 0 && (
              <div className="h-64 flex flex-col items-center justify-center text-zinc-400 bg-zinc-900/50 rounded-2xl ring-1 ring-white/5">
                <Loader2 className="w-8 h-8 animate-spin mb-4 text-indigo-500" />
                <p>Painting pixels...</p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {generatedImages.map((img, idx) => (
                <div key={idx} className="relative group rounded-xl overflow-hidden bg-zinc-900 ring-1 ring-white/10 aspect-square">
                  <img src={img} alt="Generated" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <a 
                      href={img}
                      download={`generated-${idx}.jpg`}
                      className="p-3 bg-white text-black rounded-full hover:scale-110 transition-transform"
                    >
                      <Download className="w-5 h-5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}

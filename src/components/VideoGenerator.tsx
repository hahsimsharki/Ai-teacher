import { useState } from "react";
import { GoogleGenAI } from "@google/genai";
import { Video, Loader2, Sparkles, AlertTriangle } from "lucide-react";
import { cn } from "../lib/utils";
import { getApiKey } from "../lib/api-key";

export default function VideoGenerator({ onAuthError }: { onAuthError?: () => void }) {
  const [prompt, setPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [error, setError] = useState("");
  const [generatedVideos, setGeneratedVideos] = useState<string[]>([]);
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16">("16:9");

  const pollMessages = [
    "Warming up the AI engine...",
    "Drafting the scene...",
    "Painting the frames...",
    "Adding motion and physics...",
    "Refining the details...",
    "Almost there, rendering final video...",
    "This can take a few minutes, thanks for waiting..."
  ];

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsLoading(true);
    setError("");
    setLoadingMessage(pollMessages[0]);
    
    try {
      const apiKey = getApiKey();
      const ai = new GoogleGenAI({ apiKey });
      
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-lite-generate-preview',
        prompt: prompt,
        config: {
          numberOfVideos: 1,
          resolution: '1080p',
          aspectRatio: aspectRatio
        }
      });

      let msgIndex = 0;
      
      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({operation: operation});
        
        msgIndex = (msgIndex + 1) % pollMessages.length;
        setLoadingMessage(pollMessages[msgIndex]);
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      
      if (downloadLink) {
        const apiKeyForFetch = getApiKey();
        const response = await fetch(downloadLink, {
          method: 'GET',
          headers: {
            'x-goog-api-key': apiKeyForFetch,
          },
        });
        
        if (response.ok) {
          const blob = await response.blob();
          const videoUrl = URL.createObjectURL(blob);
          setGeneratedVideos(prev => [videoUrl, ...prev]);
          setPrompt("");
        } else {
          const isAuthError = response.status === 403 || response.status === 404;
          if (isAuthError && onAuthError) {
             onAuthError();
          }
          setError("Generated video was found but failed to download.");
        }
      } else {
        setError("Failed to generate video or missing API Key.");
      }
      
    } catch (err: any) {
      console.error(err);
      const isAuthError = err?.message?.includes("403") || err?.message?.includes("PERMISSION_DENIED") || err?.message?.includes("entity was not found");
      if (isAuthError && onAuthError) {
        onAuthError();
      }
      setError(err?.message || "An error occurred while generating the video. Ensure your API key is configured with billing enabled.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950">
      <header className="h-16 border-b border-white/5 flex items-center px-6 shrink-0 bg-zinc-900/50 backdrop-blur-md sticky top-0 z-10">
        <h2 className="text-lg font-medium flex items-center">
          <Video className="w-5 h-5 mr-2 text-indigo-400" />
          Video Generation (Veo)
        </h2>
      </header>

      <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center">
        <div className="max-w-3xl w-full space-y-8">
          
          <div className="bg-indigo-500/10 border border-indigo-500/20 p-4 rounded-xl flex items-start space-x-3 text-indigo-200 text-sm">
            <AlertTriangle className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
            <p>
              Video generation requires a paid Google Cloud project API key.
              Generation takes a few minutes, please be patient.
            </p>
          </div>

          <div className="bg-zinc-900 rounded-2xl p-6 ring-1 ring-white/5 space-y-6">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Detailed Prompt</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A cinematic drone shot over a glowing futuristic city at night..."
                className="w-full bg-zinc-800 border border-zinc-700/50 rounded-xl px-4 py-3 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none h-32"
                disabled={isLoading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Aspect Ratio</label>
              <div className="flex space-x-2">
                {["16:9", "9:16"].map((ratio) => (
                  <button
                    key={ratio}
                    onClick={() => setAspectRatio(ratio as any)}
                    disabled={isLoading}
                    className={cn(
                      "py-2 px-4 rounded-lg text-sm font-medium transition-colors",
                      aspectRatio === ratio
                        ? "bg-indigo-600 outline outline-1 outline-indigo-500 text-white"
                        : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200 disabled:opacity-50"
                    )}
                  >
                    {ratio === "16:9" ? "16:9 Landscape" : "9:16 Portrait"}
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
                <div className="flex items-center">
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  <span>{loadingMessage}</span>
                </div>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Generate Video</span>
                </>
              )}
            </button>
          </div>

          <div className="space-y-6">
            <h3 className="text-xl font-semibold">Your Videos</h3>
            
            {generatedVideos.length === 0 && !isLoading && (
              <div className="h-48 flex flex-col items-center justify-center text-zinc-500 bg-zinc-900/30 rounded-2xl border border-dashed border-zinc-800">
                <Video className="w-10 h-10 mb-3 opacity-30" />
                <p>Videos will appear here after rendering</p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-6">
              {generatedVideos.map((vid, idx) => (
                <div key={idx} className="bg-zinc-900 p-4 rounded-2xl ring-1 ring-white/5">
                  <video 
                    src={vid} 
                    controls 
                    className="w-full rounded-xl bg-black"
                    autoPlay
                    loop
                  />
                </div>
              ))}
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}

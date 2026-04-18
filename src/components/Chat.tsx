import { useState, useRef, useEffect } from "react";
import { GoogleGenAI } from "@google/genai";
import ReactMarkdown from "react-markdown";
import { Send, Loader2, Bot, User, Globe, AlertTriangle } from "lucide-react";
import { cn } from "../lib/utils";
import { getApiKey } from "../lib/api-key";

type ChatMessage = {
  role: "user" | "model";
  text: string;
};

export default function Chat({ onAuthError }: { onAuthError?: () => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([{
    role: "model",
    text: "Hello! I am your AI Teacher. I speak English, Arabic, and many other languages. You can ask me anything, or paste a URL (like a video link or article) and I'll learn from it to teach you! 📚✨\\n\\nمرحباً! أنا معلمك الذكي. أتحدث الإنجليزية والعربية والعديد من اللغات. يمكنك سؤالي عن أي شيء، أو لصق رابط وسأقوم بالتعلم منه لتدريسك!"
  }]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [globalError, setGlobalError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userText = input.trim();
    setInput("");
    setGlobalError("");
    setMessages(prev => [...prev, { role: "user", text: userText }]);
    setIsLoading(true);

    try {
      const apiKey = getApiKey();
      const ai = new GoogleGenAI({ apiKey });
      
      const contents = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));
      contents.push({ role: "user", parts: [{ text: userText }] });

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: contents,
        config: {
          systemInstruction: "You are a professional, friendly, and highly capable AI teacher. You are fluent in Arabic, English, and all other languages. Your goal is to educate the user. Use clear markdown formatting.",
          tools: [{ googleSearch: {} }],
        }
      });

      const text = response.text || "I'm sorry, I couldn't generate a response.";
      setMessages(prev => [...prev, { role: "model", text }]);

    } catch (error: any) {
      console.error(error);
      const isAuthError = error?.message?.includes("403") || error?.message?.includes("PERMISSION_DENIED") || error?.message?.includes("entity was not found");
      
      if (isAuthError) {
        setGlobalError("Access Denied: Your API Key lacks permissions or billing. Please click here to select a new one.");
        if (onAuthError) onAuthError();
      } else {
        setMessages(prev => [...prev, { role: "model", text: "Oops! Something went wrong. " + (error?.message || "Please try again.") }]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full relative">
      {/* Header */}
      <header className="h-16 border-b border-white/5 flex items-center px-6 shrink-0 bg-zinc-900/50 backdrop-blur-md sticky top-0 z-10 justify-between">
        <h2 className="text-lg font-medium flex items-center">
          <Globe className="w-5 h-5 mr-2 text-indigo-400" />
          Chat & Learn
        </h2>
      </header>

      {globalError && (
        <div className="px-6 py-3 bg-red-500/10 border-b border-red-500/20 text-red-400 text-sm flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4" />
            <span>{globalError}</span>
          </div>
          <button 
            onClick={() => onAuthError && onAuthError()} 
            className="px-3 py-1 bg-red-500/20 hover:bg-red-500/30 rounded text-red-300 transition-colors"
          >
            Fix Key
          </button>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {messages.map((msg, i) => (
          <div key={i} className={cn("flex space-x-4 max-w-4xl mx-auto", msg.role === "user" ? "justify-end" : "justify-start")}>
            {msg.role === "model" && (
              <div className="w-10 h-10 rounded-full bg-indigo-600/20 ring-1 ring-indigo-500/30 flex items-center justify-center shrink-0">
                <Bot className="w-6 h-6 text-indigo-400" />
              </div>
            )}
            
            <div className={cn(
               "px-5 py-4 rounded-2xl max-w-[85%] text-[15px] leading-relaxed shadow-sm",
               msg.role === "user" 
                 ? "bg-indigo-600 text-white rounded-br-sm" 
                 : "bg-zinc-800/80 text-zinc-200 rounded-bl-sm ring-1 ring-white/5"
            )}>
              <div className={cn("prose prose-sm max-w-none text-current", msg.role === "user" ? "prose-user" : "")} dir="auto">
                <ReactMarkdown>{msg.text}</ReactMarkdown>
              </div>
            </div>

            {msg.role === "user" && (
              <div className="w-10 h-10 rounded-full bg-zinc-800 ring-1 ring-white/10 flex items-center justify-center shrink-0">
                <User className="w-6 h-6 text-zinc-400" />
              </div>
            )}
          </div>
        ))}
        
        {isLoading && (
          <div className="flex space-x-4 max-w-4xl mx-auto justify-start">
            <div className="w-10 h-10 rounded-full bg-indigo-600/20 ring-1 ring-indigo-500/30 flex items-center justify-center shrink-0">
              <Bot className="w-6 h-6 text-indigo-400" />
            </div>
            <div className="px-5 py-4 rounded-2xl bg-zinc-800/80 rounded-bl-sm flex items-center space-x-2">
              <Loader2 className="w-5 h-5 animate-spin text-indigo-400" />
              <span className="text-zinc-400 text-sm">Thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 sm:p-6 bg-zinc-950 shrink-0">
        <div className="max-w-4xl mx-auto relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask a question or paste a video URL..."
            className="w-full bg-zinc-900 border border-zinc-700/50 rounded-xl px-5 py-4 pr-16 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 resize-none min-h-[60px] max-h-32"
            rows={1}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute right-3 top-3 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        <p className="text-center text-xs text-zinc-600 mt-2">
          Gemini can make mistakes. Always verify important info.
        </p>
      </div>
    </div>
  );
}

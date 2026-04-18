/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from "react";
import Chat from "./components/Chat";
import ImageGenerator from "./components/ImageGenerator";
import VideoGenerator from "./components/VideoGenerator";
import Sidebar from "./components/Sidebar";

declare global {
  interface Window {
    aistudio?: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<"chat" | "image" | "video">("chat");
  const [hasApiKey, setHasApiKey] = useState<boolean>(true); // Default true until checked
  const [checkingKey, setCheckingKey] = useState(true);

  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio?.hasSelectedApiKey) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setHasApiKey(hasKey);
      }
      setCheckingKey(false);
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    if (window.aistudio?.openSelectKey) {
      await window.aistudio.openSelectKey();
      // Assume success as per instructions
      setHasApiKey(true);
    }
  };

  const resetApiKey = () => {
    setHasApiKey(false);
  };

  const renderContent = () => {
    if (activeTab === "chat") {
      return <Chat onAuthError={resetApiKey} />;
    }

    if (checkingKey) {
      return <div className="h-full w-full flex items-center justify-center bg-zinc-950 text-white">Loading...</div>;
    }

    if (!hasApiKey) {
      return (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950 text-white p-6 text-center z-20">
          <div className="w-16 h-16 bg-indigo-600/20 rounded-2xl flex items-center justify-center mb-6 ring-1 ring-indigo-500/30">
            <svg className="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold mb-4 font-sans tracking-tight">API Key Required</h1>
          <p className="text-zinc-400 mb-8 max-w-md">
            To use high-quality image and video generation, you must select your Google Cloud API key. 
            Ensure your key belongs to a project with billing enabled.
          </p>
          <button 
            onClick={handleSelectKey}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-lg font-medium transition-colors ring-1 ring-inset ring-indigo-500/20"
          >
            Select Paid API Key
          </button>
          <p className="mt-6 text-sm text-zinc-500">
            Need a key? Visit <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline">Billing Docs</a>
          </p>
        </div>
      );
    }

    if (activeTab === "image") return <ImageGenerator onAuthError={resetApiKey} />;
    if (activeTab === "video") return <VideoGenerator onAuthError={resetApiKey} />;
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-zinc-950 text-white font-sans overflow-hidden">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 overflow-hidden relative pb-16 md:pb-0">
        {renderContent()}
      </main>
      
      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 h-16 bg-zinc-900 border-t border-white/5 flex items-center justify-around px-2 z-50">
        {[
          { id: "chat", label: "Chat" },
          { id: "image", label: "Images" },
          { id: "video", label: "Videos" },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id as "chat" | "image" | "video")}
            className={`flex-1 flex flex-col items-center justify-center space-y-1 h-full \${
              activeTab === item.id ? "text-indigo-400" : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            {item.id === "chat" && <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>}
            {item.id === "image" && <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
            {item.id === "video" && <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} /></svg>}
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

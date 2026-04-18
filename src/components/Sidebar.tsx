import { MessageSquare, Image as ImageIcon, Video, GraduationCap } from "lucide-react";
import { cn } from "../lib/utils";

interface SidebarProps {
  activeTab: "chat" | "image" | "video";
  setActiveTab: (tab: "chat" | "image" | "video") => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const navItems = [
    { id: "chat", label: "Chat & Learn", icon: MessageSquare },
    { id: "image", label: "Image Gen", icon: ImageIcon },
    { id: "video", label: "Video Gen", icon: Video },
  ] as const;

  return (
    <aside className="w-64 bg-zinc-900 border-r border-white/5 flex flex-col hidden md:flex shrink-0">
      <div className="p-6 flex items-center space-x-3">
        <div className="bg-indigo-600/20 p-2 rounded-xl ring-1 ring-indigo-500/30">
          <GraduationCap className="w-6 h-6 text-indigo-400" />
        </div>
        <h1 className="font-bold text-lg tracking-tight">AI Teacher</h1>
      </div>
      
      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200",
              activeTab === item.id 
                ? "bg-indigo-600/10 text-indigo-400 ring-1 ring-indigo-500/20" 
                : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
            )}
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      
      <div className="p-4 border-t border-white/5 text-xs text-zinc-500 text-center">
        Powered by Google Gemini
      </div>
    </aside>
  );
}

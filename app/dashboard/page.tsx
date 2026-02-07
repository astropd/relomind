"use client";

import { AGENTS } from "@/lib/agents";
import ChatInterface from "@/components/chat/ChatInterface";
import { USER_STATE } from "@/lib/data/japan"; // Fallback static data
import { useUser } from "@/lib/context/UserContext";
import UserOnboarding from "@/components/dashboard/UserOnboarding";
import { Trash2 } from "lucide-react";
import BriefingCard from "@/components/dashboard/BriefingCard";
import ProgressRings from "@/components/dashboard/ProgressRings";

export default function DashboardPage() {
  const { user } = useUser();

  const handleReset = () => {
    if (confirm("SYSTEM WARNING: This will wipe your local identity and neural link history. Are you sure you want to re-initialize?")) {
        localStorage.removeItem("nomados_user_profile");
        localStorage.removeItem("nomados_chat_history");
        window.location.reload();
    }
  };

  return (
    <div className="space-y-8">
      <UserOnboarding />

      <BriefingCard />

      <header className="flex items-center justify-between">
        <div>
            <h1 className="text-4xl font-serif text-white mb-2">Welcome back, {user.name}.</h1>
            <p className="text-neutral-400">Target Protocol: <span className="text-cyan-400">{user.destination}</span> (Status: {USER_STATE.currentStage})</p>
        </div>
        <button 
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all text-sm"
        >
            <Trash2 size={16} />
            Reset Identity
        </button>
      </header>

      <ProgressRings />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
        {/* Chat Interface - Main Focus */}
        <div className="lg:col-span-2 h-full">
            <ChatInterface />
        </div>

        {/* System Status / Quick Actions */}
        <div className="space-y-6 h-full flex flex-col">
            <div className="glass-panel p-6 rounded-2xl flex-1">
            <h3 className="text-lg font-medium mb-4 text-white">Mission Status</h3>
            <div className="space-y-4">
                <div className="p-3 rounded-xl bg-violet-500/10 border border-violet-500/20">
                    <div className="text-xs text-violet-400 uppercase tracking-wider mb-1">Visa Status</div>
                    <div className="text-xl font-serif text-white">{USER_STATE.visaStatus}</div>
                </div>
                
                 <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
                    <div className="text-xs text-cyan-400 uppercase tracking-wider mb-1">Housing Target</div>
                    <div className="text-xl font-serif text-white">{USER_STATE.housingStatus}</div>
                </div>

                <div className="space-y-2 pt-2">
                    <button className="w-full text-left p-3 rounded-xl hover:bg-white/5 text-sm text-neutral-300 transition-colors border border-transparent hover:border-white/10">
                    + Upload CoE Document
                    </button>
                    <button className="w-full text-left p-3 rounded-xl hover:bg-white/5 text-sm text-neutral-300 transition-colors border border-transparent hover:border-white/10">
                    + Search Tokyo Listings
                    </button>
                </div>
            </div>
            </div>

            <div className="glass-panel p-6 rounded-2xl flex-1 overflow-y-auto">
                <h3 className="text-lg font-medium mb-4 text-white">Active Protocols</h3>
                <div className="space-y-3">
                   {USER_STATE.checklist.filter(t => !t.completed).map((task) => (
                        <div key={task.id} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5">
                            <div className="w-6 h-6 rounded-full border border-neutral-600 flex items-center justify-center flex-shrink-0">
                                <div className="w-0 h-0 bg-transparent rounded-full" />
                            </div>
                            <div>
                                <div className="text-sm font-medium text-white">{task.task}</div>
                                <div className="text-[10px] text-neutral-500 uppercase tracking-wider">{task.category}</div>
                            </div>
                        </div>
                   ))}
                   {USER_STATE.checklist.filter(t => t.completed).map((task) => (
                        <div key={task.id} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5 opacity-50">
                            <div className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center flex-shrink-0 text-emerald-500 text-xs">✓</div>
                            <div>
                                <div className="text-sm font-medium text-neutral-400 line-through">{task.task}</div>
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

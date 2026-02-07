"use client";

import { AGENTS, AgentType } from "@/lib/agents";
import { useParams } from "next/navigation";
import { Bot, Sparkles, Activity, Shield, Map } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AgentPage() {
  const params = useParams();
  const id = params.id as AgentType;
  const agent = AGENTS[id];

  if (!agent) {
    return (
      <div className="flex items-center justify-center h-full text-neutral-500">
        Agent not found.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Agent Header */}
      <div className="glass-panel p-8 rounded-2xl border border-white/10 relative overflow-hidden">
        <div 
            className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-white/10 to-transparent blur-3xl rounded-full -mr-20 -mt-20 pointer-events-none"
            style={{ background: `radial-gradient(circle, ${agent.color}20 0%, transparent 70%)` }}
        />
        
        <div className="relative z-10 flex items-start gap-6">
            <div 
                className="w-20 h-20 rounded-2xl flex items-center justify-center border border-white/10 shadow-2xl"
                style={{ backgroundColor: agent.color + '10', borderColor: agent.color + '40' }}
            >
                <Bot size={40} style={{ color: agent.color }} />
            </div>
            
            <div className="space-y-2">
                <div className="flex items-center gap-3">
                    <h1 className="text-3xl font-serif text-white">{agent.name}</h1>
                    <span className="px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider bg-white/5 border border-white/10 text-neutral-300">
                        {agent.role}
                    </span>
                </div>
                <p className="text-neutral-400 max-w-2xl text-lg leading-relaxed">
                    {agent.description}
                </p>
            </div>
        </div>
      </div>

      {/* Capabilities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {agent.capabilities.map((cap, idx) => (
            <div key={idx} className="glass-panel p-6 rounded-xl border border-white/5 hover:border-white/10 transition-colors group">
                <div className="mb-4 w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                    <Sparkles size={18} className="text-neutral-400 group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-lg font-medium text-white mb-2">{cap}</h3>
                <p className="text-sm text-neutral-500">
                    Active module ready for deployment.
                </p>
            </div>
        ))}
      </div>

      {/* Agent Workspace Placeholder */}
      <div className="glass-panel p-8 rounded-2xl border border-white/10 min-h-[300px] flex flex-col items-center justify-center text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center animate-pulse">
            <Activity size={24} className="text-neutral-600" />
        </div>
        <div>
            <h3 className="text-xl font-medium text-white mb-2">Agent Workspace</h3>
            <p className="text-neutral-500 max-w-md mx-auto">
                {agent.name} is currently analyzing global data streams. Connect via the central Neural Link to assign tasks.
            </p>
        </div>
      </div>
    </div>
  );
}

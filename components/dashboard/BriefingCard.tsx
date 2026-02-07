"use client";

import { useState, useEffect } from "react";
import { Sunrise, RefreshCw, AlertTriangle, Lightbulb, Clock, Zap } from "lucide-react";
import { AGENTS, AgentType } from "@/lib/agents";
import { useUser } from "@/lib/context/UserContext";

interface Priority {
  title: string;
  description: string;
  agent: AgentType;
  urgency: "high" | "medium" | "low";
  type: "deadline" | "risk" | "tip" | "action";
}

interface Briefing {
  greeting: string;
  priorities: Priority[];
  insight: string;
}

const typeIcons: Record<string, any> = {
  deadline: Clock,
  risk: AlertTriangle,
  tip: Lightbulb,
  action: Zap,
};

const urgencyColors: Record<string, string> = {
  high: "text-red-400 bg-red-400/10 border-red-400/20",
  medium: "text-amber-400 bg-amber-400/10 border-amber-400/20",
  low: "text-neutral-400 bg-neutral-400/10 border-neutral-400/20",
};

export default function BriefingCard() {
  const { user } = useUser();
  const [briefing, setBriefing] = useState<Briefing | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const fetchBriefing = async (force = false) => {
    // Check cache first
    const cacheKey = `nomados_briefing_${new Date().toISOString().split("T")[0]}`;
    if (!force) {
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        try {
          setBriefing(JSON.parse(cached));
          setIsLoading(false);
          return;
        } catch {}
      }
    }

    setIsLoading(true);
    setError(false);

    try {
      const response = await fetch("/api/briefing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.id,
          userProfile: user,
        }),
      });

      if (!response.ok) throw new Error("Failed to fetch briefing");

      const data = await response.json();
      setBriefing(data);
      sessionStorage.setItem(cacheKey, JSON.stringify(data));
    } catch {
      setError(true);
      // Use fallback
      setBriefing({
        greeting: `Good morning, ${user.name}.`,
        priorities: [
          { title: "Complete your relocation profile", description: "A complete profile helps all agents give better recommendations.", agent: "lifestyle", urgency: "high", type: "action" },
          { title: "Research visa requirements", description: "Check the latest Digital Nomad Visa requirements for Japan.", agent: "visa", urgency: "high", type: "action" },
          { title: "Explore housing options", description: "Start browsing apartments in your target neighborhoods.", agent: "housing", urgency: "medium", type: "tip" },
        ],
        insight: "Getting your visa and housing sorted early gives you the foundation for everything else.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user.isInitialized) {
      fetchBriefing();
    }
  }, [user.isInitialized]);

  if (!user.isInitialized) return null;

  // Skeleton loader
  if (isLoading) {
    return (
      <div className="glass-panel rounded-3xl p-6 border border-white/10 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-cyan-500/5 pointer-events-none" />
        <div className="relative z-10 space-y-4">
          <div className="h-8 w-64 bg-white/5 rounded-lg animate-pulse" />
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-white/[0.03] rounded-xl animate-pulse" style={{ animationDelay: `${i * 0.1}s` }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!briefing) return null;

  return (
    <div className="glass-panel rounded-3xl p-6 border border-white/10 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-cyan-500/5 pointer-events-none" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sunrise size={18} className="text-amber-400" />
              <span className="text-[10px] text-neutral-500 uppercase tracking-wider">{today}</span>
            </div>
            <h2 className="text-2xl font-serif text-white">{briefing.greeting}</h2>
          </div>
          <button
            onClick={() => fetchBriefing(true)}
            className="p-2 rounded-full hover:bg-white/5 text-neutral-500 hover:text-white transition-all"
            title="Refresh briefing"
          >
            <RefreshCw size={14} />
          </button>
        </div>

        {/* Priorities */}
        <div className="space-y-2 mb-4">
          {briefing.priorities.map((priority, idx) => {
            const agent = AGENTS[priority.agent] || AGENTS.orchestrator;
            const TypeIcon = typeIcons[priority.type] || Zap;

            return (
              <div
                key={idx}
                className="flex items-start gap-3 p-3 bg-white/[0.03] rounded-xl border border-white/5 hover:border-white/10 transition-all"
                style={{
                  animationDelay: `${idx * 0.1}s`,
                  transition: "all 0.4s cubic-bezier(0.23, 1, 0.32, 1)",
                }}
              >
                <div
                  className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                  style={{ backgroundColor: agent.color }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-medium text-white">{priority.title}</span>
                    <TypeIcon size={12} className="text-neutral-500" />
                  </div>
                  <p className="text-xs text-neutral-400">{priority.description}</p>
                  <span
                    className="text-[10px] uppercase tracking-wider mt-1 inline-block"
                    style={{ color: agent.color }}
                  >
                    {agent.name}
                  </span>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full border ${urgencyColors[priority.urgency]}`}>
                  {priority.urgency}
                </span>
              </div>
            );
          })}
        </div>

        {/* Insight */}
        {briefing.insight && (
          <div className="pt-3 border-t border-white/5">
            <p className="text-xs text-neutral-500 italic">{briefing.insight}</p>
          </div>
        )}
      </div>
    </div>
  );
}

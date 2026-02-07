"use client";

import { useEffect, useState } from "react";
import { AGENTS, AgentType } from "@/lib/agents";
import { useUser } from "@/lib/context/UserContext";

const SPECIALIST_AGENTS: AgentType[] = ["visa", "housing", "finance", "community", "connectivity", "lifestyle"];

const CIRCUMFERENCE = 2 * Math.PI * 42; // radius = 42

function ProgressRing({
  agent,
  progress,
  delay,
}: {
  agent: (typeof AGENTS)[AgentType];
  progress: number;
  delay: number;
}) {
  const [animatedProgress, setAnimatedProgress] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedProgress(progress);
    }, delay);
    return () => clearTimeout(timer);
  }, [progress, delay]);

  const offset = CIRCUMFERENCE * (1 - animatedProgress);
  const percentage = Math.round(animatedProgress * 100);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        <svg width="100" height="100" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth="6"
          />
          {/* Progress circle */}
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke={agent.color}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={offset}
            transform="rotate(-90 50 50)"
            style={{
              transition: `stroke-dashoffset 1.5s cubic-bezier(0.23, 1, 0.32, 1)`,
              filter: `drop-shadow(0 0 6px ${agent.color}40)`,
            }}
          />
          {/* Center text */}
          <text
            x="50"
            y="50"
            textAnchor="middle"
            dominantBaseline="central"
            fill="white"
            fontFamily="'Instrument Serif', serif"
            fontSize="22"
          >
            {percentage}%
          </text>
        </svg>
      </div>
      <span className="text-[10px] uppercase tracking-wider text-neutral-500">
        {agent.name}
      </span>
    </div>
  );
}

export default function ProgressRings() {
  const { user } = useUser();

  const getProgress = (agentId: AgentType): number => {
    const agentTasks = user.tasks.filter((t) => t.agent === agentId);
    if (agentTasks.length === 0) return 0;

    const completed = agentTasks.filter((t) => t.status === "completed").length;
    return completed / agentTasks.length;
  };

  const totalTasks = user.tasks.length;
  const completedTasks = user.tasks.filter((t) => t.status === "completed").length;

  if (!user.isInitialized) return null;

  return (
    <div className="glass-panel rounded-3xl p-6 border border-white/10">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-serif text-white">Mission Progress</h2>
        <span className="text-[10px] text-neutral-500 uppercase tracking-wider">
          {completedTasks}/{totalTasks} tasks complete
        </span>
      </div>

      <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
        {SPECIALIST_AGENTS.map((agentId, idx) => (
          <ProgressRing
            key={agentId}
            agent={AGENTS[agentId]}
            progress={getProgress(agentId)}
            delay={idx * 100}
          />
        ))}
      </div>
    </div>
  );
}

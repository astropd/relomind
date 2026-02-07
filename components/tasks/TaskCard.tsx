"use client";

import { CheckCircle2, Circle, Trash2 } from "lucide-react";
import { AGENTS } from "@/lib/agents";
import { Task } from "@/lib/context/UserContext";

interface TaskCardProps {
  task: Task;
  onToggle: (taskId: string) => void;
  onDelete: (taskId: string) => void;
}

export default function TaskCard({ task, onToggle, onDelete }: TaskCardProps) {
  const agent = AGENTS[task.agent];
  const isCompleted = task.status === "completed";

  return (
    <div
      className={`group p-4 rounded-xl border transition-all duration-300 ${
        isCompleted
          ? "bg-white/[0.02] border-white/5 opacity-60"
          : "bg-white/[0.03] border-white/5 hover:border-white/10 hover:-translate-y-0.5"
      }`}
      style={{ transition: "all 0.4s cubic-bezier(0.23, 1, 0.32, 1)" }}
    >
      <div className="flex items-start gap-3">
        <button
          onClick={() => onToggle(task.id)}
          className="mt-0.5 flex-shrink-0 transition-colors"
        >
          {isCompleted ? (
            <CheckCircle2 size={18} className="text-emerald-400" />
          ) : (
            <Circle size={18} className="text-neutral-600 hover:text-violet-400 transition-colors" />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <div
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: agent.color }}
            />
            <span
              className="text-[10px] uppercase tracking-wider"
              style={{ color: agent.color }}
            >
              {agent.name}
            </span>
          </div>
          <div
            className={`text-sm font-medium ${
              isCompleted ? "text-neutral-500 line-through" : "text-white"
            }`}
          >
            {task.title}
          </div>
          {task.description && (
            <div className="text-xs text-neutral-500 mt-1 line-clamp-2">
              {task.description}
            </div>
          )}
          <div className="text-[10px] text-neutral-600 mt-2">
            {new Date(task.created_at).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
          </div>
        </div>

        <button
          onClick={() => onDelete(task.id)}
          className="opacity-0 group-hover:opacity-100 text-neutral-600 hover:text-red-400 transition-all flex-shrink-0"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}

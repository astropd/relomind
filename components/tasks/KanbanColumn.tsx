"use client";

import { Task } from "@/lib/context/UserContext";
import TaskCard from "./TaskCard";

interface KanbanColumnProps {
  title: string;
  tasks: Task[];
  color: string;
  onToggle: (taskId: string) => void;
  onDelete: (taskId: string) => void;
}

export default function KanbanColumn({ title, tasks, color, onToggle, onDelete }: KanbanColumnProps) {
  return (
    <div className="glass-panel rounded-2xl p-4 flex flex-col min-h-0">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-serif text-lg text-white">{title}</h3>
        <span
          className="text-[10px] px-2 py-0.5 rounded-full font-medium"
          style={{
            backgroundColor: `${color}20`,
            color: color,
          }}
        >
          {tasks.length}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin">
        {tasks.length === 0 ? (
          <div className="text-center py-8 text-neutral-600 text-xs">
            No tasks
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggle={onToggle}
              onDelete={onDelete}
            />
          ))
        )}
      </div>
    </div>
  );
}

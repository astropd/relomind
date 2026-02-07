"use client";

import { useState } from "react";
import { useUser } from "@/lib/context/UserContext";
import { AGENTS, AgentType } from "@/lib/agents";
import KanbanColumn from "@/components/tasks/KanbanColumn";
import { Plus, X, ArrowRight } from "lucide-react";

export default function TasksPage() {
  const { user, addTask, updateTaskStatus, deleteTask } = useUser();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    agent: "orchestrator" as AgentType,
    priority: "upcoming" as "urgent" | "this_week" | "upcoming",
  });

  const urgent = user.tasks.filter((t) => t.priority === "urgent" && t.status === "pending");
  const thisWeek = user.tasks.filter((t) => t.priority === "this_week" && t.status === "pending");
  const upcoming = user.tasks.filter((t) => t.priority === "upcoming" && t.status === "pending");
  const completed = user.tasks.filter((t) => t.status === "completed");

  const handleToggle = (taskId: string) => {
    const task = user.tasks.find((t) => t.id === taskId);
    if (task) {
      updateTaskStatus(taskId, task.status === "completed" ? "pending" : "completed");
    }
  };

  const handleAdd = () => {
    if (!newTask.title.trim()) return;
    addTask({
      title: newTask.title,
      description: newTask.description,
      agent: newTask.agent,
      priority: newTask.priority,
      status: "pending",
    });
    setNewTask({ title: "", description: "", agent: "orchestrator", priority: "upcoming" });
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-serif text-white mb-2">Task Board</h1>
          <p className="text-neutral-400">
            <span className="text-violet-400">{user.tasks.filter((t) => t.status === "pending").length}</span> active tasks across all agents
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-white text-black text-sm font-medium hover:scale-105 transition-transform"
          style={{ transition: "all 0.4s cubic-bezier(0.23, 1, 0.32, 1)" }}
        >
          {showAddForm ? <X size={16} /> : <Plus size={16} />}
          {showAddForm ? "Cancel" : "Add Task"}
        </button>
      </header>

      {/* Add Task Form */}
      {showAddForm && (
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] text-neutral-500 uppercase tracking-wider">Title</label>
              <input
                type="text"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                placeholder="What needs to be done?"
                className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-violet-500/50 outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-neutral-500 uppercase tracking-wider">Description</label>
              <input
                type="text"
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                placeholder="Optional details..."
                className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-violet-500/50 outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] text-neutral-500 uppercase tracking-wider">Agent</label>
              <select
                value={newTask.agent}
                onChange={(e) => setNewTask({ ...newTask, agent: e.target.value as AgentType })}
                className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-violet-500/50 outline-none"
              >
                {Object.values(AGENTS).map((agent) => (
                  <option key={agent.id} value={agent.id} className="bg-neutral-900">
                    {agent.name} — {agent.role}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-neutral-500 uppercase tracking-wider">Priority</label>
              <select
                value={newTask.priority}
                onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as any })}
                className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-violet-500/50 outline-none"
              >
                <option value="urgent" className="bg-neutral-900">Urgent</option>
                <option value="this_week" className="bg-neutral-900">This Week</option>
                <option value="upcoming" className="bg-neutral-900">Upcoming</option>
              </select>
            </div>
          </div>
          <button
            onClick={handleAdd}
            disabled={!newTask.title.trim()}
            className="w-full flex items-center justify-center gap-2 bg-white text-black py-2.5 rounded-lg text-sm font-medium hover:bg-neutral-200 transition-colors disabled:opacity-50"
          >
            Create Task
            <ArrowRight size={14} />
          </button>
        </div>
      )}

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 flex-1 min-h-0">
        <KanbanColumn title="Urgent" tasks={urgent} color="#EF4444" onToggle={handleToggle} onDelete={deleteTask} />
        <KanbanColumn title="This Week" tasks={thisWeek} color="#F59E0B" onToggle={handleToggle} onDelete={deleteTask} />
        <KanbanColumn title="Upcoming" tasks={upcoming} color="#3B82F6" onToggle={handleToggle} onDelete={deleteTask} />
        <KanbanColumn title="Completed" tasks={completed} color="#10B981" onToggle={handleToggle} onDelete={deleteTask} />
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { Shield, Home, Wallet, Users, Wifi, Compass, User, ListTodo, Brain } from "lucide-react";
import { AGENTS, AgentType } from "@/lib/agents";
import { useUser } from "@/lib/context/UserContext";
import MemoryNode, { MemoryItem } from "./MemoryNode";

interface MemoryCategory {
  id: string;
  label: string;
  agentId: AgentType;
  icon: any;
  color: string;
}

const MEMORY_CATEGORIES: MemoryCategory[] = [
  { id: "profile", label: "Profile", agentId: "orchestrator", icon: User, color: "#8B5CF6" },
  { id: "visa", label: "Visa & Legal", agentId: "visa", icon: Shield, color: AGENTS.visa.color },
  { id: "housing", label: "Housing", agentId: "housing", icon: Home, color: AGENTS.housing.color },
  { id: "finance", label: "Finance", agentId: "finance", icon: Wallet, color: AGENTS.finance.color },
  { id: "community", label: "Community", agentId: "community", icon: Users, color: AGENTS.community.color },
  { id: "connectivity", label: "Connectivity", agentId: "connectivity", icon: Wifi, color: AGENTS.connectivity.color },
  { id: "lifestyle", label: "Lifestyle", agentId: "lifestyle", icon: Compass, color: AGENTS.lifestyle.color },
  { id: "tasks", label: "Tasks", agentId: "orchestrator", icon: ListTodo, color: "#ffffff" },
];

interface MemoryTreeProps {
  searchQuery: string;
}

export default function MemoryTree({ searchQuery }: MemoryTreeProps) {
  const { user } = useUser();
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(["profile"]));
  const [memuMemories, setMemuMemories] = useState<Record<string, MemoryItem[]>>({});
  const [isLoading, setIsLoading] = useState(true);

  // Fetch memories from memU for each category
  useEffect(() => {
    const fetchAllMemories = async () => {
      setIsLoading(true);
      const results: Record<string, MemoryItem[]> = {};

      const fetchPromises = MEMORY_CATEGORIES
        .filter((cat) => cat.id !== "profile" && cat.id !== "tasks")
        .map(async (cat) => {
          try {
            const response = await fetch("/api/memu/retrieve", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                query: `What do you know about ${cat.label} for this user?`,
                user_id: user.id,
                agent_id: cat.agentId,
              }),
            });

            if (response.ok) {
              const data = await response.json();
              const items = data.items || data.memories || [];
              results[cat.id] = items.map((item: any, idx: number) => ({
                id: `memu_${cat.id}_${idx}`,
                content: item.content || item.text || (typeof item === "string" ? item : JSON.stringify(item)),
                timestamp: item.timestamp || item.created_at,
                source: "memu" as const,
              }));
            }
          } catch {
            results[cat.id] = [];
          }
        });

      await Promise.allSettled(fetchPromises);
      setMemuMemories(results);
      setIsLoading(false);
    };

    fetchAllMemories();
  }, [user.id]);

  // Build profile items from local context
  const getProfileItems = (): MemoryItem[] => {
    const items: MemoryItem[] = [];
    if (user.name) items.push({ id: "profile_name", content: `Name: ${user.name}`, source: "local" });
    if (user.profession) items.push({ id: "profile_profession", content: `Profession: ${user.profession}`, source: "local" });
    if (user.destination) items.push({ id: "profile_destination", content: `Destination: ${user.destination}`, source: "local" });
    if (user.interests.length > 0) items.push({ id: "profile_interests", content: `Interests: ${user.interests.join(", ")}`, source: "local" });
    if (user.budget.maxRent > 0) items.push({ id: "profile_budget", content: `Budget: Max Rent ¥${user.budget.maxRent.toLocaleString()}, Monthly Living ¥${user.budget.monthlyLiving.toLocaleString()}`, source: "local" });

    // Add general memories
    user.general_memories.forEach((mem) => {
      items.push({ id: mem.id, content: `[${mem.category}] ${mem.content}`, timestamp: mem.added_at, source: "local" });
    });

    // Add saved resources
    user.saved_resources.forEach((res) => {
      items.push({ id: res.id, content: `[${res.type}] ${res.title}${res.summary ? `: ${res.summary}` : ""}`, timestamp: res.added_at, source: "local" });
    });

    return items;
  };

  // Build task items from local context
  const getTaskItems = (): MemoryItem[] => {
    return user.tasks.map((task) => ({
      id: task.id,
      content: `[${task.status === "completed" ? "DONE" : task.priority.toUpperCase()}] ${task.title}${task.description ? ` — ${task.description}` : ""}`,
      timestamp: task.created_at,
      source: "local" as const,
    }));
  };

  // Get items for a category
  const getItems = (categoryId: string): MemoryItem[] => {
    if (categoryId === "profile") return getProfileItems();
    if (categoryId === "tasks") return getTaskItems();

    // Merge memU memories with any local general memories that match this category
    const memu = memuMemories[categoryId] || [];
    const localMatching = user.general_memories
      .filter((mem) => {
        const lower = mem.content.toLowerCase();
        const catLower = categoryId.toLowerCase();
        return lower.includes(catLower) || mem.category === catLower;
      })
      .map((mem) => ({
        id: `local_${mem.id}`,
        content: mem.content,
        timestamp: mem.added_at,
        source: "local" as const,
      }));

    return [...memu, ...localMatching];
  };

  const toggleNode = (id: string) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Filter categories by search query
  const isMatching = (categoryId: string): boolean => {
    if (!searchQuery) return true;
    const items = getItems(categoryId);
    const lower = searchQuery.toLowerCase();
    const cat = MEMORY_CATEGORIES.find((c) => c.id === categoryId);
    if (cat?.label.toLowerCase().includes(lower)) return true;
    return items.some((item) => item.content.toLowerCase().includes(lower));
  };

  // Count total memories
  const totalMemories = MEMORY_CATEGORIES.reduce((acc, cat) => acc + getItems(cat.id).length, 0);

  return (
    <div className="space-y-3">
      {/* Stats Bar */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex items-center gap-2">
          <Brain size={16} className="text-violet-400" />
          <span className="text-sm text-neutral-400">
            <span className="text-white font-medium">{totalMemories}</span> total memories
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-violet-400" />
          <span className="text-[10px] text-neutral-500 uppercase tracking-wider">Local</span>
          <div className="w-2 h-2 rounded-full bg-cyan-400 ml-2" />
          <span className="text-[10px] text-neutral-500 uppercase tracking-wider">MemU</span>
        </div>
        {isLoading && (
          <div className="flex items-center gap-2 ml-auto">
            <div className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
            <span className="text-[10px] text-neutral-500">Syncing with MemU...</span>
          </div>
        )}
      </div>

      {/* Tree Nodes */}
      {MEMORY_CATEGORIES.map((category, index) => (
        <div
          key={category.id}
          style={{
            animationDelay: `${index * 0.05}s`,
          }}
          className="animate-in fade-in slide-in-from-bottom-2"
        >
          <MemoryNode
            label={category.label}
            icon={category.icon}
            color={category.color}
            items={getItems(category.id)}
            isExpanded={expandedNodes.has(category.id)}
            onToggle={() => toggleNode(category.id)}
            dimmed={searchQuery.length > 0 && !isMatching(category.id)}
          />
        </div>
      ))}
    </div>
  );
}

"use client";

import { ChevronDown } from "lucide-react";
import { LucideIcon } from "lucide-react";
import MemoryLeaf from "./MemoryLeaf";

export interface MemoryItem {
  id: string;
  content: string;
  timestamp?: string;
  source: "memu" | "local";
}

interface MemoryNodeProps {
  label: string;
  icon: LucideIcon;
  color: string;
  items: MemoryItem[];
  isExpanded: boolean;
  onToggle: () => void;
  dimmed?: boolean;
}

export default function MemoryNode({
  label,
  icon: Icon,
  color,
  items,
  isExpanded,
  onToggle,
  dimmed = false,
}: MemoryNodeProps) {
  return (
    <div
      className={`transition-opacity duration-300 ${dimmed ? "opacity-30" : "opacity-100"}`}
    >
      {/* Node Header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 p-4 rounded-2xl border border-white/10 hover:border-white/20 transition-all group"
        style={{
          background: "rgba(10, 10, 10, 0.7)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          transition: "all 0.4s cubic-bezier(0.23, 1, 0.32, 1)",
        }}
      >
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: `${color}15` }}
        >
          <Icon size={20} style={{ color }} />
        </div>

        <div className="flex-1 text-left">
          <div className="font-serif text-lg text-white">{label}</div>
          <div className="text-[10px] text-neutral-500 uppercase tracking-wider mt-0.5">
            {items.length} {items.length === 1 ? "memory" : "memories"}
          </div>
        </div>

        <span
          className="text-[10px] px-2 py-0.5 rounded-full font-medium"
          style={{
            backgroundColor: `${color}20`,
            color: color,
          }}
        >
          {items.length}
        </span>

        <ChevronDown
          size={18}
          className={`text-neutral-500 transition-transform duration-300 ${
            isExpanded ? "rotate-180" : ""
          }`}
          style={{ transition: "transform 0.3s cubic-bezier(0.23, 1, 0.32, 1)" }}
        />
      </button>

      {/* Expanded Items */}
      {isExpanded && items.length > 0 && (
        <div className="mt-2 ml-6 pl-4 border-l border-white/5 space-y-2">
          {items.map((item) => (
            <MemoryLeaf
              key={item.id}
              content={item.content}
              timestamp={item.timestamp}
              source={item.source}
              color={color}
            />
          ))}
        </div>
      )}

      {isExpanded && items.length === 0 && (
        <div className="mt-2 ml-6 pl-4 border-l border-white/5 py-4 text-center text-neutral-600 text-xs">
          No memories yet — start a conversation to build this category.
        </div>
      )}
    </div>
  );
}

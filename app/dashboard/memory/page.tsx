"use client";

import { useState } from "react";
import { Brain, Search, Database } from "lucide-react";
import MemoryTree from "@/components/memory/MemoryTree";

export default function NeuralBankPage() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-serif text-white flex items-center gap-3">
            <Brain className="text-cyan-400" />
            Neural Bank
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" title="Memory system active" />
          </h1>
          <p className="text-neutral-400">
            Interactive memory explorer. Expand categories to view stored memories from MemU and local context.
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" size={16} />
        <input
          type="text"
          placeholder="Search across all memories..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white focus:outline-none focus:border-cyan-500/50 transition-all placeholder:text-neutral-600"
        />
      </div>

      {/* Memory Tree */}
      <MemoryTree searchQuery={searchQuery} />
    </div>
  );
}

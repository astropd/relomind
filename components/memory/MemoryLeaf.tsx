"use client";

interface MemoryLeafProps {
  content: string;
  timestamp?: string;
  source: "memu" | "local";
  color: string;
}

export default function MemoryLeaf({ content, timestamp, source, color }: MemoryLeafProps) {
  return (
    <div
      className="bg-white/[0.03] border border-white/5 rounded-xl p-3 hover:border-white/10 transition-all"
      style={{
        borderLeftWidth: "2px",
        borderLeftColor: color,
        transition: "all 0.4s cubic-bezier(0.23, 1, 0.32, 1)",
      }}
    >
      <p className="text-sm text-neutral-300 leading-relaxed">{content}</p>
      <div className="flex items-center gap-2 mt-2">
        {timestamp && (
          <span className="text-[10px] text-neutral-600">
            {new Date(timestamp).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        )}
        <span
          className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded"
          style={{
            backgroundColor: source === "memu" ? `${color}15` : "rgba(255,255,255,0.05)",
            color: source === "memu" ? color : "#737373",
          }}
        >
          {source === "memu" ? "MEMU" : "LOCAL"}
        </span>
      </div>
    </div>
  );
}

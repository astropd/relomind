import { AGENTS } from "@/lib/agents";
import Link from "next/link";
import { Brain, LayoutDashboard, Settings, CheckSquare } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-background text-white overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 glass-panel m-4 rounded-3xl flex flex-col border-r-0">
        <div className="p-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-gradient-to-tr from-violet-500 to-cyan-500" />
            <span className="font-serif text-xl">NomadOS</span>
          </Link>
        </div>

        <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
          <div className="text-xs uppercase text-neutral-500 tracking-widest px-4 py-2 mt-4">Core</div>
          <Link href="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-colors text-sm">
            <LayoutDashboard size={18} />
            <span>Mission Control</span>
          </Link>
          <Link href="/dashboard/memory" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-colors text-sm">
            <Brain size={18} />
            <span>Neural Bank</span>
          </Link>
          <Link href="/dashboard/tasks" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-colors text-sm">
            <CheckSquare size={18} />
            <span>Tasks</span>
          </Link>

          <div className="text-xs uppercase text-neutral-500 tracking-widest px-4 py-2 mt-6">Specialists</div>
          {Object.values(AGENTS).filter(a => a.id !== 'orchestrator').map((agent) => (
            <Link 
              key={agent.id} 
              href={`/dashboard/agent/${agent.id}`}
              className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-colors text-sm group"
            >
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: agent.color }} />
              <span className="group-hover:text-white text-neutral-300 transition-colors">{agent.name}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4">
          <Link href="/dashboard/settings" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-colors text-sm text-neutral-400">
            <Settings size={18} />
            <span>Protocol Settings</span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden m-4 ml-0 rounded-3xl glass-card relative">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-violet-500/5 to-cyan-500/5 pointer-events-none" />
        <div className="flex-1 overflow-y-auto p-8 relative z-10">
          {children}
        </div>
      </main>
    </div>
  );
}

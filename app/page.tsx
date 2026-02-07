import Link from "next/link";
import { AGENTS } from "@/lib/agents";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-24 relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-violet-glow rounded-full blur-[120px] opacity-20 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-cyan-glow rounded-full blur-[120px] opacity-10 pointer-events-none" />

      {/* Navigation Pill */}
      <nav className="fixed top-6 left-1/2 -translate-x-1/2 w-[95%] max-w-2xl glass-panel rounded-full px-6 py-3 flex items-center justify-between z-50">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-gradient-to-tr from-violet-500 to-cyan-500" />
          <span className="font-serif text-xl">NomadOS</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-xs uppercase tracking-widest text-neutral-400">
          <Link href="#" className="hover:text-white transition-colors">Agents</Link>
          <Link href="#" className="hover:text-white transition-colors">Protocol</Link>
          <Link href="#" className="hover:text-white transition-colors">Manifesto</Link>
        </div>
        <Link href="/dashboard">
          <button className="bg-white text-black px-5 py-2 rounded-full text-xs font-semibold uppercase tracking-wide hover:scale-105 transition-transform">
            Enter System
          </button>
        </Link>
      </nav>

      {/* Hero Content */}
      <div className="z-10 text-center max-w-5xl space-y-8 mt-20">
        <h1 className="text-6xl md:text-8xl font-serif leading-[0.9] text-white">
          The Operating System for <br />
          <span className="text-gradient">Global Citizens</span>
        </h1>
        <p className="text-neutral-400 text-lg md:text-xl font-light max-w-2xl mx-auto leading-relaxed">
          Autonomous agents for the borderless life. Manage visas, housing, finance, and community through a unified neural interface.
        </p>
        
        <div className="flex flex-col md:flex-row items-center justify-center gap-6 pt-8">
           {/* Shiny Border Button */}
           <div className="group relative rounded-full p-[1px] overflow-hidden">
            <div className="absolute inset-0 bg-[conic-gradient(from_0deg,transparent_0%,#8b5cf6_40%,#06b6d4_50%,transparent_60%)] animate-[spin_4s_linear_infinite]" />
            <Link href="/dashboard">
              <button className="relative bg-neutral-950 px-10 py-4 rounded-full text-white text-sm uppercase tracking-widest hover:bg-neutral-900 transition-colors z-10">
                Initialize NomadOS
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Agents Grid Preview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-32 w-full max-w-6xl z-10">
        {[
          AGENTS.visa,
          AGENTS.housing,
          AGENTS.connectivity
        ].map((agent, i) => (
          <div key={i} className="glass-card p-8 rounded-3xl hover:-translate-y-3 transition-transform duration-500 group border border-white/5 hover:border-violet-500/30 flex flex-col justify-between min-h-[200px]">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl text-white group-hover:text-violet-400 transition-colors">{agent.name}</h3>
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: agent.color }} />
              </div>
              <p className="text-neutral-500 text-sm mb-4">{agent.description}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {agent.capabilities.map((cap, j) => (
                <span key={j} className="text-[10px] uppercase tracking-wider bg-white/5 px-2 py-1 rounded text-neutral-400">
                  {cap}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

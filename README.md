# NomadOS — AI Relocation Co-Pilot

> Built for the **"Vibe Coding with Memory"** hackathon (TRAE x memU x Work≠Build x WaytoAGI)

**[Live Demo]([https://dayton-gyroscopic-yaeko.ngrok-free.dev/](https://relomind-private-2ri92brvd-dashs-projects-980e3d15.vercel.app/))**

https://relomind-private-2ri92brvd-dashs-projects-980e3d15.vercel.app/

NomadOS is a multi-agent AI web app that helps digital nomads navigate relocating to Japan. Six specialized agents (Visa, Housing, Finance, Community, Connectivity, Lifestyle) share a unified memory layer powered by [memU](https://github.com/NevaMind-AI/memU) — so you never repeat yourself and the system learns as you go.

![NomadOS](https://img.shields.io/badge/Next.js-14-black?logo=next.js) ![memU](https://img.shields.io/badge/memU-Memory_Framework-8B5CF6) ![Gemini](https://img.shields.io/badge/Google-Gemini-4285F4?logo=google)

## Architecture

```
User ←→ Orchestrator Agent
              ├── Border Control (Visa & Legal)
              ├── Basecamp (Housing)
              ├── Treasury (Finance)
              ├── Tribe (Community)
              ├── Uplink (Connectivity)
              └── Logistics (Lifestyle)

All agents ←→ memU Memory Layer ←→ Persistent Storage
```

### How memU Powers NomadOS

- **Cross-Agent Memory** — Tell the Housing agent your budget, and the Finance agent already knows it. memU's shared memory means agents reference each other's knowledge automatically.
- **Proactive Briefing** — On dashboard load, memU retrieves memories from all 6 domains and generates a personalized morning briefing before you ask anything.
- **Memory Explorer** — A live tree visualization of the memU memory structure. Expand any category to see stored memories tagged with `MEMU` (remote) or `LOCAL` (session).
- **Continuous Learning** — Every preference, fact, and task is memorized. Close the app and come back — the agent picks up where you left off.

## Features

| Feature | Description |
|---------|-------------|
| **Morning Briefing** | AI-generated priorities from memU memory across all agent domains |
| **Multi-Agent Chat** | 7 agents with keyword routing and cross-agent memory sharing |
| **Task System** | Create tasks from conversation ("remind me to...") → Kanban board |
| **Memory Explorer** | Interactive tree view of memU categories with live data |
| **Progress Rings** | Per-domain completion tracking on the dashboard |
| **Link Analysis** | Paste a URL → Cheerio scraping + Gemini analysis → save to memory |
| **Tool Calls** | Budget updates, interest detection, memory logging — all in-chat |

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **AI:** Google Gemini Flash
- **Memory:** [memU](https://github.com/NevaMind-AI/memU) — proactive memory framework for always-on agents
- **Styling:** Tailwind CSS with custom glassmorphism design system ("Synapse")
- **Icons:** Lucide React
- **Scraping:** Cheerio

## Getting Started

```bash
# Clone
git clone https://github.com/astropd/relomind.git
cd relomind

# Install
npm install

# Configure
cp .env.example .env.local
# Add your keys:
#   GEMINI_API_KEY=your_gemini_key
#   MEMU_API_KEY=your_memu_key

# Run
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## memU API Integration

| Method | Endpoint | Usage |
|--------|----------|-------|
| POST | `/api/v3/memory/memorize` | Store conversations and facts |
| POST | `/api/v3/memory/retrieve` | Query memories per agent domain |
| POST | `/api/v3/memory/categories` | List auto-generated memory categories |

## Project Structure

```
app/
├── api/
│   ├── briefing/        # Gemini morning briefing generator
│   ├── chat/            # Gemini chat with context injection
│   ├── scrape/          # URL analysis pipeline
│   └── memu/            # memU API proxies (memorize, retrieve, categories)
├── dashboard/
│   ├── page.tsx         # Mission Control (briefing + chat + progress)
│   ├── memory/          # Neural Bank (memory explorer tree)
│   └── tasks/           # Kanban task board
components/
├── chat/                # ChatInterface with 5 tool call types
├── dashboard/           # BriefingCard, ProgressRings, Onboarding
├── memory/              # MemoryTree, MemoryNode, MemoryLeaf
└── tasks/               # TaskCard, KanbanColumn
lib/
├── agents.ts            # Agent definitions + cross-agent relationships
├── context/             # UserContext (profile, tasks, resources, memories)
└── data/japan.ts        # Japan-specific knowledge base
```

## License

MIT

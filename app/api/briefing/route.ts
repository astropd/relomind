import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const MEMU_BASE_URL = "https://api.memu.so";
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

const AGENT_DOMAINS = ["visa", "housing", "finance", "community", "connectivity", "lifestyle"];

async function retrieveMemories(userId: string, agentId: string, apiKey: string) {
  try {
    const response = await fetch(`${MEMU_BASE_URL}/api/v3/memory/retrieve`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        user_id: userId,
        agent_id: agentId,
        query: `What are the most important things to know about ${agentId} for this user?`
      })
    });

    if (!response.ok) return [];
    const data = await response.json();
    return data.items || data.memories || [];
  } catch {
    return [];
  }
}

export async function POST(request: Request) {
  try {
    const { user_id, userProfile } = await request.json();

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: "Missing Gemini API Key" }, { status: 500 });
    }

    const memuKey = process.env.MEMU_API_KEY;

    // Fetch memories from all agent domains in parallel
    let memoryContext = "";
    if (memuKey) {
      const results = await Promise.allSettled(
        AGENT_DOMAINS.map(domain => retrieveMemories(user_id || "user_default", domain, memuKey))
      );

      results.forEach((result, idx) => {
        const domain = AGENT_DOMAINS[idx];
        if (result.status === "fulfilled" && result.value.length > 0) {
          const items = result.value.map((item: any) => item.content || item.text || JSON.stringify(item)).join("\n");
          memoryContext += `\n[${domain.toUpperCase()}]:\n${items}\n`;
        }
      });
    }

    const profileText = userProfile ? `
    User Profile:
    - Name: ${userProfile.name}
    - Destination: ${userProfile.destination}
    - Profession: ${userProfile.profession || "Digital Nomad"}
    - Interests: ${userProfile.interests?.join(", ") || "Not specified"}
    - Budget: Max Rent ¥${userProfile.budget?.maxRent?.toLocaleString() || "0"}, Monthly Living ¥${userProfile.budget?.monthlyLiving?.toLocaleString() || "0"}
    - Tasks pending: ${userProfile.tasks?.filter((t: any) => t.status === "pending").length || 0}
    ` : "User Profile: Not available";

    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

    const prompt = `You are NomadOS Briefing Agent. Generate a morning briefing for a digital nomad relocating.

${profileText}

Memory Context from all agents:
${memoryContext || "No memories stored yet — this is a new user."}

Return ONLY valid JSON (no markdown, no code blocks) with this exact structure:
{
  "greeting": "A warm, personalized morning greeting using their name",
  "priorities": [
    {
      "title": "Brief title (5-8 words)",
      "description": "1-2 sentence actionable detail",
      "agent": "visa|housing|finance|community|connectivity|lifestyle",
      "urgency": "high|medium|low",
      "type": "deadline|risk|tip|action"
    }
  ],
  "insight": "One-sentence meta-insight connecting multiple domains"
}

Generate 3-5 priority items. Be specific and actionable based on the user's situation. If no memory context exists, generate helpful starter priorities for someone relocating to ${userProfile?.destination || "Japan"}.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();

    // Clean markdown code blocks if present
    text = text.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();

    const briefing = JSON.parse(text);
    return NextResponse.json(briefing);

  } catch (error: any) {
    console.error("Briefing API Error:", error);

    // Return a fallback briefing on error
    return NextResponse.json({
      greeting: "Good morning, Nomad.",
      priorities: [
        { title: "Set up your relocation profile", description: "Complete onboarding to get personalized recommendations.", agent: "lifestyle", urgency: "high", type: "action" },
        { title: "Research visa requirements", description: "Check the latest Digital Nomad Visa requirements for your destination.", agent: "visa", urgency: "high", type: "action" },
        { title: "Explore housing options", description: "Start browsing apartments and coliving spaces in your target area.", agent: "housing", urgency: "medium", type: "tip" }
      ],
      insight: "Getting your visa and housing sorted early gives you the foundation for everything else."
    });
  }
}

import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const BASE_URL = "https://api.memu.so";

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(request: Request) {
  try {
    const { query, context, history, userProfile, agent_role } = await request.json();

    if (!process.env.GEMINI_API_KEY) {
      console.error("Missing GEMINI_API_KEY");
      return NextResponse.json({ error: "Configuration Error: Missing Gemini API Key" }, { status: 500 });
    }
    
    // 1. Construct Prompt with Context
    // Use gemini-flash-latest for best availability
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

    const contextText = context.map((item: any) => {
      const source = item.sourceAgent && item.sourceAgent !== agent_role ? ` (sourced from ${item.sourceAgent} agent)` : "";
      return `[${item.title}${source}]: ${item.content}`;
    }).join("\n\n");
    const historyText = history ? history.map((h: any) => `${h.role === 'user' ? 'User' : 'NomadOS'}: ${h.content}`).join("\n") : "";
    
    // Format User Profile
    const profileText = userProfile ? `
    User Profile:
    - Name: ${userProfile.name}
    - Destination: ${userProfile.destination}
    - Profession: ${userProfile.profession || "Not specified"}
    - Interests: ${userProfile.interests?.join(", ") || "Not specified"}
    - Budget: Max Rent ¥${userProfile.budget?.maxRent?.toLocaleString() || "0"}, Monthly Living ¥${userProfile.budget?.monthlyLiving?.toLocaleString() || "0"}
    - Status: ${userProfile.isInitialized ? "Onboarded" : "New User"}
    ` : "User Profile: Anonymous/Not Initialized";

    const prompt = `
      You are NomadOS, an advanced AI relocation assistant for digital nomads. 
      Your current role is: ${agent_role}.
      
      ${profileText}

      Relevant Knowledge Base:
      ---
      ${contextText}
      ---

      Conversation History:
      ${historyText}
      
      User Query: "${query}"
      
      Instructions:
      1. Answer the user's query using the provided knowledge, user profile, and conversation history.
      2. If the knowledge is insufficient, use your general knowledge but mention that it's not verified in the local database.
      3. Be concise, helpful, and professional.
      4. Always tailor recommendations to the User's Profile (budget, interests) if available.
      5. If the user provides new personal information (e.g., "My budget is $1000"), acknowledge it.
      6. When using information sourced from a different agent domain, mention it naturally (e.g., "Based on your visa status..." when answering a housing question).
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // 2. Async: Send to MemU for Memorization (Fire and Forget)
    // Only auto-memorize if we had context (reinforcement) or if specifically requested.
    // For now, let's DISABLE auto-memorization for general queries so the user can CHOOSE to save.
    // This matches the user's request: "If it's not in the memory, there should be UI to add... to the memory"
    
    // We return a flag indicating if this was based on memory or new generation
    const isBasedOnMemory = context && context.length > 0;

    return NextResponse.json({ 
        answer: text,
        isBasedOnMemory: isBasedOnMemory 
    });

  } catch (error: any) {
    console.error("Chat API Error:", error);
    if (error.status === 429) {
        return NextResponse.json({ error: "Rate Limit Exceeded" }, { status: 429 });
    }
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

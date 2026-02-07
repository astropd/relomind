import { NextResponse } from 'next/server';

const BASE_URL = "https://api.memu.so";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { conversation, user_id, agent_id } = body;

    const apiKey = process.env.MEMU_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ error: "Configuration Error: Missing API Key" }, { status: 500 });
    }

    const response = await fetch(`${BASE_URL}/api/v3/memory/memorize`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        user_id: user_id || "user_default",
        agent_id: agent_id || "orchestrator",
        conversation: conversation
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json({ error: `MemU API Error: ${errorText}` }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error("Internal API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

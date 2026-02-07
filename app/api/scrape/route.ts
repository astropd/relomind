import { NextResponse } from "next/server";
import * as cheerio from "cheerio";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(request: Request) {
  try {
    const { url, user_id } = await request.json();

    if (!url) {
      return NextResponse.json({ error: "Missing URL" }, { status: 400 });
    }

    console.log(`Scraping URL: ${url}`);

    // 1. Fetch HTML
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; NomadOS/1.0; +http://nomados.app)"
      }
    });

    if (!response.ok) {
      return NextResponse.json({ error: `Failed to fetch URL: ${response.statusText}` }, { status: response.status });
    }

    const html = await response.text();

    // 2. Extract Text using Cheerio
    const $ = cheerio.load(html);
    
    // Remove scripts, styles, and other noise
    $('script').remove();
    $('style').remove();
    $('nav').remove();
    $('footer').remove();
    $('header').remove();

    // Get main content text (limit length to avoid token limits)
    const textContent = $('body').text().replace(/\s+/g, ' ').trim().substring(0, 15000);

    // 3. Analyze with Gemini
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

    const prompt = `
      You are an intelligent relocation assistant. 
      Analyze the following webpage content and extract key information relevant to a digital nomad moving to Japan (e.g., housing listing, event, guide, news).
      
      URL: ${url}
      Content:
      ${textContent}

      Return a JSON object with the following structure:
      {
        "title": "Short descriptive title",
        "summary": "2-3 sentence summary of what this is",
        "category": "housing" | "event" | "guide" | "community" | "other",
        "key_data": {
           "price": "e.g. ¥150,000 (if applicable)",
           "location": "e.g. Shibuya (if applicable)",
           "date": "e.g. Oct 2025 (if applicable)"
        },
        "relevance_score": 1-10 (how relevant is this for a digital nomad in Tokyo)
      }
      
      Return ONLY the JSON object.
    `;

    const result = await model.generateContent(prompt);
    const analysisText = result.response.text();
    
    // Clean markdown code blocks if present
    const jsonStr = analysisText.replace(/```json/g, '').replace(/```/g, '').trim();
    const analysis = JSON.parse(jsonStr);

    return NextResponse.json(analysis);

  } catch (error: any) {
    console.error("Scrape API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
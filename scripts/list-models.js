
const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config({ path: ".env.local" });

async function listModels() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    // There is no direct listModels on genAI instance in some SDK versions, 
    // but let's check if we can infer it or just try a simple prompt.
    // Actually, usually there is a ModelService.
    
    // Using fetch directly to list models
    const apiKey = process.env.GEMINI_API_KEY;
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    const data = await response.json();
    
    if (data.models) {
        console.log("Available Models:");
        data.models.forEach(m => console.log(`- ${m.name} (${m.supportedGenerationMethods})`));
    } else {
        console.log("Error listing models:", data);
    }
    
  } catch (error) {
    console.error("Error:", error);
  }
}

listModels();

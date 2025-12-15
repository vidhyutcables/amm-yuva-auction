import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';

// Initialize only if key exists (handled gracefully in UI if not)
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
}

export const getPlayerScoutingReport = async (playerName: string, role: string): Promise<string> => {
  if (!ai) return "API Key not configured. Please set the API_KEY environment variable.";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Provide a very short, punchy scouting report (max 3 bullet points) for a cricket player named ${playerName} who is a ${role}. Focus on their strengths or fun facts. If the player is fictional or unknown, generate a generic but realistic scouting report for that role.`,
    });
    
    return response.text || "No analysis available.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Could not fetch scouting report.";
  }
};
import { GoogleGenAI, Type } from "@google/genai";

const getAIClient = () => {
  if (!process.env.API_KEY) {
    console.warn("API_KEY is missing!");
    return null;
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateExplorationEvent = async (biome: string, currentScrap: number) => {
  const client = getAIClient();
  if (!client) {
    return {
      text: "Sensor arrays offline. Unable to scan surroundings.",
      scrapFound: 5,
      hazardDamage: 0
    };
  }

  const prompt = `
    You are the ship's computer (A.I.D.A) for a survivor on an alien planet. 
    The player is exploring the '${biome}' looking for wreckage of the Arbor Aeterna.
    Generate a short, atmospheric log entry (max 2 sentences) describing what they find.
    Decide if they find a resource cache (Scrap) or encounter a minor hazard.
    
    Return JSON only:
    {
        "logEntry": "string",
        "scrapAmount": number (between 10 and 50),
        "hazardDamage": number (0 for no hazard, 5-15 for hazard)
    }
  `;

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            logEntry: { type: Type.STRING },
            scrapAmount: { type: Type.NUMBER },
            hazardDamage: { type: Type.NUMBER }
          }
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("Empty response from AI");
    return JSON.parse(jsonText);

  } catch (error) {
    console.error("AI Error", error);
    return {
      logEntry: "Communication interference detected. Manual salvage initiated.",
      scrapAmount: 15,
      hazardDamage: 0
    };
  }
};

export const analyzeArtifact = async (artifactName: string) => {
  const client = getAIClient();
  if (!client) return "Analysis unavailable.";

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze the following alien artifact found near the crash site: "${artifactName}". Provide a 2-sentence scientific description hinting at the planet's lost history.`,
    });
    return response.text;
  } catch (e) {
    return "Analysis failed. Data corrupted.";
  }
};

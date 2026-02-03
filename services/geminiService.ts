import { GoogleGenAI, Type } from "@google/genai";
import { Scripture, SearchResult } from "../types";

// Always use process.env.API_KEY directly and create instance before call as per guidelines
export const getDailyInspiration = async (): Promise<Scripture> => {
  // Create a new instance right before making an API call
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: "Generate a daily inspirational Bible verse for a devotional app. Return only the verse text and the reference in JSON format.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING },
            reference: { type: Type.STRING }
          },
          required: ["text", "reference"]
        }
      }
    });

    // response.text is a property, not a method
    return JSON.parse(response.text || '{"text": "E sabemos que todas as coisas contribuem juntamente para o bem daqueles que amam a Deus.", "reference": "Romanos 8:28"}');
  } catch (error) {
    console.error("Error fetching verse:", error);
    return {
      text: "E sabemos que todas as coisas contribuem juntamente para o bem daqueles que amam a Deus, que são chamados segundo o seu propósito.",
      reference: "Romanos 8:28"
    };
  }
};

export const searchScripture = async (query: string): Promise<SearchResult> => {
  // Create a new instance right before making an API call
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide spiritual insight or verses related to: ${query}. Focus on encouragement and peace.`,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });
    
    const text = response.text || "Desculpe, não consegui processar sua busca agora.";
    
    // Extract grounding chunks for Google Search as required by guidelines
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.filter((chunk: any) => chunk.web)
      ?.map((chunk: any) => ({
        title: chunk.web.title,
        uri: chunk.web.uri
      }));

    return { text, sources };
  } catch (error) {
    console.error("Search error:", error);
    return { text: "Ocorreu um erro ao buscar informações espirituais." };
  }
};
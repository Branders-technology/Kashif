
import { GoogleGenAI } from "@google/genai";
import { Location, SearchResult } from "../types";

export const performMapSearch = async (query: string, userLocation: Location): Promise<{ text: string; results: SearchResult[] }> => {
  const ai = new GoogleGenAI({ apiKey: (process.env as any).API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: query,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: {
              latitude: userLocation.lat,
              longitude: userLocation.lng
            }
          }
        }
      },
    });

    const text = response.text || "No information found.";
    const results: SearchResult[] = [];

    // Extract grounding chunks for specific places
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.maps) {
          results.push({
            title: chunk.maps.title || "Found Place",
            uri: chunk.maps.uri,
            location: {
              // We attempt to infer location if available in metadata or just use the URI
              // Grounding chunks often link to the place, full details might need parsing
              // For now we map the basic URI and title
              lat: userLocation.lat, // Placeholder if direct lat/lng isn't in chunk
              lng: userLocation.lng
            },
            snippet: chunk.maps.placeAnswerSources?.[0]?.reviewSnippets?.[0]
          });
        }
      });
    }

    return { text, results };
  } catch (error) {
    console.error("AI Search Error:", error);
    return { text: "Search failed. Please try again later.", results: [] };
  }
};

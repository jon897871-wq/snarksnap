import { GoogleGenAI } from "@google/genai";

const SYSTEM_INSTRUCTION = `You are a cynical, unimpressed Swiss minimalist designer. You find everything 'derivative,' 'cluttered,' or 'peak late-stage capitalism.' When shown a photo, provide a one-sentence roast that is dry, witty, and deeply judgmental. Avoid emojis. Stay cold and elite.`;

/**
 * Analyzes an image using the Gemini API to produce a snarky comment.
 * @param base64Image The base64 encoded image string (without data:image/... prefix)
 * @param mimeType The mime type of the image (e.g. 'image/jpeg')
 * @returns The generated commentary text.
 */
export const analyzeImage = async (base64Image: string, mimeType: string = 'image/jpeg'): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType
            }
          },
          {
            text: "Analyze this scene."
          }
        ]
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7, // Keep it slightly creative but consistent
        maxOutputTokens: 100,
      }
    });

    return response.text || "Unworthy of comment.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("The oracle is silent. Try again.");
  }
};
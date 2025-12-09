import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Classification, AnalysisResult } from "../types";

// Initialize Gemini Client
// CRITICAL: The API key is obtained exclusively from process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const modelId = "gemini-2.5-flash";

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    classification: {
      type: Type.STRING,
      enum: [Classification.ADR_DETECTED, Classification.NO_ADR_DETECTED],
      description: "Whether an Adverse Drug Reaction (ADR) is detected.",
    },
    explanation: {
      type: Type.STRING,
      description: "A short explanation of the decision.",
    },
    sideEffects: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of identified side-effect keywords, if any.",
    },
  },
  required: ["classification", "explanation", "sideEffects"],
};

export const analyzeReview = async (text: string): Promise<Omit<AnalysisResult, "id" | "timestamp" | "originalText">> => {
  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: text,
      config: {
        systemInstruction: `You are a pharmacovigilance AI assistant. 
Your task is to analyze patient reviews and determine if an Adverse Drug Reaction (ADR) is present.

Instructions:
1. Read the text provided by the user.
2. Identify if the sentence contains a SIDE EFFECT.
3. Classify the output as either "ADR Detected" or "No ADR Detected".
4. Provide a short explanation of your decision.
5. If ADR is detected, extract the side-effect keywords.

Examples:
Text: "I got stomach pain after taking this tablet."
Output Classification: ADR Detected
Side Effects: ["stomach pain"]
Explanation: The text clearly mentions a negative reaction.

Text: "The medicine worked well and I feel normal."
Output Classification: No ADR Detected
Side Effects: []
Explanation: No harmful effect is mentioned.`,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.1, // Low temperature for consistent classification
      },
    });

    const jsonText = response.text;
    if (!jsonText) {
        throw new Error("Empty response from Gemini");
    }

    const data = JSON.parse(jsonText);
    
    return {
      classification: data.classification,
      explanation: data.explanation,
      sideEffects: data.sideEffects || [],
    };

  } catch (error) {
    console.error("Error analyzing review:", error);
    throw error;
  }
};

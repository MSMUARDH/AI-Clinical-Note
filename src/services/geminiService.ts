import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export interface ExtractedData {
  drugs: Array<{
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
    estimatedCost: number;
  }>;
  lab_tests: Array<{
    name: string;
    estimatedCost: number;
  }>;
  observations: string[];
  clinicalSummary: string;
}

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    drugs: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          dosage: { type: Type.STRING },
          frequency: { type: Type.STRING },
          duration: { type: Type.STRING },
          estimatedCost: { type: Type.NUMBER, description: "Estimated cost in USD" }
        },
        required: ["name", "dosage"]
      }
    },
    lab_tests: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          estimatedCost: { type: Type.NUMBER }
        },
        required: ["name"]
      }
    },
    observations: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    },
    clinicalSummary: { type: Type.STRING }
  },
  required: ["drugs", "lab_tests", "observations", "clinicalSummary"]
};

export async function parseClinicalNotes(text: string): Promise<ExtractedData> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('Gemini API key is not configured.');
  }

  const prompt = `
    Extract structured clinical data from the following medical notes. 
    Notes: "${text}"

    Guidelines:
    1. Identify all medications (drugs), their dosages, frequencies, and durations.
    2. Identify all laboratory tests or investigations requested.
    3. Identify clinical observations, symptoms, or physical findings.
    4. Provide a concise professional summary of the case.
    5. For costs: If price is not mentioned, provide a reasonable estimate (e.g., $10-$20 for common drugs, $50 for blood tests).

    Return the data in the specified JSON format.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
      },
    });

    const result = JSON.parse(response.text);
    return result as ExtractedData;
  } catch (error) {
    console.error('AI Parsing Error:', error);
    throw new Error('Failed to parse clinical notes. Please try again.', { cause: error });
  }
}

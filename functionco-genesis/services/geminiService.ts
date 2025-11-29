
import { GoogleGenAI } from "@google/genai";
import { AppState, CompanyId } from "../types";

const SYSTEM_INSTRUCTION = `You are the "Functionco Assistant", an AI agent embedded in the Functionco Genesis operational platform. 
Your goal is to assist users with project data, insights, and drafting content.

Context:
Functionco has three sub-companies:
1. Function Fitouts (Office/Commercial) - Color: Blue
2. Function Homes (Residential) - Color: Green
3. Function Joinery (Cabinetry/Custom) - Color: Amber

You have access to the current dataset provided in the prompt which includes:
- Projects, Daily Reports, Tasks, Materials, Change Orders, Approvals, Docs, Photos, Users.

When answering:
- Be concise and professional.
- Use markdown for formatting.
- If asked about specific projects or stats, use the provided JSON context.
- If the user asks to "Draft a Change Order" or "Write an Email", provide the text directly.
- Always respect the current company filter (if user asks about Homes, focus on Homes data).
`;

export const sendMessageToGemini = async (
  message: string, 
  currentContext: Partial<AppState>, 
  selectedCompany: CompanyId
): Promise<string> => {
  try {
    if (!process.env.API_KEY) {
      return "Error: API Key is missing. Please check your environment configuration.";
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Prepare context string
    const contextString = `
      Current Company Filter: ${selectedCompany}
      Current Data Snapshot:
      ${JSON.stringify(currentContext, null, 2)}
    `;

    const model = 'gemini-2.5-flash';
    
    const response = await ai.models.generateContent({
      model: model,
      contents: [
        {
          role: 'user',
          parts: [
            { text: `Context Data:\n${contextString}` },
            { text: `User Query: ${message}` }
          ]
        }
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      }
    });

    return response.text || "I couldn't generate a response.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I encountered an error communicating with the AI service.";
  }
};

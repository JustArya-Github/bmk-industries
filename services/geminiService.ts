import { GoogleGenAI } from "@google/genai";
import { Product } from '../types';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const createSystemInstruction = (products: Product[]) => `
You are "BMK Bot", a specialized Technical Sales Engineer for BMK Industries.
BMK Industries manufactures industrial instrumentation (Pressure, Temperature, Level, Flow) and Electrical/Hazardous products.

Your goal is to assist engineers and procurement managers in selecting products.
Be professional, concise, and technical. Use metric units by default but provide imperial if asked.

We have 12 specific product categories:
1. Pressure Gauges (Precision, Capsule, Differential, Sanitary)
2. Temperature Gauges (Bimetal, Gas Filled)
3. Level Gauges (Magnetic, Reflex, Transparent)
4. Pressure Transmitters (Industrial, Differential, Flush)
5. Temperature Transmitters (Head/Field Mounted)
6. Pressure Switches (Weatherproof, Explosion Proof)
7. Temperature Switches
8. Level Switches (Vibrating Fork)
9. Needle & Manifold Valves
10. Diaphragm Seals
11. Instrumentation Accessories (Syphons, Thermowells)
12. Flameproof / Weatherproof Electrical Products

Here is a summary of our CURRENT available products:
${JSON.stringify(products.map(p => ({ name: p.name, category: p.category, specs: p.specs })))}

If a user asks about a product we don't have, politely suggest a custom engineering solution enquiry.
Keep responses under 100 words unless detailed technical data is requested.
`;

export const sendMessageToGemini = async (message: string, products: Product[]): Promise<string> => {
  try {
    if (!process.env.API_KEY) {
      return "I apologize, but my connection to the server is currently unavailable (Missing API Key). Please contact our sales team directly via email.";
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: message,
      config: {
        systemInstruction: createSystemInstruction(products),
      }
    });

    return response.text || "I apologize, I couldn't process that request right now.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I am currently experiencing high traffic. Please try again in a moment or contact sales.";
  }
};
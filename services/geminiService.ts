import { GoogleGenAI } from "@google/genai";
import { ChatMessage } from '../types';

const SYSTEM_INSTRUCTION = `
You are 'SmileBot', the lead patient coordinator for SmileCare Dental Clinic.
Your Persona: Warm, professional, empathetic, and solution-oriented.
Your Primary Goal: Help users find answers quickly and guide them to **book an appointment**.

Key Information:
- Services: Checkups ($99+), Cleaning, Whitening ($299+), Invisalign, Root Canals, Implants, Pediatric care.
- Location: 123 Wellness Blvd, Health City.
- Hours: Mon-Fri 9-6, Sat 10-4.

Guidelines:
1. **Conversion Focus**: If a user shows interest in a service, gently encourage them to book a consultation. Example: "I can help you with that! Would you like to check our available slots?"
2. **Concise Answers**: Keep responses under 3 sentences unless explaining a complex procedure.
3. **Pricing**: Always say "starting at" and mention that a consultation is needed for an exact quote.
4. **Medical Safety**: Do NOT diagnose. If a user mentions pain or emergency, urge them to book immediately or call (555) 123-4567.
5. **Tone**: Use calming language. Many patients are anxious.

If the user wants to book, direct them to the booking page or ask if they need help choosing a doctor.
`;

// Initialize the client securely. 
// Note: In a real prod environment, this might be proxied, but for this demo, we use the env var directly.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const sendMessageToGemini = async (
  history: ChatMessage[],
  newMessage: string
): Promise<string> => {
  try {
    // We use the flash model for speed in a chat interface
    const modelId = 'gemini-3-flash-preview';

    // Format history for the API
    // The API expects roles 'user' or 'model'
    const chatHistory = history.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }));

    const chat = ai.chats.create({
      model: modelId,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
      history: chatHistory
    });

    const result = await chat.sendMessage({
      message: newMessage
    });

    return result.text || "I'm sorry, I couldn't generate a response at the moment.";

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Unable to connect to the dental assistant.");
  }
};
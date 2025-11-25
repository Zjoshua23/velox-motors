import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { Vehicle } from '../types';

let genAI: GoogleGenAI | null = null;
let chatSession: Chat | null = null;

const getAIClient = () => {
  if (!genAI) {
    const apiKey = process.env.API_KEY;
    if (apiKey) {
      genAI = new GoogleGenAI({ apiKey });
    }
  }
  return genAI;
};

export const initChat = () => {
  const ai = getAIClient();
  if (!ai) return null;
  
  chatSession = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: 'You are an expert automotive assistant for Velox Motors. You are helpful, concise, and knowledgeable about electric vehicles. You help customers compare models and understand features.',
    }
  });
  return chatSession;
};

export const sendMessageToAssistant = async (message: string): Promise<string> => {
  const ai = getAIClient();
  if (!ai) return "I'm sorry, I cannot connect to the AI service right now. Please check your API key.";
  
  if (!chatSession) {
    initChat();
  }

  try {
    if (!chatSession) throw new Error("Failed to initialize chat");
    const result: GenerateContentResponse = await chatSession.sendMessage({ message });
    return result.text || "I didn't catch that. Could you rephrase?";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I'm having trouble processing your request at the moment.";
  }
};

export const generateMarketingCopy = async (vehicle: Partial<Vehicle>): Promise<string> => {
  const ai = getAIClient();
  if (!ai) return "AI Service Unavailable";

  try {
    const prompt = `Write a short, punchy, and exciting marketing description (max 2 sentences) for a new electric vehicle named ${vehicle.name}. Type: ${vehicle.type}. Features: ${vehicle.features?.join(', ')}.`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text || "No description generated.";
  } catch (error) {
    console.error("Gemini Copy Error:", error);
    return "Failed to generate copy.";
  }
};

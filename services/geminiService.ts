import { GoogleGenAI } from "@google/genai";
import { Expense } from '../types';

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeSpending = async (expenses: Expense[]): Promise<string> => {
  try {
    const ai = getClient();
    
    // Prepare a simplified data structure for the AI to save tokens
    const expenseData = expenses.map(e => ({
      t: e.title,
      a: e.amount,
      c: e.category,
      d: e.date.split('T')[0]
    }));

    const prompt = `
      Analyze these expenses and provide a ONE sentence helpful insight or observation about spending habits. 
      Be concise, friendly, and constructive. If the list is empty, just say "Track your first expense to get insights!".
      
      Data: ${JSON.stringify(expenseData)}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Could not generate insight.";
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return "Unable to analyze expenses at the moment.";
  }
};
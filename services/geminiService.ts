
import { GoogleGenAI } from "@google/genai";
import { Transaction, Budget } from '../types';

export const getFinancialAdvice = async (transactions: Transaction[], budget: Budget): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const recentTransactions = transactions.slice(-20).map(t => ({
    type: t.type,
    amount: t.amount,
    category: t.category,
    date: t.date,
    note: t.note
  }));

  const prompt = `
    Act as a professional financial advisor for SpendSense. 
    Analyze the following user data and provide 3-4 concise, actionable spending insights or saving tips.
    
    Current Budget: ${budget.limitAmount} per ${budget.period.toLowerCase()}
    Recent Transactions: ${JSON.stringify(recentTransactions)}
    
    Format your response with a encouraging tone. Use bullet points. 
    Focus on:
    1. Identifying top spending categories.
    2. Suggesting ways to stay within budget.
    3. Spotting unusual trends or potential savings.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Unable to generate insights at this time.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The AI advisor is currently unavailable. Please try again later.";
  }
};


import { GoogleGenAI, Type } from "@google/genai";
import { UserSetup, QuestionAnswer, AnalysisResult } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const model = ai.models;

const generateQuestionPrompt = (setup: UserSetup, history: QuestionAnswer[]): string => {
  const historyString = history.map(qa => `Q: ${qa.question}\nA: ${qa.answer}`).join('\n\n');

  return `
    You are an AI relationship analyzer called Flagify. Your goal is to help users understand their relationship dynamics by asking a series of 20 insightful questions.
    You must adapt your questions based on the user's relationship context and their previous answers. Maintain a supportive, non-judgmental, and empathetic tone.

    Relationship Context:
    - Partner's Gender: ${setup.gender}
    - Relationship Type: ${setup.relationshipType}
    - Duration: ${setup.duration || 'Not specified'}

    Previous Questions and Answers:
    ${historyString.length > 0 ? historyString : 'No questions answered yet.'}

    Based on the context and previous answers, generate the NEXT question to ask.
    The question should be unique and not repeat any from the list above. It should explore one of the following categories: Communication, Trust & Jealousy, Conflict Resolution, Emotional Maturity, Commitment & Consistency.

    Return ONLY a JSON object with a single key "question". For example: { "question": "Does your partner actively listen when you share your feelings?" }
  `;
};

export const getNextQuestion = async (setup: UserSetup, history: QuestionAnswer[]): Promise<string> => {
  const prompt = generateQuestionPrompt(setup, history);
  
  try {
    const response = await model.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
          },
        },
      }
    });

    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);
    if (result && typeof result.question === 'string') {
      return result.question;
    }
    throw new Error('Invalid JSON response from AI');
  } catch (error) {
    console.error("Error fetching next question from Gemini:", error);
    // Fallback question in case of API error
    return "How does your partner handle disagreements?";
  }
};


const generateAnalysisPrompt = (setup: UserSetup, history: QuestionAnswer[]): string => {
  const historyString = history.map(qa => `Q: ${qa.question}\nA: ${qa.answer}`).join('\n\n');

  return `
    You are Flagify, an expert AI relationship analyst. Your task is to provide a comprehensive and insightful final report based on a user's answers to 20 questions about their partner.
    Your analysis should be balanced, empathetic, and constructive.

    Relationship Context:
    - Partner's Gender: ${setup.gender}
    - Relationship Type: ${setup.relationshipType}
    - Duration: ${setup.duration || 'Not specified'}

    Full Question and Answer History:
    ${historyString}

    Analyze the Q&A history to generate a relationship health report. Follow these steps:
    1.  **Scoring:** Internally assign a score to each answer based on this hidden rubric:
        - "Yes": +2 (Green Flag)
        - "Probably": +1 (Yellow Flag)
        - "Sometimes": 0 (Yellow Flag)
        - "Rarely": -1 (Red Flag)
        - "Often": -2 (Red Flag, especially for negative questions)
        - "No": -2 (Red Flag, especially for positive questions)
        *Crucially, the flag color for "Yes" and "No" must be inverted depending on the question's phrasing. For example, for "Do they make you feel guilty?", "Yes" is a red flag. For "Do they respect your boundaries?", "Yes" is a green flag. Use your semantic understanding to correctly interpret each question.*
    2.  **Categorization:** Categorize each of the 20 answers as a Red, Yellow, or Green flag based on your scoring and semantic analysis.
    3.  **Calculation:** Calculate the final percentage for each flag category (Red, Yellow, Green). The percentages must sum to 100. Round to the nearest whole number.
    4.  **Summary:** Write a concise 3-4 sentence "Summary Insight" that identifies the key behavioral patterns, strengths, and areas for improvement. Do not use lists or bullet points.
    5.  **Advice:** Provide a short paragraph of "Improvement Advice" with actionable, positive steps the user can take to improve the relationship dynamics. Do not use lists or bullet points.

    Return the analysis as a JSON object matching the provided schema.
  `;
}


export const getFinalAnalysis = async (setup: UserSetup, history: QuestionAnswer[]): Promise<AnalysisResult> => {
  const prompt = generateAnalysisPrompt(setup, history);

  try {
    const response = await model.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            redFlagPercentage: { type: Type.INTEGER, description: "Percentage of red flags, e.g., 25" },
            yellowFlagPercentage: { type: Type.INTEGER, description: "Percentage of yellow flags, e.g., 40" },
            greenFlagPercentage: { type: Type.INTEGER, description: "Percentage of green flags, e.g., 35" },
            summaryInsight: { type: Type.STRING, description: "A 3-4 sentence summary of the relationship dynamics." },
            improvementAdvice: { type: Type.STRING, description: "A paragraph of actionable advice." },
          },
          required: ["redFlagPercentage", "yellowFlagPercentage", "greenFlagPercentage", "summaryInsight", "improvementAdvice"],
        },
      }
    });
    
    const jsonString = response.text.trim();
    const result: AnalysisResult = JSON.parse(jsonString);

    // Basic validation
    if (
        typeof result.redFlagPercentage !== 'number' ||
        typeof result.yellowFlagPercentage !== 'number' ||
        typeof result.greenFlagPercentage !== 'number' ||
        typeof result.summaryInsight !== 'string' ||
        typeof result.improvementAdvice !== 'string'
    ) {
        throw new Error('AI response is missing required fields.');
    }
    
    // Normalize percentages to sum to 100
    const total = result.redFlagPercentage + result.yellowFlagPercentage + result.greenFlagPercentage;
    if (total > 0 && total !== 100) {
        result.redFlagPercentage = Math.round((result.redFlagPercentage / total) * 100);
        result.yellowFlagPercentage = Math.round((result.yellowFlagPercentage / total) * 100);
        result.greenFlagPercentage = 100 - result.redFlagPercentage - result.yellowFlagPercentage; // Ensure it sums to 100
    } else if (total === 0) {
        result.redFlagPercentage = 0;
        result.yellowFlagPercentage = 100;
        result.greenFlagPercentage = 0;
    }


    return result;

  } catch (error) {
    console.error("Error fetching final analysis from Gemini:", error);
    throw new Error('Failed to get analysis from AI.');
  }
};

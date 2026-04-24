import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY || "";
let model: any = null;

if (apiKey) {
  const genAI = new GoogleGenerativeAI(apiKey);
  model = genAI.getGenerativeModel({ model: "text-embedding-004" });
}

/**
 * Calculates the Cosine Similarity between two vectors.
 * Score of 1.0 means perfect match, 0.0 means completely unrelated.
 */
export function calculateCosineSimilarity(vecA: number[], vecB: number[]) {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
  
  const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
  const magA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
  const magB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
  
  if (magA === 0 || magB === 0) return 0;
  return dotProduct / (magA * magB);
}

/**
 * Generates an embedding vector for a given string of text using Gemini's text-embedding-004 model.
 */
export async function generateEmbedding(text: string): Promise<number[] | null> {
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    console.warn("GOOGLE_GENERATIVE_AI_API_KEY is missing. Semantic embedding skipped.");
    return null;
  }

  try {
    const result = await model.embedContent(text);
    return result.embedding.values;
  } catch (error) {
    console.error("Embedding Generation Error:", error instanceof Error ? error.message : error);
    return null;
  }
}

'use server';

import { prisma } from "@/lib/prisma";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { generateEmbedding, calculateCosineSimilarity } from "@/lib/services/semanticSearch";
import { revalidatePath } from "next/cache";

const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY || "";
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

/**
 * Bulk updates all FAQs with AI embeddings for semantic search.
 * This is the "Manual Sync" part of the hybrid strategy.
 */
export async function refreshKnowledgeBase() {
  try {
    const faqs = await prisma.fAQ.findMany();
    
    let count = 0;
    for (const faq of faqs) {
      // Combine question and tags for better search context
      const vector = await generateEmbedding(`${faq.question} ${faq.tags || ''}`);
      if (vector) {
        await prisma.fAQ.update({
          where: { id: faq.id },
          data: { embedding: JSON.stringify(vector) }
        });
        count++;
      }
    }
    
    return { success: true, count };
  } catch (error) {
    console.error("Manual Sync Error:", error);
    return { success: false, error: "AI Knowledge sync failed" };
  }
}

/**
 * Enhanced deflection search using Semantic RAG (Vector Match).
 * Synonyms and conceptual intent are handled via Gemini Embeddings.
 */
export async function searchDeflectionFAQs(subject: string) {
  if (!subject || subject.length < 5) return { suggestion: null };

  try {
    // 1. Fetch current FAQs from DB
    const faqs = await prisma.fAQ.findMany({
      select: { id: true, question: true, answer: true, tags: true, embedding: true }
    });

    if (faqs.length === 0) return { suggestion: null };

    // 2. SEMANTIC SEARCH (Vector Match)
    const userVector = await generateEmbedding(subject);
    
    if (userVector) {
      const faqsWithEmbeddings = faqs.filter(f => f.embedding);
      if (faqsWithEmbeddings.length > 0) {
        const matches = faqsWithEmbeddings.map(f => ({
          id: f.id,
          question: f.question,
          answer: f.answer,
          score: calculateCosineSimilarity(userVector, JSON.parse(f.embedding!))
        }));

        const bestMatch = matches.sort((a,b) => b.score - a.score)[0];
        
        // Threshold check: 0.7 typically indicates a very strong semantic match
        if (bestMatch && bestMatch.score > 0.7) {
           return {
             suggestion: {
               faqId: bestMatch.id,
               question: bestMatch.question,
               answer: bestMatch.answer,
               recommendation: `Wait! We found a solution with ${Math.round(bestMatch.score * 100)}% conceptual match. Check this help article:`
             }
           };
        }
      }
    }

    // 3. GENERATIVE FALLBACK (Traditional LLM prompt if vector search didn't meet threshold)
    // This ensures maximum deflection coverage.
    if (!userVector || faqs.length > 0) {
        const faqsContext = faqs.map(f => `ID: ${f.id}\nQ: ${f.question}\nTags: ${f.tags}`).join("\n\n");
        const prompt = `
          You are an AI support deflection assistant.
          User Subject: "${subject}"
          
          FAQs:
          ${faqsContext}
          
          Analyze the subject. If it matches an FAQ, return JSON: {"match": true, "faqId": "...", "recommendation": "..."}.
          Otherwise: {"match": false}.
        `;

        if (genAI) {
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();
            
            try {
              const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();
              const parsed = JSON.parse(cleanedText);
              
              if (parsed.match && parsed.faqId) {
                const fullFaq = faqs.find(f => f.id === parsed.faqId);
                if (fullFaq) {
                  return {
                    suggestion: {
                      faqId: fullFaq.id,
                      question: fullFaq.question,
                      answer: fullFaq.answer,
                      recommendation: parsed.recommendation
                    }
                  };
                }
              }
            } catch (e) {
              console.error("Generative deflection fallback failed parsing.");
            }
        }
    }

    return { suggestion: null };
  } catch (error) {
    console.error("Semantic logic error:", error);
    return { suggestion: null };
  }
}

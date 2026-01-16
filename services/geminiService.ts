
import { GoogleGenAI, Type } from "@google/genai";
import { ResumeAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeResume = async (resumeText: string, jobDescription?: string): Promise<ResumeAnalysis> => {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    Analise o seguinte currículo ${jobDescription ? 'em relação à descrição da vaga fornecida' : ''}.
    
    Currículo:
    ${resumeText}
    
    ${jobDescription ? `Descrição da Vaga:\n${jobDescription}` : ''}
    
    Forneça uma análise detalhada incluindo pontuação, pontos fortes, pontos a melhorar, habilidades extraídas e recomendações de otimização para sistemas ATS.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER, description: "Pontuação geral de 0 a 100" },
          summary: { type: Type.STRING, description: "Um breve resumo profissional da análise" },
          strengths: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "Lista de pontos fortes encontrados"
          },
          weaknesses: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "Lista de pontos fracos ou lacunas"
          },
          skills: {
            type: Type.OBJECT,
            properties: {
              technical: { type: Type.ARRAY, items: { type: Type.STRING } },
              soft: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["technical", "soft"]
          },
          recommendations: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "Dicas específicas para melhorar o currículo"
          },
          atsCompatibility: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.NUMBER },
              issues: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["score", "issues"]
          }
        },
        required: ["score", "summary", "strengths", "weaknesses", "skills", "recommendations", "atsCompatibility"]
      }
    }
  });

  const result = JSON.parse(response.text || '{}');
  return result as ResumeAnalysis;
};

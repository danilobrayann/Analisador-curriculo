
import { GoogleGenAI, Type } from "@google/genai";
import { ResumeAnalysis } from "../types";

// Fix: Always use process.env.API_KEY directly in the named parameter.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeResume = async (resumeText: string, jobDescription?: string): Promise<ResumeAnalysis> => {
  // Fix: Use gemini-3-pro-preview for complex reasoning and rewriting tasks.
  const model = "gemini-3-pro-preview";
  
  const prompt = `
    Analise o seguinte currículo ${jobDescription ? 'em relação à descrição da vaga fornecida' : ''}.
    
    Currículo:
    ${resumeText}
    
    ${jobDescription ? `Descrição da Vaga:\n${jobDescription}` : ''}
    
    Forneça uma análise detalhada incluindo pontuação, pontos fortes, pontos a melhorar, habilidades extraídas e recomendações de otimização para sistemas ATS.
    
    IMPORTANTE: No campo 'optimizedResume', você deve reescrever o currículo inteiro do usuário. 
    A formatação deve ser IMPECÁVEL, simulando um documento profissional de Word/PDF. 
    Use a seguinte estrutura:
    1. NOME COMPLETO (em destaque)
    2. Informações de Contato (Cidade, Telefone, E-mail, LinkedIn)
    3. Resumo Profissional (parágrafo impactante)
    4. Experiência Profissional (Empresa, Cargo, Período e Realizações em bullets)
    5. Formação Acadêmica
    6. Habilidades Técnicas e Certificações
    
    Utilize Markdown apenas para negrito (**Texto**) e títulos (# Título) para facilitar a leitura. O resultado deve ser o currículo pronto, sem comentários adicionais.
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
          optimizedResume: { 
            type: Type.STRING, 
            description: "Texto completo do currículo reescrito e formatado profissionalmente" 
          },
          atsCompatibility: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.NUMBER },
              issues: { 
                type: Type.ARRAY, 
                items: { 
                  type: Type.OBJECT,
                  properties: {
                    message: { type: Type.STRING },
                    severity: { type: Type.STRING, enum: ["high", "medium", "low"] },
                    type: { type: Type.STRING, enum: ["formatting", "keyword", "content", "structure"] }
                  },
                  required: ["message", "severity", "type"]
                } 
              }
            },
            required: ["score", "issues"]
          }
        },
        required: ["score", "summary", "strengths", "weaknesses", "skills", "recommendations", "optimizedResume", "atsCompatibility"]
      }
    }
  });

  // Fix: response.text is a property that returns the string output.
  const result = JSON.parse(response.text || '{}');
  return result as ResumeAnalysis;
};

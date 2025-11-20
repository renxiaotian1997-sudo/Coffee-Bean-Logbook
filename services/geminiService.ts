
import { GoogleGenAI, Type } from "@google/genai";
import { BeanData, Language } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const parseBeanDescription = async (description: string, language: Language = 'en'): Promise<Partial<BeanData>> => {
  const prompt = `
    Extract the coffee bean metadata from this description: "${description}".
    
    Output Language: ${language === 'zh' ? 'Chinese (Simplified)' : 'English'}
    
    Identify:
    1. Origin (Country/Region) - Map to standard coffee origins in ${language === 'zh' ? 'Chinese' : 'English'}.
    2. Process (Washed, Natural, Honey, etc.) - Map to standard process names in ${language === 'zh' ? 'Chinese' : 'English'}.
    3. Roast Level - Map to one of these exact values in ${language === 'zh' ? 'Chinese' : 'English'}: 
       ${language === 'zh' ? '["浅烘", "中浅烘", "中烘", "中深烘", "深烘"]' : '["Light", "Medium-Light", "Medium", "Medium-Dark", "Dark"]'}
    
    Return JSON. Keys: origin, process, roast.
    If specific fields are missing, return null for that field.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            origin: { type: Type.STRING, nullable: true },
            process: { type: Type.STRING, nullable: true },
            roast: { type: Type.STRING, nullable: true },
          }
        }
      }
    });

    const text = response.text;
    if (!text) return {};
    return JSON.parse(text) as Partial<BeanData>;
  } catch (error) {
    console.error("Error parsing bean description:", error);
    return {};
  }
};

export const getFlavorSuggestions = async (beanData: BeanData, language: Language = 'en'): Promise<string[]> => {
  const prompt = `
    Analyze the flavor profile for a coffee bean with the following characteristics:
    Origin: ${beanData.origin}
    Process: ${beanData.process}
    Roast Level: ${beanData.roast}
    
    Suggest 5 specific flavor notes (single words or short phrases) that are highly likely to be present in this coffee.
    Output Language: ${language === 'zh' ? 'Chinese (Simplified)' : 'English'}.
    
    Return the results as a JSON array of strings. 
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    
    const suggestions = JSON.parse(text) as string[];
    return suggestions.slice(0, 6);
  } catch (error) {
    console.error("Error fetching suggestions from Gemini:", error);
    return ["Chocolate", "Nutty", "Fruit", "Spice"]; // Fallback
  }
};

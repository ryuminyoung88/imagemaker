
import { GoogleGenAI, Part, Type } from "@google/genai";
import { Character, DramaScript } from "../types";

// Helper to create a new instance with the latest API key
const getAi = () => new GoogleGenAI({ apiKey: process.env.API_KEY! });

// Image generation using nano banana series model
const generateImageFromParts = async (parts: Part[], aspectRatio: string = '1:1'): Promise<string> => {
  if (!process.env.API_KEY) throw new Error("API_KEY가 없습니다.");
  try {
    const ai = getAi();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts },
      config: {
        // imageConfig is supported for gemini-2.5-flash-image
        imageConfig: { aspectRatio }
      },
    });
    
    // Find the image part by iterating through parts as per guidelines
    const candidates = response.candidates || [];
    for (const candidate of candidates) {
      const parts = candidate.content?.parts || [];
      for (const part of parts) {
        if (part.inlineData) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    throw new Error("이미지 생성 실패");
  } catch (error) {
    console.error(error);
    return `오류: ${error instanceof Error ? error.message : "알 수 없는 오류"}`;
  }
};

export const generateImage = async (prompt: string, aspectRatio: string = '1:1'): Promise<string> => {
  return generateImageFromParts([{ text: prompt }], aspectRatio);
};

export const generateImageWithReferences = async (
  imageReferences: { base64Data: string; mimeType: string }[],
  prompt: string,
  aspectRatio: string = '1:1'
): Promise<string> => {
  const parts: Part[] = [
    ...imageReferences.map(ref => ({ inlineData: { data: ref.base64Data, mimeType: ref.mimeType } })),
    { text: prompt }
  ];
  return generateImageFromParts(parts, aspectRatio);
};

// Drama script generation using gemini-3-pro-preview with JSON output
export const generateDramaScript = async (topic: string, characters: Character[]): Promise<DramaScript> => {
  const charContext = characters.map(c => `${c.name}(${c.age}세, ${c.job})`).join(", ");
  const prompt = `한국 시니어 롱폼 영상용 드라마 대본을 작성하세요.
  주제: ${topic}
  사용 가능한 캐릭터: ${charContext}
  
  출력은 반드시 JSON 형태여야 합니다:
  {
    "title": "드라마 제목",
    "synopsis": "줄거리 요약",
    "scenes": [{
      "sceneNumber": 1,
      "location": "장소 명칭",
      "description": "장면의 구체적 묘사",
      "dialogue": [{"characterName": "이름", "text": "대사"}],
      "imagePrompt": "Detailed English prompt for AI image generation. Must include: DSLR, photorealistic, cinematic lighting, 8k."
    }]
  }`;

  const ai = getAi();
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      thinkingConfig: { thinkingBudget: 4000 }
    }
  });

  // Access response text directly as property
  const resultText = response.text || "{}";
  return JSON.parse(resultText) as DramaScript;
};

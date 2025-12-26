
export interface Character {
  id: string;
  name: string;
  age: number;
  gender: '남성' | '여성' | '기타';
  nationality: '한국인' | '일본인' | '기타';
  job: string;
  imageUrl: string;
}

export interface Scene {
  location: string;
  action: string;
  emotion: string;
  selectedCharacterIds: string[];
  aspectRatio: '16:9' | '9:16';
}

export interface DramaScript {
  title: string;
  synopsis: string;
  scenes: {
    sceneNumber: number;
    location: string;
    description: string;
    dialogue: { characterName: string; text: string }[];
    imagePrompt: string;
  }[];
}


import React, { useState } from 'react';
import type { Character, DramaScript } from '../types';
import { generateDramaScript } from '../services/geminiService';

interface ScriptGeneratorProps {
  characters: Character[];
  onSceneSelected: (prompt: string, location: string) => void;
}

export const ScriptGenerator: React.FC<ScriptGeneratorProps> = ({ characters, onSceneSelected }) => {
  const [topic, setTopic] = useState('');
  const [script, setScript] = useState<DramaScript | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    if (!topic) return alert("주제를 입력해주세요.");
    setIsLoading(true);
    try {
      const result = await generateDramaScript(topic, characters);
      setScript(result);
    } catch (e) {
      alert("대본 생성 실패");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
      <h2 className="text-2xl font-black mb-4 flex items-center gap-2">
        <span className="bg-indigo-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-lg">1</span>
        시니어 사연 드라마 대본 작성기
      </h2>
      <div className="space-y-4">
        <textarea
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="예: 40년 만에 다시 만난 국민학교 동창들의 가을 나들이"
          className="w-full p-4 border rounded-lg bg-gray-50 dark:bg-gray-700 dark:border-gray-600 min-h-[120px] focus:ring-2 focus:ring-indigo-500 outline-none"
        />
        <button
          onClick={handleGenerate}
          disabled={isLoading}
          className="w-full py-4 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-gray-400"
        >
          {isLoading ? "감동적인 시나리오를 집필 중입니다..." : "AI 드라마 대본 생성"}
        </button>

        {script && (
          <div className="mt-8 space-y-6">
            <div className="border-l-4 border-indigo-500 pl-4 py-2">
              <h3 className="text-2xl font-black text-indigo-500">{script.title}</h3>
              <p className="text-sm opacity-70 mt-1">{script.synopsis}</p>
            </div>
            <div className="grid gap-4">
              {script.scenes.map((scene) => (
                <div key={scene.sceneNumber} className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-bold text-lg">장면 {scene.sceneNumber}: {scene.location}</span>
                    <button
                      onClick={() => onSceneSelected(scene.imagePrompt, scene.location)}
                      className="bg-green-600 text-white text-xs px-3 py-1.5 rounded-full hover:bg-green-700 font-bold transition-transform hover:scale-105"
                    >
                      이미지 생성 🎨
                    </button>
                  </div>
                  <p className="text-sm italic mb-4 opacity-80">{scene.description}</p>
                  <div className="space-y-2">
                    {scene.dialogue.map((d, i) => (
                      <div key={i} className="text-sm">
                        <span className="font-bold text-indigo-400">[{d.characterName}]</span> {d.text}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

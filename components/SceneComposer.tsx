import React from 'react';
import type { Character, Scene } from '../types';

interface SceneComposerProps {
  characters: Character[];
  scene: Scene;
  setScene: React.Dispatch<React.SetStateAction<Scene>>;
  onGenerateScene: () => void;
  isLoading: boolean;
}

const CameraIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
    </svg>
);

const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
);

const InfoIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 inline-block" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
    </svg>
);


export const SceneComposer: React.FC<SceneComposerProps> = ({ characters, scene, setScene, onGenerateScene, isLoading }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setScene(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };
  
  const handleCharacterSelect = (characterId: string) => {
     setScene(prev => {
        const newIds = prev.selectedCharacterIds.includes(characterId)
            ? prev.selectedCharacterIds.filter(id => id !== characterId)
            : [...prev.selectedCharacterIds, characterId];
        return { ...prev, selectedCharacterIds: newIds };
     });
  }

  const locationPresets = ["도서관", "공원", "전통 시장", "아파트 단지", "병원", "카페", "버스 정류장"];
  const selectedCharacters = characters.filter(c => scene.selectedCharacterIds.includes(c.id));

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg mt-6 border border-gray-200 dark:border-gray-700">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4 flex items-center">
        <CameraIcon /> 장면 구성
      </h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">캐릭터 선택</label>
          {characters.length > 0 ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {characters.map(char => {
                const isSelected = scene.selectedCharacterIds.includes(char.id);
                return (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => handleCharacterSelect(char.id)}
                    className={`relative rounded-lg overflow-hidden border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-800 ${isSelected ? 'border-indigo-500' : 'border-transparent hover:border-indigo-400'}`}
                    aria-label={`Select character ${char.name}`}
                  >
                    <img src={char.imageUrl} alt={char.name} className="w-full h-auto aspect-square object-cover" />
                    <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 p-1 text-center">
                      <p className="text-white text-xs font-semibold truncate">{char.name}</p>
                    </div>
                    {isSelected && (
                      <div className="absolute inset-0 bg-indigo-700 bg-opacity-60 flex items-center justify-center">
                        <CheckIcon />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-4 px-2 bg-gray-50 dark:bg-gray-700 rounded-md border border-gray-200 dark:border-gray-600">
                <p className="text-sm text-gray-500 dark:text-gray-400">생성된 캐릭터가 없습니다.</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">"캐릭터 관리" 섹션에서 캐릭터를 추가해주세요.</p>
            </div>
          )}
        </div>
        <div>
          <label htmlFor="location" className="block text-sm font-medium text-gray-700 dark:text-gray-300">장소</label>
          <input type="text" name="location" id="location" list="location-presets" value={scene.location} onChange={handleChange} placeholder="예: 공원" className="mt-1 w-full p-2 border rounded-md bg-gray-50 dark:bg-gray-700 dark:text-white dark:border-gray-600" />
          <datalist id="location-presets">
            {locationPresets.map(loc => <option key={loc} value={loc} />)}
          </datalist>
        </div>
        <div>
          <label htmlFor="action" className="block text-sm font-medium text-gray-700 dark:text-gray-300">행동 / 상황 설명</label>
          <input type="text" name="action" id="action" value={scene.action} onChange={handleChange} placeholder="예: 벤치에 앉아 책을 읽고 있다" className="mt-1 w-full p-2 border rounded-md bg-gray-50 dark:bg-gray-700 dark:text-white dark:border-gray-600" />
        </div>
        {selectedCharacters.length > 1 && (
             <div className="p-3 bg-blue-50 dark:bg-gray-700 rounded-lg border border-blue-200 dark:border-blue-500">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                    <InfoIcon />
                    <span className="font-bold">프롬프트 팁:</span> 캐릭터 이름을 사용하여 구체적인 행동을 묘사하세요. 예를 들어: "{selectedCharacters[0].name}은 책을 읽고 있고, {selectedCharacters[1].name}은 창밖을 보고 있다."
                </p>
            </div>
        )}
        <div>
          <label htmlFor="emotion" className="block text-sm font-medium text-gray-700 dark:text-gray-300">감정 / 분위기</label>
          <input type="text" name="emotion" id="emotion" value={scene.emotion} onChange={handleChange} placeholder="예: 온화한 표정으로" className="mt-1 w-full p-2 border rounded-md bg-gray-50 dark:bg-gray-700 dark:text-white dark:border-gray-600" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">비율</label>
          <fieldset className="mt-2">
            <legend className="sr-only">Aspect Ratio</legend>
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <input id="ratio-long" name="aspectRatio" type="radio" value="16:9" checked={scene.aspectRatio === '16:9'} onChange={handleChange} className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300" />
                <label htmlFor="ratio-long" className="ml-2 block text-sm text-gray-900 dark:text-gray-300">
                  가로형 (16:9)
                </label>
              </div>
              <div className="flex items-center">
                <input id="ratio-short" name="aspectRatio" type="radio" value="9:16" checked={scene.aspectRatio === '9:16'} onChange={handleChange} className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300" />
                <label htmlFor="ratio-short" className="ml-2 block text-sm text-gray-900 dark:text-gray-300">
                  세로형 (9:16)
                </label>
              </div>
            </div>
          </fieldset>
        </div>
        <button onClick={onGenerateScene} disabled={scene.selectedCharacterIds.length === 0 || !scene.location || !scene.action || isLoading} className="w-full px-4 py-3 bg-indigo-600 text-white font-bold rounded-md hover:bg-indigo-700 disabled:bg-indigo-300 dark:disabled:bg-indigo-800 disabled:cursor-not-allowed transition-colors duration-200">
          {isLoading ? '생성 중...' : '장면 생성'}
        </button>
      </div>
    </div>
  );
};
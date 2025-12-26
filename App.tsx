
import React, { useState, useEffect } from 'react';
import type { Character, Scene } from './types';
import { CharacterManager } from './components/CharacterManager';
import { SceneComposer } from './components/SceneComposer';
import { ImageDisplay } from './components/ImageDisplay';
import { generateImageWithReferences } from './services/geminiService';
import { EditCharacterModal } from './components/EditCharacterModal';
import { ScriptGenerator } from './components/ScriptGenerator';
import { ImageExtender } from './components/ImageExtender';

type Tab = 'script' | 'maker' | 'extend';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('script');
  const [characters, setCharacters] = useState<Character[]>(() => {
    try {
      const saved = localStorage.getItem('characters');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [scene, setScene] = useState<Scene>({
    location: '공원',
    action: '벤치에 앉아 생각에 잠겨 있다',
    emotion: '평온하고 아련한 표정으로',
    selectedCharacterIds: [],
    aspectRatio: '16:9',
  });
  
  const [imageUrl, setImageUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [editingCharacter, setEditingCharacter] = useState<Character | null>(null);
  
  useEffect(() => {
    localStorage.setItem('characters', JSON.stringify(characters));
  }, [characters]);

  const extractImageData = (dataUrl: string) => {
    const [header, base64Data] = dataUrl.split(',');
    const mimeType = header.match(/:(.*?);/)?.[1] || 'image/png';
    return { base64Data, mimeType };
  };

  const handleGenerateScene = async (customPrompt?: string) => {
    const selectedCharacters = characters.filter(c => scene.selectedCharacterIds.includes(c.id));
    if (selectedCharacters.length === 0 && !customPrompt) {
        alert("최소한 한 명 이상의 캐릭터를 선택해주세요.");
        return;
    }

    setIsLoading(true);
    setImageUrl('');
    setLoadingMessage('장면 생성 중...');

    try {
        const imageReferences = selectedCharacters.map(c => extractImageData(c.imageUrl));
        const prompt = customPrompt || 
          `DSLR hyper-realistic scene: ${selectedCharacters.map(c => c.name).join(', ')} at ${scene.location}, ${scene.action} ${scene.emotion}. Cinematic lighting, high fidelity.`;

        const finalUrl = await generateImageWithReferences(imageReferences, prompt, scene.aspectRatio);
        setImageUrl(finalUrl);
        if (activeTab !== 'maker') setActiveTab('maker');
    } catch (error) {
        setImageUrl(`오류: 생성 실패.`);
    } finally {
        setIsLoading(false);
        setLoadingMessage('');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 font-sans">
      <div className="max-w-7xl mx-auto p-4 md:p-8">
        <header className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-indigo-600 dark:text-indigo-400">
            시니어 롱폼 <span className="text-gray-900 dark:text-white">AI 이미지 메이커</span>
          </h1>
          <p className="mt-4 text-gray-600 dark:text-gray-400 font-medium">감동적인 사연을 기획하고 고퀄리티 영상 소스로 완성하세요</p>
          
          <nav className="flex justify-center mt-10 p-1 bg-gray-200 dark:bg-gray-800 rounded-2xl max-w-2xl mx-auto">
            {[
              { id: 'script', label: '1. 대본 작성' },
              { id: 'maker', label: '2. 캐릭터 & 이미지' },
              { id: 'extend', label: '3. 배경 확장' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as Tab)}
                className={`flex-1 py-3 px-6 rounded-xl font-bold transition-all ${
                  activeTab === tab.id 
                  ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-300 shadow-lg' 
                  : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-8">
            {activeTab === 'script' && (
              <ScriptGenerator 
                characters={characters} 
                onSceneSelected={(prompt, loc) => {
                  setScene({...scene, location: loc});
                  handleGenerateScene(prompt);
                }} 
              />
            )}
            
            {activeTab === 'maker' && (
              <>
                <CharacterManager 
                  characters={characters} 
                  addCharacter={c => setCharacters([...characters, c])} 
                  onEdit={setEditingCharacter}
                />
                <SceneComposer 
                  characters={characters} 
                  scene={scene} 
                  setScene={setScene} 
                  onGenerateScene={() => handleGenerateScene()}
                  isLoading={isLoading}
                />
              </>
            )}

            {activeTab === 'extend' && (
              <ImageExtender 
                currentImageUrl={imageUrl} 
                onExtended={setImageUrl} 
              />
            )}
          </div>
          
          <div className="lg:col-span-5 sticky top-8">
            <ImageDisplay 
              imageUrl={imageUrl} 
              isLoading={isLoading} 
              onEditImage={async (prompt) => {
                setIsLoading(true);
                const { base64Data, mimeType } = extractImageData(imageUrl);
                const result = await generateImageWithReferences([{ base64Data, mimeType }], prompt, scene.aspectRatio);
                setImageUrl(result);
                setIsLoading(false);
              }} 
              loadingMessage={loadingMessage}
            />
            <div className="mt-4 p-5 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl border border-indigo-100 dark:border-indigo-800">
              <h4 className="font-black text-indigo-700 dark:text-indigo-300 mb-2">💡 제작 가이드</h4>
              <ol className="text-sm space-y-2 text-indigo-900/70 dark:text-indigo-300/70 list-decimal pl-4">
                <li><strong>대본 작성</strong>에서 사연을 입력해 영감을 얻으세요.</li>
                <li><strong>이미지 생성</strong> 버튼을 누르면 해당 씬의 프롬프트가 적용됩니다.</li>
                <li><strong>배경 확장</strong>에서 가로형 영상을 위한 와이드 소스를 완성하세요.</li>
              </ol>
            </div>
          </div>
        </main>

        {editingCharacter && (
          <EditCharacterModal 
            character={editingCharacter}
            onSave={updated => {
              setCharacters(characters.map(c => c.id === updated.id ? updated : c));
              setEditingCharacter(null);
            }}
            onClose={() => setEditingCharacter(null)}
          />
        )}
      </div>
    </div>
  );
}

export default App;


import React, { useState } from 'react';
import type { Character } from '../types';
import { generateImage } from '../services/geminiService';

interface CharacterManagerProps {
  characters: Character[];
  addCharacter: (character: Character) => void;
  onEdit: (character: Character) => void;
}

const UserIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
    </svg>
);

const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
    </svg>
);

const SparklesIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 9a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM15 2a1 1 0 011 1v1h1a1 1 0 110 2h-1v1a1 1 0 11-2 0V6h-1a1 1 0 110-2h1V3a1 1 0 011-1zm-5 4a1 1 0 011-1h2a1 1 0 110 2h-2a1 1 0 01-1-1zm0 9a1 1 0 011-1h2a1 1 0 110 2h-2a1 1 0 01-1-1z" clipRule="evenodd" />
    </svg>
);

const EditIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
    </svg>
);

export const CharacterManager: React.FC<CharacterManagerProps> = ({ characters, addCharacter, onEdit }) => {
  const [newCharacter, setNewCharacter] = useState<Omit<Character, 'id' | 'imageUrl'>>({
    name: '',
    age: 65,
    gender: '남성',
    nationality: '한국인',
    job: '',
  });
  const [previewImageUrl, setPreviewImageUrl] = useState('');
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setNewCharacter(prev => ({ ...prev, [name]: type === 'number' ? parseInt(value, 10) : value }));
  };

  const handleGeneratePreview = async () => {
    if (!newCharacter.name || !newCharacter.job) {
      alert("이름과 직업을 먼저 입력해주세요.");
      return;
    }
    setIsPreviewLoading(true);
    setPreviewImageUrl('');
    try {
      const genderMap: Record<string, string> = { '남성': 'Male', '여성': 'Female', '기타': 'Other' };
      const nationalityMap: Record<string, string> = { '한국인': 'Korean', '일본인': 'Japanese', '기타': 'Asian' };
      
      const englishGender = genderMap[newCharacter.gender] || 'Male';
      const englishNationality = nationalityMap[newCharacter.nationality] || 'Korean';
      
      const prompt = `A hyper-realistic photo of a character portrait. The character is ${newCharacter.name}, a ${newCharacter.age}-year-old ${englishNationality} ${englishGender} who works as a ${newCharacter.job}. 
      Invent a unique and realistic ${englishNationality} appearance for this character, reflecting authentic ethnic facial features and senior age details. 
      Give them clothing suitable for their job and ${englishNationality} culture. 
      The photo should be a clear, front-facing headshot strictly centered in the frame.
      The background must be a solid, neutral color.
      DSLR hyper-realistic style, 50mm lens, professional studio lighting, 8k resolution.`;
      
      const url = await generateImage(prompt, '16:9');
      if (!url.startsWith('오류:')) {
        setPreviewImageUrl(url);
      } else {
        alert(url);
      }
    } catch (error) {
      console.error("Error generating preview:", error);
      alert("이미지 생성 중 오류가 발생했습니다.");
    } finally {
      setIsPreviewLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCharacter.name && newCharacter.job && previewImageUrl && !previewImageUrl.startsWith('오류:')) {
      addCharacter({
        ...newCharacter,
        id: Date.now().toString(),
        imageUrl: previewImageUrl,
      } as Character);
      resetForm();
    } else {
      alert("캐릭터를 추가하기 전에 미리보기 이미지를 생성해주세요.");
    }
  };

  const resetForm = () => {
    setNewCharacter({ name: '', age: 65, gender: '남성', nationality: '한국인', job: '' });
    setPreviewImageUrl('');
    setShowForm(false);
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
        <UserIcon /> 2. 캐릭터 & 이미지 관리
      </h2>
      <div className="space-y-4">
        {characters.map(char => (
          <div key={char.id} className="flex items-center justify-between gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
            <div className="flex items-center gap-4 flex-grow">
                <img src={char.imageUrl} alt={char.name} className="w-16 h-16 rounded-full object-cover bg-gray-300 shadow-sm" />
                <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-gray-900 dark:text-white">{char.name}</p>
                      <span className="text-[10px] px-1.5 py-0.5 bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300 rounded uppercase font-bold">{char.nationality}</span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{char.age}세 • {char.job}</p>
                </div>
            </div>
            <button
              onClick={() => onEdit(char)}
              className="p-2 text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-full transition-all"
            >
              <EditIcon />
            </button>
          </div>
        ))}
        {showForm ? (
          <form onSubmit={handleSubmit} className="p-5 border-2 border-indigo-100 dark:border-gray-700 rounded-xl space-y-4 bg-indigo-50/30 dark:bg-gray-900/30">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">이름</label>
                <input type="text" name="name" value={newCharacter.name} onChange={handleChange} placeholder="예: 타나카 상" className="w-full p-2.5 border rounded-lg bg-white dark:bg-gray-800 dark:text-white dark:border-gray-700 outline-none focus:ring-2 focus:ring-indigo-500" required />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">국적</label>
                <select name="nationality" value={newCharacter.nationality} onChange={handleChange} className="w-full p-2.5 border rounded-lg bg-white dark:bg-gray-800 dark:text-white dark:border-gray-700 outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="한국인">한국인</option>
                  <option value="일본인">일본인</option>
                  <option value="기타">기타</option>
                </select>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">나이</label>
                <input type="number" name="age" value={newCharacter.age} onChange={handleChange} className="w-full p-2.5 border rounded-lg bg-white dark:bg-gray-800 dark:text-white dark:border-gray-700 outline-none focus:ring-2 focus:ring-indigo-500" required />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">성별</label>
                <select name="gender" value={newCharacter.gender} onChange={handleChange} className="w-full p-2.5 border rounded-lg bg-white dark:bg-gray-800 dark:text-white dark:border-gray-700 outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="남성">남성</option>
                  <option value="여성">여성</option>
                  <option value="기타">기타</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">직업</label>
              <input type="text" name="job" value={newCharacter.job} onChange={handleChange} placeholder="예: 은퇴한 교수, 꽃집 주인" className="w-full p-2.5 border rounded-lg bg-white dark:bg-gray-800 dark:text-white dark:border-gray-700 outline-none focus:ring-2 focus:ring-indigo-500" required />
            </div>

            <button type="button" onClick={handleGeneratePreview} disabled={isPreviewLoading || !newCharacter.name} className="w-full flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 font-bold transition-all shadow-md">
              <SparklesIcon /> {isPreviewLoading ? 'AI가 초상화 그리는 중...' : '캐릭터 미리보기 생성'}
            </button>
            
            {previewImageUrl && !previewImageUrl.startsWith('오류:') && (
                <div className="flex justify-center p-2 bg-white dark:bg-gray-800 rounded-lg border border-indigo-100 dark:border-gray-700">
                    <img src={previewImageUrl} alt="Preview" className="w-32 h-32 rounded-full object-cover border-4 border-indigo-500 shadow-xl" />
                </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={resetForm} className="px-4 py-2 text-gray-500 font-bold hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">취소</button>
                <button type="submit" disabled={!previewImageUrl || isPreviewLoading} className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 shadow-lg disabled:bg-gray-400">캐릭터 확정</button>
            </div>
          </form>
        ) : (
          <button onClick={() => setShowForm(true)} className="w-full py-4 border-2 border-dashed border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-all font-bold flex items-center justify-center">
            <PlusIcon /> 새 시니어 캐릭터 추가
          </button>
        )}
      </div>
    </div>
  );
};

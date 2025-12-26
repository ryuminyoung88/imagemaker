
import React, { useState, useEffect } from 'react';
import type { Character } from '../types';
import { generateImage } from '../services/geminiService';

interface EditCharacterModalProps {
  character: Character;
  onSave: (character: Character) => void;
  onClose: () => void;
}

const SparklesIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 9a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM15 2a1 1 0 011 1v1h1a1 1 0 110 2h-1v1a1 1 0 11-2 0V6h-1a1 1 0 110-2h1V3a1 1 0 011-1zm-5 4a1 1 0 011-1h2a1 1 0 110 2h-2a1 1 0 01-1-1zm0 9a1 1 0 011-1h2a1 1 0 110 2h-2a1 1 0 01-1-1z" clipRule="evenodd" />
    </svg>
);

export const EditCharacterModal: React.FC<EditCharacterModalProps> = ({ character, onSave, onClose }) => {
  const [formData, setFormData] = useState<Character>(character);
  const [isRegenerating, setIsRegenerating] = useState(false);

  useEffect(() => {
    setFormData(character);
  }, [character]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'number' ? parseInt(value, 10) : value }));
  };

  const handleRegenerateImage = async () => {
    setIsRegenerating(true);
    try {
      const genderMap: Record<string, string> = { '남성': 'Male', '여성': 'Female', '기타': 'Other' };
      const nationalityMap: Record<string, string> = { '한국인': 'Korean', '일본인': 'Japanese', '기타': 'Asian' };
      
      const englishGender = genderMap[formData.gender] || 'Male';
      const englishNationality = nationalityMap[formData.nationality] || 'Korean';

      const prompt = `A hyper-realistic photo of a character portrait. The character is ${formData.name}, a ${formData.age}-year-old ${englishNationality} ${englishGender} who works as a ${formData.job}. 
      Ensure consistent and authentic ${englishNationality} features. DSLR hyper-realistic style, professional studio lighting.`;
      
      const url = await generateImage(prompt, '16:9');
      if (!url.startsWith('오류:')) {
        setFormData(prev => ({ ...prev, imageUrl: url }));
      } else {
        alert(url);
      }
    } catch (error) {
      console.error("Error regenerating image:", error);
      alert("이미지 재생성 오류");
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 w-full max-w-md space-y-6 border border-indigo-100 dark:border-gray-700" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-black text-gray-900 dark:text-white">캐릭터 정보 수정</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-6 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
            <img src={formData.imageUrl} alt={formData.name} className="w-24 h-24 rounded-full object-cover border-4 border-white dark:border-gray-700 shadow-md" />
            <button type="button" onClick={handleRegenerateImage} disabled={isRegenerating} className="flex-grow flex items-center justify-center px-4 py-2.5 bg-green-600 text-white text-sm font-bold rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-all shadow-sm">
              <SparklesIcon /> {isRegenerating ? '생성 중...' : '이미지 재생성'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500">이름</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full p-2.5 border rounded-lg bg-white dark:bg-gray-700 dark:text-white dark:border-gray-600 outline-none focus:ring-2 focus:ring-indigo-500" required />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500">국적</label>
              <select name="nationality" value={formData.nationality} onChange={handleChange} className="w-full p-2.5 border rounded-lg bg-white dark:bg-gray-700 dark:text-white dark:border-gray-600 outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="한국인">한국인</option>
                <option value="일본인">일본인</option>
                <option value="기타">기타</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500">나이</label>
              <input type="number" name="age" value={formData.age} onChange={handleChange} className="w-full p-2.5 border rounded-lg bg-white dark:bg-gray-700 dark:text-white dark:border-gray-600 outline-none focus:ring-2 focus:ring-indigo-500" required />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500">성별</label>
              <select name="gender" value={formData.gender} onChange={handleChange} className="w-full p-2.5 border rounded-lg bg-white dark:bg-gray-700 dark:text-white dark:border-gray-600 outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="남성">남성</option>
                <option value="여성">여성</option>
                <option value="기타">기타</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500">직업</label>
            <input type="text" name="job" value={formData.job} onChange={handleChange} className="w-full p-2.5 border rounded-lg bg-white dark:bg-gray-700 dark:text-white dark:border-gray-600 outline-none focus:ring-2 focus:ring-indigo-500" required />
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 py-3 border border-gray-300 dark:border-gray-600 rounded-lg font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">취소</button>
            <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 shadow-lg transition-all">변경사항 저장</button>
          </div>
        </form>
      </div>
    </div>
  );
};

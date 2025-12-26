import React, { useState } from 'react';

interface ImageDisplayProps {
  imageUrl: string;
  isLoading: boolean;
  onEditImage: (editPrompt: string) => void;
  loadingMessage?: string;
}

const ImageIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
    </svg>
);

const PencilIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
        <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
    </svg>
);

export const ImageDisplay: React.FC<ImageDisplayProps> = ({ imageUrl, isLoading, onEditImage, loadingMessage }) => {
  const [editPrompt, setEditPrompt] = useState('');

  const handleEdit = () => {
    if (editPrompt.trim()) {
      onEditImage(editPrompt);
      setEditPrompt('');
    }
  };

  const isError = imageUrl.startsWith('오류:');
  const hasImage = imageUrl && !isError;

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg space-y-6 border border-gray-200 dark:border-gray-700">
      <div>
        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-3 flex items-center">
            <ImageIcon /> 결과 이미지
        </h3>
        <div className="aspect-video bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center overflow-hidden border-2 border-dashed border-gray-300 dark:border-gray-600">
          {isLoading ? (
            <div className="text-center">
                <svg className="animate-spin h-10 w-10 text-indigo-500 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <p className="mt-4 text-gray-600 dark:text-gray-300">{loadingMessage || '작업 중입니다...'}</p>
            </div>
          ) : imageUrl ? (
             isError ? (
                <div className="p-4 text-red-500">{imageUrl}</div>
             ) : (
                <img src={imageUrl} alt="Generated content" className="w-full h-full object-contain" />
             )
          ) : (
            <p className="text-gray-500 dark:text-gray-400">이미지가 여기에 표시됩니다.</p>
          )}
        </div>
      </div>

      {hasImage && (
        <div className="space-y-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center">
                <PencilIcon /> 이미지 수정
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">이미지에서 수정하고 싶은 부분을 설명해주세요.</p>
            <div className="flex gap-2">
                <input 
                    type="text" 
                    value={editPrompt}
                    onChange={(e) => setEditPrompt(e.target.value)}
                    placeholder="예: 미소 짓게 해줘, 모자를 씌워줘" 
                    className="flex-grow p-2 border rounded-md bg-gray-50 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                    disabled={isLoading}
                    onKeyDown={(e) => e.key === 'Enter' && handleEdit()}
                />
                <button 
                    onClick={handleEdit} 
                    disabled={!editPrompt.trim() || isLoading} 
                    className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 disabled:bg-blue-300 dark:disabled:bg-blue-800 disabled:cursor-not-allowed transition-colors duration-200"
                >
                    적용
                </button>
            </div>
        </div>
      )}
    </div>
  );
};
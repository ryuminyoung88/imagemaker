
import React, { useState } from 'react';
import { generateImageWithReferences } from '../services/geminiService';

interface ImageExtenderProps {
  currentImageUrl: string;
  onExtended: (url: string) => void;
}

export const ImageExtender: React.FC<ImageExtenderProps> = ({ currentImageUrl, onExtended }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [direction, setDirection] = useState('both sides');

  const handleExtend = async () => {
    if (!currentImageUrl || currentImageUrl.startsWith('오류:')) return alert("확장할 원본 이미지가 필요합니다.");
    setIsLoading(true);
    try {
      const [header, data] = currentImageUrl.split(',');
      const mimeType = header.match(/:(.*?);/)?.[1] || 'image/png';
      
      const prompt = `Based on this reference image, seamlessly extend the environment to the ${direction}. 
      Maintain perfect consistency of the characters, lighting, and art style. 
      Create a cinematic, extra-wide panorama view suitable for 16:9 long-form video. 
      Add more surrounding details like traditional Korean scenery or appropriate modern settings.
      DSLR style, high resolution, hyper-realistic, no stitching lines.`;

      const result = await generateImageWithReferences([{ base64Data: data, mimeType }], prompt, '16:9');
      onExtended(result);
    } catch (e) {
      alert("배경 확장 중 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
      <h2 className="text-2xl font-black mb-4 flex items-center gap-2">
        <span className="bg-indigo-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-lg">3</span>
        시니어 롱폼 이미지 확장기
      </h2>
      <div className="space-y-4">
        <div className="aspect-video bg-gray-100 dark:bg-gray-900 rounded-lg overflow-hidden border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center relative">
          {currentImageUrl ? (
            <img src={currentImageUrl} className="w-full h-full object-contain" alt="Current" />
          ) : (
            <p className="text-gray-500">생성된 이미지를 선택하세요.</p>
          )}
          {isLoading && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin h-10 w-10 border-4 border-indigo-500 border-t-transparent rounded-full mx-auto"></div>
                <p className="text-white mt-2 font-bold">배경 확장 중...</p>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          {['left', 'right', 'both sides'].map((dir) => (
            <button
              key={dir}
              onClick={() => setDirection(dir)}
              className={`py-3 text-xs rounded-lg font-bold border transition-all ${
                direction === dir 
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' 
                : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600'
              }`}
            >
              {dir === 'left' ? '왼쪽 확장' : dir === 'right' ? '오른쪽 확장' : '양방향 확장'}
            </button>
          ))}
        </div>

        <button
          onClick={handleExtend}
          disabled={isLoading || !currentImageUrl}
          className="w-full py-5 bg-indigo-600 text-white font-black rounded-xl hover:bg-indigo-700 disabled:bg-gray-500 shadow-xl transition-all"
        >
          {isLoading ? "롱폼용 파노라마 생성 중..." : "시네마틱 와이드 확장"}
        </button>
      </div>
    </div>
  );
};

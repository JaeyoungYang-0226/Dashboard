import React from 'react';
import { Loader2, FileText, Sparkles } from 'lucide-react';

interface LoadingOverlayProps {
  isVisible: boolean;
  message?: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  isVisible,
  message = '보고서 생성 중...',
}) => {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl p-8 max-w-sm w-full shadow-2xl border border-slate-200 text-center flex flex-col items-center animate-in fade-in zoom-in-95 duration-200">
        
        {/* Animated Icon Ring */}
        <div className="relative mb-5 flex items-center justify-center">
          <div className="w-16 h-16 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center text-blue-600">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        <h3 className="text-lg font-bold text-slate-900 mb-1 flex items-center gap-1.5 justify-center">
          <span>{message}</span>
          <Sparkles className="w-4 h-4 text-blue-500 animate-pulse" />
        </h3>

        <p className="text-xs text-slate-500 mb-4">
          선택한 필터와 날짜 조건을 기준으로 정량 데이터를 집계하고 주간 보고서를 자동 작성하고 있습니다.
        </p>

        {/* Animated Dots Progress */}
        <div className="flex items-center justify-center space-x-1.5">
          <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:-0.3s]" />
          <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:-0.15s]" />
          <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" />
        </div>

      </div>
    </div>
  );
};

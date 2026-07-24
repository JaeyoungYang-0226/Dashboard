import React from 'react';
import { FileText, RefreshCw, Plus, Globe, Sparkles, Link2 } from 'lucide-react';

interface HeaderProps {
  totalCount: number;
  filteredCount: number;
  onOpenReport: () => void;
  onOpenAddModal: () => void;
  onResetAll: () => void;
  isGeneratingReport: boolean;
  onOpenGoogleSheetSync?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  totalCount,
  filteredCount,
  onOpenReport,
  onOpenAddModal,
  onResetAll,
  isGeneratingReport,
  onOpenGoogleSheetSync,
}) => {
  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-20 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-900/60 text-blue-300 border border-blue-700/50">
                  DEFENSE EXPORT RFI
                </span>
                <span className="text-xs text-slate-400">시스템 작성일 : 2026-07-23</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                해외 기술질의(RFI) 대응 현황 대시보드
              </h1>
            </div>
          </div>

          {/* Right Action Bar */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {onOpenGoogleSheetSync && (
              <button
                onClick={onOpenGoogleSheetSync}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-emerald-300 bg-emerald-950/80 hover:bg-emerald-900 rounded-md border border-emerald-700/60 transition-colors"
                title="Google Sheets /tq 데이터 연동"
              >
                <Link2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>구글 시트 연동</span>
              </button>
            )}

            <button
              onClick={onResetAll}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 hover:text-white rounded-md border border-slate-700 transition-colors"
              title="필터 및 데이터 초기화"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>초기화</span>
            </button>

            <button
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-white bg-slate-800 hover:bg-slate-700 rounded-md border border-slate-700 transition-colors"
            >
              <Plus className="w-4 h-4 text-slate-300" />
              <span>신규 RFI 등록</span>
            </button>

            {/* Primary Action Button: 주간 보고서 생성 */}
            <button
              onClick={onOpenReport}
              disabled={isGeneratingReport}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 rounded-md shadow-md shadow-blue-900/40 border border-blue-500/50 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
            >
              <FileText className="w-4 h-4" />
              <span>주간 보고서 생성</span>
              <Sparkles className="w-3.5 h-3.5 text-blue-200" />
            </button>
          </div>
        </div>

        {/* Data Badge Counter Bar */}
        <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center space-x-4">
            <span>
              전체 DB : <strong className="text-white font-medium">{totalCount}</strong>건
            </span>
            <span className="text-slate-600">|</span>
            <span>
              현재 필터 적용 : <strong className="text-blue-400 font-semibold">{filteredCount}</strong>건
            </span>
          </div>
          <div className="hidden sm:block text-slate-400 italic">
            * 필터 적용 조건을 기준으로 주간 보고서가 즉시 생성됩니다.
          </div>
        </div>
      </div>
    </header>
  );
};

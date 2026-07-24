import React, { useState } from 'react';
import { RFIItem } from '../types';
import { FileSpreadsheet, CheckCircle2, RefreshCw, PlusCircle, X, AlertCircle } from 'lucide-react';

interface ExcelImportModalProps {
  isOpen: boolean;
  fileName: string;
  parsedItems: RFIItem[];
  onClose: () => void;
  onConfirm: (mode: 'replace' | 'merge') => void;
}

export const ExcelImportModal: React.FC<ExcelImportModalProps> = ({
  isOpen,
  fileName,
  parsedItems,
  onClose,
  onConfirm,
}) => {
  const [importMode, setImportMode] = useState<'replace' | 'merge'>('replace');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full overflow-hidden border border-slate-200">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-white">엑셀 데이터 업로드 & 업데이트</h2>
              <p className="text-[11px] text-slate-400 font-mono">{fileName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 text-xs text-slate-700">
          {/* Summary Box */}
          <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <div>
                <p className="font-semibold text-emerald-950 text-xs">
                  엑셀 파일 읽기 완료: 총 <span className="text-emerald-700 font-bold">{parsedItems.length}</span>건의 RFI 데이터 파싱됨
                </p>
                <p className="text-[11px] text-emerald-700/80 mt-0.5">
                  관리번호, 국가, 대상체계, 질의제목, 처리상태 등 주요 필드가 포함되었습니다.
                </p>
              </div>
            </div>
          </div>

          {/* Import Mode Selection */}
          <div>
            <label className="block text-slate-800 font-semibold mb-2 text-xs">
              업데이트 방식 선택
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Option 1: Replace */}
              <div
                onClick={() => setImportMode('replace')}
                className={`p-3.5 border rounded-xl cursor-pointer transition-all ${
                  importMode === 'replace'
                    ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center space-x-2 font-semibold text-slate-900 text-xs">
                    <RefreshCw className="w-4 h-4 text-blue-600" />
                    <span>전체 데이터 교체 (Replace)</span>
                  </div>
                  <input
                    type="radio"
                    name="importMode"
                    checked={importMode === 'replace'}
                    onChange={() => setImportMode('replace')}
                    className="accent-slate-900"
                  />
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  기존 데이터를 모두 삭제하고, <strong>업로드한 엑셀 파일 목록({parsedItems.length}건)으로 전체 업데이트</strong>합니다.
                </p>
              </div>

              {/* Option 2: Merge */}
              <div
                onClick={() => setImportMode('merge')}
                className={`p-3.5 border rounded-xl cursor-pointer transition-all ${
                  importMode === 'merge'
                    ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center space-x-2 font-semibold text-slate-900 text-xs">
                    <PlusCircle className="w-4 h-4 text-emerald-600" />
                    <span>기존 데이터에 병합 (Merge)</span>
                  </div>
                  <input
                    type="radio"
                    name="importMode"
                    checked={importMode === 'merge'}
                    onChange={() => setImportMode('merge')}
                    className="accent-slate-900"
                  />
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  동일한 관리번호는 엑셀 내용으로 업데이트하고, 신규 항목은 기존 내역 목록에 추가합니다.
                </p>
              </div>
            </div>
          </div>

          {/* Data Preview Table */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-semibold text-slate-800 text-xs">업로드 데이터 미리보기 (상위 5건)</span>
              <span className="text-[11px] text-slate-400">미리보기 미리 검토</span>
            </div>
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
              <div className="overflow-x-auto max-h-48">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr className="bg-slate-100/80 text-slate-700 border-b border-slate-200 font-medium">
                      <th className="p-2">관리번호</th>
                      <th className="p-2">국가</th>
                      <th className="p-2">대상체계</th>
                      <th className="p-2">질의제목</th>
                      <th className="p-2">처리상태</th>
                      <th className="p-2">접수일</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-600">
                    {parsedItems.slice(0, 5).map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-2 font-mono font-semibold text-slate-800 whitespace-nowrap">{item.code}</td>
                        <td className="p-2 whitespace-nowrap">{item.country}</td>
                        <td className="p-2 whitespace-nowrap">{item.targetSystem}</td>
                        <td className="p-2 line-clamp-1 max-w-[180px]">{item.title}</td>
                        <td className="p-2 whitespace-nowrap">
                          <span className="px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded text-[10px] font-medium">
                            {item.status}
                          </span>
                        </td>
                        <td className="p-2 font-mono whitespace-nowrap">{item.requestDate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Info Notice */}
          <div className="flex items-start space-x-2 text-[11px] text-slate-500 bg-slate-50 p-3 rounded-lg border border-slate-200">
            <AlertCircle className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
            <span>
              업데이트를 실행하면 대시보드 KPI 카드, 차트 분석, 검색 필터 옵션 및 주간보고서 자동 생성 데이터가 변경된 엑셀 항목을 바탕으로 실시간 재계산됩니다.
            </span>
          </div>

        </div>

        {/* Footer */}
        <div className="bg-slate-50/80 border-t border-slate-200 px-6 py-3.5 flex items-center justify-end space-x-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-100 font-medium text-xs transition-colors"
          >
            취소
          </button>
          <button
            type="button"
            onClick={() => onConfirm(importMode)}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-medium text-xs shadow-xs transition-colors flex items-center space-x-1.5"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>엑셀 데이터로 업데이트 적용</span>
          </button>
        </div>

      </div>
    </div>
  );
};

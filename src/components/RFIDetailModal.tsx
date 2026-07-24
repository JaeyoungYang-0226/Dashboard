import React from 'react';
import { RFIItem } from '../types';
import { X, Calendar, Building2, Globe, Shield, Tag, FileText, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';

interface RFIDetailModalProps {
  item: RFIItem | null;
  onClose: () => void;
  onEdit: (item: RFIItem) => void;
}

export const RFIDetailModal: React.FC<RFIDetailModalProps> = ({
  item,
  onClose,
  onEdit,
}) => {
  if (!item) return null;

  const TODAY_STR = '2026-07-23';
  const isOverdue = item.dueDate < TODAY_STR && item.status !== '회신완료';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full overflow-hidden border border-slate-200">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 flex items-start justify-between border-b border-slate-800">
          <div>
            <div className="flex items-center space-x-2 mb-1">
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-semibold border border-slate-700">
                {item.code}
              </span>
              <span className="text-xs text-slate-400">{item.country} • {item.targetSystem}</span>
            </div>
            <h2 className="text-base font-bold text-white line-clamp-2">{item.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 text-xs text-slate-700">
          
          {/* Status Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-slate-50/80 border border-slate-200 rounded-xl">
            <div>
              <span className="text-[11px] font-medium text-slate-500 block">처리상태</span>
              <span className="font-semibold text-slate-900 text-xs">{item.status}</span>
            </div>
            <div>
              <span className="text-[11px] font-medium text-slate-500 block">회신기한</span>
              <span className={`font-semibold font-mono text-xs ${isOverdue ? 'text-rose-600' : 'text-slate-900'}`}>
                {item.dueDate} {isOverdue && '(기한초과)'}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-medium text-slate-500 block">EL 검토</span>
              <span className="font-semibold text-purple-700 text-xs">{item.elReviewStatus}</span>
            </div>
            <div>
              <span className="text-[11px] font-medium text-slate-500 block">보안등급</span>
              <span className="font-semibold text-slate-900 text-xs">{item.securityLevel}</span>
            </div>
          </div>

          {/* Details Table */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <strong className="text-slate-500 text-[11px] block mb-1">요청 기관 / 담당자:</strong>
              <div className="bg-slate-50/60 border border-slate-200 p-2.5 rounded-lg font-medium text-slate-800">
                {item.inquirer}
              </div>
            </div>
            <div>
              <strong className="text-slate-500 text-[11px] block mb-1">담당 부서 / 우선순위:</strong>
              <div className="bg-slate-50/60 border border-slate-200 p-2.5 rounded-lg font-medium text-slate-800 flex items-center justify-between">
                <span>{item.department}</span>
                <span className="text-[11px] px-2 py-0.5 bg-slate-200/80 text-slate-800 rounded-md font-semibold">{item.priority}</span>
              </div>
            </div>
          </div>

          {/* Query Content */}
          <div>
            <strong className="text-slate-800 font-semibold block mb-1.5 text-xs flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-slate-600" />
              질의 내용 (RFI Details)
            </strong>
            <div className="bg-slate-50/80 border border-slate-200 p-3.5 rounded-xl text-slate-800 leading-relaxed whitespace-pre-wrap">
              {item.content || '등록된 내용이 없습니다.'}
            </div>
          </div>

          {/* Response Content */}
          <div>
            <strong className="text-slate-800 font-semibold block mb-1.5 text-xs flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              회신 내용 및 진행 현황
            </strong>
            <div className="bg-emerald-50/40 border border-emerald-200/80 p-3.5 rounded-xl text-slate-800 leading-relaxed whitespace-pre-wrap">
              {item.responseContent ? (
                <div>
                  <p>{item.responseContent}</p>
                  {item.responseDate && (
                    <p className="mt-2 text-[11px] text-emerald-800 font-medium">
                      • 회신 일자: {item.responseDate} (소요일수: {item.leadDays || '-'}일)
                    </p>
                  )}
                </div>
              ) : (
                <span className="text-slate-400 italic">미회신 상태 (검토 진행 중)</span>
              )}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="bg-slate-50/80 border-t border-slate-200 px-6 py-3 flex items-center justify-between">
          <button
            onClick={() => {
              onClose();
              onEdit(item);
            }}
            className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-medium text-xs transition-colors"
          >
            내역 수정
          </button>
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-lg font-medium text-xs transition-colors"
          >
            닫기
          </button>
        </div>

      </div>
    </div>
  );
};

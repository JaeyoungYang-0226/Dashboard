import React from 'react';
import { FileText, CheckCircle2, Clock, AlertTriangle, AlertOctagon } from 'lucide-react';
import { ReportAnalysisData } from '../types';

interface KPICardsProps {
  data: ReportAnalysisData;
}

export const KPICards: React.FC<KPICardsProps> = ({ data }) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 mb-6">
      {/* 1. 전체 질의 건수 */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs hover:border-slate-300 transition-all">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">전체 질의 건수</span>
          <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
            <FileText className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="flex items-baseline space-x-1">
          <span className="text-2xl font-semibold tracking-tight text-slate-900">{data.totalCount}</span>
          <span className="text-xs text-slate-500 font-medium">건</span>
        </div>
        <div className="mt-1 text-[11px] text-slate-400">
          분석기간 적용 데이터
        </div>
      </div>

      {/* 2. 회신 완료율 */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs hover:border-slate-300 transition-all">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">회신 완료율</span>
          <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <CheckCircle2 className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="flex items-baseline space-x-1">
          <span className="text-2xl font-semibold tracking-tight text-slate-900">{data.completionRate}%</span>
        </div>
        <div className="mt-1 text-[11px] text-slate-400">
          회신완료 {data.completedCount}건 / 전체 {data.totalCount}건
        </div>
      </div>

      {/* 3. 평균 소요일수 */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs hover:border-slate-300 transition-all">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">평균 소요일수</span>
          <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
            <Clock className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="flex items-baseline space-x-1">
          <span className="text-2xl font-semibold tracking-tight text-slate-900">{data.avgLeadDays}</span>
          <span className="text-xs text-slate-500 font-medium">일</span>
        </div>
        <div className="mt-1 text-[11px] text-slate-400">
          접수 후 회신 처리 평균
        </div>
      </div>

      {/* 4. 기한 임박 건수 */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs hover:border-slate-300 transition-all">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-medium text-amber-800 uppercase tracking-wider">기한 임박 건수</span>
          <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
            <AlertTriangle className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="flex items-baseline space-x-1">
          <span className="text-2xl font-semibold tracking-tight text-amber-900">{data.impendingCount}</span>
          <span className="text-xs text-amber-700 font-medium">건</span>
        </div>
        <div className="mt-1 text-[11px] text-slate-400">
          7일 이내 기한 도래 예정
        </div>
      </div>

      {/* 5. 기한 초과 미회신 */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs hover:border-slate-300 transition-all">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-medium text-rose-800 uppercase tracking-wider">기한 초과 미회신</span>
          <div className="w-7 h-7 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center">
            <AlertOctagon className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="flex items-baseline space-x-1">
          <span className="text-2xl font-semibold tracking-tight text-rose-900">{data.overdueUnansweredCount}</span>
          <span className="text-xs text-rose-700 font-medium">건</span>
        </div>
        <div className="mt-1 text-[11px] text-rose-600 font-medium">
          회신기한 초과 (관리요망)
        </div>
      </div>
    </div>
  );
};

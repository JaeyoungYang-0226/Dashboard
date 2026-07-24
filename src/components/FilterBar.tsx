import React from 'react';
import { Search, Filter, Calendar, X, RotateCcw } from 'lucide-react';
import { RFIFilterState } from '../types';

interface FilterBarProps {
  filters: RFIFilterState;
  onFilterChange: (updated: Partial<RFIFilterState>) => void;
  onResetFilters: () => void;
  countries: string[];
  targetSystems: string[];
  queryTypes: string[];
  departments: string[];
  statuses: string[];
  elStatuses: string[];
  securityLevels: string[];
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onFilterChange,
  onResetFilters,
  countries,
  targetSystems,
  queryTypes,
  departments,
  statuses,
  elStatuses,
  securityLevels,
}) => {
  // Preset handlers
  const handleDatePreset = (preset: '1week' | 'thisMonth' | 'lastMonth' | 'all') => {
    const today = new Date('2026-07-23');
    
    if (preset === '1week') {
      const pastWeek = new Date(today);
      pastWeek.setDate(today.getDate() - 7);
      onFilterChange({
        startDate: pastWeek.toISOString().split('T')[0],
        endDate: '2026-07-23',
      });
    } else if (preset === 'thisMonth') {
      onFilterChange({
        startDate: '2026-07-01',
        endDate: '2026-07-31',
      });
    } else if (preset === 'lastMonth') {
      onFilterChange({
        startDate: '2026-06-01',
        endDate: '2026-06-30',
      });
    } else if (preset === 'all') {
      onFilterChange({
        startDate: '',
        endDate: '',
      });
    }
  };

  const hasActiveFilter =
    (filters.country && filters.country !== '전체') ||
    (filters.targetSystem && filters.targetSystem !== '전체') ||
    (filters.queryType && filters.queryType !== '전체') ||
    (filters.department && filters.department !== '전체') ||
    (filters.status && filters.status !== '전체') ||
    (filters.elReviewStatus && filters.elReviewStatus !== '전체') ||
    (filters.securityLevel && filters.securityLevel !== '전체') ||
    filters.startDate ||
    filters.endDate ||
    filters.searchTerm;

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-4 mb-6">
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
        <div className="flex items-center space-x-2 text-slate-800 font-semibold text-xs tracking-tight">
          <Filter className="w-3.5 h-3.5 text-slate-600" />
          <span>검색 및 분석 조건 필터</span>
        </div>

        {/* Date Presets & Reset */}
        <div className="flex items-center space-x-2">
          <div className="hidden md:flex items-center space-x-1 bg-slate-100/80 p-0.5 rounded-lg text-xs">
            <span className="text-slate-500 px-1.5 font-medium text-[11px]">기간:</span>
            <button
              type="button"
              onClick={() => handleDatePreset('1week')}
              className="px-2 py-0.5 rounded-md hover:bg-white text-slate-600 hover:text-slate-900 font-medium transition-all text-[11px]"
            >
              최근 1주일
            </button>
            <button
              type="button"
              onClick={() => handleDatePreset('thisMonth')}
              className="px-2 py-0.5 rounded-md hover:bg-white text-slate-600 hover:text-slate-900 font-medium transition-all text-[11px]"
            >
              이번 달
            </button>
            <button
              type="button"
              onClick={() => handleDatePreset('lastMonth')}
              className="px-2 py-0.5 rounded-md hover:bg-white text-slate-600 hover:text-slate-900 font-medium transition-all text-[11px]"
            >
              지난 달
            </button>
            <button
              type="button"
              onClick={() => handleDatePreset('all')}
              className="px-2 py-0.5 rounded-md hover:bg-white text-slate-600 hover:text-slate-900 font-medium transition-all text-[11px]"
            >
              전체
            </button>
          </div>

          {hasActiveFilter && (
            <button
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 text-[11px] text-slate-600 hover:text-rose-700 bg-slate-100 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 px-2.5 py-1 rounded-lg font-medium transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>필터 초기화</span>
            </button>
          )}
        </div>
      </div>

      {/* Select Dropdowns Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2.5 mb-3">
        {/* Country */}
        <div>
          <label className="block text-[11px] font-medium text-slate-500 mb-1">국가</label>
          <select
            value={filters.country}
            onChange={(e) => onFilterChange({ country: e.target.value })}
            className="w-full text-xs bg-slate-50/50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:bg-white focus:outline-none focus:border-slate-400 text-slate-800 font-medium transition-colors"
          >
            {countries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Target System */}
        <div>
          <label className="block text-[11px] font-medium text-slate-500 mb-1">대상체계</label>
          <select
            value={filters.targetSystem}
            onChange={(e) => onFilterChange({ targetSystem: e.target.value })}
            className="w-full text-xs bg-slate-50/50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:bg-white focus:outline-none focus:border-slate-400 text-slate-800 font-medium transition-colors"
          >
            {targetSystems.map((sys) => (
              <option key={sys} value={sys}>
                {sys}
              </option>
            ))}
          </select>
        </div>

        {/* Query Type */}
        <div>
          <label className="block text-[11px] font-medium text-slate-500 mb-1">질의유형</label>
          <select
            value={filters.queryType}
            onChange={(e) => onFilterChange({ queryType: e.target.value })}
            className="w-full text-xs bg-slate-50/50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:bg-white focus:outline-none focus:border-slate-400 text-slate-800 font-medium transition-colors"
          >
            {queryTypes.map((q) => (
              <option key={q} value={q}>
                {q}
              </option>
            ))}
          </select>
        </div>

        {/* Department */}
        <div>
          <label className="block text-[11px] font-medium text-slate-500 mb-1">담당부서</label>
          <select
            value={filters.department}
            onChange={(e) => onFilterChange({ department: e.target.value })}
            className="w-full text-xs bg-slate-50/50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:bg-white focus:outline-none focus:border-slate-400 text-slate-800 font-medium transition-colors"
          >
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {/* Processing Status */}
        <div>
          <label className="block text-[11px] font-medium text-slate-500 mb-1">처리상태</label>
          <select
            value={filters.status}
            onChange={(e) => onFilterChange({ status: e.target.value })}
            className="w-full text-xs bg-slate-50/50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:bg-white focus:outline-none focus:border-slate-400 text-slate-800 font-medium transition-colors"
          >
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* EL Review Status */}
        <div>
          <label className="block text-[11px] font-medium text-slate-500 mb-1">EL검토여부</label>
          <select
            value={filters.elReviewStatus}
            onChange={(e) => onFilterChange({ elReviewStatus: e.target.value })}
            className="w-full text-xs bg-slate-50/50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:bg-white focus:outline-none focus:border-slate-400 text-slate-800 font-medium transition-colors"
          >
            {elStatuses.map((el) => (
              <option key={el} value={el}>
                {el}
              </option>
            ))}
          </select>
        </div>

        {/* Security Level */}
        <div>
          <label className="block text-[11px] font-medium text-slate-500 mb-1">보안등급</label>
          <select
            value={filters.securityLevel}
            onChange={(e) => onFilterChange({ securityLevel: e.target.value })}
            className="w-full text-xs bg-slate-50/50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:bg-white focus:outline-none focus:border-slate-400 text-slate-800 font-medium transition-colors"
          >
            {securityLevels.map((sec) => (
              <option key={sec} value={sec}>
                {sec}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Date Pickers & Search Query Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-2.5 border-t border-slate-100">
        {/* Date Inputs */}
        <div className="flex items-center space-x-2 text-xs">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-600 font-medium whitespace-nowrap text-[11px]">접수기간:</span>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => onFilterChange({ startDate: e.target.value })}
            className="bg-slate-50/50 border border-slate-200 rounded-md px-2 py-1 text-slate-800 focus:bg-white focus:outline-none focus:border-slate-400 text-xs font-mono"
          />
          <span className="text-slate-300">~</span>
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => onFilterChange({ endDate: e.target.value })}
            className="bg-slate-50/50 border border-slate-200 rounded-md px-2 py-1 text-slate-800 focus:bg-white focus:outline-none focus:border-slate-400 text-xs font-mono"
          />
        </div>

        {/* Search Term Input */}
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
            <Search className="h-3.5 w-3.5 text-slate-400" />
          </div>
          <input
            type="text"
            placeholder="관리번호, 질의제목, 요청기관, 내용 검색..."
            value={filters.searchTerm}
            onChange={(e) => onFilterChange({ searchTerm: e.target.value })}
            className="w-full text-xs bg-slate-50/50 border border-slate-200 rounded-lg pl-8 pr-8 py-1.5 focus:bg-white focus:outline-none focus:border-slate-400 text-slate-800 transition-colors placeholder:text-slate-400"
          />
          {filters.searchTerm && (
            <button
              onClick={() => onFilterChange({ searchTerm: '' })}
              className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

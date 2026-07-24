import React, { useState } from 'react';
import { RFIItem } from '../types';
import { Eye, Edit2, Trash2, ArrowUpDown, Download, Upload, ShieldAlert, CheckCircle2, Clock, AlertTriangle, Link2 } from 'lucide-react';

interface RFIDataTableProps {
  items: RFIItem[];
  onSelectDetail: (item: RFIItem) => void;
  onEdit: (item: RFIItem) => void;
  onDelete: (id: string) => void;
  onExportCSV: () => void;
  onImportCSV: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onOpenGoogleSheetSync?: () => void;
}

type SortField = 'code' | 'requestDate' | 'dueDate' | 'country' | 'targetSystem' | 'priority' | 'status';

export const RFIDataTable: React.FC<RFIDataTableProps> = ({
  items,
  onSelectDetail,
  onEdit,
  onDelete,
  onExportCSV,
  onImportCSV,
  onOpenGoogleSheetSync,
}) => {
  const [sortField, setSortField] = useState<SortField>('requestDate');
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 10;

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const sortedItems = [...items].sort((a, b) => {
    let valA = a[sortField] || '';
    let valB = b[sortField] || '';

    if (valA < valB) return sortAsc ? -1 : 1;
    if (valA > valB) return sortAsc ? 1 : -1;
    return 0;
  });

  const totalPages = Math.ceil(sortedItems.length / pageSize) || 1;
  const paginatedItems = sortedItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const TODAY_STR = '2026-07-23';

  // Status Badge Helper
  const getStatusBadge = (status: RFIItem['status'], dueDate: string) => {
    const isOverdue = dueDate < TODAY_STR && status !== '회신완료';

    if (isOverdue) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-300">
          <AlertTriangle className="w-3 h-3 text-rose-600" />
          <span>기한초과</span>
        </span>
      );
    }

    switch (status) {
      case '회신완료':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>회신완료</span>
          </span>
        );
      case '검토중':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
            <Clock className="w-3 h-3 text-blue-600" />
            <span>검토중</span>
          </span>
        );
      case '보류/상기':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 border border-amber-200">
            <span>보류/상기</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
            <span>접수</span>
          </span>
        );
    }
  };

  // Priority Badge
  const getPriorityBadge = (priority: RFIItem['priority']) => {
    switch (priority) {
      case '긴급':
        return <span className="px-1.5 py-0.5 text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded">긴급</span>;
      case '높음':
        return <span className="px-1.5 py-0.5 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded">높음</span>;
      case '보통':
        return <span className="px-1.5 py-0.5 text-[11px] font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded">보통</span>;
      default:
        return <span className="px-1.5 py-0.5 text-[11px] text-slate-500 bg-slate-50 border border-slate-200 rounded">낮음</span>;
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden mb-8">
      {/* Table Top Action Bar */}
      <div className="p-4 bg-slate-50/60 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xs font-semibold text-slate-800 tracking-tight flex items-center gap-2">
            <span>RFI 대응 현황 상세 목록</span>
            <span className="text-[11px] font-normal text-slate-500">
              (총 <strong className="text-slate-900 font-semibold">{items.length}</strong>건)
            </span>
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {onOpenGoogleSheetSync && (
            <button
              onClick={onOpenGoogleSheetSync}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-medium shadow-2xs transition-colors"
            >
              <Link2 className="w-3.5 h-3.5 text-emerald-100" />
              <span>구글 시트 연동 (/tq)</span>
            </button>
          )}

          <button
            onClick={onExportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-slate-700 hover:text-slate-900 border border-slate-200 hover:border-slate-300 rounded-lg font-medium shadow-2xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>엑셀/CSV 다운로드</span>
          </button>

          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white hover:bg-slate-800 border border-slate-800 rounded-lg font-medium shadow-2xs cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5 text-emerald-400" />
            <span>엑셀 파일 업로드</span>
            <input type="file" accept=".xlsx, .xls, .csv" onChange={onImportCSV} className="hidden" />
          </label>
        </div>
      </div>

      {/* HTML Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-100/70 text-slate-600 border-b border-slate-200 font-medium text-[11px] uppercase tracking-wider">
              <th className="py-2.5 px-3 w-12 text-center">번호</th>
              <th className="py-2.5 px-3 cursor-pointer hover:bg-slate-200/50 transition-colors" onClick={() => handleSort('code')}>
                <div className="flex items-center gap-1">
                  <span>관리번호</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-2.5 px-3 cursor-pointer hover:bg-slate-200/50 transition-colors" onClick={() => handleSort('country')}>
                <div className="flex items-center gap-1">
                  <span>국가</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-2.5 px-3 cursor-pointer hover:bg-slate-200/50 transition-colors" onClick={() => handleSort('targetSystem')}>
                <div className="flex items-center gap-1">
                  <span>대상체계</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-2.5 px-3 min-w-[200px]">질의 제목</th>
              <th className="py-2.5 px-3">담당부서</th>
              <th className="py-2.5 px-3 text-center">우선순위</th>
              <th className="py-2.5 px-3 cursor-pointer hover:bg-slate-200/50 transition-colors" onClick={() => handleSort('requestDate')}>
                <div className="flex items-center gap-1">
                  <span>접수일</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-2.5 px-3 cursor-pointer hover:bg-slate-200/50 transition-colors" onClick={() => handleSort('dueDate')}>
                <div className="flex items-center gap-1">
                  <span>회신기한</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-2.5 px-3 text-center">처리상태</th>
              <th className="py-2.5 px-3 text-center">EL검토</th>
              <th className="py-2.5 px-3 text-center w-24">관리</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {paginatedItems.length === 0 ? (
              <tr>
                <td colSpan={12} className="py-12 text-center text-slate-500">
                  <p className="text-xs font-medium">검색 조건에 맞는 RFI 내역이 없습니다.</p>
                  <p className="text-[11px] text-slate-400 mt-1">상단 필터 조건을 변경해 보시기 바랍니다.</p>
                </td>
              </tr>
            ) : (
              paginatedItems.map((item, index) => {
                const itemNumber = (currentPage - 1) * pageSize + index + 1;
                return (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 px-3 text-center text-slate-400 font-mono text-[11px]">
                      {itemNumber}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-semibold text-slate-800 whitespace-nowrap">
                      {item.code}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-900 whitespace-nowrap">
                      {item.country}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-700 whitespace-nowrap">
                      {item.targetSystem}
                    </td>
                    <td className="py-2.5 px-3 max-w-xs">
                      <button
                        onClick={() => onSelectDetail(item)}
                        className="text-left font-medium text-slate-900 hover:text-slate-600 line-clamp-1 cursor-pointer transition-colors"
                      >
                        {item.title}
                      </button>
                      <div className="text-[11px] text-slate-400 line-clamp-1">{item.inquirer}</div>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">{item.department}</td>
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      {getPriorityBadge(item.priority)}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-500 text-[11px] whitespace-nowrap">{item.requestDate}</td>
                    <td className={`py-2.5 px-3 font-mono text-[11px] whitespace-nowrap ${item.dueDate < TODAY_STR && item.status !== '회신완료' ? 'text-rose-600 font-bold' : 'text-slate-500'}`}>
                      {item.dueDate}
                    </td>
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      {getStatusBadge(item.status, item.dueDate)}
                    </td>
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                        item.elReviewStatus === '대상'
                          ? 'bg-purple-50 text-purple-700 border-purple-200'
                          : item.elReviewStatus === '검토대기'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : item.elReviewStatus === '검토완료'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-50 text-slate-500 border-slate-200'
                      }`}>
                        {item.elReviewStatus}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center space-x-1">
                        <button
                          onClick={() => onSelectDetail(item)}
                          className="p-1 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-md transition-colors"
                          title="상세 보기"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onEdit(item)}
                          className="p-1 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-md transition-colors"
                          title="수정"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDelete(item.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                          title="삭제"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="p-3 bg-slate-50/60 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <div>
            페이지 <strong className="text-slate-900">{currentPage}</strong> / {totalPages}
          </div>
          <div className="flex items-center space-x-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-2.5 py-1 bg-white border border-slate-200 rounded-md hover:bg-slate-100 disabled:opacity-40 transition-colors"
            >
              이전
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setCurrentPage(p)}
                className={`px-2.5 py-1 rounded-md font-medium border text-xs transition-colors ${
                  p === currentPage
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-700'
                }`}
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-2.5 py-1 bg-white border border-slate-200 rounded-md hover:bg-slate-100 disabled:opacity-40 transition-colors"
            >
              다음
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

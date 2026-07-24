import React, { useState, useMemo } from 'react';
import { RFIItem, RFIFilterState, ReportAnalysisData } from './types';
import { INITIAL_RFI_DATA } from './data/mockData';
import { filterRFIItems, generateReportAnalysis } from './utils/reportGenerator';
import { parseExcelFile, exportToExcel } from './utils/excelHandler';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';
import { KPICards } from './components/KPICards';
import { RFIDataTable } from './components/RFIDataTable';
import { WeeklyReportModal } from './components/WeeklyReportModal';
import { LoadingOverlay } from './components/LoadingOverlay';
import { RFIDetailModal } from './components/RFIDetailModal';
import { RFIFormModal } from './components/RFIFormModal';
import { ExcelImportModal } from './components/ExcelImportModal';
import { GoogleSheetSyncModal } from './components/GoogleSheetSyncModal';

export default function App() {
  const [rfiItems, setRfiItems] = useState<RFIItem[]>(INITIAL_RFI_DATA);
  
  // Filter State
  const [filters, setFilters] = useState<RFIFilterState>({
    country: '전체',
    targetSystem: '전체',
    queryType: '전체',
    department: '전체',
    status: '전체',
    elReviewStatus: '전체',
    securityLevel: '전체',
    startDate: '',
    endDate: '',
    searchTerm: '',
  });

  // UI Modal Controls
  const [isGeneratingReport, setIsGeneratingReport] = useState<boolean>(false);
  const [isReportOpen, setIsReportOpen] = useState<boolean>(false);
  const [reportData, setReportData] = useState<ReportAnalysisData | null>(null);

  const [selectedDetailItem, setSelectedDetailItem] = useState<RFIItem | null>(null);
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [itemToEdit, setItemToEdit] = useState<RFIItem | null>(null);

  // Excel Upload Controls
  const [isExcelModalOpen, setIsExcelModalOpen] = useState<boolean>(false);
  const [excelFileName, setExcelFileName] = useState<string>('');
  const [excelParsedItems, setExcelParsedItems] = useState<RFIItem[]>([]);

  // Google Sheets Sync Controls
  const [isGoogleSheetModalOpen, setIsGoogleSheetModalOpen] = useState<boolean>(false);

  // Dropdown Categories
  const countries = useMemo(() => {
    const list = Array.from(new Set(rfiItems.map((i) => i.country)));
    return ['전체', ...list.sort()];
  }, [rfiItems]);

  const targetSystems = useMemo(() => {
    const list = Array.from(new Set(rfiItems.map((i) => i.targetSystem)));
    return ['전체', ...list.sort()];
  }, [rfiItems]);

  const queryTypes = useMemo(() => {
    const list = Array.from(new Set(rfiItems.map((i) => i.queryType)));
    return ['전체', ...list.sort()];
  }, [rfiItems]);

  const departments = useMemo(() => {
    const list = Array.from(new Set(rfiItems.map((i) => i.department)));
    return ['전체', ...list.sort()];
  }, [rfiItems]);

  const statuses = ['전체', '접수', '검토중', '회신완료', '보류/상기'];
  const elStatuses = ['전체', '대상', '비대상', '검토대기', '검토완료'];
  const securityLevels = ['전체', '1급비밀', '2급비밀', '3급비밀', '대외비', '일반'];

  // Filtered dataset
  const filteredItems = useMemo(() => {
    return filterRFIItems(rfiItems, filters);
  }, [rfiItems, filters]);

  // Real-time analysis metrics for dashboard KPI cards
  const currentAnalysisData = useMemo(() => {
    return generateReportAnalysis(filteredItems, filters);
  }, [filteredItems, filters]);

  // Filter Handlers
  const handleFilterChange = (updated: Partial<RFIFilterState>) => {
    setFilters((prev) => ({ ...prev, ...updated }));
  };

  const handleResetFilters = () => {
    setFilters({
      country: '전체',
      targetSystem: '전체',
      queryType: '전체',
      department: '전체',
      status: '전체',
      elReviewStatus: '전체',
      securityLevel: '전체',
      startDate: '',
      endDate: '',
      searchTerm: '',
    });
  };

  const handleResetAllData = () => {
    if (confirm('모든 데이터 및 필터를 초기 상태로 복원하시겠습니까?')) {
      setRfiItems(INITIAL_RFI_DATA);
      handleResetFilters();
    }
  };

  // Trigger Weekly Report Generation
  const handleOpenReport = () => {
    setIsGeneratingReport(true);

    // Smooth loading transition as required by prompt
    setTimeout(() => {
      const report = generateReportAnalysis(filteredItems, filters);
      setReportData(report);
      setIsGeneratingReport(false);
      setIsReportOpen(true);
    }, 700);
  };

  // CRUD Operations
  const handleSaveItem = (savedItem: RFIItem) => {
    setRfiItems((prev) => {
      const idx = prev.findIndex((i) => i.id === savedItem.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = savedItem;
        return next;
      }
      return [savedItem, ...prev];
    });
  };

  const handleDeleteItem = (id: string) => {
    if (confirm('해당 RFI 항목을 삭제하시겠습니까?')) {
      setRfiItems((prev) => prev.filter((i) => i.id !== id));
    }
  };

  // Excel Export / Import Handlers
  const handleExportExcel = () => {
    if (filteredItems.length === 0) {
      alert('내보낼 RFI 데이터가 없습니다.');
      return;
    }
    const todayStr = new Date().toISOString().split('T')[0].replace(/-/g, '');
    exportToExcel(filteredItems, `해외RFI_대응현황_보고서_${todayStr}.xlsx`);
  };

  const handleImportExcelFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const parsedItems = await parseExcelFile(file);
      if (parsedItems.length === 0) {
        alert('엑셀 파일에서 파싱할 수 있는 데이터 항목이 없습니다.');
        return;
      }
      setExcelParsedItems(parsedItems);
      setExcelFileName(file.name);
      setIsExcelModalOpen(true);
    } catch (err: any) {
      alert(err.message || '엑셀 파일을 읽고 분석하는데 실패했습니다. 파일 형식을 확인해주세요.');
    } finally {
      e.target.value = '';
    }
  };

  const handleConfirmExcelImport = (mode: 'replace' | 'merge') => {
    if (mode === 'replace') {
      setRfiItems(excelParsedItems);
      alert(`[전체 교체 완료] 총 ${excelParsedItems.length}건의 엑셀 데이터 기준으로 시스템 데이터가 업데이트되었습니다.`);
    } else {
      // Merge mode: update existing by code, append new ones
      setRfiItems((prev) => {
        const itemMap = new Map<string, RFIItem>();
        prev.forEach((item) => itemMap.set(item.code, item));
        excelParsedItems.forEach((item) => itemMap.set(item.code, item));
        return Array.from(itemMap.values());
      });
      alert(`[병합 완료] ${excelParsedItems.length}건의 엑셀 데이터가 기존 목록과 병합/업데이트되었습니다.`);
    }
    setIsExcelModalOpen(false);
  };

  const handleConfirmGoogleSheetSync = (newItems: RFIItem[], mode: 'replace' | 'merge') => {
    if (mode === 'replace') {
      setRfiItems(newItems);
      alert(`[구글시트 동기화 완료] 총 ${newItems.length}건의 시트 데이터로 시스템 데이터가 업데이트되었습니다.`);
    } else {
      setRfiItems((prev) => {
        const itemMap = new Map<string, RFIItem>();
        prev.forEach((item) => itemMap.set(item.code, item));
        newItems.forEach((item) => itemMap.set(item.code, item));
        return Array.from(itemMap.values());
      });
      alert(`[구글시트 병합 완료] ${newItems.length}건의 시트 데이터가 기존 목록과 병합되었습니다.`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans antialiased flex flex-col">
      {/* Top Header & Action Bar */}
      <Header
        totalCount={rfiItems.length}
        filteredCount={filteredItems.length}
        onOpenReport={handleOpenReport}
        onOpenAddModal={() => {
          setItemToEdit(null);
          setIsFormOpen(true);
        }}
        onResetAll={handleResetAllData}
        isGeneratingReport={isGeneratingReport}
        onOpenGoogleSheetSync={() => setIsGoogleSheetModalOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Search & Filter Bar */}
        <FilterBar
          filters={filters}
          onFilterChange={handleFilterChange}
          onResetFilters={handleResetFilters}
          countries={countries}
          targetSystems={targetSystems}
          queryTypes={queryTypes}
          departments={departments}
          statuses={statuses}
          elStatuses={elStatuses}
          securityLevels={securityLevels}
        />

        {/* Dynamic Top KPI Summary Cards */}
        <KPICards data={currentAnalysisData} />

        {/* Interactive Data Table */}
        <RFIDataTable
          items={filteredItems}
          onSelectDetail={(item) => setSelectedDetailItem(item)}
          onEdit={(item) => {
            setItemToEdit(item);
            setIsFormOpen(true);
          }}
          onDelete={handleDeleteItem}
          onExportCSV={handleExportExcel}
          onImportCSV={handleImportExcelFile}
          onOpenGoogleSheetSync={() => setIsGoogleSheetModalOpen(true)}
        />

      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-4 px-6 border-t border-slate-800 text-center text-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>해외 방산기술 기술질의(RFI) 대응 현황 통합 관리 및 주간 보고서 자동 생성 시스템</span>
          <span className="text-slate-400">© 2026 Defense Export Tech Support System</span>
        </div>
      </footer>

      {/* Loading Overlay */}
      <LoadingOverlay isVisible={isGeneratingReport} message="주간 보고서 생성 중..." />

      {/* Weekly Report Modal */}
      {reportData && (
        <WeeklyReportModal
          isOpen={isReportOpen}
          onClose={() => setIsReportOpen(false)}
          reportData={reportData}
        />
      )}

      {/* Detail Modal */}
      <RFIDetailModal
        item={selectedDetailItem}
        onClose={() => setSelectedDetailItem(null)}
        onEdit={(item) => {
          setItemToEdit(item);
          setIsFormOpen(true);
        }}
      />

      {/* Add / Edit Form Modal */}
      <RFIFormModal
        isOpen={isFormOpen}
        itemToEdit={itemToEdit}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSaveItem}
        countries={countries.filter((c) => c !== '전체')}
        targetSystems={targetSystems.filter((s) => s !== '전체')}
        queryTypes={queryTypes.filter((q) => q !== '전체')}
        departments={departments.filter((d) => d !== '전체')}
      />

      {/* Excel Import Modal */}
      <ExcelImportModal
        isOpen={isExcelModalOpen}
        fileName={excelFileName}
        parsedItems={excelParsedItems}
        onClose={() => setIsExcelModalOpen(false)}
        onConfirm={handleConfirmExcelImport}
      />

      {/* Google Sheets Sync Modal */}
      <GoogleSheetSyncModal
        isOpen={isGoogleSheetModalOpen}
        onClose={() => setIsGoogleSheetModalOpen(false)}
        onConfirmSync={handleConfirmGoogleSheetSync}
      />
    </div>
  );
}

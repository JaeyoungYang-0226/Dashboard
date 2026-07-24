import React, { useState } from 'react';
import { Copy, Printer, X, Check, FileCheck, Info } from 'lucide-react';
import { ReportAnalysisData } from '../types';

interface WeeklyReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  reportData: ReportAnalysisData;
}

export const WeeklyReportModal: React.FC<WeeklyReportModalProps> = ({
  isOpen,
  onClose,
  reportData,
}) => {
  const [copySuccess, setCopySuccess] = useState<boolean>(false);
  const [copyMessage, setCopyMessage] = useState<string>('');

  if (!isOpen) return null;

  // Text Copy Handler
  const handleCopyText = async () => {
    // Format report into structured plain text
    const textContent = `
[주간 RFI 대응 현황 보고서]
--------------------------------------------------
분석 기간 : ${reportData.analysisStartDate} ~ ${reportData.analysisEndDate}
작성일   : ${reportData.reportDate}

1. 핵심 지표 요약
- 전체 질의 건수 : ${reportData.totalCount}건
- 회신 완료율 : ${reportData.completionRate}%
- 평균 소요일수 : ${reportData.avgLeadDays}일
- 기한 임박 건수 : ${reportData.impendingCount}건

2. 국가별 질의 분석 (상위 3개)
${
  reportData.topCountries.length > 0
    ? reportData.topCountries
        .map((c) => `${c.rank}위: ${c.country} - ${c.count}건 (${c.percentage}%)`)
        .join('\n')
    : '해당 사항 없음'
}

3. 처리 및 지연 현황
- 회신 완료율 : ${reportData.completionRate}%
- 평균 소요일수 : ${reportData.avgLeadDays}일
- 기한 임박 건수 : ${reportData.impendingCount}건
- 기한 지난 미회신 건수 : ${reportData.overdueUnansweredCount}건

4. 대상체계별 질의 상위 5개
${
  reportData.topTargetSystems.length > 0
    ? reportData.topTargetSystems
        .map((s) => `${s.rank}위: ${s.targetSystem} - ${s.count}건 (${s.percentage}%)`)
        .join('\n')
    : '해당 사항 없음'
}

5. EL · 보안 검토 현황
- EL 검토 대상 건수 : ${reportData.elTargetCount}건
- EL 검토 대기 건수 : ${reportData.elPendingCount}건
- 보안등급별 현황 : 1급비밀(${reportData.securityLevelCounts['1급비밀'] || 0}건), 2급비밀(${reportData.securityLevelCounts['2급비밀'] || 0}건), 3급비밀(${reportData.securityLevelCounts['3급비밀'] || 0}건), 대외비(${reportData.securityLevelCounts['대외비'] || 0}건), 일반(${reportData.securityLevelCounts['일반'] || 0}건)

6. 주요 확인 사항
${reportData.keyInsights.map((insight) => `• ${insight}`).join('\n')}

7. 종합 요약
${reportData.executiveSummary}
--------------------------------------------------
`.trim();

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(textContent);
      } else {
        // Fallback for copy
        const textArea = document.createElement('textarea');
        textArea.value = textContent;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopySuccess(true);
      setCopyMessage('보고서가 복사되었습니다.');
      setTimeout(() => {
        setCopySuccess(false);
        setCopyMessage('');
      }, 3500);
    } catch (err) {
      setCopySuccess(false);
      setCopyMessage('복사 실패: 수동 선택 후 복사해 주세요.');
    }
  };

  // Print / PDF Handler
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 print:p-0 print:bg-white print:static print:inset-auto">
      <div className="relative w-full max-w-4xl bg-slate-100 rounded-xl shadow-2xl overflow-hidden my-auto flex flex-col max-h-[95vh] print:max-h-none print:shadow-none print:rounded-none print:w-full print:bg-white">
        
        {/* Modal Top Control Header (Hidden in Print) */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800 print:hidden">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded bg-blue-600/30 text-blue-400 border border-blue-500/30">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold">주간 RFI 대응 현황 보고서 미리보기</h2>
              <p className="text-xs text-slate-400">
                A4 서식 기준 기업 업무보고서 형태로 즉시 인쇄 또는 PDF 수장, 텍스트 복사가 가능합니다.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* 텍스트 복사 Button */}
            <button
              onClick={handleCopyText}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 hover:text-white rounded-md border border-slate-700 transition-colors"
            >
              {copySuccess ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>텍스트 복사</span>
            </button>

            {/* 인쇄 / PDF Button */}
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-md shadow transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>인쇄 / PDF</span>
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Copy Success Toast Alert */}
        {copyMessage && (
          <div className="bg-emerald-600 text-white px-4 py-2 text-xs font-semibold flex items-center justify-between shadow-inner print:hidden">
            <div className="flex items-center space-x-2">
              <Check className="w-4 h-4" />
              <span>{copyMessage}</span>
            </div>
            <span className="text-[11px] opacity-80">클립보드에 저장이 완료되었습니다.</span>
          </div>
        )}

        {/* PDF Guide Notice Bar (Print view hidden) */}
        <div className="bg-blue-50 border-b border-blue-200 px-6 py-2 text-xs text-blue-900 flex items-center justify-between print:hidden">
          <div className="flex items-center space-x-1.5">
            <Info className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>
              [인쇄 / PDF] 버튼 클릭 후 인쇄 대화상자에서 대상 프린터를 <strong>'PDF로 저장'</strong>으로 선택하시면 바로 다운로드됩니다.
            </span>
          </div>
        </div>

        {/* =========================================================================
            REPORT CONTENT (A4 Vertical Style Document Layout)
            - Font: '맑은 고딕', Malgun Gothic, sans-serif
            - Background: #FFFFFF
            - Header table bg: #D9E8F5
           ========================================================================= */}
        <div className="overflow-y-auto p-4 sm:p-8 bg-slate-200/60 print:bg-white print:p-0">
          
          <div 
            id="weekly-report-document"
            className="w-full max-w-[210mm] min-h-[297mm] mx-auto bg-white p-8 sm:p-12 shadow-md print:shadow-none border border-slate-300 print:border-none font-['Malgun_Gothic','맑은_고딕',sans-serif] text-slate-900 leading-relaxed text-xs sm:text-sm"
          >
            {/* Document Header */}
            <div className="border-b-2 border-slate-800 pb-4 mb-6">
              <div className="text-right text-[11px] text-slate-500 font-medium mb-1">
                대외비 (INTERNAL USE ONLY)
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-center my-3 py-2 bg-slate-50 border-y border-slate-200">
                주간 RFI 대응 현황 보고서
              </h1>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-600 pt-2 font-medium">
                <div>
                  • <strong>분석 기간 :</strong> {reportData.analysisStartDate} ~ {reportData.analysisEndDate}
                </div>
                <div>
                  • <strong>작성일 :</strong> {reportData.reportDate}
                </div>
              </div>
            </div>

            {/* SECTION 1. 핵심 지표 요약 */}
            <div className="mb-6">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 mb-2 flex items-center gap-1.5 border-l-4 border-blue-700 pl-2">
                1. 핵심 지표 요약
              </h2>
              <table className="w-full border-collapse border border-slate-300 text-center text-xs">
                <thead>
                  <tr className="bg-[#D9E8F5] text-slate-900 font-bold border-b border-slate-300">
                    <th className="border border-slate-300 px-3 py-2 w-1/4">전체 질의 건수</th>
                    <th className="border border-slate-300 px-3 py-2 w-1/4">회신 완료율</th>
                    <th className="border border-slate-300 px-3 py-2 w-1/4">평균 소요일수</th>
                    <th className="border border-slate-300 px-3 py-2 w-1/4">기한 임박 건수</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-white text-slate-800 font-medium">
                    <td className="border border-slate-300 px-3 py-2.5 font-bold text-sm text-slate-900">
                      {reportData.totalCount}건
                    </td>
                    <td className="border border-slate-300 px-3 py-2.5 font-bold text-sm text-blue-900">
                      {reportData.completionRate}%
                    </td>
                    <td className="border border-slate-300 px-3 py-2.5 font-bold text-sm text-slate-900">
                      {reportData.avgLeadDays}일
                    </td>
                    <td className="border border-slate-300 px-3 py-2.5 font-bold text-sm text-amber-700">
                      {reportData.impendingCount}건
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* SECTION 2. 국가별 질의 분석 (상위 3개) */}
            <div className="mb-6">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 mb-2 flex items-center gap-1.5 border-l-4 border-blue-700 pl-2">
                2. 국가별 질의 분석 (상위 3개)
              </h2>
              <table className="w-full border-collapse border border-slate-300 text-center text-xs">
                <thead>
                  <tr className="bg-[#D9E8F5] text-slate-900 font-bold border-b border-slate-300">
                    <th className="border border-slate-300 px-3 py-2 w-16">순위</th>
                    <th className="border border-slate-300 px-3 py-2">국가</th>
                    <th className="border border-slate-300 px-3 py-2">질의 건수</th>
                    <th className="border border-slate-300 px-3 py-2">전체 비율 (%)</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.topCountries.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="border border-slate-300 px-3 py-3 text-slate-500">
                        해당 사항 없음
                      </td>
                    </tr>
                  ) : (
                    reportData.topCountries.map((item) => (
                      <tr key={item.rank} className="bg-white hover:bg-slate-50">
                        <td className="border border-slate-300 px-3 py-2 font-bold text-slate-700">
                          {item.rank}위
                        </td>
                        <td className="border border-slate-300 px-3 py-2 font-semibold text-slate-900 text-left pl-6">
                          {item.country}
                        </td>
                        <td className="border border-slate-300 px-3 py-2 text-slate-800">
                          {item.count}건
                        </td>
                        <td className="border border-slate-300 px-3 py-2 text-slate-800 font-mono">
                          {item.percentage}%
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* SECTION 3. 처리 및 지연 현황 */}
            <div className="mb-6">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 mb-2 flex items-center gap-1.5 border-l-4 border-blue-700 pl-2">
                3. 처리 및 지연 현황
              </h2>
              <table className="w-full border-collapse border border-slate-300 text-center text-xs">
                <thead>
                  <tr className="bg-[#D9E8F5] text-slate-900 font-bold border-b border-slate-300">
                    <th className="border border-slate-300 px-3 py-2 w-1/4">회신 완료율</th>
                    <th className="border border-slate-300 px-3 py-2 w-1/4">평균 소요일수</th>
                    <th className="border border-slate-300 px-3 py-2 w-1/4">기한 임박 건수</th>
                    <th className="border border-slate-300 px-3 py-2 w-1/4">기한 지남 (미회신)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-white text-slate-800 font-medium">
                    <td className="border border-slate-300 px-3 py-2.5 font-bold text-sm text-slate-900">
                      {reportData.completionRate}%
                    </td>
                    <td className="border border-slate-300 px-3 py-2.5 font-bold text-sm text-slate-900">
                      {reportData.avgLeadDays}일
                    </td>
                    <td className="border border-slate-300 px-3 py-2.5 font-bold text-sm text-amber-700">
                      {reportData.impendingCount}건
                    </td>
                    <td className="border border-slate-300 px-3 py-2.5 font-bold text-sm text-rose-700">
                      {reportData.overdueUnansweredCount}건
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* SECTION 4. 대상체계별 질의 상위 5개 */}
            <div className="mb-6">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 mb-2 flex items-center gap-1.5 border-l-4 border-blue-700 pl-2">
                4. 대상체계별 질의 상위 5개
              </h2>
              <table className="w-full border-collapse border border-slate-300 text-center text-xs">
                <thead>
                  <tr className="bg-[#D9E8F5] text-slate-900 font-bold border-b border-slate-300">
                    <th className="border border-slate-300 px-3 py-2 w-16">순위</th>
                    <th className="border border-slate-300 px-3 py-2">대상체계</th>
                    <th className="border border-slate-300 px-3 py-2">질의 건수</th>
                    <th className="border border-slate-300 px-3 py-2">전체 비율 (%)</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.topTargetSystems.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="border border-slate-300 px-3 py-3 text-slate-500">
                        해당 사항 없음
                      </td>
                    </tr>
                  ) : (
                    reportData.topTargetSystems.map((item) => (
                      <tr key={item.rank} className="bg-white hover:bg-slate-50">
                        <td className="border border-slate-300 px-3 py-2 font-bold text-slate-700">
                          {item.rank}위
                        </td>
                        <td className="border border-slate-300 px-3 py-2 font-semibold text-slate-900 text-left pl-6">
                          {item.targetSystem}
                        </td>
                        <td className="border border-slate-300 px-3 py-2 text-slate-800">
                          {item.count}건
                        </td>
                        <td className="border border-slate-300 px-3 py-2 text-slate-800 font-mono">
                          {item.percentage}%
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* SECTION 5. EL · 보안 검토 현황 */}
            <div className="mb-6">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 mb-2 flex items-center gap-1.5 border-l-4 border-blue-700 pl-2">
                5. EL · 보안 검토 현황
              </h2>
              <table className="w-full border-collapse border border-slate-300 text-center text-xs">
                <thead>
                  <tr className="bg-[#D9E8F5] text-slate-900 font-bold border-b border-slate-300">
                    <th className="border border-slate-300 px-3 py-2">EL검토 대상 건수</th>
                    <th className="border border-slate-300 px-3 py-2">EL검토 대기 건수</th>
                    <th className="border border-slate-300 px-3 py-2">보안등급별 질의 건수 (1급 / 2급 / 3급 / 대외비 / 일반)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-white text-slate-800">
                    <td className="border border-slate-300 px-3 py-2.5 font-bold text-slate-900">
                      {reportData.elTargetCount}건
                    </td>
                    <td className="border border-slate-300 px-3 py-2.5 font-bold text-amber-800">
                      {reportData.elPendingCount}건
                    </td>
                    <td className="border border-slate-300 px-3 py-2.5 text-slate-800">
                      <span className="font-semibold">1급:</span> {reportData.securityLevelCounts['1급비밀'] || 0}건 |{' '}
                      <span className="font-semibold">2급:</span> {reportData.securityLevelCounts['2급비밀'] || 0}건 |{' '}
                      <span className="font-semibold">3급:</span> {reportData.securityLevelCounts['3급비밀'] || 0}건 |{' '}
                      <span className="font-semibold">대외비:</span> {reportData.securityLevelCounts['대외비'] || 0}건 |{' '}
                      <span className="font-semibold">일반:</span> {reportData.securityLevelCounts['일반'] || 0}건
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* SECTION 6. 주요 확인 사항 */}
            <div className="mb-6">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 mb-2 flex items-center gap-1.5 border-l-4 border-blue-700 pl-2">
                6. 주요 확인 사항
              </h2>
              <div className="bg-slate-50 border border-slate-300 p-4 rounded-none space-y-2 text-xs text-slate-800 leading-relaxed">
                {reportData.keyInsights.length === 0 ? (
                  <p className="text-slate-500 italic">해당 사항 없음</p>
                ) : (
                  reportData.keyInsights.map((insight, idx) => (
                    <div key={idx} className="flex items-start space-x-2">
                      <span className="font-bold text-blue-900 select-none">•</span>
                      <span>{insight}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* SECTION 7. 종합 요약 */}
            <div className="mb-8">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 mb-2 flex items-center gap-1.5 border-l-4 border-blue-700 pl-2">
                7. 종합 요약
              </h2>
              <div className="bg-slate-50 border border-slate-300 p-4 rounded-none text-xs text-slate-800 leading-relaxed font-normal">
                {reportData.executiveSummary}
              </div>
            </div>

            {/* Report Footer */}
            <div className="pt-6 border-t border-slate-300 text-center text-[11px] text-slate-500 font-medium">
              해외 방산기술 수출RFI 관리시스템 • 본 보고서는 시스템 실시간 필터 데이터를 기반으로 자동 작성되었습니다.
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

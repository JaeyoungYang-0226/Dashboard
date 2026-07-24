import React, { useState } from 'react';
import { RFIItem } from '../types';
import { fetchGoogleSheetData } from '../utils/googleSheetHandler';
import { Link2, RefreshCw, CheckCircle2, AlertCircle, PlusCircle, ExternalLink, X, FileSpreadsheet } from 'lucide-react';

interface GoogleSheetSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmSync: (items: RFIItem[], mode: 'replace' | 'merge') => void;
}

const DEFAULT_URL = 'https://docs.google.com/spreadsheets/d/1NTFrSLe_A0f-CZ8tzAR021FG3VQoKhVtduWQffxaC0I/tq?&sheet=RFI데이터&tq=select *';

export const GoogleSheetSyncModal: React.FC<GoogleSheetSyncModalProps> = ({
  isOpen,
  onClose,
  onConfirmSync,
}) => {
  const [sheetUrl, setSheetUrl] = useState<string>(DEFAULT_URL);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fetchedItems, setFetchedItems] = useState<RFIItem[] | null>(null);
  const [syncMode, setSyncMode] = useState<'replace' | 'merge'>('replace');

  if (!isOpen) return null;

  const handleFetch = async () => {
    if (!sheetUrl.trim()) {
      setErrorMsg('구글 시트 URL을 입력해 주세요.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setFetchedItems(null);

    try {
      const result = await fetchGoogleSheetData(sheetUrl);
      if (result.items.length === 0) {
        setErrorMsg('구글 시트에서 조회된 RFI 데이터 항목이 없습니다.');
      } else {
        setFetchedItems(result.items);
      }
    } catch (err: any) {
      setErrorMsg(err.message || '구글 시트 데이터를 가져오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (!fetchedItems || fetchedItems.length === 0) return;
    onConfirmSync(fetchedItems, syncMode);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full overflow-hidden border border-slate-200">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg">
              <Link2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-white">Google Sheets 실시간 연동 및 동기화</h2>
              <p className="text-[11px] text-slate-400">Google Visualization API Query (/tq) 기반 연동</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 text-xs text-slate-700">
          
          {/* URL Input Form */}
          <div>
            <label className="block text-slate-800 font-semibold mb-1.5 text-xs flex items-center justify-between">
              <span>연동 대상 구글 시트 URL (/tq Query)</span>
              <a
                href="https://docs.google.com/spreadsheets/d/1NTFrSLe_A0f-CZ8tzAR021FG3VQoKhVtduWQffxaC0I/edit?gid=1825186356#gid=1825186356"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-blue-600 hover:underline inline-flex items-center gap-1 font-normal"
              >
                <span>원본 구글시트 열기</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={sheetUrl}
                onChange={(e) => setSheetUrl(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/.../tq?&sheet=RFI데이터&tq=select *"
                className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono bg-slate-50/50 focus:bg-white focus:outline-none focus:border-slate-400 transition-colors"
              />
              <button
                type="button"
                onClick={handleFetch}
                disabled={loading}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-medium text-xs flex items-center space-x-1.5 shrink-0 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-emerald-400' : ''}`} />
                <span>{loading ? '조회 중...' : '데이터 조회'}</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              * 구글 시트 공유 권한이 '링크가 있는 모든 사용자(보기)'로 설정되어 있어야 /tq 엔드포인트 조회가 가능합니다.
            </p>
          </div>

          {/* Error Notice */}
          {errorMsg && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start space-x-2.5 text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold text-xs">구글 시트 연동 실패</p>
                <p className="text-[11px] text-rose-700 leading-relaxed">{errorMsg}</p>
                <p className="text-[10px] text-rose-600 mt-1">
                  💡 팁: 시트에서 [공유] 클릭 ➔ '링크가 있는 모든 사용자에게 공개' 상태인지 점검해주세요.
                </p>
              </div>
            </div>
          )}

          {/* Success Result & Preview */}
          {fetchedItems && (
            <div className="space-y-4">
              <div className="p-3.5 bg-emerald-50/80 border border-emerald-200 rounded-xl flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <p className="font-semibold text-emerald-950 text-xs">
                      구글 시트 데이터 조회 성공: 총 <span className="text-emerald-700 font-bold">{fetchedItems.length}</span>건 파싱됨
                    </p>
                    <p className="text-[11px] text-emerald-700/80">
                      최신 시트 항목 기준으로 대시보드 및 보고서 데이터를 업데이트할 준비가 되었습니다.
                    </p>
                  </div>
                </div>
              </div>

              {/* Mode Selection */}
              <div>
                <label className="block text-slate-800 font-semibold mb-2 text-xs">
                  동기화 적용 방식
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div
                    onClick={() => setSyncMode('replace')}
                    className={`p-3 border rounded-xl cursor-pointer transition-all ${
                      syncMode === 'replace'
                        ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-slate-900 text-xs">전체 데이터 교체 (Replace)</span>
                      <input type="radio" checked={syncMode === 'replace'} onChange={() => setSyncMode('replace')} />
                    </div>
                    <p className="text-[11px] text-slate-500">
                      시트의 {fetchedItems.length}건 목록으로 시스템 데이터를 완전히 교체합니다.
                    </p>
                  </div>

                  <div
                    onClick={() => setSyncMode('merge')}
                    className={`p-3 border rounded-xl cursor-pointer transition-all ${
                      syncMode === 'merge'
                        ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-slate-900 text-xs">기존 목록과 병합 (Merge)</span>
                      <input type="radio" checked={syncMode === 'merge'} onChange={() => setSyncMode('merge')} />
                    </div>
                    <p className="text-[11px] text-slate-500">
                      동일 관리번호는 업데이트하고, 새 항목은 추가합니다.
                    </p>
                  </div>
                </div>
              </div>

              {/* Data Table Preview */}
              <div>
                <span className="font-semibold text-slate-800 text-xs block mb-1.5">조회 데이터 미리보기 (상위 4건)</span>
                <div className="border border-slate-200 rounded-xl overflow-hidden bg-white max-h-40 overflow-y-auto">
                  <table className="w-full text-left text-[11px]">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700 font-medium border-b border-slate-200">
                        <th className="p-2">관리번호</th>
                        <th className="p-2">국가</th>
                        <th className="p-2">대상체계</th>
                        <th className="p-2">질의제목</th>
                        <th className="p-2">상태</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {fetchedItems.slice(0, 4).map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="p-2 font-mono font-semibold text-slate-800">{item.code}</td>
                          <td className="p-2">{item.country}</td>
                          <td className="p-2">{item.targetSystem}</td>
                          <td className="p-2 truncate max-w-[150px]">{item.title}</td>
                          <td className="p-2">
                            <span className="px-1.5 py-0.5 bg-slate-100 rounded text-[10px] font-medium">{item.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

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
          {fetchedItems && (
            <button
              type="button"
              onClick={handleApply}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-medium text-xs shadow-xs transition-colors flex items-center space-x-1.5"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>시스템에 데이터 동기화 적용</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

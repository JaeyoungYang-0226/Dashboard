import React, { useState, useEffect } from 'react';
import { RFIItem, ProcessingStatus, ELReviewStatus, SecurityLevel, Priority } from '../types';
import { X, Save } from 'lucide-react';

interface RFIFormModalProps {
  isOpen: boolean;
  itemToEdit: RFIItem | null;
  onClose: () => void;
  onSave: (item: RFIItem) => void;
  countries: string[];
  targetSystems: string[];
  queryTypes: string[];
  departments: string[];
}

export const RFIFormModal: React.FC<RFIFormModalProps> = ({
  isOpen,
  itemToEdit,
  onClose,
  onSave,
  countries,
  targetSystems,
  queryTypes,
  departments,
}) => {
  const [formData, setFormData] = useState<Partial<RFIItem>>({
    code: '',
    title: '',
    country: countries[0] || '폴란드',
    targetSystem: targetSystems[0] || 'K9 자주포',
    queryType: queryTypes[0] || '성능/제원',
    department: departments[0] || '기술지원팀',
    status: '접수',
    elReviewStatus: '비대상',
    securityLevel: '대외비',
    priority: '보통',
    requestDate: '2026-07-23',
    dueDate: '2026-07-30',
    responseDate: '',
    inquirer: '',
    content: '',
    responseContent: '',
    leadDays: 0,
  });

  useEffect(() => {
    if (itemToEdit) {
      setFormData(itemToEdit);
    } else {
      const randomNum = Math.floor(100 + Math.random() * 900);
      setFormData({
        code: `RFI-2026-${randomNum}`,
        title: '',
        country: countries[0] || '폴란드',
        targetSystem: targetSystems[0] || 'K9 자주포',
        queryType: queryTypes[0] || '성능/제원',
        department: departments[0] || '기술지원팀',
        status: '접수',
        elReviewStatus: '비대상',
        securityLevel: '대외비',
        priority: '보통',
        requestDate: '2026-07-23',
        dueDate: '2026-07-30',
        responseDate: '',
        inquirer: '',
        content: '',
        responseContent: '',
        leadDays: 0,
      });
    }
  }, [itemToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.country) {
      alert('질의 제목과 국가를 입력해주세요.');
      return;
    }

    const item: RFIItem = {
      id: formData.id || `rfi-${Date.now()}`,
      code: formData.code || `RFI-2026-${Math.floor(100 + Math.random() * 900)}`,
      title: formData.title || '',
      country: formData.country || '기타',
      targetSystem: formData.targetSystem || 'K9 자주포',
      queryType: formData.queryType || '성능/제원',
      department: formData.department || '기술지원팀',
      status: (formData.status as ProcessingStatus) || '접수',
      elReviewStatus: (formData.elReviewStatus as ELReviewStatus) || '비대상',
      securityLevel: (formData.securityLevel as SecurityLevel) || '대외비',
      priority: (formData.priority as Priority) || '보통',
      requestDate: formData.requestDate || '2026-07-23',
      dueDate: formData.dueDate || '2026-07-30',
      responseDate: formData.responseDate,
      inquirer: formData.inquirer || '국방부/획득청',
      content: formData.content || '',
      responseContent: formData.responseContent || '',
      leadDays: formData.leadDays || (formData.status === '회신완료' ? 5 : 0),
    };

    onSave(item);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full overflow-hidden border border-slate-200">
        
        {/* Modal Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <h2 className="text-sm font-semibold tracking-tight">
            {itemToEdit ? 'RFI 내역 수정' : '신규 해외 RFI 등록'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs text-slate-700">
          
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-medium text-slate-600 mb-1">관리번호</label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50/60 font-mono font-semibold text-slate-800 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors"
                required
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">국가</label>
              <select
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                className="w-full border border-slate-200 rounded-lg p-2 bg-white text-slate-800 font-medium focus:outline-none focus:border-slate-400 transition-colors"
              >
                {countries.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">대상체계</label>
              <select
                value={formData.targetSystem}
                onChange={(e) => setFormData({ ...formData, targetSystem: e.target.value })}
                className="w-full border border-slate-200 rounded-lg p-2 bg-white text-slate-800 font-medium focus:outline-none focus:border-slate-400 transition-colors"
              >
                {targetSystems.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-600 mb-1">질의 제목</label>
            <input
              type="text"
              placeholder="기술질의 핵심 제목 입력"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full border border-slate-200 rounded-lg p-2 text-slate-900 font-medium focus:outline-none focus:border-slate-400 transition-colors"
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-medium text-slate-600 mb-1">질의유형</label>
              <select
                value={formData.queryType}
                onChange={(e) => setFormData({ ...formData, queryType: e.target.value })}
                className="w-full border border-slate-200 rounded-lg p-2 bg-white text-slate-800 focus:outline-none focus:border-slate-400 transition-colors"
              >
                {queryTypes.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">담당부서</label>
              <select
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full border border-slate-200 rounded-lg p-2 bg-white text-slate-800 focus:outline-none focus:border-slate-400 transition-colors"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">우선순위</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value as Priority })}
                className="w-full border border-slate-200 rounded-lg p-2 bg-white text-slate-800 focus:outline-none focus:border-slate-400 transition-colors"
              >
                <option value="긴급">긴급</option>
                <option value="높음">높음</option>
                <option value="보통">보통</option>
                <option value="낮음">낮음</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-medium text-slate-600 mb-1">처리상태</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as ProcessingStatus })}
                className="w-full border border-slate-200 rounded-lg p-2 bg-white text-slate-800 font-semibold focus:outline-none focus:border-slate-400 transition-colors"
              >
                <option value="접수">접수</option>
                <option value="검토중">검토중</option>
                <option value="회신완료">회신완료</option>
                <option value="보류/상기">보류/상기</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">EL검토여부</label>
              <select
                value={formData.elReviewStatus}
                onChange={(e) => setFormData({ ...formData, elReviewStatus: e.target.value as ELReviewStatus })}
                className="w-full border border-slate-200 rounded-lg p-2 bg-white text-slate-800 font-semibold focus:outline-none focus:border-slate-400 transition-colors"
              >
                <option value="대상">대상</option>
                <option value="비대상">비대상</option>
                <option value="검토대기">검토대기</option>
                <option value="검토완료">검토완료</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">보안등급</label>
              <select
                value={formData.securityLevel}
                onChange={(e) => setFormData({ ...formData, securityLevel: e.target.value as SecurityLevel })}
                className="w-full border border-slate-200 rounded-lg p-2 bg-white text-slate-800 font-semibold focus:outline-none focus:border-slate-400 transition-colors"
              >
                <option value="1급비밀">1급비밀</option>
                <option value="2급비밀">2급비밀</option>
                <option value="3급비밀">3급비밀</option>
                <option value="대외비">대외비</option>
                <option value="일반">일반</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-600 mb-1">접수일자</label>
              <input
                type="date"
                value={formData.requestDate}
                onChange={(e) => setFormData({ ...formData, requestDate: e.target.value })}
                className="w-full border border-slate-200 rounded-lg p-2 text-slate-800 font-mono focus:outline-none focus:border-slate-400 transition-colors"
                required
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">회신기한</label>
              <input
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                className="w-full border border-slate-200 rounded-lg p-2 text-slate-800 font-mono focus:outline-none focus:border-slate-400 transition-colors"
                required
              />
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-600 mb-1">요청 기관 (Inquirer)</label>
            <input
              type="text"
              placeholder="예: 폴란드 국방획득청, UAE 공군 등"
              value={formData.inquirer}
              onChange={(e) => setFormData({ ...formData, inquirer: e.target.value })}
              className="w-full border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-slate-400 transition-colors"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-600 mb-1">질의 내용</label>
            <textarea
              rows={3}
              placeholder="RFI 주요 세부 내용 작성"
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className="w-full border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-slate-400 transition-colors"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-600 mb-1">회신 내용 (회신완료 시 작성)</label>
            <textarea
              rows={2}
              placeholder="회신 요약 및 조치 내용"
              value={formData.responseContent}
              onChange={(e) => setFormData({ ...formData, responseContent: e.target.value })}
              className="w-full border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:border-slate-400 transition-colors"
            />
          </div>

          {/* Modal Footer */}
          <div className="pt-3 border-t border-slate-200 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-100 font-medium transition-colors"
            >
              취소
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-medium shadow-xs transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>저장하기</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

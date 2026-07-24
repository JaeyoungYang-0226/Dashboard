export type ProcessingStatus = '접수' | '검토중' | '회신완료' | '보류/상기';

export type ELReviewStatus = '대상' | '비대상' | '검토대기' | '검토완료';

export type SecurityLevel = '1급비밀' | '2급비밀' | '3급비밀' | '대외비' | '일반';

export type Priority = '긴급' | '높음' | '보통' | '낮음';

export interface RFIItem {
  id: string;
  code: string; // e.g. RFI-2026-089
  title: string;
  country: string; // e.g. 폴란드, UAE, 사우디아라비아, 인도네시아 등
  targetSystem: string; // e.g. K9 자주포, K2 전차, FA-50, 천궁-II 등
  queryType: string; // e.g. 성능/제원, 정비/MRO, 인증/규격, 기술지원, 계약/납기, EXPORT CONTROL
  department: string; // e.g. 기술지원팀, 연구개발본부, 사업관리부, 품질보증팀, 해외영업본부
  status: ProcessingStatus;
  elReviewStatus: ELReviewStatus;
  securityLevel: SecurityLevel;
  priority: Priority;
  requestDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  responseDate?: string; // YYYY-MM-DD if answered
  inquirer: string; // e.g. 폴란드 국방부, UAE 획득청
  content: string;
  responseContent?: string;
  leadDays?: number; // Days taken to respond or elapsed so far
}

export interface RFIFilterState {
  country: string;
  targetSystem: string;
  queryType: string;
  department: string;
  status: string;
  elReviewStatus: string;
  securityLevel: string;
  startDate: string;
  endDate: string;
  searchTerm: string;
}

export interface ReportAnalysisData {
  totalCount: number;
  completedCount: number;
  completionRate: number; // percentage
  avgLeadDays: number;
  impendingCount: number; // Due within 3-7 days or pending due
  overdueUnansweredCount: number; // dueDate < today AND status !== '회신완료'
  
  topCountries: Array<{
    rank: number;
    country: string;
    count: number;
    percentage: number;
  }>;
  
  topTargetSystems: Array<{
    rank: number;
    targetSystem: string;
    count: number;
    percentage: number;
  }>;
  
  elTargetCount: number;
  elPendingCount: number;
  securityLevelCounts: Record<string, number>;
  
  keyInsights: string[];
  executiveSummary: string;
  
  analysisStartDate: string;
  analysisEndDate: string;
  reportDate: string;
}

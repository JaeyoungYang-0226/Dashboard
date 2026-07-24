import * as XLSX from 'xlsx';
import { RFIItem, ProcessingStatus, ELReviewStatus, SecurityLevel, Priority } from '../types';

/**
 * Helper to format various date inputs (Date object, Excel serial number, string) to YYYY-MM-DD
 */
export function formatExcelDate(val: any, fallbackDate = '2026-07-23'): string {
  if (!val) return fallbackDate;

  // JS Date object
  if (val instanceof Date) {
    if (isNaN(val.getTime())) return fallbackDate;
    const yyyy = val.getFullYear();
    const mm = String(val.getMonth() + 1).padStart(2, '0');
    const dd = String(val.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  // Excel serial number (e.g. 45123)
  if (typeof val === 'number') {
    try {
      const parsed = XLSX.SSF.parse_date_code(val);
      if (parsed) {
        const yyyy = parsed.y;
        const mm = String(parsed.m).padStart(2, '0');
        const dd = String(parsed.d).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
      }
    } catch {
      // Fallback calculation if XLSX.SSF fails
      const date = new Date((val - (25567 + 2)) * 86400 * 1000);
      if (!isNaN(date.getTime())) {
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const dd = String(date.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
      }
    }
  }

  // String formatting
  const str = String(val).trim();
  if (!str) return fallbackDate;

  // Standard YYYY-MM-DD
  const cleanStr = str.replace(/[/.]/g, '-').replace(/\s+/g, '');
  const dateParts = cleanStr.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (dateParts) {
    const yyyy = dateParts[1];
    const mm = dateParts[2].padStart(2, '0');
    const dd = dateParts[3].padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  return cleanStr || fallbackDate;
}

/**
 * Normalizes string values into strong RFI types
 */
function parseProcessingStatus(raw: string): ProcessingStatus {
  const str = String(raw || '').trim();
  if (str.includes('완료') || str.toLowerCase().includes('complete')) return '회신완료';
  if (str.includes('검토') || str.toLowerCase().includes('progress')) return '검토중';
  if (str.includes('보류') || str.includes('상기') || str.toLowerCase().includes('hold')) return '보류/상기';
  return '접수';
}

function parseELReviewStatus(raw: string): ELReviewStatus {
  const str = String(raw || '').trim();
  if (str === '비대상' || str.includes('비대상')) return '비대상';
  if (str.includes('대기') || str.toLowerCase().includes('pending')) return '검토대기';
  if (str.includes('완료') || str.toLowerCase().includes('complete')) return '검토완료';
  if (str.includes('대상') || str.toLowerCase().includes('target')) return '대상';
  return '비대상';
}

function parseSecurityLevel(raw: string): SecurityLevel {
  const str = String(raw || '').trim();
  if (str.includes('1급')) return '1급비밀';
  if (str.includes('2급')) return '2급비밀';
  if (str.includes('3급')) return '3급비밀';
  if (str.includes('대외비') || str.toLowerCase().includes('restricted')) return '대외비';
  return '일반';
}

function parsePriority(raw: string): Priority {
  const str = String(raw || '').trim();
  if (str.includes('긴급') || str.toLowerCase().includes('urgent')) return '긴급';
  if (str.includes('높음') || str.toLowerCase().includes('high')) return '높음';
  if (str.includes('낮음') || str.toLowerCase().includes('low')) return '낮음';
  return '보통';
}

/**
 * Helper to match keys flexibly regardless of spaces or exact column header variations
 */
function getValueByHeaderAliases(row: Record<string, any>, aliases: string[]): any {
  const rowKeys = Object.keys(row);
  for (const alias of aliases) {
    const normalizedAlias = alias.replace(/\s+/g, '').toLowerCase();
    for (const key of rowKeys) {
      const normalizedKey = key.replace(/\s+/g, '').toLowerCase();
      if (normalizedKey === normalizedAlias) {
        return row[key];
      }
    }
  }
  return undefined;
}

/**
 * Parse an uploaded Excel or CSV File into RFIItem array
 */
export async function parseExcelFile(file: File): Promise<RFIItem[]> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
  
  if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
    throw new Error('엑셀 파일에 시트가 존재하지 않습니다.');
  }

  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const jsonRows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, { defval: '' });

  if (jsonRows.length === 0) {
    throw new Error('엑셀 파일에 데이터가 없습니다.');
  }

  const parsedItems: RFIItem[] = jsonRows.map((row, idx) => {
    const rawCode = getValueByHeaderAliases(row, ['관리번호', 'RFI번호', 'RFI코드', 'Code', 'RFICode', '번호']);
    const rawCountry = getValueByHeaderAliases(row, ['국가', '요청국가', 'Country']);
    const rawTargetSystem = getValueByHeaderAliases(row, ['대상체계', '체계', '무기체계', 'TargetSystem', 'System']);
    const rawQueryType = getValueByHeaderAliases(row, ['질의유형', '유형', '질의분류', 'QueryType', 'Type']);
    const rawTitle = getValueByHeaderAliases(row, ['질의제목', '질의 제목', '제목', 'Title']);
    const rawDept = getValueByHeaderAliases(row, ['담당부서', '부서', 'Department', 'Dept']);
    const rawStatus = getValueByHeaderAliases(row, ['처리상태', '상태', 'Status']);
    const rawEL = getValueByHeaderAliases(row, ['EL검토', 'EL 검토', 'EL검토여부', 'ELReview', 'ELStatus']);
    const rawSecurity = getValueByHeaderAliases(row, ['보안등급', '보안 등급', 'SecurityLevel', 'Security']);
    const rawPriority = getValueByHeaderAliases(row, ['우선순위', '우선 순위', 'Priority']);
    const rawRequestDate = getValueByHeaderAliases(row, ['접수일자', '접수일', '요청일자', '요청일', 'RequestDate', 'Date']);
    const rawDueDate = getValueByHeaderAliases(row, ['회신기한', '회신기한일', '기한', 'DueDate']);
    const rawResponseDate = getValueByHeaderAliases(row, ['회신일자', '회신일', '완료일자', 'ResponseDate']);
    const rawInquirer = getValueByHeaderAliases(row, ['요청기관', '요청 기관', '요청자', 'Inquirer', 'Organization']);
    const rawContent = getValueByHeaderAliases(row, ['질의내용', '질의 내용', '내용', 'Content', 'Details']);
    const rawResponseContent = getValueByHeaderAliases(row, ['회신내용', '회신 내용', '조치내용', 'ResponseContent', 'Response']);

    const code = String(rawCode || `RFI-IMP-${Date.now().toString().slice(-4)}-${idx + 1}`).trim();
    const title = String(rawTitle || `[엑셀업로드] RFI 질의 항목 ${idx + 1}`).trim();
    const country = String(rawCountry || '미지정').trim();
    const targetSystem = String(rawTargetSystem || '일반체계').trim();
    const queryType = String(rawQueryType || '일반질의').trim();
    const department = String(rawDept || '기술지원팀').trim();
    const inquirer = String(rawInquirer || '').trim();
    const content = String(rawContent || '').trim();
    const responseContent = rawResponseContent ? String(rawResponseContent).trim() : undefined;

    const requestDate = formatExcelDate(rawRequestDate, '2026-07-01');
    const dueDate = formatExcelDate(rawDueDate, '2026-07-31');
    const responseDate = rawResponseDate ? formatExcelDate(rawResponseDate, '') : undefined;

    // Lead days calculation if responseDate and requestDate are available
    let leadDays: number | undefined;
    if (responseDate && requestDate) {
      const d1 = new Date(requestDate).getTime();
      const d2 = new Date(responseDate).getTime();
      if (!isNaN(d1) && !isNaN(d2) && d2 >= d1) {
        leadDays = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
      }
    }

    return {
      id: `rfi-excel-${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 5)}`,
      code,
      title,
      country,
      targetSystem,
      queryType,
      department,
      status: parseProcessingStatus(rawStatus),
      elReviewStatus: parseELReviewStatus(rawEL),
      securityLevel: parseSecurityLevel(rawSecurity),
      priority: parsePriority(rawPriority),
      requestDate,
      dueDate,
      responseDate: responseDate || undefined,
      inquirer,
      content,
      responseContent,
      leadDays,
    };
  });

  return parsedItems;
}

/**
 * Export current RFI items to standard formatted Excel .xlsx file
 */
export function exportToExcel(items: RFIItem[], filename = '해외_RFI_대응현황_보고서.xlsx'): void {
  const exportRows = items.map((item, idx) => ({
    'No.': idx + 1,
    '관리번호': item.code,
    '국가': item.country,
    '대상체계': item.targetSystem,
    '질의유형': item.queryType,
    '질의 제목': item.title,
    '담당부서': item.department,
    '요청기관': item.inquirer,
    '처리상태': item.status,
    'EL검토': item.elReviewStatus,
    '보안등급': item.securityLevel,
    '우선순위': item.priority,
    '접수일자': item.requestDate,
    '회신기한': item.dueDate,
    '회신일자': item.responseDate || '-',
    '소요일수': item.leadDays !== undefined ? `${item.leadDays}일` : '-',
    '질의내용': item.content,
    '회신내용': item.responseContent || '',
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportRows);

  // Set column widths for clean formatting
  worksheet['!cols'] = [
    { wch: 6 },  // No.
    { wch: 16 }, // 관리번호
    { wch: 12 }, // 국가
    { wch: 15 }, // 대상체계
    { wch: 14 }, // 질의유형
    { wch: 35 }, // 질의 제목
    { wch: 14 }, // 담당부서
    { wch: 18 }, // 요청기관
    { wch: 12 }, // 처리상태
    { wch: 12 }, // EL검토
    { wch: 12 }, // 보안등급
    { wch: 10 }, // 우선순위
    { wch: 12 }, // 접수일자
    { wch: 12 }, // 회신기한
    { wch: 12 }, // 회신일자
    { wch: 10 }, // 소요일수
    { wch: 45 }, // 질의내용
    { wch: 45 }, // 회신내용
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'RFI 대응 현황');

  XLSX.writeFile(workbook, filename);
}

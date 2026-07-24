import * as XLSX from 'xlsx';
import { RFIItem } from '../types';
import { parseExcelFile, formatExcelDate } from './excelHandler';

export interface GoogleSheetFetchResult {
  items: RFIItem[];
  sheetName: string;
  totalCount: number;
}

/**
 * Extracts Spreadsheet ID, Sheet Name, or GID from a Google Sheets URL or /tq URL
 */
export function parseGoogleSheetUrl(inputUrl: string): {
  spreadsheetId: string | null;
  sheetName: string;
  gid: string | null;
} {
  const urlStr = inputUrl.trim();

  // Match spreadsheet ID
  const idMatch = urlStr.match(/\/d\/([a-zA-Z0-9-_]+)/);
  const spreadsheetId = idMatch ? idMatch[1] : null;

  // Match sheet name from sheet= query param
  let sheetName = 'RFI데이터';
  const sheetParamMatch = urlStr.match(/[?&]sheet=([^&]+)/);
  if (sheetParamMatch) {
    sheetName = decodeURIComponent(sheetParamMatch[1]);
  }

  // Match gid
  let gid: string | null = null;
  const gidMatch = urlStr.match(/[?#&]gid=([0-9]+)/);
  if (gidMatch) {
    gid = gidMatch[1];
  }

  return { spreadsheetId, sheetName, gid };
}

/**
 * Parses Google Visualization API JSON response string:
 * google.visualization.Query.setResponse({ ... })
 */
export function parseGVizJsonResponse(responseText: string): Record<string, any>[] {
  // Extract JSON payload inside setResponse(...)
  const startIdx = responseText.indexOf('{');
  const endIdx = responseText.lastIndexOf('}');
  
  if (startIdx === -1 || endIdx === -1) {
    throw new Error('구글 시트 응답 데이터 형식을 인식할 수 없습니다.');
  }

  const jsonStr = responseText.substring(startIdx, endIdx + 1);
  const data = JSON.parse(jsonStr);

  if (data.status === 'error') {
    const msg = data.errors?.[0]?.detailed_message || data.errors?.[0]?.message || '구글 시트 쿼리 오류';
    throw new Error(`구글 시트 접근 에러: ${msg}`);
  }

  const table = data.table;
  if (!table || !table.cols || !table.rows) {
    throw new Error('구글 시트에 유효한 테이블 데이터가 없습니다.');
  }

  // Headers from cols
  const headers: string[] = table.cols.map((col: any, idx: number) => {
    if (col && col.label && col.label.trim().length > 0) {
      return col.label.trim();
    }
    return `Col_${idx + 1}`;
  });

  // Data rows
  const rows: Record<string, any>[] = [];

  table.rows.forEach((rowObj: any) => {
    if (!rowObj || !rowObj.c) return;
    const rowRecord: Record<string, any> = {};
    let hasValue = false;

    rowObj.c.forEach((cell: any, colIdx: number) => {
      const headerName = headers[colIdx] || `Col_${colIdx + 1}`;
      if (cell && (cell.v !== null && cell.v !== undefined)) {
        // v = raw value, f = formatted string value (e.g. formatted date)
        rowRecord[headerName] = cell.f !== undefined ? cell.f : cell.v;
        hasValue = true;
      } else {
        rowRecord[headerName] = '';
      }
    });

    if (hasValue) {
      rows.push(rowRecord);
    }
  });

  return rows;
}

/**
 * Converts parsed raw JSON rows (from GViz or CSV) into RFIItem[]
 */
export function convertRawRowsToRFIItems(rows: Record<string, any>[]): RFIItem[] {
  // Create virtual sheet and use XLSX parser logic
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');
  
  const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const file = new File([blob], 'googlesheet.xlsx');

  // Reuse parseExcelFile helper logic synchronously
  const parsedRows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, { defval: '' });
  
  return parsedRows.map((row, idx) => {
    const getValue = (aliases: string[]) => {
      const rowKeys = Object.keys(row);
      for (const alias of aliases) {
        const normAlias = alias.replace(/\s+/g, '').toLowerCase();
        for (const key of rowKeys) {
          if (key.replace(/\s+/g, '').toLowerCase() === normAlias) {
            return row[key];
          }
        }
      }
      return undefined;
    };

    const code = String(getValue(['관리번호', 'RFI번호', 'RFI코드', 'Code', '번호']) || `RFI-GS-${Date.now().toString().slice(-4)}-${idx + 1}`).trim();
    const title = String(getValue(['질의제목', '질의 제목', '제목', 'Title']) || `RFI 질의 항목 ${idx + 1}`).trim();
    const country = String(getValue(['국가', '요청국가', 'Country']) || '미지정').trim();
    const targetSystem = String(getValue(['대상체계', '체계', '무기체계', 'TargetSystem']) || '일반체계').trim();
    const queryType = String(getValue(['질의유형', '유형', '질의분류', 'QueryType']) || '일반질의').trim();
    const department = String(getValue(['담당부서', '부서', 'Department']) || '기술지원팀').trim();
    const inquirer = String(getValue(['요청기관', '요청 기관', '요청자', 'Inquirer']) || '').trim();
    const content = String(getValue(['질의내용', '질의 내용', '내용', 'Content']) || '').trim();
    const responseContent = getValue(['회신내용', '회신 내용', '조치내용', 'ResponseContent']);

    const rawStatus = String(getValue(['처리상태', '상태', 'Status']) || '');
    const rawEL = String(getValue(['EL검토', 'EL 검토', 'EL검토여부', 'ELReview']) || '');
    const rawSecurity = String(getValue(['보안등급', '보안 등급', 'SecurityLevel']) || '');
    const rawPriority = String(getValue(['우선순위', '우선 순위', 'Priority']) || '');

    const rawReqDate = getValue(['접수일자', '접수일', '요청일자', 'RequestDate']);
    const rawDueDate = getValue(['회신기한', '회신기한일', '기한', 'DueDate']);
    const rawRespDate = getValue(['회신일자', '회신일', '완료일자', 'ResponseDate']);

    const requestDate = formatExcelDate(rawReqDate, '2026-07-01');
    const dueDate = formatExcelDate(rawDueDate, '2026-07-31');
    const responseDate = rawRespDate ? formatExcelDate(rawRespDate, '') : undefined;

    let leadDays: number | undefined;
    if (responseDate && requestDate) {
      const d1 = new Date(requestDate).getTime();
      const d2 = new Date(responseDate).getTime();
      if (!isNaN(d1) && !isNaN(d2) && d2 >= d1) {
        leadDays = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
      }
    }

    let status: any = '접수';
    if (rawStatus.includes('완료')) status = '회신완료';
    else if (rawStatus.includes('검토')) status = '검토중';
    else if (rawStatus.includes('보류') || rawStatus.includes('상기')) status = '보류/상기';

    let elReviewStatus: any = '비대상';
    if (rawEL.includes('대상') && !rawEL.includes('비')) elReviewStatus = '대상';
    else if (rawEL.includes('대기')) elReviewStatus = '검토대기';
    else if (rawEL.includes('완료')) elReviewStatus = '검토완료';

    let securityLevel: any = '일반';
    if (rawSecurity.includes('1급')) securityLevel = '1급비밀';
    else if (rawSecurity.includes('2급')) securityLevel = '2급비밀';
    else if (rawSecurity.includes('3급')) securityLevel = '3급비밀';
    else if (rawSecurity.includes('대외비')) securityLevel = '대외비';

    let priority: any = '보통';
    if (rawPriority.includes('긴급')) priority = '긴급';
    else if (rawPriority.includes('높음')) priority = '높음';
    else if (rawPriority.includes('낮음')) priority = '낮음';

    return {
      id: `rfi-gs-${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 5)}`,
      code,
      title,
      country,
      targetSystem,
      queryType,
      department,
      status,
      elReviewStatus,
      securityLevel,
      priority,
      requestDate,
      dueDate,
      responseDate: responseDate || undefined,
      inquirer,
      content,
      responseContent: responseContent ? String(responseContent).trim() : undefined,
      leadDays,
    };
  });
}

/**
 * Fetches Google Sheet data using user-specified URL format
 */
export async function fetchGoogleSheetData(targetUrl: string): Promise<GoogleSheetFetchResult> {
  const { spreadsheetId, sheetName, gid } = parseGoogleSheetUrl(targetUrl);

  if (!spreadsheetId) {
    throw new Error('유효한 구글 스프레드시트 URL이 아닙니다. URL에 /d/SPREADSHEET_ID 형식이 필요합니다.');
  }

  // Construct primary candidate endpoints
  const encodedSheetName = encodeURIComponent(sheetName);
  const endpoints: string[] = [
    // 1. User requested format: https://docs.google.com/spreadsheets/d/{ID}/tq?&sheet={SHEET}&tq=select *
    `https://docs.google.com/spreadsheets/d/${spreadsheetId}/tq?sheet=${encodedSheetName}&tq=select%20*`,
    // 2. gviz json endpoint with tqx=out:json
    `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:json&sheet=${encodedSheetName}&tq=select%20*`,
  ];

  if (gid) {
    endpoints.push(`https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&gid=${gid}`);
    endpoints.push(`https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:csv&gid=${gid}`);
  } else {
    endpoints.push(`https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:csv&sheet=${encodedSheetName}`);
    endpoints.push(`https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&sheet=${encodedSheetName}`);
  }

  let lastError: Error | null = null;

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, { method: 'GET', mode: 'cors' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} ${response.statusText}`);
      }

      const text = await response.text();

      // Check if text is HTML login redirect (meaning sheet is private / not shared)
      if (text.includes('<!DOCTYPE html') || text.includes('google.com/accounts') || text.includes('ServiceLogin')) {
        throw new Error('비공개 구글 시트입니다. 구글 시트 우측 상단 [공유] -> [링크가 있는 모든 사용자에게 공개(보기)]로 설정되어 있는지 확인해주세요.');
      }

      let rawRows: Record<string, any>[] = [];

      if (text.includes('google.visualization.Query.setResponse') || text.trim().startsWith('{')) {
        // GViz JSON Format
        rawRows = parseGVizJsonResponse(text);
      } else {
        // CSV Format
        const workbook = XLSX.read(text, { type: 'string' });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        rawRows = XLSX.utils.sheet_to_json<Record<string, any>>(sheet, { defval: '' });
      }

      if (rawRows.length > 0) {
        const items = convertRawRowsToRFIItems(rawRows);
        return {
          items,
          sheetName,
          totalCount: items.length,
        };
      }
    } catch (err: any) {
      lastError = err;
    }
  }

  throw new Error(
    lastError?.message ||
      '구글 시트 데이터를 가져오는데 실패했습니다. 시트가 "링크가 있는 모든 사용자(보기 권한)"으로 공개되어 있는지 확인해 주세요.'
  );
}

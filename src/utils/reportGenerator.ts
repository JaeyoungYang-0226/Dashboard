import { RFIItem, ReportAnalysisData, RFIFilterState } from '../types';

export const TODAY_STR = '2026-07-23'; // Reference date based on current system time

export function generateReportAnalysis(
  items: RFIItem[],
  filters: RFIFilterState
): ReportAnalysisData {
  const totalCount = items.length;

  if (totalCount === 0) {
    return {
      totalCount: 0,
      completedCount: 0,
      completionRate: 0,
      avgLeadDays: 0,
      impendingCount: 0,
      overdueUnansweredCount: 0,
      topCountries: [],
      topTargetSystems: [],
      elTargetCount: 0,
      elPendingCount: 0,
      securityLevelCounts: {},
      keyInsights: ['해당 사항 없음'],
      executiveSummary: '선택한 조건에 해당하는 RFI 데이터가 존재하지 않습니다.',
      analysisStartDate: filters.startDate || '전체',
      analysisEndDate: filters.endDate || '전체',
      reportDate: TODAY_STR,
    };
  }

  // Completed items count & rate
  const completedItems = items.filter((i) => i.status === '회신완료');
  const completedCount = completedItems.length;
  const completionRate = Math.round((completedCount / totalCount) * 1000) / 10;

  // Average lead days
  let totalLeadDays = 0;
  let leadDaysCount = 0;
  items.forEach((i) => {
    if (typeof i.leadDays === 'number' && i.leadDays > 0) {
      totalLeadDays += i.leadDays;
      leadDaysCount++;
    }
  });
  const avgLeadDays = leadDaysCount > 0 ? Math.round((totalLeadDays / leadDaysCount) * 10) / 10 : 0;

  // Overdue Unanswered Count: dueDate < TODAY_STR AND status !== '회신완료'
  const overdueUnansweredItems = items.filter(
    (i) => i.dueDate < TODAY_STR && i.status !== '회신완료'
  );
  const overdueUnansweredCount = overdueUnansweredItems.length;

  // Impending Count: dueDate >= TODAY_STR AND dueDate <= 7 days from today AND status !== '회신완료'
  // Or impending due status within next 7 days
  const future7DaysStr = getOffsetDateStr(TODAY_STR, 7);
  const impendingItems = items.filter(
    (i) =>
      i.dueDate >= TODAY_STR &&
      i.dueDate <= future7DaysStr &&
      i.status !== '회신완료'
  );
  const impendingCount = impendingItems.length;

  // Country Aggregation
  const countryCounts: Record<string, number> = {};
  items.forEach((i) => {
    countryCounts[i.country] = (countryCounts[i.country] || 0) + 1;
  });

  const sortedCountries = Object.entries(countryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([country, count], idx) => ({
      rank: idx + 1,
      country,
      count,
      percentage: Math.round((count / totalCount) * 1000) / 10,
    }));

  // Target System Aggregation (Top 5)
  const systemCounts: Record<string, number> = {};
  items.forEach((i) => {
    systemCounts[i.targetSystem] = (systemCounts[i.targetSystem] || 0) + 1;
  });

  const sortedTargetSystems = Object.entries(systemCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([targetSystem, count], idx) => ({
      rank: idx + 1,
      targetSystem,
      count,
      percentage: Math.round((count / totalCount) * 1000) / 10,
    }));

  // EL & Security Status
  const elTargetCount = items.filter((i) => i.elReviewStatus === '대상').length;
  const elPendingCount = items.filter((i) => i.elReviewStatus === '검토대기').length;

  const securityLevelCounts: Record<string, number> = {
    '1급비밀': 0,
    '2급비밀': 0,
    '3급비밀': 0,
    '대외비': 0,
    '일반': 0,
  };

  items.forEach((i) => {
    if (securityLevelCounts[i.securityLevel] !== undefined) {
      securityLevelCounts[i.securityLevel]++;
    } else {
      securityLevelCounts[i.securityLevel] = 1;
    }
  });

  // Key Insights (주요 확인 사항)
  const keyInsights: string[] = [];

  // 1. Impending
  if (impendingCount > 0) {
    const names = impendingItems.map((i) => `${i.code}(${i.country}, ${i.targetSystem})`).join(', ');
    keyInsights.push(`[기한 임박 질의] 총 ${impendingCount}건의 질의 회신기한이 7일 이내 도래 예정임. (${names})`);
  } else {
    keyInsights.push('[기한 임박 질의] 7일 이내 회신기한이 임박한 미회신 질의는 없음.');
  }

  // 2. Overdue
  if (overdueUnansweredCount > 0) {
    const names = overdueUnansweredItems.map((i) => `${i.code}(${i.country}, ${i.department})`).join(', ');
    keyInsights.push(`[기한 초과 미회신] 총 ${overdueUnansweredCount}건의 질의가 회신기한을 초과하여 집중 관리 필요함. (${names})`);
  } else {
    keyInsights.push('[기한 초과 미회신] 회신기한을 초과한 미회신 질의 건수는 0건으로 정상 관리 중임.');
  }

  // 3. Country Focus
  if (sortedCountries.length > 0) {
    const topC = sortedCountries[0];
    keyInsights.push(`[질의 집중 국가] 가장 질의가 집중된 국가는 '${topC.country}'로 총 ${topC.count}건(${topC.percentage}%) 접수됨.`);
  }

  // 4. Target System Focus
  if (sortedTargetSystems.length > 0) {
    const topS = sortedTargetSystems[0];
    keyInsights.push(`[질의 집중 대상체계] 가장 많은 질의가 발생한 체계는 '${topS.targetSystem}'로 총 ${topS.count}건(${topS.percentage}%)임.`);
  }

  // 5. Data characteristics 2-3 additional facts
  const elPercentage = Math.round((elTargetCount / totalCount) * 1000) / 10;
  keyInsights.push(`[EL 검토 비중] 수출승인(EL) 검토 대상 질의는 총 ${elTargetCount}건(${elPercentage}%)으로 사전 정부 승인 절차 병행 필요함.`);

  if (completionRate >= 70) {
    keyInsights.push(`[대응 호조] 회신 완료율이 ${completionRate}%로 양호한 대응 수준을 유지하고 있음.`);
  } else {
    keyInsights.push(`[대응 지연 주의] 회신 완료율이 ${completionRate}% 수준으로 관련 담당 부서의 회신 독려 필요함.`);
  }

  // Executive Summary (종합 요약) - 2-3 objective, data-driven sentences
  const topCName = sortedCountries.length > 0 ? sortedCountries[0].country : '주요 국가';
  const topSName = sortedTargetSystems.length > 0 ? sortedTargetSystems[0].targetSystem : '주요 체계';

  const executiveSummary = `금주 해외 RFI 분석 대상 총 ${totalCount}건 중 ${completedCount}건이 회신 완료되어 ${completionRate}%의 회신 완료율을 보였으며, 평균 소요일수는 ${avgLeadDays}일로 집계되었습니다. 국가별로는 ${topCName}의 질의 비중이 가장 높았으며, 대상체계는 ${topSName}에 기술 질의가 집중되었습니다. 현재 기한 초과 미회신 ${overdueUnansweredCount}건 및 기한 임박 ${impendingCount}건에 대하여 담당 부서별 신속한 검토와 수출승인(EL) 검토 절차 이행이 요구됩니다.`;

  // Start & End dates determination
  let startDate = filters.startDate;
  let endDate = filters.endDate;

  if (!startDate || !endDate) {
    // calculate min and max request dates from items
    const dates = items.map((i) => i.requestDate).filter(Boolean).sort();
    if (dates.length > 0) {
      if (!startDate) startDate = dates[0];
      if (!endDate) endDate = dates[dates.length - 1];
    } else {
      startDate = TODAY_STR;
      endDate = TODAY_STR;
    }
  }

  return {
    totalCount,
    completedCount,
    completionRate,
    avgLeadDays,
    impendingCount,
    overdueUnansweredCount,
    topCountries: sortedCountries,
    topTargetSystems: sortedTargetSystems,
    elTargetCount,
    elPendingCount,
    securityLevelCounts,
    keyInsights,
    executiveSummary,
    analysisStartDate: startDate,
    analysisEndDate: endDate,
    reportDate: TODAY_STR,
  };
}

function getOffsetDateStr(baseDateStr: string, daysOffset: number): string {
  const d = new Date(baseDateStr);
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split('T')[0];
}

export function filterRFIItems(items: RFIItem[], filters: RFIFilterState): RFIItem[] {
  return items.filter((item) => {
    if (filters.country && filters.country !== '전체' && item.country !== filters.country) {
      return false;
    }
    if (filters.targetSystem && filters.targetSystem !== '전체' && item.targetSystem !== filters.targetSystem) {
      return false;
    }
    if (filters.queryType && filters.queryType !== '전체' && item.queryType !== filters.queryType) {
      return false;
    }
    if (filters.department && filters.department !== '전체' && item.department !== filters.department) {
      return false;
    }
    if (filters.status && filters.status !== '전체' && item.status !== filters.status) {
      return false;
    }
    if (filters.elReviewStatus && filters.elReviewStatus !== '전체' && item.elReviewStatus !== filters.elReviewStatus) {
      return false;
    }
    if (filters.securityLevel && filters.securityLevel !== '전체' && item.securityLevel !== filters.securityLevel) {
      return false;
    }
    if (filters.startDate && item.requestDate < filters.startDate) {
      return false;
    }
    if (filters.endDate && item.requestDate > filters.endDate) {
      return false;
    }
    if (filters.searchTerm) {
      const term = filters.searchTerm.toLowerCase().trim();
      const matchCode = item.code.toLowerCase().includes(term);
      const matchTitle = item.title.toLowerCase().includes(term);
      const matchInquirer = item.inquirer.toLowerCase().includes(term);
      const matchContent = item.content.toLowerCase().includes(term);
      if (!matchCode && !matchTitle && !matchInquirer && !matchContent) {
        return false;
      }
    }
    return true;
  });
}

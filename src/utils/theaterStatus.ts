import { TheaterItem, TheaterOperationalStatus } from '../data/cinemaData';

export interface StatusBadgeMeta {
  label: string;
  shortLabel: string;
  badgeClass: string;
  bannerClass: string;
  isUnavailable: boolean;
}

export function getTheaterStatusMeta(status?: TheaterOperationalStatus): StatusBadgeMeta {
  switch (status) {
    case 'construction':
      return {
        label: '공사중 · 리뉴얼',
        shortLabel: '공사중',
        badgeClass: 'text-amber-800 border border-amber-200 bg-amber-50',
        bannerClass: 'bg-amber-50 border-amber-200 text-amber-900',
        isUnavailable: true,
      };
    case 'temp_closed':
      return {
        label: '임시 휴관',
        shortLabel: '임시휴관',
        badgeClass: 'text-orange-800 border border-orange-200 bg-orange-50',
        bannerClass: 'bg-orange-50 border-orange-200 text-orange-900',
        isUnavailable: true,
      };
    case 'closed':
      return {
        label: '운영 종료 · 폐점',
        shortLabel: '운영종료',
        badgeClass: 'text-rose-800 border border-rose-200 bg-rose-50',
        bannerClass: 'bg-rose-50 border-rose-200 text-rose-900',
        isUnavailable: true,
      };
    case 'open':
    default:
      return {
        label: '정상 운영중',
        shortLabel: '정상 운영',
        badgeClass: 'text-emerald-700 border border-emerald-200 bg-emerald-50',
        bannerClass: 'bg-emerald-50 border-emerald-200 text-emerald-900',
        isUnavailable: false,
      };
  }
}

export function formatReopenLabel(reopenDate?: string): string {
  if (!reopenDate || !reopenDate.trim()) return '해제일 미정';
  const trimmed = reopenDate.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return `${trimmed} 재개 예정`;
  }
  return trimmed.includes('예정') || trimmed.includes('재개') ? trimmed : `${trimmed} 해제 예정`;
}

export function normalizeBranchNameForMatch(name: string): string {
  return name
    .replace(/\([^)]*\)/g, '')
    .replace(/CGV|씨지브이|롯데시네마|메가박스|영화관|점$/gi, '')
    .replace(/[\s·ㆍ\-_\[\]]+/g, '')
    .toLowerCase()
    .trim();
}

export function findMatchingTheaterInDb(
  theaters: TheaterItem[],
  brand: 'CGV' | '롯데시네마' | '메가박스',
  rawName: string
): TheaterItem | undefined {
  const token = normalizeBranchNameForMatch(rawName);
  if (!token || token.length < 2) return undefined;

  const sameBrand = theaters.filter((t) => t.brand === brand);
  const exact = sameBrand.find((t) => normalizeBranchNameForMatch(t.name) === token);
  if (exact) return exact;

  return sameBrand.find((t) => {
    const tToken = normalizeBranchNameForMatch(t.name);
    if (tToken.length < 2) return false;
    return tToken.includes(token) || token.includes(tToken);
  });
}

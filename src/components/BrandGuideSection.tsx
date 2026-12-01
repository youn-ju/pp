import React, { useState } from 'react';
import {
  Search,
  Plus,
  X,
  Trash2,
  RotateCcw,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  MonitorPlay,
  AudioLines,
} from 'lucide-react';
import { BrandGuideItem } from '../data/cinemaData';
import { formatReopenLabel, getTheaterStatusMeta } from '../utils/theaterStatus';

type BrandKey = 'CGV' | '롯데시네마' | '메가박스';

interface BrandGuideSectionProps {
  cgvItems: BrandGuideItem[];
  lotteItems: BrandGuideItem[];
  megaItems: BrandGuideItem[];
  onSelectFormat: (item: BrandGuideItem) => void;
  onFilterByBrand: (brand: BrandKey) => void;
  onAddBrandFormat?: (item: BrandGuideItem) => void;
  onDeleteBrandFormat?: (id: string, name: string) => void;
  deletedCount?: number;
  onRestoreDeleted?: () => void;
}

export const BrandGuideSection: React.FC<BrandGuideSectionProps> = ({
  cgvItems,
  lotteItems,
  megaItems,
  onSelectFormat,
  onFilterByBrand,
  onAddBrandFormat,
  onDeleteBrandFormat,
  deletedCount = 0,
  onRestoreDeleted,
}) => {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [selectedBrand, setSelectedBrand] = useState<BrandKey | null>(null);
  const [formatSearch, setFormatSearch] = useState('');
  const [isAddingFormat, setIsAddingFormat] = useState(false);

  const [newName, setNewName] = useState('');
  const [newBadge, setNewBadge] = useState('신규 특별관');
  const [newDesc, setNewDesc] = useState('');
  const [newLocations, setNewLocations] = useState('');
  const [newProjection, setNewProjection] = useState('4K 레이저 영사 시스템');
  const [newSound, setNewSound] = useState('Dolby Atmos / 입체 음향');
  const [newAspectRatio, setNewAspectRatio] = useState('1.85:1 / 2.39:1');

  const brandData: Record<
    BrandKey,
    {
      name: BrandKey;
      tagline: string;
      subtitle: string;
      count: number;
      items: BrandGuideItem[];
      accentBar: string;
      accentDot: string;
      iconBg: string;
    }
  > = {
    CGV: {
      name: 'CGV',
      tagline: '프리미엄 포맷 · 오감 체험',
      subtitle: 'IMAX · ULTRA 4DX · ScreenX · Dolby Atmos',
      count: cgvItems.length,
      items: cgvItems,
      accentBar: 'bg-rose-600',
      accentDot: 'bg-rose-600',
      iconBg: 'bg-rose-50 text-rose-600 border-rose-200/80',
    },
    롯데시네마: {
      name: '롯데시네마',
      tagline: '초대형 PLF · 광음 시네마',
      subtitle: 'SUPER PLEX · 광음LED · 샤롯데',
      count: lotteItems.length,
      items: lotteItems,
      accentBar: 'bg-amber-600',
      accentDot: 'bg-amber-600',
      iconBg: 'bg-amber-50 text-amber-700 border-amber-200/80',
    },
    메가박스: {
      name: '메가박스',
      tagline: '돌비 비전 · 최상위 사운드',
      subtitle: 'Dolby Cinema · Vision+Atmos · LED',
      count: megaItems.length,
      items: megaItems,
      accentBar: 'bg-[#1428A0]',
      accentDot: 'bg-[#1428A0]',
      iconBg: 'bg-[#EEF2FF] text-[#1428A0] border-[#DBE4FF]',
    },
  };

  const currentBrandInfo = selectedBrand ? brandData[selectedBrand] : null;

  const displayedItems = currentBrandInfo
    ? currentBrandInfo.items.filter((item) => {
        const q = formatSearch.toLowerCase().trim();
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.desc.toLowerCase().includes(q) ||
          item.locations.toLowerCase().includes(q) ||
          item.formats.some((f) => f.toLowerCase().includes(q)) ||
          item.highlights.some((h) => h.toLowerCase().includes(q))
        );
      })
    : [];

  const handleToggleBrand = (brandKey: BrandKey) => {
    setFormatSearch('');
    setIsAddingFormat(false);
    setConfirmDeleteId(null);
    setSelectedBrand((prev) => (prev === brandKey ? null : brandKey));
  };

  return (
    <section className="space-y-8">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1428A0]" />
            <p className="font-mono-spec text-[11px] font-semibold tracking-[0.14em] uppercase text-[#1428A0]">
              01 · Format Lineup
            </p>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-black">
            영화사별 특별관 라인업
          </h2>
          <p className="text-xs sm:text-sm text-[#52525B]">
            영화사를 선택하면 해당 브랜드의 특별관 포맷과 상세 제원을 확인할 수 있습니다.
          </p>
        </div>

        {deletedCount > 0 && onRestoreDeleted && (
          <button
            type="button"
            onClick={onRestoreDeleted}
            className="px-4 py-2 rounded-full border border-[#E5E7EB] bg-[#F4F4F4] hover:bg-[#EAECEF] text-xs font-medium text-black transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
          >
            <RotateCcw className="w-3 h-3 text-[#1428A0]" />
            <span>삭제된 포맷 복원 ({deletedCount})</span>
          </button>
        )}
      </div>

      {/* Movie Company Selector Cards (Only Companies Visible Initially) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(['CGV', '롯데시네마', '메가박스'] as const).map((brandKey, idx) => {
          const b = brandData[brandKey];
          const isSelected = selectedBrand === brandKey;
          const BrandIcon =
            brandKey === 'CGV'
              ? Clapperboard
              : brandKey === '롯데시네마'
              ? MonitorPlay
              : AudioLines;
          return (
            <button
              key={brandKey}
              type="button"
              onClick={() => handleToggleBrand(brandKey)}
              aria-expanded={isSelected}
              className={`relative overflow-hidden rounded-2xl p-6 sm:p-7 text-left transition-all duration-200 flex flex-col justify-between gap-7 cursor-pointer group border ${
                isSelected
                  ? 'bg-black text-white border-black shadow-lg'
                  : 'bg-[#F8F9FB] hover:bg-white border-[#E5E7EB] hover:border-black/30 hover:shadow-md text-black'
              }`}
            >
              {/* Signature Brand Top Accent Bar */}
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-1 transition-opacity ${b.accentBar} ${
                  isSelected ? 'opacity-100' : 'opacity-70 group-hover:opacity-100'
                }`}
              />

              <div className="space-y-4 pt-1">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono-spec">
                  <div className="flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full ${b.accentDot}`} />
                    <span className={isSelected ? 'text-zinc-300' : 'text-[#52525B]'}>
                      0{idx + 1} · {b.tagline}
                    </span>
                  </div>
                  <span
                    className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-white/10 border-white/15 text-white'
                        : b.iconBg
                    }`}
                  >
                    <BrandIcon className="w-4 h-4" />
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-2xl sm:text-[1.65rem] font-bold tracking-tight">
                      {b.name}
                    </h3>
                    <span className={`text-xs font-semibold tabular-nums ${isSelected ? 'text-zinc-300' : 'text-[#52525B]'}`}>
                      {b.count}개 포맷
                    </span>
                  </div>
                  <p className={`text-xs leading-relaxed ${isSelected ? 'text-zinc-300' : 'text-[#52525B]'}`}>
                    {b.subtitle}
                  </p>
                </div>
              </div>

              <div
                className={`pt-4 border-t flex items-center justify-between text-xs font-semibold ${
                  isSelected ? 'border-white/15 text-white' : 'border-black/10 text-black'
                }`}
              >
                <span>{isSelected ? '라인업 접기' : '특별관 라인업 보기'}</span>
                {isSelected ? (
                  <ChevronUp className="w-4 h-4 text-zinc-300" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#52525B] group-hover:text-black group-hover:translate-y-0.5 transition-all" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Expanded Brand Format Lineup (Revealed When a Company Is Clicked) */}
      {selectedBrand && currentBrandInfo && (
        <div className="pt-2 space-y-6 border-t border-[#E5E7EB]">
          {/* Sub-header & Tools */}
          <div className="pt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-baseline gap-3">
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-black">
                {currentBrandInfo.name} 특별관
              </h3>
              <span className="font-mono-spec text-xs text-[#52525B]">
                {displayedItems.length}개 포맷
              </span>
              <button
                type="button"
                onClick={() => onFilterByBrand(selectedBrand)}
                className="text-xs font-semibold text-[#1428A0] hover:text-black transition-colors inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <span>전국 {currentBrandInfo.name} 지점 보기</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Clean Rounded Light Search */}
              <div className="relative w-56 sm:w-64">
                <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={formatSearch}
                  onChange={(e) => setFormatSearch(e.target.value)}
                  placeholder={`${currentBrandInfo.name} 포맷 검색`}
                  className="w-full pl-9 pr-8 py-2 rounded-full bg-[#F4F4F4] border border-transparent focus:border-[#D1D5DB] focus:bg-white text-xs text-black placeholder-zinc-500 focus:outline-none transition-colors"
                />
                {formatSearch && (
                  <button
                    type="button"
                    onClick={() => setFormatSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-black cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {onAddBrandFormat && (
                <button
                  type="button"
                  onClick={() => setIsAddingFormat((prev) => !prev)}
                  className="px-4 py-2 rounded-full border border-[#D1D5DB] bg-white hover:border-black text-xs font-semibold text-black transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>포맷 추가</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setSelectedBrand(null);
                  setFormatSearch('');
                  setIsAddingFormat(false);
                }}
                className="px-4 py-2 rounded-full bg-[#F4F4F4] hover:bg-[#EAECEF] text-xs font-medium text-[#52525B] hover:text-black transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>닫기</span>
              </button>
            </div>
          </div>

          {/* Inline Add New Brand Format Form */}
          {isAddingFormat && onAddBrandFormat && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newName.trim()) return;
                onAddBrandFormat({
                  id: `custom-${selectedBrand}-${Date.now()}`,
                  name: newName.trim(),
                  brand: selectedBrand,
                  desc: newDesc.trim() || `${selectedBrand} 신규 등록 특별관입니다.`,
                  badge: newBadge.trim() || '신규 특별관',
                  locations: newLocations.trim() || '주요 지점',
                  iconName: 'Sparkles',
                  highlights: [
                    newDesc.trim() || `${selectedBrand} 특화 상영 포맷`,
                    newProjection.trim(),
                    newSound.trim(),
                  ],
                  techDetails: {
                    projection: newProjection.trim(),
                    sound: newSound.trim(),
                    aspectRatio: newAspectRatio.trim(),
                  },
                  formats: [newName.trim()],
                  category: '화질/스크린',
                });
                setNewName('');
                setNewDesc('');
                setNewLocations('');
                setIsAddingFormat(false);
              }}
              className="bg-[#F4F4F4] rounded-2xl p-6 space-y-4 text-xs"
            >
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
                <span className="font-bold text-black">
                  {currentBrandInfo.name} 새 특별관 포맷 등록
                </span>
                <button
                  type="button"
                  onClick={() => setIsAddingFormat(false)}
                  className="text-zinc-500 hover:text-black cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="특별관 이름 (예: SUPER PLEX S)"
                  required
                  className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E7EB] text-black placeholder-zinc-400 focus:outline-none focus:border-black"
                />
                <input
                  type="text"
                  value={newBadge}
                  onChange={(e) => setNewBadge(e.target.value)}
                  placeholder="구분 문구 (예: 프리미엄 사운드)"
                  className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E7EB] text-black placeholder-zinc-400 focus:outline-none focus:border-black"
                />
                <input
                  type="text"
                  value={newLocations}
                  onChange={(e) => setNewLocations(e.target.value)}
                  placeholder="대표 지점 (예: 월드타워, 건대입구)"
                  className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E7EB] text-black placeholder-zinc-400 focus:outline-none focus:border-black"
                />
              </div>
              <input
                type="text"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="핵심 개요 설명"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E7EB] text-black placeholder-zinc-400 focus:outline-none focus:border-black"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={newProjection}
                  onChange={(e) => setNewProjection(e.target.value)}
                  placeholder="영사 시스템"
                  className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E7EB] text-black focus:outline-none focus:border-black"
                />
                <input
                  type="text"
                  value={newSound}
                  onChange={(e) => setNewSound(e.target.value)}
                  placeholder="음향 시스템"
                  className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E7EB] text-black focus:outline-none focus:border-black"
                />
                <input
                  type="text"
                  value={newAspectRatio}
                  onChange={(e) => setNewAspectRatio(e.target.value)}
                  placeholder="화면 비율"
                  className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E7EB] text-black focus:outline-none focus:border-black"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddingFormat(false)}
                  className="px-4 py-2 rounded-full border border-[#D1D5DB] bg-white text-[#52525B] hover:text-black font-medium cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-black hover:bg-zinc-800 text-white font-semibold cursor-pointer"
                >
                  추가하기
                </button>
              </div>
            </form>
          )}

          {/* Samsung-Style Modular Product Showcase Grid */}
          {displayedItems.length === 0 ? (
            <div className="py-14 bg-[#F4F4F4] rounded-2xl text-center text-xs text-[#52525B]">
              검색어와 일치하는 {currentBrandInfo.name} 특별관이 없습니다.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {displayedItems.map((item, idx) => {
                const statusMeta = getTheaterStatusMeta(item.status);
                const firstLocation = item.locations.split(',')[0]?.trim() || '주요 지점';
                return (
                  <div
                    key={item.id}
                    onClick={() => onSelectFormat(item)}
                    className="bg-[#F8F9FB] hover:bg-white border border-[#E5E7EB] hover:border-black/25 hover:shadow-md rounded-2xl p-6 flex flex-col justify-between gap-6 cursor-pointer transition-all duration-200 group"
                  >
                    <div className="space-y-3">
                      {/* Unboxed Metadata */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-[11px] font-mono-spec text-[#52525B] min-w-0">
                          <span className="font-semibold text-black">{String(idx + 1).padStart(2, '0')}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{item.category}</span>
                          {statusMeta.isUnavailable && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-amber-700 font-semibold shrink-0">
                                {statusMeta.shortLabel}
                                {(item.status === 'construction' || item.status === 'temp_closed') &&
                                item.reopenDate
                                  ? ` (${formatReopenLabel(item.reopenDate)})`
                                  : ''}
                              </span>
                            </>
                          )}
                        </div>

                        {onDeleteBrandFormat && (
                          confirmDeleteId === item.id ? (
                            <div
                              className="flex items-center gap-1.5 text-[11px]"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteBrandFormat(item.id, item.name);
                                  setConfirmDeleteId(null);
                                }}
                                className="text-rose-600 hover:text-rose-700 font-semibold cursor-pointer"
                              >
                                확인
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="text-[#52525B] hover:text-black cursor-pointer"
                              >
                                취소
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setConfirmDeleteId(item.id);
                              }}
                              className="opacity-0 group-hover:opacity-100 text-zinc-400 hover:text-rose-600 transition-opacity cursor-pointer"
                              title="특별관 삭제"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )
                        )}
                      </div>

                      {/* Title & Description */}
                      <div className="space-y-1.5">
                        <h4 className="text-lg font-bold text-black tracking-tight">
                          {item.name}
                        </h4>
                        <p className="text-xs text-[#52525B] leading-relaxed line-clamp-2">
                          {item.desc}
                        </p>
                      </div>
                    </div>

                    {/* Clean Footer */}
                    <div className="pt-4 border-t border-black/10 flex items-center justify-between text-[11px]">
                      <span className="text-[#52525B] truncate max-w-[140px]">{firstLocation} 외</span>
                      <span className="font-semibold text-black group-hover:text-[#1428A0] transition-colors shrink-0">
                        상세 · 사진 →
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
};

import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  MapPin,
  ArrowRight,
  X,
  Film,
  Monitor,
  Building2,
  Sparkles,
  HardHat,
  Bookmark,
} from 'lucide-react';
import { TheaterItem, BrandGuideItem } from '../data/cinemaData';
import { getTheaterStatusMeta } from '../utils/theaterStatus';
import { CinemaMascot } from './CinemaMascot';

interface HeroSectionProps {
  theaters: TheaterItem[];
  formats: BrandGuideItem[];
  totalTheaters: number;
  totalFormats: number;
  unavailableCount: number;
  favoriteCount: number;
  onNavigateToNearby: () => void;
  onNavigateToTheaters: () => void;
  onNavigateToCompare: () => void;
  onNavigateToUnavailable: () => void;
  onNavigateToFavorites: () => void;
  onSelectTheater: (theater: TheaterItem) => void;
  onSelectFormat: (format: BrandGuideItem) => void;
  onSearchInTheaters: (query: string) => void;
}

const QUICK_KEYWORDS = ['용산', 'IMAX', '돌비시네마', '수퍼플렉스', '4DX', '강남'];

export const HeroSection: React.FC<HeroSectionProps> = ({
  theaters,
  formats,
  totalTheaters,
  totalFormats,
  unavailableCount,
  favoriteCount,
  onNavigateToNearby,
  onNavigateToTheaters,
  onNavigateToCompare,
  onNavigateToUnavailable,
  onNavigateToFavorites,
  onSelectTheater,
  onSelectFormat,
  onSearchInTheaters,
}) => {
  const [query, setQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const trimmedQuery = query.trim().toLowerCase();

  const matchedTheaters = useMemo(() => {
    if (!trimmedQuery) return [];
    return theaters
      .filter(
        (t) =>
          t.name.toLowerCase().includes(trimmedQuery) ||
          t.brand.toLowerCase().includes(trimmedQuery) ||
          t.region.toLowerCase().includes(trimmedQuery) ||
          t.format.toLowerCase().includes(trimmedQuery) ||
          (t.address ?? '').toLowerCase().includes(trimmedQuery)
      )
      .slice(0, 5);
  }, [theaters, trimmedQuery]);

  const matchedFormats = useMemo(() => {
    if (!trimmedQuery) return [];
    return formats
      .filter(
        (f) =>
          f.name.toLowerCase().includes(trimmedQuery) ||
          f.brand.toLowerCase().includes(trimmedQuery) ||
          f.desc.toLowerCase().includes(trimmedQuery) ||
          f.locations.toLowerCase().includes(trimmedQuery)
      )
      .slice(0, 4);
  }, [formats, trimmedQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      onNavigateToTheaters();
      return;
    }
    setIsDropdownOpen(false);
    onSearchInTheaters(query.trim());
  };

  return (
    <section className="space-y-5">
      {/* Samsung.com Style Integrated Search Showcase with Subtle Cinema Ratio Motif */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#F7F8FA] via-[#F4F5F8] to-[#ECF0F9] border border-[#E2E6EF] rounded-3xl p-6 sm:p-8 lg:p-9 space-y-5">
        <div className="relative flex items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1428A0]" />
              <p className="font-mono-spec text-[11px] font-semibold tracking-[0.14em] uppercase text-[#1428A0]">
                CINEHUB · Integrated Search
              </p>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-black">
              어떤 특별관을 찾으시나요?
            </h1>
            <p className="text-xs font-medium text-[#52525B]">
              전국 {totalTheaters}개 특별관 지점 · {totalFormats}종 상영 포맷 통합 검색
            </p>
          </div>

          <div className="shrink-0 flex items-center gap-3">
            <CinemaMascot
              pose="greet"
              className="w-20 h-20 sm:w-24 sm:h-24 transition-transform duration-300 hover:-translate-y-1"
            />
          </div>
        </div>

        {/* Search Input + Nearby Locator Primary CTA */}
        <div className="relative flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div ref={searchBoxRef} className="relative flex-1">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center bg-white rounded-full border border-[#D9DEE8] focus-within:border-[#1428A0] focus-within:ring-4 focus-within:ring-[#1428A0]/10 transition-all px-4 sm:px-5 py-2.5 shadow-sm"
            >
              <Search className="w-4 h-4 text-zinc-400 shrink-0 mr-3" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setIsDropdownOpen(true);
                }}
                onFocus={() => {
                  if (query.trim()) setIsDropdownOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setIsDropdownOpen(false);
                }}
                placeholder="영화관명, 지역, 포맷 검색 (예: 용산, IMAX, 돌비시네마, 강남)"
                className="flex-1 bg-transparent text-xs sm:text-sm text-black placeholder-zinc-400 focus:outline-none min-w-0"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setIsDropdownOpen(false);
                  }}
                  className="p-1 text-zinc-400 hover:text-black transition-colors mr-1 cursor-pointer"
                  aria-label="검색어 지우기"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                className="px-4 py-1.5 rounded-full bg-[#F4F4F4] hover:bg-black hover:text-white text-xs font-semibold text-black transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                검색
              </button>
            </form>

            {/* Instant Search Results Dropdown */}
            {isDropdownOpen && trimmedQuery.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 z-30 bg-white rounded-2xl border border-[#E5E7EB] shadow-xl overflow-hidden divide-y divide-[#F4F4F4]">
                {matchedTheaters.length === 0 && matchedFormats.length === 0 ? (
                  <div className="px-5 py-6 text-center text-xs text-[#52525B]">
                    ‘{query.trim()}’에 대한 검색 결과가 없습니다.
                  </div>
                ) : (
                  <>
                    {matchedTheaters.length > 0 && (
                      <div className="p-2">
                        <p className="px-3 py-1.5 text-[10px] font-mono-spec uppercase tracking-wider text-[#52525B]">
                          영화관 지점
                        </p>
                        {matchedTheaters.map((theater) => {
                          const statusMeta = getTheaterStatusMeta(theater.status);
                          return (
                            <button
                              key={theater.id}
                              type="button"
                              onClick={() => {
                                setIsDropdownOpen(false);
                                onSelectTheater(theater);
                              }}
                              className="w-full px-3 py-2.5 rounded-xl hover:bg-[#F4F4F4] text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <Film className="w-4 h-4 text-[#1428A0] shrink-0" />
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-black truncate">
                                    {theater.name}
                                  </p>
                                  <p className="text-[11px] text-[#52525B] truncate">
                                    {theater.brand} · {theater.region} · {theater.format}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                {statusMeta.isUnavailable && (
                                  <span className="text-[10px] font-semibold text-amber-700">
                                    {statusMeta.shortLabel}
                                  </span>
                                )}
                                <ArrowRight className="w-3.5 h-3.5 text-zinc-400" />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {matchedFormats.length > 0 && (
                      <div className="p-2">
                        <p className="px-3 py-1.5 text-[10px] font-mono-spec uppercase tracking-wider text-[#52525B]">
                          특별관 포맷
                        </p>
                        {matchedFormats.map((format) => (
                          <button
                            key={format.id}
                            type="button"
                            onClick={() => {
                              setIsDropdownOpen(false);
                              onSelectFormat(format);
                            }}
                            className="w-full px-3 py-2.5 rounded-xl hover:bg-[#F4F4F4] text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <Monitor className="w-4 h-4 text-black shrink-0" />
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-black truncate">
                                  {format.name}
                                </p>
                                <p className="text-[11px] text-[#52525B] truncate">
                                  {format.brand} · {format.category}
                                </p>
                              </div>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setIsDropdownOpen(false);
                    onSearchInTheaters(query.trim());
                  }}
                  className="w-full px-5 py-3 bg-[#F7F7F7] hover:bg-[#EAECEF] text-xs font-semibold text-[#1428A0] flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span>‘{query.trim()}’ 전체 지점에서 모두 보기</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onNavigateToNearby}
            className="px-6 py-3.5 rounded-full bg-black hover:bg-[#1428A0] text-white text-xs font-semibold tracking-tight transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 shadow-sm cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>가까운 영화관 찾기</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Interactive Quick Search Keywords */}
        <div className="relative flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-[#52525B] mr-1">추천 검색</span>
          {QUICK_KEYWORDS.map((keyword) => (
            <button
              key={keyword}
              type="button"
              onClick={() => {
                setQuery(keyword);
                setIsDropdownOpen(true);
              }}
              className="px-3 py-1 rounded-full bg-white/90 border border-[#D9DEE8] hover:border-black hover:bg-white text-[11px] font-medium text-[#52525B] hover:text-black transition-all cursor-pointer"
            >
              {keyword}
            </button>
          ))}
        </div>
      </div>

      {/* 4-Column Samsung Modular Quick-Index Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={onNavigateToTheaters}
          className="bg-[#F8F9FB] hover:bg-white border border-[#E5E7EB] hover:border-black/25 hover:shadow-md rounded-2xl p-5 sm:p-6 text-left transition-all duration-200 group cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-tight text-[#52525B]">01 · 수록 지점</span>
            <span className="w-8 h-8 rounded-xl bg-white border border-[#E5E7EB] flex items-center justify-center text-black group-hover:bg-black group-hover:text-white group-hover:border-black transition-colors">
              <Building2 className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-bold text-black tabular-nums">
              {totalTheaters}
            </span>
            <span className="text-xs font-medium text-[#52525B] group-hover:text-black group-hover:translate-x-0.5 transition-all">
              전체 보기 →
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onNavigateToCompare}
          className="bg-[#F8F9FB] hover:bg-white border border-[#E5E7EB] hover:border-[#1428A0]/40 hover:shadow-md rounded-2xl p-5 sm:p-6 text-left transition-all duration-200 group cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-tight text-[#52525B]">02 · 특별관 포맷</span>
            <span className="w-8 h-8 rounded-xl bg-[#EEF2FF] border border-[#DBE4FF] flex items-center justify-center text-[#1428A0] group-hover:bg-[#1428A0] group-hover:text-white group-hover:border-[#1428A0] transition-colors">
              <Sparkles className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-bold text-black tabular-nums">
              {totalFormats}
            </span>
            <span className="text-xs font-medium text-[#52525B] group-hover:text-[#1428A0] group-hover:translate-x-0.5 transition-all">
              포맷 비교 →
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onNavigateToUnavailable}
          className="bg-[#F8F9FB] hover:bg-white border border-[#E5E7EB] hover:border-amber-400/60 hover:shadow-md rounded-2xl p-5 sm:p-6 text-left transition-all duration-200 group cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-tight text-[#52525B]">03 · 공사 · 휴관</span>
            <span className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-600 group-hover:bg-amber-500 group-hover:text-white group-hover:border-amber-500 transition-colors">
              <HardHat className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span
              className={`text-2xl sm:text-3xl font-bold tabular-nums ${
                unavailableCount > 0 ? 'text-amber-600' : 'text-black'
              }`}
            >
              {unavailableCount}
            </span>
            <span className="text-xs font-medium text-[#52525B] group-hover:text-black group-hover:translate-x-0.5 transition-all">
              상태 확인 →
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onNavigateToFavorites}
          className="bg-[#F8F9FB] hover:bg-white border border-[#E5E7EB] hover:border-[#1428A0]/40 hover:shadow-md rounded-2xl p-5 sm:p-6 text-left transition-all duration-200 group cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-tight text-[#52525B]">04 · 내 보관함</span>
            <span className="w-8 h-8 rounded-xl bg-[#EEF2FF] border border-[#DBE4FF] flex items-center justify-center text-[#1428A0] group-hover:bg-[#1428A0] group-hover:text-white group-hover:border-[#1428A0] transition-colors">
              <Bookmark className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-bold text-black tabular-nums">
              {favoriteCount}
            </span>
            <span className="text-xs font-medium text-[#52525B] group-hover:text-[#1428A0] group-hover:translate-x-0.5 transition-all">
              즐겨찾기 →
            </span>
          </div>
        </button>
      </div>
    </section>
  );
};

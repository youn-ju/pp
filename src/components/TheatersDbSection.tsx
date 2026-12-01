import React, { useState, useEffect } from 'react';
import {
  Search,
  Bookmark,
  ExternalLink,
  SlidersHorizontal,
  LayoutGrid,
  List,
  X,
  ArrowUpDown,
  Plus,
  Trash2,
  RotateCcw,
  HardHat,
  ChevronDown,
} from 'lucide-react';
import { TheaterItem } from '../data/cinemaData';
import { formatReopenLabel, getTheaterStatusMeta } from '../utils/theaterStatus';
import { CinemaMascot } from './CinemaMascot';

interface TheatersDbSectionProps {
  theaters: TheaterItem[];
  favorites: number[];
  onToggleFavorite: (id: number) => void;
  onSelectTheater: (theater: TheaterItem) => void;
  onOpenBooking: (brand: 'CGV' | '롯데시네마' | '메가박스' | '기타', name: string, format: string) => void;
  onOpenManualAdd: () => void;
  onOpenStatusManager: () => void;
  onDeleteTheater: (theaterId: number, theaterName: string) => void;
  deletedCount?: number;
  onRestoreDeleted?: () => void;
  initialBrandFilter?: 'all' | 'CGV' | '롯데시네마' | '메가박스';
  initialRegionFilter?: string;
  initialCategoryFilter?: string;
  initialStatusFilter?: 'all' | 'open' | 'unavailable' | 'closed';
  initialSearchQuery?: string;
  showOnlyFavorites?: boolean;
}

export const TheatersDbSection: React.FC<TheatersDbSectionProps> = ({
  theaters,
  favorites,
  onToggleFavorite,
  onSelectTheater,
  onOpenBooking,
  onOpenManualAdd,
  onOpenStatusManager,
  onDeleteTheater,
  deletedCount = 0,
  onRestoreDeleted,
  initialBrandFilter = 'all',
  initialRegionFilter = '전국',
  initialCategoryFilter = 'all',
  initialStatusFilter = 'all',
  initialSearchQuery = '',
  showOnlyFavorites = false,
}) => {
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [selectedRegion, setSelectedRegion] = useState<string>(initialRegionFilter);
  const [selectedBrand, setSelectedBrand] = useState<'all' | 'CGV' | '롯데시네마' | '메가박스'>(
    initialBrandFilter
  );
  const [selectedFormat, setSelectedFormat] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategoryFilter);
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<
    'all' | 'open' | 'unavailable' | 'closed'
  >(initialStatusFilter);
  const [viewFavoritesOnly, setViewFavoritesOnly] = useState<boolean>(showOnlyFavorites);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [sortBy, setSortBy] = useState<'rating' | 'name' | 'reviews'>('rating');
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [showAllTheaters, setShowAllTheaters] = useState(false);

  useEffect(() => {
    setSelectedBrand(initialBrandFilter);
  }, [initialBrandFilter]);

  useEffect(() => {
    setSelectedStatusFilter(initialStatusFilter);
  }, [initialStatusFilter]);

  useEffect(() => {
    setSearchQuery(initialSearchQuery);
  }, [initialSearchQuery]);

  useEffect(() => {
    setViewFavoritesOnly(showOnlyFavorites);
  }, [showOnlyFavorites]);

  const regions = ['전국', '서울', '경기/인천', '부산/경남', '대구/경북', '충청/대전', '호남/광주', '강원/제주'];
  const brands: ('all' | 'CGV' | '롯데시네마' | '메가박스')[] = ['all', 'CGV', '롯데시네마', '메가박스'];

  const formatFilters = [
    { id: 'all', label: '전체 포맷' },
    { id: 'IMAX', label: 'IMAX' },
    { id: '돌비시네마', label: '돌비시네마' },
    { id: '돌비비전+애트모스', label: 'Dolby Vision+Atmos' },
    { id: '돌비애트모스', label: 'Dolby Atmos' },
    { id: '수퍼플렉스', label: '수퍼플렉스' },
    { id: '4DX', label: '4DX / ULTRA 4DX / MX4D' },
    { id: 'ScreenX', label: 'ScreenX (3면)' },
    { id: 'LED', label: 'LED (SUPER/광음/MEGA)' },
    { id: '광음시네마', label: '광음시네마 / 광음LED' },
    { id: '샤롯데/부티크', label: '샤롯데 · 부티크 · VIP' },
    { id: '리클라이너/침대', label: '리클라이너 · 컴포트 · 템퍼' },
    { id: '커플/테마/아르떼', label: '스위트 · 커플 · 포레 · 아르떼' },
  ];

  const categories = ['all', '화질/스크린', '사운드', '체험/모션', '프리미엄'];

  const matchesFormatFilter = (theater: TheaterItem, filterId: string): boolean => {
    if (filterId === 'all') return true;
    const lowerFilter = filterId.toLowerCase();
    const allFormats = (theater.formats || []).map((f) => f.toLowerCase());
    const displayFormat = theater.format.toLowerCase();

    if (filterId === 'IMAX') {
      return allFormats.some((f) => f.includes('imax') || f.includes('아이맥스')) || displayFormat.includes('imax');
    }
    if (filterId === '돌비시네마') {
      return allFormats.some((f) => f.includes('dolby cinema') || f.includes('돌비시네마')) || displayFormat.includes('dolby cinema');
    }
    if (filterId === '돌비비전+애트모스') {
      return (
        allFormats.some((f) => f.includes('dolby vision') || f.includes('dolby cinema')) ||
        displayFormat.includes('dolby vision') ||
        displayFormat.includes('dolby cinema')
      );
    }
    if (filterId === '돌비애트모스') {
      return (
        allFormats.some((f) => f.includes('atmos') || f.includes('dolby cinema') || f.includes('super plex')) ||
        theater.sound.toLowerCase().includes('atmos') ||
        displayFormat.includes('dolby') ||
        displayFormat.includes('super plex')
      );
    }
    if (filterId === '수퍼플렉스') {
      return allFormats.some((f) => f.includes('수퍼플렉스') || f.includes('super plex')) || displayFormat.includes('super plex');
    }
    if (filterId === '4DX') {
      return allFormats.some((f) => f.includes('4dx') || f.includes('4d')) || displayFormat.includes('4dx') || displayFormat.includes('4d');
    }
    if (filterId === 'ScreenX') {
      return (
        allFormats.some((f) => f.includes('screenx') || f.includes('ultra 4dx') || f.includes('스크린엑스')) ||
        displayFormat.includes('screenx') ||
        displayFormat.includes('ultra 4dx')
      );
    }
    if (filterId === 'LED') {
      return allFormats.some((f) => f.includes('led')) || displayFormat.includes('led');
    }
    if (filterId === '광음시네마') {
      return allFormats.some((f) => f.includes('광음') || f.includes('kwang-on')) || displayFormat.includes('광음');
    }
    if (filterId === '샤롯데/부티크') {
      return allFormats.some((f) =>
        ['charlotte', 'the boutique', 'gold class', 'cine de chef', 'private box', 'private cinema', 'suite cinema'].some((k) =>
          f.includes(k)
        )
      );
    }
    if (filterId === '리클라이너/침대') {
      return allFormats.some((f) =>
        ['리클라이너', 'le recliner', 'tempur', 'premium', 'comfort'].some((k) => f.includes(k))
      );
    }
    if (filterId === '커플/테마/아르떼') {
      return allFormats.some((f) =>
        ['sweet box', 'cinecouple', 'cinefamily', 'cine & foret', 'cine & living room', '아르떼', 'megabox kids'].some((k) =>
          f.includes(k)
        )
      );
    }

    return allFormats.some((f) => f.includes(lowerFilter)) || displayFormat.includes(lowerFilter);
  };

  const matchesSearchQuery = (theater: TheaterItem, query: string): boolean => {
    if (!query) return true;
    const cleanQuery = query.toLowerCase().trim();

    if (
      theater.name.toLowerCase().includes(cleanQuery) ||
      theater.format.toLowerCase().includes(cleanQuery) ||
      theater.spec.toLowerCase().includes(cleanQuery) ||
      theater.screen.toLowerCase().includes(cleanQuery) ||
      theater.sound.toLowerCase().includes(cleanQuery) ||
      theater.bestSeat.toLowerCase().includes(cleanQuery) ||
      theater.region.toLowerCase().includes(cleanQuery) ||
      (theater.address && theater.address.toLowerCase().includes(cleanQuery))
    ) {
      return true;
    }

    if (theater.formats && theater.formats.some((f) => f.toLowerCase().includes(cleanQuery))) return true;
    if (theater.features && theater.features.some((ft) => ft.toLowerCase().includes(cleanQuery))) return true;
    if (theater.searchKeywords && theater.searchKeywords.some((kw) => kw.toLowerCase().includes(cleanQuery))) return true;

    if ((cleanQuery === '4dx' || cleanQuery === '포디') && theater.formats.some((f) => f.includes('4DX'))) return true;
    if ((cleanQuery === 'screenx' || cleanQuery === '스엑' || cleanQuery === '스크린엑스') && (theater.formats.includes('ScreenX') || theater.formats.includes('ULTRA 4DX'))) return true;
    if ((cleanQuery === '돌비' || cleanQuery === 'dolby') && theater.formats.some((f) => f.toLowerCase().includes('dolby'))) return true;
    if ((cleanQuery === '애트모스' || cleanQuery === 'atmos') && (theater.sound.toLowerCase().includes('atmos') || theater.formats.some((f) => f.toLowerCase().includes('atmos')))) return true;
    if ((cleanQuery === '수플' || cleanQuery === '수퍼플렉스') && theater.formats.includes('SUPER PLEX')) return true;

    return false;
  };

  const filteredTheaters = theaters
    .filter((t) => {
      const matchRegion = selectedRegion === '전국' || t.region === selectedRegion;
      const matchBrand = selectedBrand === 'all' || t.brand === selectedBrand;
      const matchFormat = matchesFormatFilter(t, selectedFormat);
      const matchCat =
        selectedCategory === 'all' ||
        t.category === selectedCategory ||
        (t.categories && t.categories.includes(selectedCategory as TheaterItem['category']));
      const matchFav = !viewFavoritesOnly || favorites.includes(t.id);
      const matchSearch = matchesSearchQuery(t, searchQuery);
      const st = t.status || 'open';
      const matchStatus =
        selectedStatusFilter === 'all' ||
        (selectedStatusFilter === 'open' && st === 'open') ||
        (selectedStatusFilter === 'unavailable' && (st === 'construction' || st === 'temp_closed')) ||
        (selectedStatusFilter === 'closed' && st === 'closed');

      return matchRegion && matchBrand && matchFormat && matchCat && matchFav && matchSearch && matchStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'reviews') return b.reviewCount - a.reviewCount;
      return a.name.localeCompare(b.name, 'ko');
    });

  const hasActiveFilters =
    selectedRegion !== '전국' ||
    selectedBrand !== 'all' ||
    selectedFormat !== 'all' ||
    selectedCategory !== 'all' ||
    selectedStatusFilter !== 'all' ||
    Boolean(searchQuery.trim()) ||
    viewFavoritesOnly;

  const shouldShowResults = hasActiveFilters || showAllTheaters;

  const activeSubFilterCount =
    (selectedRegion !== '전국' ? 1 : 0) +
    (selectedFormat !== 'all' ? 1 : 0) +
    (selectedCategory !== 'all' ? 1 : 0) +
    (selectedStatusFilter !== 'all' ? 1 : 0);

  const resetAllFilters = () => {
    setSelectedRegion('전국');
    setSelectedBrand('all');
    setSelectedFormat('all');
    setSelectedCategory('all');
    setSelectedStatusFilter('all');
    setSearchQuery('');
    setViewFavoritesOnly(false);
    setShowAllTheaters(false);
  };

  return (
    <div className="space-y-8">
      {/* Header & Management Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E5E7EB] pb-8">
        <div className="space-y-2">
          <p className="font-mono-spec text-[11px] font-medium tracking-[0.14em] uppercase text-[#1428A0]">
            Directory · {theaters.length} Venues
          </p>
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-black">
            전국 특별관 통합 아카이브
          </h2>
          <p className="text-xs sm:text-sm text-[#52525B]">
            지점을 선택하면 상세 제원, 실물 사진 등록, 좌석 및 공사 상태 수정을 바로 진행할 수 있습니다.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenManualAdd}
            className="px-5 py-2.5 rounded-full bg-black hover:bg-zinc-800 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>지점 추가</span>
          </button>
          <button
            type="button"
            onClick={onOpenStatusManager}
            className="px-4 py-2.5 rounded-full border border-[#D1D5DB] bg-white hover:border-black text-xs font-semibold text-black transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <HardHat className="w-3.5 h-3.5 text-amber-600" />
            <span>공사 · 삭제 관리</span>
          </button>
          {deletedCount > 0 && onRestoreDeleted && (
            <button
              type="button"
              onClick={onRestoreDeleted}
              className="px-4 py-2.5 rounded-full bg-[#F4F4F4] hover:bg-[#EAECEF] text-xs font-medium text-black transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#1428A0]" />
              <span>복원 ({deletedCount})</span>
            </button>
          )}
        </div>
      </div>

      {/* Streamlined Single-Row Primary Toolbar */}
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-grow max-w-md">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="지점명, 포맷, 명당 좌석 검색 (예: 용아맥, 남돌비)"
              className="w-full pl-10 pr-9 py-2.5 rounded-full bg-[#F4F4F4] border border-transparent focus:border-[#D1D5DB] focus:bg-white text-sm text-black placeholder-zinc-500 focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Right Controls: Brand Tabs, Favorites, Detailed Filter Toggle, Sort & View */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <div className="flex items-center rounded-full bg-[#F4F4F4] p-1">
              {brands.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setSelectedBrand(b)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedBrand === b
                      ? 'bg-black text-white font-semibold'
                      : 'text-[#52525B] hover:text-black'
                  }`}
                >
                  {b === 'all' ? '전체' : b}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setViewFavoritesOnly(!viewFavoritesOnly)}
              className={`px-3.5 py-2 rounded-full border text-xs font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                viewFavoritesOnly
                  ? 'border-black bg-black text-white font-semibold'
                  : 'border-[#E5E7EB] bg-white text-[#52525B] hover:border-black hover:text-black'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${viewFavoritesOnly ? 'fill-white text-white' : ''}`} />
              <span>보관함 ({favorites.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAdvancedFilters((prev) => !prev)}
              className={`px-3.5 py-2 rounded-full border text-xs font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                showAdvancedFilters || activeSubFilterCount > 0
                  ? 'border-black bg-[#F4F4F4] text-black font-semibold'
                  : 'border-[#E5E7EB] bg-white text-[#52525B] hover:border-black hover:text-black'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>
                상세 필터{activeSubFilterCount > 0 ? ` (${activeSubFilterCount})` : ''}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  showAdvancedFilters ? 'rotate-180' : ''
                }`}
              />
            </button>

            <div className="flex items-center rounded-full border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-black">
              <ArrowUpDown className="w-3 h-3 text-zinc-400 mr-1.5" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'rating' | 'name' | 'reviews')}
                className="bg-transparent text-black font-medium focus:outline-none cursor-pointer"
              >
                <option value="rating">평점순</option>
                <option value="reviews">리뷰순</option>
                <option value="name">이름순</option>
              </select>
            </div>

            <div className="flex items-center rounded-full border border-[#E5E7EB] bg-[#F4F4F4] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  viewMode === 'grid' ? 'bg-white text-black shadow-xs' : 'text-zinc-500 hover:text-black'
                }`}
                title="그리드 보기"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  viewMode === 'table' ? 'bg-white text-black shadow-xs' : 'text-zinc-500 hover:text-black'
                }`}
                title="테이블 보기"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Collapsible Advanced Filters (Region, Format, Category, Operational Status) */}
        {showAdvancedFilters && (
          <div className="bg-[#F4F4F4] rounded-2xl p-5 sm:p-6 space-y-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-spec text-[11px] font-medium text-[#52525B] w-20 shrink-0">지역</span>
              <div className="flex flex-wrap gap-1.5">
                {regions.map((reg) => (
                  <button
                    key={reg}
                    type="button"
                    onClick={() => setSelectedRegion(reg)}
                    className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
                      selectedRegion === reg
                        ? 'bg-black text-white font-semibold'
                        : 'bg-white text-[#52525B] hover:text-black border border-[#E5E7EB]'
                    }`}
                  >
                    {reg}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-spec text-[11px] font-medium text-[#52525B] w-20 shrink-0">포맷</span>
              <div className="flex flex-wrap gap-1.5">
                {formatFilters.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSelectedFormat(f.id)}
                    className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
                      selectedFormat === f.id
                        ? 'bg-[#1428A0] text-white font-semibold'
                        : 'bg-white text-[#52525B] hover:text-black border border-[#E5E7EB]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-spec text-[11px] font-medium text-[#52525B] w-20 shrink-0">카테고리</span>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedCategory(c)}
                    className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
                      selectedCategory === c
                        ? 'bg-black text-white font-semibold'
                        : 'bg-white text-[#52525B] hover:text-black border border-[#E5E7EB]'
                    }`}
                  >
                    {c === 'all' ? '전체' : c}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-spec text-[11px] font-medium text-[#52525B] w-20 shrink-0">운영 상태</span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'all', label: '전체' },
                  { id: 'open', label: '정상 운영' },
                  { id: 'unavailable', label: '공사 · 임시휴관' },
                  { id: 'closed', label: '운영 종료' },
                ].map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setSelectedStatusFilter(st.id as typeof selectedStatusFilter)}
                    className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
                      selectedStatusFilter === st.id
                        ? 'bg-amber-600 text-white font-semibold'
                        : 'bg-white text-[#52525B] hover:text-black border border-[#E5E7EB]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Quiet Filter Result Bar (Visible When Results Are Shown) */}
        {shouldShowResults && (
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#52525B] border-b border-[#E5E7EB] pb-3">
            <div className="flex items-center gap-3">
              <span className="font-mono-spec font-medium text-black">
                {filteredTheaters.length}개의 특별관
              </span>
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-[#1428A0] hover:text-black font-medium underline cursor-pointer"
                >
                  조건 초기화
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowAllTheaters(false)}
                  className="text-[#52525B] hover:text-black font-medium underline cursor-pointer"
                >
                  목록 접기
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Prompt State Before Search / Filter */}
      {!shouldShowResults && (
        <div className="bg-gradient-to-br from-[#F7F8FA] via-[#F4F5F8] to-[#ECF0F9] border border-[#E2E6EF] rounded-3xl py-12 px-6 text-center space-y-4">
          <CinemaMascot pose="search" className="w-28 h-28 mx-auto" />
          <div className="space-y-1.5 max-w-md mx-auto">
            <h3 className="text-base sm:text-lg font-bold text-black">
              검색어 입력 또는 필터를 선택해 주세요
            </h3>
            <p className="text-xs text-[#52525B] leading-relaxed">
              전국 {theaters.length}개 특별관 지점 중 원하는 영화관, 지역, 포맷을 검색하거나 상단 브랜드·보관함·상세 필터를 누르면 목록이 표시됩니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {['용산', '코엑스', '월드타워', 'IMAX', '돌비시네마', '수퍼플렉스', '4DX'].map((kw) => (
              <button
                key={kw}
                type="button"
                onClick={() => setSearchQuery(kw)}
                className="px-3.5 py-1.5 rounded-full bg-white border border-[#D9DEE8] hover:border-black text-xs font-medium text-black transition-all shadow-2xs cursor-pointer"
              >
                {kw}
              </button>
            ))}
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowAllTheaters(true)}
              className="px-5 py-2.5 rounded-full border border-[#D1D5DB] bg-white hover:border-black text-xs font-semibold text-[#52525B] hover:text-black transition-colors cursor-pointer"
            >
              전체 {theaters.length}개 지점 모두 보기
            </button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {shouldShowResults && filteredTheaters.length === 0 && (
        <div className="bg-[#F4F4F4] rounded-2xl py-16 px-6 text-center space-y-3">
          <p className="text-sm font-semibold text-black">
            선택하신 조건과 일치하는 지점이 없습니다.
          </p>
          <p className="text-xs text-[#52525B]">
            필터 조건이나 검색어를 조정해 보세요.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-2 px-5 py-2 rounded-full border border-[#D1D5DB] bg-white hover:border-black text-xs font-semibold text-black cursor-pointer"
          >
            모든 필터 초기화
          </button>
        </div>
      )}

      {/* Samsung-Style Modular Grid View */}
      {shouldShowResults && viewMode === 'grid' && filteredTheaters.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTheaters.map((t) => {
            const isFav = favorites.includes(t.id);
            const statusMeta = getTheaterStatusMeta(t.status);

            return (
              <div
                key={t.id}
                onClick={() => onSelectTheater(t)}
                className="bg-[#F8F9FB] hover:bg-white border border-[#E5E7EB] hover:border-black/25 hover:shadow-md rounded-2xl p-6 flex flex-col justify-between gap-5 cursor-pointer transition-all duration-200 group"
              >
                <div className="space-y-4">
                  {/* Top Unboxed Metadata Row */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-[11px] font-mono-spec text-[#52525B] min-w-0">
                      <span className="text-black font-semibold">{t.brand}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.region}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-black">★ {t.rating.toFixed(2)}</span>
                      {t.isFlagship && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#1428A0] font-semibold">대표</span>
                        </>
                      )}
                    </div>

                    <div
                      className="flex items-center gap-2 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(t.id)}
                        className={`p-1 transition-colors cursor-pointer ${
                          isFav ? 'text-[#1428A0]' : 'text-zinc-400 hover:text-black'
                        }`}
                        title={isFav ? '즐겨찾기 해제' : '즐겨찾기'}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isFav ? 'fill-[#1428A0]' : ''}`} />
                      </button>

                      {confirmDeleteId === t.id ? (
                        <div className="flex items-center gap-1.5 text-[11px]">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteTheater(t.id, t.name);
                              setConfirmDeleteId(null);
                            }}
                            className="text-rose-600 font-semibold cursor-pointer"
                          >
                            확인
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-[#52525B] cursor-pointer"
                          >
                            취소
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(t.id)}
                          className="opacity-0 group-hover:opacity-100 text-zinc-400 hover:text-rose-600 transition-opacity cursor-pointer"
                          title="지점 삭제"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Operational Warning Strip */}
                  {statusMeta.isUnavailable && (
                    <div className={`px-3 py-2 rounded-xl border text-[11px] ${statusMeta.bannerClass}`}>
                      <span className="font-semibold">{statusMeta.shortLabel}</span>
                      {(t.status === 'construction' || t.status === 'temp_closed') && (
                        <span> · {formatReopenLabel(t.reopenDate)}</span>
                      )}
                    </div>
                  )}

                  {/* Theater Name & Format */}
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-black tracking-tight">
                      {t.name}
                    </h3>
                    <p className="text-xs text-[#52525B] line-clamp-1">{t.format}</p>
                  </div>

                  {/* Clean Spec Rows */}
                  <dl className="pt-3 border-t border-black/10 space-y-1.5 text-xs">
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-[#52525B] shrink-0">추천 명당</dt>
                      <dd className="text-black font-semibold truncate text-right">{t.bestSeat}</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-[#52525B] shrink-0">스크린</dt>
                      <dd className="text-[#52525B] truncate text-right">{t.screen.split('(')[0]}</dd>
                    </div>
                  </dl>
                </div>

                {/* Bottom Actions */}
                <div
                  className="pt-4 border-t border-black/10 flex items-center justify-between text-xs"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => onSelectTheater(t)}
                    className="text-[#52525B] hover:text-black font-medium transition-colors cursor-pointer"
                  >
                    상세 · 수정 →
                  </button>
                  {t.brand === '기타' && t.sourceUrl ? (
                    <a
                      href={t.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 rounded-full bg-black hover:bg-zinc-800 text-white font-semibold flex items-center gap-1 transition-colors"
                    >
                      <span>지도</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenBooking(t.brand, t.name, t.format)}
                      className="px-3.5 py-1.5 rounded-full bg-black hover:bg-zinc-800 text-white font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>예매</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Clean Light Table View */}
      {shouldShowResults && viewMode === 'table' && filteredTheaters.length > 0 && (
        <div className="border border-[#E5E7EB] rounded-2xl overflow-hidden overflow-x-auto bg-white">
          <table className="w-full text-left text-xs text-[#111827]">
            <thead className="bg-[#F4F4F4] text-[#52525B] border-b border-[#E5E7EB] font-mono-spec text-[11px]">
              <tr>
                <th className="py-3.5 px-4 font-semibold">영화사 / 지점명</th>
                <th className="py-3.5 px-4 font-semibold">상태</th>
                <th className="py-3.5 px-4 font-semibold">포맷</th>
                <th className="py-3.5 px-4 font-semibold">권역</th>
                <th className="py-3.5 px-4 font-semibold">명당 좌석</th>
                <th className="py-3.5 px-4 font-semibold">평점</th>
                <th className="py-3.5 px-4 text-right font-semibold">예매</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {filteredTheaters.map((t) => {
                const statusMeta = getTheaterStatusMeta(t.status);
                return (
                  <tr
                    key={t.id}
                    onClick={() => onSelectTheater(t)}
                    className="hover:bg-[#F7F7F7] cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 text-black font-semibold whitespace-nowrap">
                      <span className="text-[#52525B] mr-2 font-mono-spec text-[11px] font-normal">{t.brand}</span>
                      <span>{t.name}</span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-md ${statusMeta.badgeClass}`}>
                        {statusMeta.shortLabel}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#52525B] max-w-[220px] truncate">{t.format}</td>
                    <td className="py-3.5 px-4 text-[#52525B] whitespace-nowrap">{t.region}</td>
                    <td className="py-3.5 px-4 text-black font-medium">{t.bestSeat}</td>
                    <td className="py-3.5 px-4 font-mono-spec text-black">
                      {t.rating.toFixed(2)}
                    </td>
                    <td
                      className="py-3.5 px-4 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {t.brand === '기타' && t.sourceUrl ? (
                        <a
                          href={t.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-black hover:text-[#1428A0] font-semibold inline-flex items-center gap-1"
                        >
                          <span>지도</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onOpenBooking(t.brand, t.name, t.format)}
                          className="text-black hover:text-[#1428A0] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>예매</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

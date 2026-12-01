import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { BrandGuideSection } from './components/BrandGuideSection';
import { TheatersDbSection } from './components/TheatersDbSection';
import { CompareSection } from './components/CompareSection';
import { ReviewsSection } from './components/ReviewsSection';
import { NearbyLocatorSection, NearbyCinemaResult } from './components/NearbyLocatorSection';
import { BookingModal } from './components/BookingModal';
import { FormatDetailModal } from './components/FormatDetailModal';
import { TheaterDetailModal } from './components/TheaterDetailModal';
import { ReviewModal } from './components/ReviewModal';
import { CinemaUpdateModal, UpdateModalTab } from './components/CinemaUpdateModal';
import {
  nationwideTheaters,
  cgvGuide,
  lotteGuide,
  megaGuide,
  TheaterItem,
  TheaterStatusOverride,
  BrandGuideItem,
  ReviewItem,
  BOOKING_URLS,
} from './data/cinemaData';
import {
  ArrowUp,
  CheckCircle,
  ExternalLink,
  Plus,
  HardHat,
  RotateCcw,
} from 'lucide-react';

const CUSTOM_THEATERS_KEY = 'cinehub_custom_theaters_v1';
const DELETED_THEATERS_KEY = 'cinehub_deleted_theaters_v1';
const STATUS_OVERRIDES_KEY = 'cinehub_theater_status_v1';
const THEATER_EDITS_KEY = 'cinehub_theater_edits_v1';
const BRAND_EDITS_KEY = 'cinehub_brand_guide_edits_v1';
const CUSTOM_BRAND_GUIDES_KEY = 'cinehub_custom_brand_guides_v1';
const DELETED_BRAND_GUIDES_KEY = 'cinehub_deleted_brand_guides_v1';

function inferRegionFromAddress(address: string): TheaterItem['region'] {
  const text = address || '';
  if (/제주/.test(text)) return '강원/제주';
  if (/강원|춘천|원주|강릉|속초|동해|태백|삼척|홍천/.test(text)) return '강원/제주';
  if (/부산|울산|경남|경상남도|창원|김해|양산|진주|거제|통영|사천|밀양/.test(text)) return '부산/경남';
  if (/대구|경북|경상북도|포항|구미|경주|안동|김천|영주|상주|칠곡/.test(text)) return '대구/경북';
  if (/광주|전남|전라남도|전북|전라북도|전주|익산|군산|여수|순천|목포|나주/.test(text)) return '호남/광주';
  if (/대전|세종|충남|충청남도|충북|충청북도|청주|천안|아산|충주|서산|당진|논산/.test(text)) return '충청/대전';
  if (/인천|경기|수원|성남|용인|고양|부천|안양|화성|평택|남양주|의정부|안산|시흥|파주|안성|하남|김포|광명|구리|군포/.test(text)) {
    return '경기/인천';
  }
  return '서울';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'nearby' | 'theaters' | 'compare' | 'community'>('dashboard');
  const [isMapsQuotaExceeded, setIsMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setIsMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const [favorites, setFavorites] = useState<number[]>(() => {
    try {
      localStorage.removeItem('cinehub_favorites');
      const saved = localStorage.getItem('cinehub_favorites_user');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [reviews, setReviews] = useState<ReviewItem[]>(() => {
    try {
      localStorage.removeItem('cinehub_reviews');
      const saved = localStorage.getItem('cinehub_reviews_user');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [customTheaters, setCustomTheaters] = useState<TheaterItem[]>(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_THEATERS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [deletedTheaterIds, setDeletedTheaterIds] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem(DELETED_THEATERS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [statusOverrides, setStatusOverrides] = useState<Record<number, TheaterStatusOverride>>(() => {
    try {
      const saved = localStorage.getItem(STATUS_OVERRIDES_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [theaterEdits, setTheaterEdits] = useState<Record<number, Partial<TheaterItem>>>(() => {
    try {
      const saved = localStorage.getItem(THEATER_EDITS_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const managedTheaters = useMemo(() => {
    const deletedSet = new Set(deletedTheaterIds);
    return [...customTheaters, ...nationwideTheaters]
      .filter((t) => !deletedSet.has(t.id))
      .map((t) => {
        const fieldEdit = theaterEdits[t.id];
        const statusOverride = statusOverrides[t.id];
        let merged = fieldEdit ? { ...t, ...fieldEdit } : t;
        if (statusOverride) {
          merged = {
            ...merged,
            status: statusOverride.status,
            reopenDate: statusOverride.reopenDate,
            statusNote: statusOverride.statusNote,
          };
        }
        return merged;
      });
  }, [customTheaters, deletedTheaterIds, theaterEdits, statusOverrides]);

  const [brandGuideEdits, setBrandGuideEdits] = useState<Record<string, Partial<BrandGuideItem>>>(() => {
    try {
      const saved = localStorage.getItem(BRAND_EDITS_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [customBrandGuides, setCustomBrandGuides] = useState<BrandGuideItem[]>(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_BRAND_GUIDES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [deletedBrandGuideIds, setDeletedBrandGuideIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(DELETED_BRAND_GUIDES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const mergeBrandItems = (base: BrandGuideItem[], brand: 'CGV' | '롯데시네마' | '메가박스') => {
    const deletedSet = new Set(deletedBrandGuideIds);
    const customForBrand = customBrandGuides.filter((item) => item.brand === brand);
    return [...customForBrand, ...base]
      .filter((item) => !deletedSet.has(item.id))
      .map((item) => {
        const edit = brandGuideEdits[item.id];
        if (!edit) return item;
        return {
          ...item,
          ...edit,
          techDetails: edit.techDetails
            ? { ...item.techDetails, ...edit.techDetails }
            : item.techDetails,
        };
      });
  };

  const managedCgvGuide = useMemo(
    () => mergeBrandItems(cgvGuide, 'CGV'),
    [customBrandGuides, deletedBrandGuideIds, brandGuideEdits]
  );
  const managedLotteGuide = useMemo(
    () => mergeBrandItems(lotteGuide, '롯데시네마'),
    [customBrandGuides, deletedBrandGuideIds, brandGuideEdits]
  );
  const managedMegaGuide = useMemo(
    () => mergeBrandItems(megaGuide, '메가박스'),
    [customBrandGuides, deletedBrandGuideIds, brandGuideEdits]
  );

  const unavailableTheaters = useMemo(
    () => managedTheaters.filter((t) => t.status && t.status !== 'open'),
    [managedTheaters]
  );

  // Modals state
  const [bookingModal, setBookingModal] = useState<{
    isOpen: boolean;
    brand?: 'CGV' | '롯데시네마' | '메가박스' | null;
    theaterName?: string;
    format?: string;
  }>({
    isOpen: false,
  });

  const [updateModalState, setUpdateModalState] = useState<{
    isOpen: boolean;
    initialTab: UpdateModalTab;
    targetTheater?: TheaterItem | null;
  }>({
    isOpen: false,
    initialTab: 'manual_add',
    targetTheater: null,
  });

  const [selectedFormatItem, setSelectedFormatItem] = useState<BrandGuideItem | null>(null);
  const activeSelectedFormatItem = useMemo(() => {
    if (!selectedFormatItem) return null;
    const allBrandItems = [...managedCgvGuide, ...managedLotteGuide, ...managedMegaGuide];
    return allBrandItems.find((item) => item.id === selectedFormatItem.id) || selectedFormatItem;
  }, [selectedFormatItem, managedCgvGuide, managedLotteGuide, managedMegaGuide]);

  const [selectedTheater, setSelectedTheater] = useState<TheaterItem | null>(null);
  const activeSelectedTheater = useMemo(
    () => (selectedTheater ? managedTheaters.find((t) => t.id === selectedTheater.id) || null : null),
    [selectedTheater, managedTheaters]
  );
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [theaterBrandFilter, setTheaterBrandFilter] = useState<'all' | 'CGV' | '롯데시네마' | '메가박스'>('all');
  const [theaterStatusFilter, setTheaterStatusFilter] = useState<'all' | 'open' | 'unavailable' | 'closed'>('all');
  const [theaterSearchQuery, setTheaterSearchQuery] = useState('');
  const [showOnlyFavoritesInDb, setShowOnlyFavoritesInDb] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const allManagedFormats = useMemo(
    () => [...managedCgvGuide, ...managedLotteGuide, ...managedMegaGuide],
    [managedCgvGuide, managedLotteGuide, managedMegaGuide]
  );

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleToggleFavorite = (id: number) => {
    setFavorites((prev) => {
      const exists = prev.includes(id);
      const updated = exists ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem('cinehub_favorites_user', JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      showToast(exists ? '보관함에서 제거되었습니다.' : '보관함에 저장되었습니다.');
      return updated;
    });
  };

  const handleToggleNearbyFavorite = (cinema: NearbyCinemaResult) => {
    const placeToken = cinema.placeId ? `gmp:${cinema.placeId}` : null;
    const existing =
      (cinema.matchedTheater &&
        managedTheaters.find((t) => t.id === cinema.matchedTheater!.id)) ||
      (placeToken && managedTheaters.find((t) => t.searchKeywords?.includes(placeToken))) ||
      managedTheaters.find((t) => t.name === cinema.displayName);

    if (existing) {
      const isCurrentlyFav = favorites.includes(existing.id);
      handleToggleFavorite(existing.id);

      // If user un-bookmarks an auto-created nearby bookmark with no manual edits, clean it from customTheaters
      if (
        isCurrentlyFav &&
        existing.searchKeywords?.includes('__nearby_bookmark__') &&
        !theaterEdits[existing.id] &&
        !statusOverrides[existing.id]
      ) {
        setCustomTheaters((prev) => {
          const updated = prev.filter((t) => t.id !== existing.id);
          try {
            localStorage.setItem(CUSTOM_THEATERS_KEY, JSON.stringify(updated));
          } catch (err) {
            console.error(err);
          }
          return updated;
        });
      }
      return;
    }

    const newId = Date.now();
    const hasSpecial = cinema.specialFormats.length > 0;
    const newItem: TheaterItem = {
      id: newId,
      brand: cinema.brand,
      region: inferRegionFromAddress(cinema.formattedAddress),
      name: cinema.displayName,
      address: cinema.formattedAddress,
      format: hasSpecial ? cinema.specialFormats.join(' · ') : '일반 상영관 (2D)',
      formats: hasSpecial ? cinema.specialFormats : ['일반관'],
      category: '화질/스크린',
      categories: ['화질/스크린'],
      spec: '가까운 극장 검색에서 저장된 지점입니다. 상세 · 수정에서 상영관 제원과 추천 좌석을 자유롭게 기록할 수 있습니다.',
      screen: '일반 디지털 영사 시스템',
      screenRatio: '1.85:1 / 2.39:1',
      sound: '디지털 멀티채널 사운드',
      bestSeat: '중앙 열 중앙 좌석 추천',
      bestSeatDetails: '상영관별 상이 (상세 · 수정에서 직접 추천 좌석을 기록할 수 있습니다.)',
      features: ['가까운 극장 저장 지점', '상세 정보 수정 가능'],
      rating: typeof cinema.rating === 'number' ? cinema.rating : 4.5,
      reviewCount: 0,
      status: 'open',
      searchKeywords: ['__nearby_bookmark__', ...(placeToken ? [placeToken] : [])],
      sourceUrl: cinema.googleMapsUrl,
      isCustom: true,
    };

    setCustomTheaters((prev) => {
      const updated = [newItem, ...prev];
      try {
        localStorage.setItem(CUSTOM_THEATERS_KEY, JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      return updated;
    });

    setFavorites((prev) => {
      if (prev.includes(newId)) return prev;
      const updated = [...prev, newId];
      try {
        localStorage.setItem('cinehub_favorites_user', JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      return updated;
    });

    showToast(`'${cinema.displayName}' 지점이 보관함에 저장되었습니다.`);
  };

  const handleReviewSubmit = (newRev: {
    theater: string;
    format: string;
    tip: string;
    content: string;
    rating: number;
    soundScore: number;
    screenScore: number;
  }) => {
    const item: ReviewItem = {
      id: Date.now(),
      theater: newRev.theater,
      format: newRev.format,
      tip: newRev.tip,
      content: newRev.content,
      rating: newRev.rating,
      soundScore: newRev.soundScore,
      screenScore: newRev.screenScore,
      author: '시네필' + Math.floor(Math.random() * 900 + 100),
      date: new Date().toISOString().slice(0, 10),
      likes: 1,
    };

    setReviews((prev) => {
      const updated = [item, ...prev];
      try {
        localStorage.setItem('cinehub_reviews_user', JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      return updated;
    });

    showToast('직관 후기와 명당 팁이 등록되었습니다.');
  };

  const handleLikeReview = (id: number) => {
    setReviews((prev) => {
      const updated = prev.map((r) => (r.id === id ? { ...r, likes: r.likes + 1 } : r));
      try {
        localStorage.setItem('cinehub_reviews_user', JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      return updated;
    });
    showToast('후기를 추천했습니다.');
  };

  const handleDeleteReview = (id: number) => {
    setReviews((prev) => {
      const updated = prev.filter((r) => r.id !== id);
      try {
        localStorage.setItem('cinehub_reviews_user', JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      return updated;
    });
    showToast('직관 후기가 삭제되었습니다.');
  };

  const handleOpenBooking = (
    brand?: 'CGV' | '롯데시네마' | '메가박스' | '기타',
    name?: string,
    format?: string
  ) => {
    setBookingModal({
      isOpen: true,
      brand: brand === '기타' ? undefined : brand,
      theaterName: name,
      format,
    });
  };

  const handleFilterByBrand = (brand: 'CGV' | '롯데시네마' | '메가박스') => {
    setTheaterBrandFilter(brand);
    setTheaterStatusFilter('all');
    setTheaterSearchQuery('');
    setShowOnlyFavoritesInDb(false);
    setActiveTab('theaters');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenFavorites = () => {
    setTheaterBrandFilter('all');
    setTheaterStatusFilter('all');
    setTheaterSearchQuery('');
    setShowOnlyFavoritesInDb(true);
    setActiveTab('theaters');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddTheater = (newTheater: TheaterItem) => {
    setCustomTheaters((prev) => {
      const updated = [newTheater, ...prev];
      try {
        localStorage.setItem(CUSTOM_THEATERS_KEY, JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      return updated;
    });
    showToast(`'${newTheater.name}' 지점이 추가되었습니다.`);
  };

  const handleUpdateTheaterInfo = (theaterId: number, updates: Partial<TheaterItem>) => {
    const isCustom = customTheaters.some((t) => t.id === theaterId);

    if (isCustom) {
      setCustomTheaters((prev) => {
        const updated = prev.map((t) => (t.id === theaterId ? { ...t, ...updates } : t));
        try {
          localStorage.setItem(CUSTOM_THEATERS_KEY, JSON.stringify(updated));
        } catch (err) {
          console.error(err);
        }
        return updated;
      });
    } else {
      setTheaterEdits((prev) => {
        const updated = {
          ...prev,
          [theaterId]: {
            ...(prev[theaterId] || {}),
            ...updates,
          },
        };
        try {
          localStorage.setItem(THEATER_EDITS_KEY, JSON.stringify(updated));
        } catch (err) {
          console.error(err);
        }
        return updated;
      });
    }

    if (updates.status) {
      const override: TheaterStatusOverride = {
        status: updates.status,
        reopenDate: updates.reopenDate,
        statusNote: updates.statusNote,
        updatedAt: new Date().toISOString(),
      };
      setStatusOverrides((prev) => {
        const updated = { ...prev, [theaterId]: override };
        try {
          localStorage.setItem(STATUS_OVERRIDES_KEY, JSON.stringify(updated));
        } catch (err) {
          console.error(err);
        }
        return updated;
      });
    }

    showToast(`'${updates.name || '영화관'}' 정보가 저장되었습니다.`);
  };

  const handleResetTheaterInfo = (theaterId: number) => {
    setTheaterEdits((prev) => {
      const updated = { ...prev };
      delete updated[theaterId];
      try {
        localStorage.setItem(THEATER_EDITS_KEY, JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      return updated;
    });
    setStatusOverrides((prev) => {
      const updated = { ...prev };
      delete updated[theaterId];
      try {
        localStorage.setItem(STATUS_OVERRIDES_KEY, JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      return updated;
    });
    showToast('해당 지점의 정보가 기본값으로 복원되었습니다.');
  };

  const handleDeleteTheater = (theaterId: number, theaterName: string) => {
    const isCustom = customTheaters.some((t) => t.id === theaterId);
    if (isCustom) {
      setCustomTheaters((prev) => {
        const updated = prev.filter((t) => t.id !== theaterId);
        try {
          localStorage.setItem(CUSTOM_THEATERS_KEY, JSON.stringify(updated));
        } catch (err) {
          console.error(err);
        }
        return updated;
      });
    } else {
      setDeletedTheaterIds((prev) => {
        if (prev.includes(theaterId)) return prev;
        const updated = [...prev, theaterId];
        try {
          localStorage.setItem(DELETED_THEATERS_KEY, JSON.stringify(updated));
        } catch (err) {
          console.error(err);
        }
        return updated;
      });
    }
    if (selectedTheater?.id === theaterId) {
      setSelectedTheater(null);
    }
    showToast(`'${theaterName}' 지점이 삭제되었습니다.`);
  };

  const handleRestoreDeletedTheaters = () => {
    setDeletedTheaterIds([]);
    try {
      localStorage.removeItem(DELETED_THEATERS_KEY);
    } catch (err) {
      console.error(err);
    }
    showToast('삭제했던 기본 영화관 목록이 복원되었습니다.');
  };

  const handleUpdateBrandGuideItem = (id: string, updates: Partial<BrandGuideItem>) => {
    const isCustomFormat = customBrandGuides.some((item) => item.id === id);
    if (isCustomFormat) {
      setCustomBrandGuides((prev) => {
        const updated = prev.map((item) => (item.id === id ? { ...item, ...updates } : item));
        try {
          localStorage.setItem(CUSTOM_BRAND_GUIDES_KEY, JSON.stringify(updated));
        } catch (err) {
          console.error(err);
        }
        return updated;
      });
    } else {
      setBrandGuideEdits((prev) => {
        const updated = {
          ...prev,
          [id]: {
            ...(prev[id] || {}),
            ...updates,
          },
        };
        try {
          localStorage.setItem(BRAND_EDITS_KEY, JSON.stringify(updated));
        } catch (err) {
          console.error(err);
        }
        return updated;
      });
    }
    showToast('특별관 정보가 수정되었습니다.');
  };

  const handleResetBrandGuideItem = (id: string) => {
    setBrandGuideEdits((prev) => {
      const updated = { ...prev };
      delete updated[id];
      try {
        localStorage.setItem(BRAND_EDITS_KEY, JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      return updated;
    });
    showToast('특별관 정보가 기본값으로 복원되었습니다.');
  };

  const handleAddBrandFormat = (newItem: BrandGuideItem) => {
    setCustomBrandGuides((prev) => {
      const updated = [{ ...newItem, isCustom: true }, ...prev];
      try {
        localStorage.setItem(CUSTOM_BRAND_GUIDES_KEY, JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      return updated;
    });
    showToast(`'${newItem.name}' 특별관이 ${newItem.brand} 목록에 추가되었습니다.`);
  };

  const handleDeleteBrandFormat = (id: string, name: string) => {
    const isCustomFormat = customBrandGuides.some((item) => item.id === id);
    if (isCustomFormat) {
      setCustomBrandGuides((prev) => {
        const updated = prev.filter((item) => item.id !== id);
        try {
          localStorage.setItem(CUSTOM_BRAND_GUIDES_KEY, JSON.stringify(updated));
        } catch (err) {
          console.error(err);
        }
        return updated;
      });
    } else {
      setDeletedBrandGuideIds((prev) => {
        if (prev.includes(id)) return prev;
        const updated = [...prev, id];
        try {
          localStorage.setItem(DELETED_BRAND_GUIDES_KEY, JSON.stringify(updated));
        } catch (err) {
          console.error(err);
        }
        return updated;
      });
    }
    if (selectedFormatItem?.id === id) {
      setSelectedFormatItem(null);
    }
    showToast(`'${name}' 특별관이 삭제되었습니다.`);
  };

  const handleRestoreDeletedBrandFormats = () => {
    setDeletedBrandGuideIds([]);
    try {
      localStorage.removeItem(DELETED_BRAND_GUIDES_KEY);
    } catch (err) {
      console.error(err);
    }
    showToast('삭제했던 기본 특별관 목록이 복원되었습니다.');
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalFormatsCount = managedCgvGuide.length + managedLotteGuide.length + managedMegaGuide.length;

  return (
    <div className="bg-white text-[#111827] min-h-screen flex flex-col selection:bg-[#1428A0] selection:text-white">
      {isMapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-zinc-900 text-white rounded-full px-5 py-3 shadow-xl flex items-center gap-2.5 text-xs">
          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Global Top Bar (3-zone contract) */}
      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          if (tab === 'theaters') {
            setTheaterBrandFilter('all');
            setTheaterStatusFilter('all');
            setTheaterSearchQuery('');
            setShowOnlyFavoritesInDb(false);
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenBookingModal={() => handleOpenBooking()}
      />

      {/* Main Content Container */}
      <main className="flex-grow max-w-7xl mx-auto px-6 lg:px-10 py-10 lg:py-12 w-full">
        {/* TAB 1: CURATED ARCHIVE DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-12">
            <HeroSection
              theaters={managedTheaters}
              formats={allManagedFormats}
              totalTheaters={managedTheaters.length}
              totalFormats={totalFormatsCount}
              unavailableCount={unavailableTheaters.length}
              favoriteCount={favorites.length}
              onNavigateToNearby={() => {
                setActiveTab('nearby');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onNavigateToTheaters={() => {
                setTheaterBrandFilter('all');
                setTheaterStatusFilter('all');
                setTheaterSearchQuery('');
                setShowOnlyFavoritesInDb(false);
                setActiveTab('theaters');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onNavigateToCompare={() => {
                setActiveTab('compare');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onNavigateToUnavailable={() => {
                setTheaterBrandFilter('all');
                setTheaterStatusFilter('unavailable');
                setTheaterSearchQuery('');
                setShowOnlyFavoritesInDb(false);
                setActiveTab('theaters');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onNavigateToFavorites={handleOpenFavorites}
              onSelectTheater={(th) => setSelectedTheater(th)}
              onSelectFormat={(fmt) => setSelectedFormatItem(fmt)}
              onSearchInTheaters={(q) => {
                setTheaterBrandFilter('all');
                setTheaterStatusFilter('all');
                setShowOnlyFavoritesInDb(false);
                setTheaterSearchQuery(q);
                setActiveTab('theaters');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* 01 · Format Monograph */}
            <BrandGuideSection
              cgvItems={managedCgvGuide}
              lotteItems={managedLotteGuide}
              megaItems={managedMegaGuide}
              onSelectFormat={(item) => setSelectedFormatItem(item)}
              onFilterByBrand={handleFilterByBrand}
              onAddBrandFormat={handleAddBrandFormat}
              onDeleteBrandFormat={handleDeleteBrandFormat}
              deletedCount={deletedBrandGuideIds.length}
              onRestoreDeleted={handleRestoreDeletedBrandFormats}
            />

            {/* 02 · Theater Add / Delete / Construction Management */}
            <section className="bg-gradient-to-r from-[#F8F9FB] via-[#F4F5F8] to-[#EFF3FB] border border-[#E2E6EF] rounded-2xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1428A0]" />
                  <p className="font-mono-spec text-[11px] font-semibold tracking-[0.14em] uppercase text-[#1428A0]">
                    02 · Theater Management
                  </p>
                </div>
                <h2 className="text-lg sm:text-xl font-bold tracking-tight text-black">
                  지점 추가 · 삭제 및 공사중 상태 관리
                </h2>
                <p className="text-xs text-[#52525B]">
                  새 특별관 지점을 등록하거나 기존 지점의 공사중·휴관 일정 및 삭제를 바로 처리할 수 있습니다.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setUpdateModalState({ isOpen: true, initialTab: 'manual_add', targetTheater: null })
                  }
                  className="px-5 py-2.5 rounded-full bg-black hover:bg-zinc-800 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>지점 추가</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setUpdateModalState({ isOpen: true, initialTab: 'edit_status', targetTheater: null })
                  }
                  className="px-5 py-2.5 rounded-full border border-[#D1D5DB] bg-white hover:border-black text-black text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <HardHat className="w-3.5 h-3.5 text-amber-600" />
                  <span>공사중 · 지점 삭제 관리</span>
                  {unavailableTheaters.length > 0 && (
                    <span className="font-mono-spec text-[11px] text-amber-600">
                      ({unavailableTheaters.length})
                    </span>
                  )}
                </button>

                {deletedTheaterIds.length > 0 && (
                  <button
                    type="button"
                    onClick={handleRestoreDeletedTheaters}
                    className="px-4 py-2.5 rounded-full border border-[#E5E7EB] bg-white hover:border-black text-xs font-medium text-[#52525B] hover:text-black transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3 text-[#1428A0]" />
                    <span>삭제 복원 ({deletedTheaterIds.length})</span>
                  </button>
                )}
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: NEARBY GOOGLE MAPS CINEMA LOCATOR */}
        {activeTab === 'nearby' && (
          <NearbyLocatorSection
            theaters={managedTheaters}
            favorites={favorites}
            onToggleNearbyFavorite={handleToggleNearbyFavorite}
            onSelectTheater={(th) => setSelectedTheater(th)}
            onOpenBooking={(b, n, f) => handleOpenBooking(b, n, f)}
          />
        )}

        {/* TAB 3: SPECIAL THEATER DB */}
        {activeTab === 'theaters' && (
          <TheatersDbSection
            theaters={managedTheaters}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onSelectTheater={(th) => setSelectedTheater(th)}
            onOpenBooking={(b, n, f) => handleOpenBooking(b, n, f)}
            onOpenManualAdd={() =>
              setUpdateModalState({ isOpen: true, initialTab: 'manual_add', targetTheater: null })
            }
            onOpenStatusManager={() =>
              setUpdateModalState({ isOpen: true, initialTab: 'edit_status', targetTheater: null })
            }
            onDeleteTheater={handleDeleteTheater}
            deletedCount={deletedTheaterIds.length}
            onRestoreDeleted={handleRestoreDeletedTheaters}
            initialBrandFilter={theaterBrandFilter}
            initialStatusFilter={theaterStatusFilter}
            initialSearchQuery={theaterSearchQuery}
            showOnlyFavorites={showOnlyFavoritesInDb}
          />
        )}

        {/* TAB 4: FORMAT COMPARISON TOOL */}
        {activeTab === 'compare' && (
          <CompareSection onOpenBookingModal={(b) => handleOpenBooking(b)} />
        )}

        {/* TAB 5: COMMUNITY REVIEWS & GOLDEN SEATS */}
        {activeTab === 'community' && (
          <ReviewsSection
            reviews={reviews}
            onLikeReview={handleLikeReview}
            onDeleteReview={handleDeleteReview}
            onOpenWriteModal={() => setIsReviewModalOpen(true)}
          />
        )}
      </main>

      {/* Scroll-to-Top Control */}
      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          className="fixed bottom-6 left-6 z-40 p-3 rounded-full bg-white hover:bg-[#F4F4F4] text-[#52525B] hover:text-black border border-[#E5E7EB] shadow-md transition-colors cursor-pointer"
          title="맨 위로 이동"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

      {/* Clean Light Footer */}
      <footer className="bg-[#F7F7F7] border-t border-[#E5E7EB] mt-20 py-10 text-xs text-[#52525B]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-[#E5E7EB] pb-6">
            <div className="flex items-center gap-3">
              <span className="text-lg font-extrabold tracking-tight text-black">
                CINEHUB
              </span>
              <span aria-hidden="true" className="text-zinc-300">·</span>
              <span className="text-[#52525B] text-xs">대한민국 특별 상영관 통합 아카이브</span>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs">
              <a
                href={BOOKING_URLS.CGV}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#52525B] hover:text-black font-medium transition-colors inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>CGV 예매</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={BOOKING_URLS.메가박스}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#52525B] hover:text-black font-medium transition-colors inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>메가박스 예매</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={BOOKING_URLS.롯데시네마}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#52525B] hover:text-black font-medium transition-colors inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>롯데시네마 예매</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-between gap-2 text-[11px] text-[#71717A]">
            <p>
              특별관 제원 비교 및 명당 좌석 기록을 위한 큐레이션 플랫폼입니다. 실시간 예매는 각 영화사 공식 홈페이지에서 진행됩니다.
            </p>
            <p className="shrink-0">&copy; {new Date().getFullYear()} CINEHUB</p>
          </div>
        </div>
      </footer>

      {/* MODALS */}
      <BookingModal
        isOpen={bookingModal.isOpen}
        onClose={() => setBookingModal({ isOpen: false })}
        targetBrand={bookingModal.brand}
        targetTheaterName={bookingModal.theaterName}
        targetFormat={bookingModal.format}
      />

      <FormatDetailModal
        item={activeSelectedFormatItem}
        onClose={() => setSelectedFormatItem(null)}
        onOpenBooking={(brand) => handleOpenBooking(brand)}
        onUpdateItem={handleUpdateBrandGuideItem}
        onResetItem={handleResetBrandGuideItem}
        onDeleteItem={handleDeleteBrandFormat}
        isEdited={Boolean(activeSelectedFormatItem && brandGuideEdits[activeSelectedFormatItem.id])}
      />

      <TheaterDetailModal
        theater={activeSelectedTheater}
        onClose={() => setSelectedTheater(null)}
        isFavorite={activeSelectedTheater ? favorites.includes(activeSelectedTheater.id) : false}
        onToggleFavorite={handleToggleFavorite}
        onOpenBooking={(brand, name, format) => handleOpenBooking(brand, name, format)}
        onUpdateTheaterInfo={handleUpdateTheaterInfo}
        onResetTheaterInfo={handleResetTheaterInfo}
        onDeleteTheater={handleDeleteTheater}
      />

      <CinemaUpdateModal
        isOpen={updateModalState.isOpen}
        initialTab={updateModalState.initialTab}
        targetTheater={updateModalState.targetTheater}
        theaters={managedTheaters}
        onClose={() => setUpdateModalState((prev) => ({ ...prev, isOpen: false }))}
        onAddTheater={handleAddTheater}
        onUpdateTheaterInfo={handleUpdateTheaterInfo}
        onDeleteTheater={handleDeleteTheater}
      />

      <ReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        onSubmit={handleReviewSubmit}
      />
    </div>
  );
}

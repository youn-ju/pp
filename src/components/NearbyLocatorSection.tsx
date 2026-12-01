import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  InfoWindow,
  ColorScheme,
  APILoadingStatus,
  useMap,
  useMapsLibrary,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
} from '@vis.gl/react-google-maps';
import {
  Search,
  MapPin,
  Navigation,
  Bookmark,
  ExternalLink,
  Layers,
  Film,
  Loader2,
  X,
  AlertTriangle,
  LocateFixed,
  CalendarClock,
  ChevronDown,
} from 'lucide-react';
import { TheaterItem } from '../data/cinemaData';
import { CinemaMascot } from './CinemaMascot';
import { formatReopenLabel, getTheaterStatusMeta } from '../utils/theaterStatus';
import {
  LatLngLiteral,
  KoreanLandmarkOption,
  KOREA_DEFAULT_CENTER,
  KOREA_LANDMARK_COORDS,
  REGION_FALLBACK_COORDS,
  findCityOrDistrictCoords,
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsSearchUrl,
} from '../utils/koreaGeoUtils';

declare const __FALLBACK_MAPS_KEY__: string;

const INITIAL_MAPS_KEY = (
  (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) ||
  (typeof __FALLBACK_MAPS_KEY__ !== 'undefined' ? __FALLBACK_MAPS_KEY__ : '')
).trim();

const ATTRIBUTION_IDS = ['gmp_mcp_codeassist_v1_aistudio'];

export type BrandFilterType = 'all' | 'CGV' | '롯데시네마' | '메가박스';

export interface NearbyCinemaResult {
  id: string;
  placeId?: string;
  displayName: string;
  formattedAddress: string;
  location: LatLngLiteral;
  distanceMeters: number;
  isExactCoord: boolean;
  rating?: number;
  googleMapsUrl: string;
  brand: 'CGV' | '롯데시네마' | '메가박스';
  matchedTheater?: TheaterItem;
  hasRegular: boolean;
  specialFormats: string[];
}

interface NearbyLocatorSectionProps {
  theaters: TheaterItem[];
  favorites: number[];
  onToggleNearbyFavorite: (cinema: NearbyCinemaResult) => void;
  onSelectTheater: (theater: TheaterItem) => void;
  onOpenBooking: (brand: 'CGV' | '롯데시네마' | '메가박스', name: string, format: string) => void;
}

const FORMAT_FILTER_OPTIONS = [
  { id: 'all', label: '전체 (일반관 + 특별관)' },
  { id: 'regular_only', label: '일반관 전용 지점만' },
  { id: 'special_only', label: '특별관 보유 지점만' },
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
];

const BRAND_FILTER_OPTIONS: { id: BrandFilterType; label: string }[] = [
  { id: 'all', label: '전체 영화사' },
  { id: 'CGV', label: 'CGV' },
  { id: '롯데시네마', label: '롯데시네마' },
  { id: '메가박스', label: '메가박스' },
];

const ALL_REGIONS: TheaterItem['region'][] = [
  '서울',
  '경기/인천',
  '충청/대전',
  '강원/제주',
  '대구/경북',
  '부산/경남',
  '호남/광주',
];

function isQuotaError(err: unknown): boolean {
  const msg = String(err || '');
  return (
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('QuotaExceeded') ||
    msg.includes('OverQuotaMapError')
  );
}

function triggerQuotaBannerIfNeeded(err: unknown) {
  if (isQuotaError(err)) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
}

function getRegionPriorityFromAddress(addressLabel: string): TheaterItem['region'][] {
  const text = addressLabel || '';
  if (/제주/.test(text)) {
    return ['강원/제주', '부산/경남', '호남/광주', '서울', '경기/인천', '충청/대전', '대구/경북'];
  }
  if (/강원|춘천|원주|강릉|속초|동해|태백|삼척|홍천/.test(text)) {
    return ['강원/제주', '서울', '경기/인천', '충청/대전', '대구/경북', '부산/경남', '호남/광주'];
  }
  if (/부산|울산|경남|경상남도|창원|김해|양산|진주|거제|통영|사천|밀양/.test(text)) {
    return ['부산/경남', '대구/경북', '충청/대전', '호남/광주', '서울', '경기/인천', '강원/제주'];
  }
  if (/대구|경북|경상북도|포항|구미|경주|안동|김천|영주|상주|칠곡/.test(text)) {
    return ['대구/경북', '부산/경남', '충청/대전', '강원/제주', '서울', '경기/인천', '호남/광주'];
  }
  if (/광주|전남|전라남도|전북|전라북도|전주|익산|군산|여수|순천|목포|나주/.test(text)) {
    return ['호남/광주', '충청/대전', '부산/경남', '경기/인천', '서울', '대구/경북', '강원/제주'];
  }
  if (/대전|세종|충남|충청남도|충북|충청북도|청주|천안|아산|충주|서산|당진|논산/.test(text)) {
    return ['충청/대전', '경기/인천', '서울', '대구/경북', '호남/광주', '강원/제주', '부산/경남'];
  }
  if (/인천|경기|수원|성남|용인|고양|부천|안양|화성|평택|남양주|의정부|안산|시흥|파주|안성|하남|김포|광명|구리|군포/.test(text)) {
    return ['경기/인천', '서울', '충청/대전', '강원/제주', '대구/경북', '호남/광주', '부산/경남'];
  }
  return ALL_REGIONS;
}

function detectBrand(displayName: string): 'CGV' | '롯데시네마' | '메가박스' | null {
  const lower = displayName.toLowerCase();
  if (lower.includes('cgv') || lower.includes('씨지브이')) return 'CGV';
  if (lower.includes('롯데시네마') || lower.includes('lotte cinema') || lower.includes('lottecinema')) {
    return '롯데시네마';
  }
  if (lower.includes('메가박스') || lower.includes('megabox')) return '메가박스';
  return null;
}

function extractKoreanBranchToken(rawName: string): string {
  const withoutParenEng = rawName.replace(/\([^)]*[A-Za-z][^)]*\)/g, '');
  return withoutParenEng
    .replace(/CGV|씨지브이|롯데시네마|메가박스|Lotte\s*Cinema|Megabox/gi, '')
    .replace(/영화관|멀티플렉스|시네마/g, '')
    .replace(/[\s·ㆍ\-_()[\]]+/g, '')
    .toLowerCase()
    .trim();
}

function findMatchedSpecialTheater(
  displayName: string,
  brand: 'CGV' | '롯데시네마' | '메가박스',
  theaters: TheaterItem[]
): TheaterItem | undefined {
  const branchToken = extractKoreanBranchToken(displayName);
  if (!branchToken || branchToken.length < 2) return undefined;

  const brandCandidates = theaters.filter((t) => t.brand === brand);
  const exact = brandCandidates.find((t) => extractKoreanBranchToken(t.name) === branchToken);
  if (exact) return exact;

  return brandCandidates.find((t) => {
    const tToken = extractKoreanBranchToken(t.name);
    if (tToken.length < 2) return false;
    return (
      (branchToken.length >= 2 && tToken.includes(branchToken)) ||
      (tToken.length >= 2 && branchToken.includes(tToken))
    );
  });
}

function matchesTheaterFormatItem(t: TheaterItem, formatId: string): boolean {
  if (formatId === 'all' || formatId === 'special_only') return true;
  if (formatId === 'regular_only') return false;

  const allFormats = t.formats.map((f) => f.toLowerCase());
  const displayFormat = t.format.toLowerCase();
  const soundSpec = t.sound.toLowerCase();

  if (formatId === 'IMAX') {
    return allFormats.some((f) => f.includes('imax') || f.includes('아이맥스')) || displayFormat.includes('imax');
  }
  if (formatId === '돌비시네마') {
    return allFormats.some((f) => f.includes('dolby cinema') || f.includes('돌비시네마')) || displayFormat.includes('dolby cinema');
  }
  if (formatId === '돌비비전+애트모스') {
    return (
      allFormats.some((f) => f.includes('dolby vision') || f.includes('dolby cinema')) ||
      displayFormat.includes('dolby vision') ||
      displayFormat.includes('dolby cinema')
    );
  }
  if (formatId === '돌비애트모스') {
    return (
      allFormats.some((f) => f.includes('atmos') || f.includes('dolby cinema') || f.includes('super plex')) ||
      soundSpec.includes('atmos') ||
      displayFormat.includes('dolby') ||
      displayFormat.includes('super plex')
    );
  }
  if (formatId === '수퍼플렉스') {
    return allFormats.some((f) => f.includes('수퍼플렉스') || f.includes('super plex')) || displayFormat.includes('super plex');
  }
  if (formatId === '4DX') {
    return allFormats.some((f) => f.includes('4dx') || f.includes('4d')) || displayFormat.includes('4dx') || displayFormat.includes('4d');
  }
  if (formatId === 'ScreenX') {
    return (
      allFormats.some((f) => f.includes('screenx') || f.includes('ultra 4dx') || f.includes('스크린엑스')) ||
      displayFormat.includes('screenx') ||
      displayFormat.includes('ultra 4dx')
    );
  }
  if (formatId === 'LED') {
    return allFormats.some((f) => f.includes('led')) || displayFormat.includes('led');
  }
  if (formatId === '광음시네마') {
    return allFormats.some((f) => f.includes('광음') || f.includes('kwang-on')) || displayFormat.includes('광음');
  }
  if (formatId === '샤롯데/부티크') {
    return allFormats.some((f) =>
      ['charlotte', 'the boutique', 'gold class', 'cine de chef', 'private box', 'private cinema', 'suite cinema'].some((k) =>
        f.includes(k)
      )
    );
  }
  if (formatId === '리클라이너/침대') {
    return allFormats.some((f) =>
      ['리클라이너', 'le recliner', 'tempur', 'premium', 'comfort'].some((k) => f.includes(k))
    );
  }
  return false;
}

function matchesNearbyFormat(cinema: NearbyCinemaResult, formatId: string): boolean {
  if (formatId === 'all') return true;
  if (formatId === 'regular_only') return cinema.specialFormats.length === 0;
  if (formatId === 'special_only') return cinema.specialFormats.length > 0;
  if (!cinema.matchedTheater) return false;
  return matchesTheaterFormatItem(cinema.matchedTheater, formatId);
}

function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}

function haversineMeters(a: LatLngLiteral, b: LatLngLiteral): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function getBrandColors(brand: NearbyCinemaResult['brand']) {
  switch (brand) {
    case 'CGV':
      return { pinBg: '#dc2626', textClass: 'text-red-400' };
    case '롯데시네마':
      return { pinBg: '#2563eb', textClass: 'text-blue-400' };
    default:
      return { pinBg: '#7c3aed', textClass: 'text-purple-400' };
  }
}

function toLatLngLiteral(loc: google.maps.LatLng | google.maps.LatLngLiteral | null | undefined): LatLngLiteral | null {
  if (!loc) return null;
  if (typeof (loc as google.maps.LatLng).lat === 'function') {
    const fnLoc = loc as google.maps.LatLng;
    return { lat: fnLoc.lat(), lng: fnLoc.lng() };
  }
  const lit = loc as google.maps.LatLngLiteral;
  if (typeof lit.lat === 'number' && typeof lit.lng === 'number') {
    return { lat: lit.lat, lng: lit.lng };
  }
  return null;
}

function resolveLiveTheater(
  cinema: NearbyCinemaResult,
  theaters: TheaterItem[]
): TheaterItem | undefined {
  if (cinema.matchedTheater) {
    const byId = theaters.find((t) => t.id === cinema.matchedTheater!.id);
    if (byId) return byId;
  }
  if (cinema.placeId) {
    const token = `gmp:${cinema.placeId}`;
    const byPlaceId = theaters.find((t) => t.searchKeywords?.includes(token));
    if (byPlaceId) return byPlaceId;
  }
  return theaters.find((t) => t.name === cinema.displayName);
}

interface CinemaMarkerProps {
  cinema: NearbyCinemaResult;
  linkedTheater?: TheaterItem;
  rank: number;
  isSelected: boolean;
  isFavorite: boolean;
  onSelect: () => void;
  onCloseInfoWindow: () => void;
  onToggleFavoriteClick: () => void;
}

const CinemaMarker: React.FC<CinemaMarkerProps> = ({
  cinema,
  linkedTheater,
  rank,
  isSelected,
  isFavorite,
  onSelect,
  onCloseInfoWindow,
  onToggleFavoriteClick,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const colors = getBrandColors(cinema.brand);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={cinema.location}
        title={cinema.displayName}
        zIndex={isSelected ? 150 : 50 - rank}
        onClick={onSelect}
      >
        <div
          style={{
            backgroundColor: colors.pinBg,
            borderColor: isSelected ? '#fbbf24' : '#ffffff',
            transform: isSelected ? 'scale(1.18)' : 'scale(1)',
          }}
          className="cursor-pointer flex items-center justify-center min-w-[26px] h-[26px] px-1.5 text-white font-bold text-[11px] border-2 shadow-lg transition-transform font-mono-spec"
        >
          {rank}
        </div>
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow anchor={marker} onCloseClick={onCloseInfoWindow} maxWidth={270}>
          <div className="text-zinc-900 p-1 space-y-2 min-w-[215px]">
            <div className="flex items-center justify-between gap-2">
              <span
                style={{ backgroundColor: colors.pinBg }}
                className="text-[10px] font-bold text-white px-1.5 py-0.5"
              >
                {cinema.brand}
              </span>
              <span className="text-[11px] font-bold text-red-600 font-mono-spec">
                {formatDistance(cinema.distanceMeters)}
              </span>
            </div>

            <div>
              <h4 className="text-sm font-bold text-zinc-950 leading-snug">{cinema.displayName}</h4>
              <p className="text-[11px] text-zinc-600 mt-0.5 leading-snug">{cinema.formattedAddress}</p>
            </div>

            {linkedTheater?.status && linkedTheater.status !== 'open' && (
              <div className="px-2 py-1 bg-amber-100 text-amber-900 text-[10px] font-semibold">
                {getTheaterStatusMeta(linkedTheater.status).shortLabel}
              </div>
            )}

            <div className="flex flex-wrap gap-1">
              <span className="text-[10px] px-1.5 py-0.5 bg-zinc-100 text-zinc-700 font-medium">일반관</span>
              {cinema.specialFormats.slice(0, 3).map((fmt) => (
                <span key={fmt} className="text-[10px] px-1.5 py-0.5 bg-red-50 text-red-700 font-semibold">
                  {fmt}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={onToggleFavoriteClick}
                className={`px-2.5 py-1.5 text-[11px] font-semibold border transition-colors inline-flex items-center gap-1 cursor-pointer ${
                  isFavorite
                    ? 'bg-[#1428A0] border-[#1428A0] text-white'
                    : 'bg-white border-zinc-300 text-zinc-800 hover:border-black'
                }`}
              >
                <Bookmark className={`w-3 h-3 ${isFavorite ? 'fill-white' : ''}`} />
                <span>{isFavorite ? '보관중' : '보관함'}</span>
              </button>

              <a
                href={cinema.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-center bg-zinc-900 hover:bg-black text-white text-[11px] font-semibold py-1.5 px-2 transition-colors"
              >
                길찾기 ↗
              </a>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

interface MapCameraControllerProps {
  originLocation: LatLngLiteral | null;
  cinemas: NearbyCinemaResult[];
  selectedCinemaId: string | null;
}

const MapCameraController: React.FC<MapCameraControllerProps> = ({
  originLocation,
  cinemas,
  selectedCinemaId,
}) => {
  const map = useMap();
  const coreLib = useMapsLibrary('core');

  useEffect(() => {
    if (!map || !coreLib || !originLocation) return;
    const bounds = new coreLib.LatLngBounds();
    bounds.extend(originLocation);
    cinemas.slice(0, 6).forEach((c) => bounds.extend(c.location));
    map.fitBounds(bounds, { top: 48, right: 48, bottom: 48, left: 48 });
  }, [map, coreLib, originLocation, cinemas]);

  useEffect(() => {
    if (!map || !selectedCinemaId) return;
    const found = cinemas.find((c) => c.id === selectedCinemaId);
    if (found) {
      map.panTo(found.location);
    }
  }, [map, selectedCinemaId, cinemas]);

  return null;
};

interface LocatorInnerProps extends NearbyLocatorSectionProps {
  hasApiKey: boolean;
}

const NearbyLocatorInner: React.FC<LocatorInnerProps> = ({
  theaters,
  favorites,
  onToggleNearbyFavorite,
  onSelectTheater,
  onOpenBooking,
  hasApiKey,
}) => {
  const placesLib = useMapsLibrary('places');
  const loadingStatus = useApiLoadingStatus();

  const theatersRef = useRef(theaters);
  theatersRef.current = theaters;

  const [addressQuery, setAddressQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [googleSuggestions, setGoogleSuggestions] = useState<
    google.maps.places.AutocompleteSuggestion[]
  >([]);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const sessionTokenRef = useRef<google.maps.places.AutocompleteSessionToken | null>(null);

  const [originLabel, setOriginLabel] = useState('');
  const [originLocation, setOriginLocation] = useState<LatLngLiteral | null>(null);

  const [selectedBrand, setSelectedBrand] = useState<BrandFilterType>('all');
  const [selectedFormat, setSelectedFormat] = useState<string>('all');

  const [nearbyCinemas, setNearbyCinemas] = useState<NearbyCinemaResult[]>([]);
  const [selectedCinemaId, setSelectedCinemaId] = useState<string | null>(null);
  const [isSearchingCinemas, setIsSearchingCinemas] = useState(false);
  const [isLocatingUser, setIsLocatingUser] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [showFormatDrawer, setShowFormatDrawer] = useState(false);
  const [expandedFormatsMap, setExpandedFormatsMap] = useState<Record<string, boolean>>({});

  const searchContainerRef = useRef<HTMLDivElement | null>(null);
  // Session-only memory lookup cache (not persisted to localStorage per Maps ToS)
  const resolvedTheaterCoordsRef = useRef<Record<string, LatLngLiteral>>({});

  useEffect(() => {
    if (loadingStatus === APILoadingStatus.AUTH_FAILURE) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  }, [loadingStatus]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const localLandmarkSuggestions = useMemo<KoreanLandmarkOption[]>(() => {
    const q = addressQuery.trim().toLowerCase();
    if (!q) return KOREA_LANDMARK_COORDS.slice(0, 8);
    return KOREA_LANDMARK_COORDS.filter(
      (lm) =>
        lm.label.toLowerCase().includes(q) ||
        lm.sublabel.toLowerCase().includes(q) ||
        lm.keywords.some((k) => k.toLowerCase().includes(q) || q.includes(k.toLowerCase()))
    ).slice(0, 8);
  }, [addressQuery]);

  // Modern Places API (New) AutocompleteSuggestion with session token management
  useEffect(() => {
    const q = addressQuery.trim();
    if (!placesLib || q.length < 2) {
      setGoogleSuggestions([]);
      setIsSuggesting(false);
      return;
    }

    const timer = window.setTimeout(async () => {
      try {
        setIsSuggesting(true);
        if (!sessionTokenRef.current) {
          sessionTokenRef.current = new placesLib.AutocompleteSessionToken();
        }
        const { suggestions } = await placesLib.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: q,
          sessionToken: sessionTokenRef.current,
          includedRegionCodes: ['kr'],
          language: 'ko',
          internalUsageAttributionIds: ATTRIBUTION_IDS,
        });
        setGoogleSuggestions(suggestions || []);
      } catch (err) {
        triggerQuotaBannerIfNeeded(err);
        setGoogleSuggestions([]);
      } finally {
        setIsSuggesting(false);
      }
    }, 280);

    return () => window.clearTimeout(timer);
  }, [addressQuery, placesLib]);

  const handleSelectLocation = useCallback(
    (loc: LatLngLiteral, label: string, displayInput?: string) => {
      setShowSuggestions(false);
      setStatusError(null);
      if (displayInput) setAddressQuery(displayInput);
      setOriginLocation(loc);
      setOriginLabel(label);
    },
    []
  );

  const handleSelectGoogleSuggestion = async (
    suggestion: google.maps.places.AutocompleteSuggestion
  ) => {
    const prediction = suggestion.placePrediction;
    if (!prediction) return;
    try {
      const place = prediction.toPlace();
      await place.fetchFields({
        fields: ['displayName', 'formattedAddress', 'location'],
      });
      const loc = toLatLngLiteral(place.location);
      const label = place.formattedAddress || place.displayName || prediction.text.text;
      const inputText = place.displayName || prediction.text.text;
      sessionTokenRef.current = null;
      setGoogleSuggestions([]);
      if (loc) {
        handleSelectLocation(loc, label, inputText);
      }
    } catch (err) {
      triggerQuotaBannerIfNeeded(err);
      setStatusError('선택한 장소 좌표를 불러오지 못했습니다. 다시 시도해 주세요.');
    }
  };

  // Discover closest cinemas using Place.searchNearby + Place.searchByText + nationwide DB matching
  const discoverCinemasFromOrigin = useCallback(
    async (origin: LatLngLiteral, label: string, formatFilter: string, brandFilter: BrandFilterType) => {
      setIsSearchingCinemas(true);
      setStatusError(null);

      try {
        const currentTheaters = theatersRef.current;
        const discoveredMap: Record<string, NearbyCinemaResult> = {};

        // 1) Places API (New) Nearby Search for real movie_theater locations around origin
        if (placesLib) {
          try {
            const { places } = await placesLib.Place.searchNearby({
              fields: ['id', 'displayName', 'formattedAddress', 'location', 'rating', 'googleMapsURI'],
              locationRestriction: {
                center: origin,
                radius: 15000,
              },
              includedPrimaryTypes: ['movie_theater'],
              maxResultCount: 20,
              rankPreference: placesLib.SearchNearbyRankPreference.DISTANCE,
              language: 'ko',
              region: 'kr',
              internalUsageAttributionIds: ATTRIBUTION_IDS,
            });

            for (const place of places || []) {
              const loc = toLatLngLiteral(place.location);
              const title = place.displayName || '';
              if (!loc || !title) continue;

              const brand = detectBrand(title);
              if (!brand) continue;
              const matchedTheater = findMatchedSpecialTheater(title, brand, currentTheaters);
              const key = matchedTheater ? `db-${matchedTheater.id}` : `gmp-${place.id}`;

              if (matchedTheater) {
                resolvedTheaterCoordsRef.current[`db-${matchedTheater.id}`] = loc;
              }

              discoveredMap[key] = {
                id: key,
                placeId: place.id,
                displayName: matchedTheater ? matchedTheater.name : title,
                formattedAddress: place.formattedAddress || '주소 정보 확인 중',
                location: loc,
                distanceMeters: haversineMeters(origin, loc),
                isExactCoord: true,
                rating: matchedTheater?.rating ?? place.rating ?? undefined,
                googleMapsUrl:
                  place.googleMapsURI ||
                  buildGoogleMapsDirectionsUrl(title, loc, origin, place.id),
                brand,
                matchedTheater,
                hasRegular: true,
                specialFormats: matchedTheater ? matchedTheater.formats : [],
              };
            }
          } catch (err) {
            triggerQuotaBannerIfNeeded(err);
          }
        }

        // 2) Nationwide Theater DB matching & coordinate resolution (ensures special formats work nationwide)
        const regionOrder = getRegionPriorityFromAddress(label);
        const sortedDbCandidates = [...currentTheaters]
          .filter((t) => {
            if (t.brand === '기타') return false;
            const bOk = brandFilter === 'all' || t.brand === brandFilter;
            const fOk =
              formatFilter === 'all' ||
              formatFilter === 'special_only' ||
              matchesTheaterFormatItem(t, formatFilter);
            return bOk && fOk;
          })
          .sort((a, b) => {
            const rankA = regionOrder.indexOf(a.region);
            const rankB = regionOrder.indexOf(b.region);
            return (rankA === -1 ? 99 : rankA) - (rankB === -1 ? 99 : rankB);
          });

        const toResolve = sortedDbCandidates
          .filter(
            (t) =>
              !discoveredMap[`db-${t.id}`] &&
              !resolvedTheaterCoordsRef.current[`db-${t.id}`]
          )
          .slice(0, 8);

        if (placesLib && toResolve.length > 0) {
          await Promise.all(
            toResolve.map(async (t) => {
              try {
                const { places } = await placesLib.Place.searchByText({
                  textQuery: `${t.name} ${t.address || ''}`.trim(),
                  fields: ['location', 'formattedAddress'],
                  language: 'ko',
                  region: 'kr',
                  maxResultCount: 1,
                  internalUsageAttributionIds: ATTRIBUTION_IDS,
                });
                const first = places?.[0];
                const loc = toLatLngLiteral(first?.location);
                if (loc) {
                  resolvedTheaterCoordsRef.current[`db-${t.id}`] = loc;
                }
              } catch (err) {
                triggerQuotaBannerIfNeeded(err);
              }
            })
          );
        }

        for (const t of sortedDbCandidates) {
          const existingKey = `db-${t.id}`;
          if (discoveredMap[existingKey]) continue;

          const cached = resolvedTheaterCoordsRef.current[existingKey];
          const fallbackCoord =
            cached ||
            findCityOrDistrictCoords(`${t.address || ''} ${t.name}`) ||
            REGION_FALLBACK_COORDS[t.region] ||
            KOREA_DEFAULT_CENTER;

          discoveredMap[existingKey] = {
            id: existingKey,
            displayName: t.name,
            formattedAddress: t.address || `${t.region} 주요 지점`,
            location: fallbackCoord,
            distanceMeters: haversineMeters(origin, fallbackCoord),
            isExactCoord: Boolean(cached),
            rating: t.rating,
            googleMapsUrl: buildGoogleMapsDirectionsUrl(t.name, fallbackCoord, origin),
            brand: t.brand as 'CGV' | '롯데시네마' | '메가박스',
            matchedTheater: t,
            hasRegular: true,
            specialFormats: t.formats,
          };
        }

        const results = Object.values(discoveredMap).sort((a, b) => a.distanceMeters - b.distanceMeters);
        setNearbyCinemas(results);
        setSelectedCinemaId(results[0]?.id || null);
      } catch (err) {
        triggerQuotaBannerIfNeeded(err);
        setStatusError('주변 영화관 정보를 불러오는 중 오류가 발생했습니다.');
      } finally {
        setIsSearchingCinemas(false);
      }
    },
    [placesLib]
  );

  useEffect(() => {
    if (!originLocation) return;
    void discoverCinemasFromOrigin(originLocation, originLabel, selectedFormat, selectedBrand);
  }, [originLocation, originLabel, selectedFormat, selectedBrand, discoverCinemasFromOrigin]);

  const filteredCinemas = useMemo(() => {
    return nearbyCinemas.filter((cinema) => {
      const brandOk = selectedBrand === 'all' || cinema.brand === selectedBrand;
      const formatOk = matchesNearbyFormat(cinema, selectedFormat);
      return brandOk && formatOk;
    });
  }, [nearbyCinemas, selectedBrand, selectedFormat]);

  const handleManualAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = addressQuery.trim();
    if (!q) return;
    setShowSuggestions(false);
    setStatusError(null);

    if (placesLib) {
      try {
        const { places } = await placesLib.Place.searchByText({
          textQuery: q,
          fields: ['displayName', 'formattedAddress', 'location'],
          language: 'ko',
          region: 'kr',
          maxResultCount: 1,
          internalUsageAttributionIds: ATTRIBUTION_IDS,
        });
        const first = places?.[0];
        const loc = toLatLngLiteral(first?.location);
        if (loc) {
          handleSelectLocation(loc, first.formattedAddress || first.displayName || q);
          return;
        }
      } catch (err) {
        triggerQuotaBannerIfNeeded(err);
      }
    }

    const landmarkCoord = findCityOrDistrictCoords(q);
    if (landmarkCoord) {
      handleSelectLocation(landmarkCoord, q);
      return;
    }

    setStatusError(
      '검색하신 주소 또는 지역을 찾지 못했습니다. 도로명 주소(예: 테헤란로 152) 또는 주요 역·지역명(예: 강남역, 해운대)으로 검색해 주세요.'
    );
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setStatusError('이 브라우저에서는 현재 위치 기능을 지원하지 않습니다. 주소를 직접 입력해 주세요.');
      return;
    }
    setIsLocatingUser(true);
    setStatusError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc: LatLngLiteral = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setIsLocatingUser(false);
        handleSelectLocation(loc, '내 현재 위치 (GPS 기준)', '내 현재 위치');
      },
      () => {
        setIsLocatingUser(false);
        setStatusError('위치 권한이 차단되었거나 확인할 수 없습니다. 검색창에 주소를 직접 입력해 주세요.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const selectedFormatLabel =
    FORMAT_FILTER_OPTIONS.find((opt) => opt.id === selectedFormat)?.label || '전체 (일반관 + 특별관)';

  return (
    <div className="space-y-8">
      {/* Locator Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E5E7EB] pb-8">
        <div className="space-y-2">
          <p className="font-mono-spec text-[11px] font-medium tracking-[0.14em] uppercase text-[#1428A0]">
            Google Maps · Distance Locator
          </p>
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-black">
            가까운 영화관 찾기
          </h2>
          <p className="text-xs sm:text-sm text-[#52525B] max-w-2xl">
            기준 주소나 현재 위치를 설정하고 영화사·포맷을 고르면 일반관부터 특별관까지 거리 제한 없이 가장 가까운 지점을 Google 지도로 안내합니다.
          </p>
        </div>

        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={isLocatingUser}
          className="px-5 py-2.5 rounded-full border border-[#D1D5DB] bg-white hover:border-black text-xs font-semibold text-black transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
        >
          {isLocatingUser ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1428A0]" />
          ) : (
            <LocateFixed className="w-3.5 h-3.5 text-[#1428A0]" />
          )}
          <span>내 현재 위치로 찾기</span>
        </button>
      </div>

      {/* Streamlined Search + Brand Tabs + Collapsible Format Drawer */}
      <div className="space-y-4">
        <div ref={searchContainerRef} className="relative">
          <form onSubmit={handleManualAddressSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-grow">
              <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={addressQuery}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setAddressQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder="주소, 지하철역, 지역명 입력 (예: 강남역, 홍대입구, 춘천시, 부산 해운대구)"
                className="w-full pl-10 pr-9 py-3 rounded-full bg-[#F4F4F4] border border-transparent focus:border-[#D1D5DB] focus:bg-white text-sm text-black placeholder-zinc-500 focus:outline-none transition-colors"
              />
              {addressQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setAddressQuery('');
                    setGoogleSuggestions([]);
                  }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-black cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={!addressQuery.trim() || isSearchingCinemas}
              className="px-6 py-3 rounded-full bg-black hover:bg-zinc-800 disabled:opacity-50 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isSearchingCinemas ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Navigation className="w-3.5 h-3.5" />
              )}
              <span>가까운 극장 검색</span>
            </button>
          </form>

          {/* Suggestions Dropdown */}
          {showSuggestions &&
            (googleSuggestions.length > 0 || localLandmarkSuggestions.length > 0 || isSuggesting) && (
              <div className="absolute left-0 right-0 top-full mt-2 z-30 bg-white border border-[#E5E7EB] rounded-2xl shadow-xl overflow-hidden max-h-72 overflow-y-auto">
                {isSuggesting && googleSuggestions.length === 0 && localLandmarkSuggestions.length === 0 && (
                  <div className="px-4 py-3 text-xs text-[#52525B] flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1428A0]" />
                    <span>주소를 검색하는 중...</span>
                  </div>
                )}

                {googleSuggestions.map((s, idx) => {
                  const mainText = s.placePrediction?.mainText?.text || s.placePrediction?.text.text || '';
                  const secondaryText = s.placePrediction?.secondaryText?.text || '';
                  return (
                    <button
                      key={`gs-${idx}`}
                      type="button"
                      onClick={() => void handleSelectGoogleSuggestion(s)}
                      className="w-full text-left px-4 py-3 hover:bg-[#F4F4F4] border-b border-[#F4F4F4] flex items-start gap-3 transition-colors cursor-pointer"
                    >
                      <MapPin className="w-4 h-4 text-[#1428A0] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-semibold text-black truncate">{mainText}</p>
                        {secondaryText && (
                          <p className="text-[11px] text-[#52525B] truncate mt-0.5">{secondaryText}</p>
                        )}
                      </div>
                    </button>
                  );
                })}

                {localLandmarkSuggestions.map((lm) => (
                  <button
                    key={lm.label}
                    type="button"
                    onClick={() => handleSelectLocation(lm.location, `${lm.label} (${lm.sublabel})`, lm.label)}
                    className="w-full text-left px-4 py-3 hover:bg-[#F4F4F4] border-b border-[#F4F4F4] last:border-b-0 flex items-start gap-3 transition-colors cursor-pointer"
                  >
                    <MapPin className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold text-black truncate">{lm.label}</p>
                      <p className="text-[11px] text-[#52525B] truncate mt-0.5">{lm.sublabel}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
        </div>

        {/* Status Error Banner */}
        {statusError && (
          <div className="bg-rose-50 border border-rose-200 rounded-xl text-rose-800 px-4 py-3 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{statusError}</span>
          </div>
        )}

        {/* Compact Controls Row: Brand Segmented Tabs + Collapsible Format Selector */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-full bg-[#F4F4F4] p-1 overflow-x-auto">
              {BRAND_FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedBrand(opt.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedBrand === opt.id
                      ? 'bg-black text-white font-semibold'
                      : 'text-[#52525B] hover:text-black'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowFormatDrawer((prev) => !prev)}
              className={`px-4 py-2 rounded-full border text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                showFormatDrawer || selectedFormat !== 'all'
                  ? 'border-black bg-[#F4F4F4] text-black font-semibold'
                  : 'border-[#E5E7EB] bg-white text-[#52525B] hover:border-black hover:text-black'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-[#1428A0]" />
              <span>포맷: {selectedFormatLabel}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${showFormatDrawer ? 'rotate-180' : ''}`}
              />
            </button>

            {(selectedBrand !== 'all' || selectedFormat !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSelectedBrand('all');
                  setSelectedFormat('all');
                }}
                className="text-xs font-medium text-[#1428A0] hover:text-black underline ml-1 cursor-pointer whitespace-nowrap"
              >
                초기화
              </button>
            )}
          </div>

          {originLocation && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#52525B] font-mono-spec">
              <span className="text-black font-semibold">{originLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{filteredCinemas.length}개 지점</span>
              {filteredCinemas.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#1428A0] font-semibold">최단 {formatDistance(filteredCinemas[0].distanceMeters)}</span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Collapsible Format Filter Matrix */}
        {showFormatDrawer && (
          <div className="bg-[#F4F4F4] rounded-2xl p-5 space-y-2.5 text-xs">
            <div className="flex items-center justify-between text-[11px] font-mono-spec text-[#52525B]">
              <span className="font-semibold">상영 포맷 선택</span>
              <button
                type="button"
                onClick={() => setShowFormatDrawer(false)}
                className="text-[#52525B] hover:text-black font-medium cursor-pointer"
              >
                닫기
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {FORMAT_FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedFormat(opt.id)}
                  className={`px-3 py-1.5 rounded-full transition-colors cursor-pointer ${
                    selectedFormat === opt.id
                      ? 'bg-black text-white font-semibold'
                      : 'bg-white text-[#52525B] hover:text-black border border-[#E5E7EB]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main Google Map + Ranked Cinema List Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Google Map Container */}
        <div className="lg:col-span-7 bg-[#F4F4F4] border border-[#E5E7EB] rounded-2xl overflow-hidden shadow-xs">
          <div className="w-full h-[420px] lg:h-[580px] relative">
            {hasApiKey && loadingStatus !== APILoadingStatus.FAILED && loadingStatus !== APILoadingStatus.AUTH_FAILURE ? (
              <>
                <GoogleMap
                  mapId="DEMO_MAP_ID"
                  defaultCenter={KOREA_DEFAULT_CENTER}
                  defaultZoom={7}
                  gestureHandling="greedy"
                  clickableIcons={false}
                  mapTypeControl={false}
                  streetViewControl={false}
                  colorScheme={ColorScheme.LIGHT}
                  internalUsageAttributionIds={ATTRIBUTION_IDS}
                  onClick={() => setSelectedCinemaId(null)}
                  className="w-full h-full"
                >
                  <MapCameraController
                    originLocation={originLocation}
                    cinemas={filteredCinemas}
                    selectedCinemaId={selectedCinemaId}
                  />

                  {originLocation && (
                    <AdvancedMarker position={originLocation} title={originLabel || '검색 기준 위치'} zIndex={200}>
                      <div className="flex items-center justify-center w-[30px] h-[30px] rounded-full bg-black text-white font-bold text-[10px] border-2 border-white shadow-lg">
                        출발
                      </div>
                    </AdvancedMarker>
                  )}

                  {filteredCinemas.slice(0, 25).map((cinema, index) => {
                    const linkedTheater = resolveLiveTheater(cinema, theaters);
                    const isFav = Boolean(linkedTheater && favorites.includes(linkedTheater.id));
                    return (
                      <CinemaMarker
                        key={cinema.id}
                        cinema={cinema}
                        linkedTheater={linkedTheater}
                        rank={index + 1}
                        isSelected={cinema.id === selectedCinemaId}
                        isFavorite={isFav}
                        onSelect={() => setSelectedCinemaId(cinema.id)}
                        onCloseInfoWindow={() => setSelectedCinemaId(null)}
                        onToggleFavoriteClick={() => onToggleNearbyFavorite(cinema)}
                      />
                    );
                  })}
                </GoogleMap>

                {loadingStatus === APILoadingStatus.LOADING && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/90 text-xs text-[#52525B] space-y-2 pointer-events-none">
                    <Loader2 className="w-6 h-6 animate-spin text-[#1428A0]" />
                    <span>Google 지도를 불러오는 중입니다...</span>
                  </div>
                )}
              </>
            ) : (
              <div className="w-full h-full bg-[#F4F4F4] p-6 sm:p-8 flex flex-col justify-center items-center text-center space-y-4 overflow-y-auto">
                <div className="w-10 h-10 rounded-full bg-white border border-[#E5E7EB] text-black flex items-center justify-center font-bold text-base">
                  G
                </div>
                <div className="max-w-md space-y-2">
                  <h3 className="text-base sm:text-lg font-bold text-black">
                    Google 지도를 표시할 수 없습니다
                  </h3>
                  <p className="text-xs text-[#52525B] leading-relaxed">
                    Google Maps API 키 연결 상태를 확인해 주세요. 지도 연결 전에도 주소 검색, 거리순 정렬, Google 지도 길찾기 링크는 바로 이용할 수 있습니다.
                  </p>
                </div>

                {originLabel && (
                  <a
                    href={buildGoogleMapsSearchUrl(`${originLabel} 영화관`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-black hover:bg-zinc-800 text-white text-xs font-semibold px-5 py-2.5 transition-colors"
                  >
                    <span>Google 지도에서 &lsquo;{originLabel} 영화관&rsquo; 보기</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}

            {/* Clean Light Legend Overlay */}
            <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-md border border-[#E5E7EB] rounded-full px-3.5 py-1.5 shadow-sm flex flex-wrap items-center gap-3 text-[11px] text-[#52525B] font-medium pointer-events-none">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-black inline-block" />
                <span>출발</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-600 inline-block" />
                <span>CGV</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-600 inline-block" />
                <span>롯데시네마</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-purple-600 inline-block" />
                <span>메가박스</span>
              </span>
            </div>
          </div>
        </div>

        {/* Ranked Distance Cinema List */}
        <div className="lg:col-span-5 lg:max-h-[580px] lg:overflow-y-auto border border-[#E5E7EB] rounded-2xl divide-y divide-[#E5E7EB] bg-white">
          {!originLocation && !isSearchingCinemas && (
            <div className="p-10 text-center space-y-3">
              <CinemaMascot pose="map" className="w-28 h-28 mx-auto" />
              <h3 className="text-sm font-bold text-black">
                검색 기준 위치를 먼저 설정해 주세요
              </h3>
              <p className="text-xs text-[#52525B] leading-relaxed">
                상단에 주소·역·지역명을 입력하거나 <strong className="text-black">내 현재 위치로 찾기</strong>를 누르면 일반관과 특별관을 거리순으로 정렬합니다.
              </p>
            </div>
          )}

          {isSearchingCinemas && (
            <div className="p-12 text-center space-y-3">
              <Loader2 className="w-6 h-6 animate-spin text-[#1428A0] mx-auto" />
              <p className="text-xs font-medium text-black">
                Google 지도 좌표 기준으로 가까운 영화관을 찾고 있습니다...
              </p>
            </div>
          )}

          {originLocation && !isSearchingCinemas && filteredCinemas.length === 0 && (
            <div className="p-10 text-center space-y-3">
              <Film className="w-6 h-6 text-zinc-400 mx-auto" />
              <h3 className="text-sm font-semibold text-black">
                선택한 조건과 일치하는 지점이 없습니다.
              </h3>
              <button
                type="button"
                onClick={() => {
                  setSelectedBrand('all');
                  setSelectedFormat('all');
                }}
                className="px-4 py-2 rounded-full border border-[#D1D5DB] text-xs font-semibold text-black hover:border-black cursor-pointer"
              >
                필터 초기화
              </button>
            </div>
          )}

          {!isSearchingCinemas &&
            filteredCinemas.map((cinema, idx) => {
              const isSelected = selectedCinemaId === cinema.id;
              const linkedTheater = resolveLiveTheater(cinema, theaters);
              const isFav = Boolean(linkedTheater && favorites.includes(linkedTheater.id));
              const isFormatsExpanded = Boolean(expandedFormatsMap[cinema.id]);
              const visibleFormats = isFormatsExpanded
                ? cinema.specialFormats
                : cinema.specialFormats.slice(0, 2);

              return (
                <div
                  key={cinema.id}
                  onClick={() => setSelectedCinemaId(cinema.id)}
                  className={`p-5 space-y-3 cursor-pointer transition-colors ${
                    isSelected ? 'bg-[#F4F4F4]' : 'bg-white hover:bg-[#F7F7F7]'
                  }`}
                >
                  {/* Unboxed Metadata Row */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-[11px] font-mono-spec text-[#52525B] min-w-0">
                      <span className={idx === 0 ? 'text-[#1428A0] font-bold' : 'text-black font-semibold'}>
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{cinema.brand}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-700 font-semibold">
                        {formatDistance(cinema.distanceMeters)}
                      </span>
                      {typeof cinema.rating === 'number' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-black font-medium">★ {cinema.rating.toFixed(2)}</span>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleNearbyFavorite(cinema);
                      }}
                      className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                        isFav
                          ? 'text-[#1428A0] bg-[#EEF2FF]'
                          : 'text-zinc-400 hover:text-black hover:bg-[#F4F4F4]'
                      }`}
                      title={isFav ? '보관함 해제' : '보관함 저장'}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isFav ? 'fill-[#1428A0]' : ''}`} />
                    </button>
                  </div>

                  {/* Cinema Name & Address */}
                  <div className="space-y-0.5">
                    <h3 className="text-base font-bold text-black tracking-tight">
                      {cinema.displayName}
                    </h3>
                    <p className="text-xs text-[#52525B]">{cinema.formattedAddress}</p>
                  </div>

                  {/* Operational Warning Strip if Unavailable */}
                  {linkedTheater?.status && linkedTheater.status !== 'open' && (
                    <div
                      className={`px-3 py-2 rounded-xl border text-[11px] space-y-0.5 ${
                        getTheaterStatusMeta(linkedTheater.status).bannerClass
                      }`}
                    >
                      <div className="flex items-center justify-between font-semibold">
                        <span>{getTheaterStatusMeta(linkedTheater.status).label}</span>
                        {(linkedTheater.status === 'construction' ||
                          linkedTheater.status === 'temp_closed') && (
                          <span className="inline-flex items-center gap-1 text-[10px]">
                            <CalendarClock className="w-3 h-3" />
                            <span>{formatReopenLabel(linkedTheater.reopenDate)}</span>
                          </span>
                        )}
                      </div>
                      {linkedTheater.statusNote && (
                        <p className="text-[10px] opacity-90 truncate">{linkedTheater.statusNote}</p>
                      )}
                    </div>
                  )}

                  {/* Concise Formats & Seat Spec */}
                  <dl className="pt-2 border-t border-[#E5E7EB] space-y-1.5 text-xs">
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="text-[#52525B] shrink-0">보유 포맷</dt>
                      <dd
                        className="text-black font-medium text-right"
                        onClick={(e) => {
                          if (cinema.specialFormats.length > 2) {
                            e.stopPropagation();
                            setExpandedFormatsMap((prev) => ({
                              ...prev,
                              [cinema.id]: !prev[cinema.id],
                            }));
                          }
                        }}
                      >
                        {cinema.specialFormats.length > 0 ? (
                          <span>
                            일반관 · {visibleFormats.join(' · ')}
                            {cinema.specialFormats.length > 2 && !isFormatsExpanded && (
                              <button
                                type="button"
                                className="ml-1.5 text-[#1428A0] hover:text-black underline cursor-pointer"
                              >
                                +{cinema.specialFormats.length - 2}
                              </button>
                            )}
                          </span>
                        ) : (
                          '일반 상영관 (2D)'
                        )}
                      </dd>
                    </div>

                    {linkedTheater && (
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-[#52525B] shrink-0">추천 명당</dt>
                        <dd className="text-black font-semibold truncate text-right">
                          {linkedTheater.bestSeat}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 pt-1" onClick={(e) => e.stopPropagation()}>
                    <a
                      href={cinema.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-w-[125px] rounded-full border border-[#D1D5DB] hover:border-black bg-white text-black py-2 px-3 text-xs font-medium transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Navigation className="w-3 h-3" />
                      <span>Google 지도 길찾기</span>
                    </a>

                    {linkedTheater && (
                      <button
                        type="button"
                        onClick={() => onSelectTheater(linkedTheater)}
                        className="rounded-full border border-[#E5E7EB] hover:border-black bg-white text-[#52525B] hover:text-black py-2 px-3.5 text-xs font-medium transition-colors cursor-pointer"
                      >
                        상세 · 수정
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        onOpenBooking(
                          cinema.brand,
                          cinema.displayName,
                          linkedTheater?.format || '일반관'
                        )
                      }
                      className="rounded-full bg-black hover:bg-zinc-800 text-white py-2 px-4 text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <span>예매</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};

export const NearbyLocatorSection: React.FC<NearbyLocatorSectionProps> = (props) => {
  const [apiKey, setApiKey] = useState<string>(INITIAL_MAPS_KEY);
  const [isConfigLoaded, setIsConfigLoaded] = useState<boolean>(Boolean(INITIAL_MAPS_KEY));

  useEffect(() => {
    let active = true;
    const baseUrl = import.meta.env.BASE_URL.endsWith('/')
      ? import.meta.env.BASE_URL
      : `${import.meta.env.BASE_URL}/`;
    fetch(`${baseUrl}api/maps/config`)
      .then((res) => res.json())
      .then((data: { apiKey?: string }) => {
        if (!active) return;
        const runtimeKey = (data.apiKey || '').trim();
        if (runtimeKey) {
          setApiKey(runtimeKey);
        }
      })
      .catch(() => {
        // ignore config lookup failure and keep compile-time fallback
      })
      .finally(() => {
        if (active) setIsConfigLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!isConfigLoaded) {
    return (
      <div className="py-20 text-center space-y-3 text-xs text-[#52525B]">
        <Loader2 className="w-6 h-6 animate-spin text-[#1428A0] mx-auto" />
        <span>Google 지도 설정을 불러오고 있습니다...</span>
      </div>
    );
  }

  if (!apiKey) {
    return <NearbyLocatorInner {...props} hasApiKey={false} />;
  }

  return (
    <APIProvider apiKey={apiKey} libraries={['places', 'marker', 'geometry', 'core']} language="ko" region="KR">
      <NearbyLocatorInner {...props} hasApiKey={true} />
    </APIProvider>
  );
};

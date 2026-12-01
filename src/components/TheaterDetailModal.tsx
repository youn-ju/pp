import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  ExternalLink,
  MapPin,
  Bookmark,
  Check,
  Camera,
  Upload,
  RotateCcw,
  ClipboardPaste,
  Trash2,
  CalendarClock,
  AlertTriangle,
  PencilLine,
  CheckCircle2,
  HardHat,
  PauseCircle,
  Ban,
} from 'lucide-react';
import {
  TheaterItem,
  TheaterOperationalStatus,
  BOOKING_URLS,
  getDefaultCinemaImage,
  PRESET_CINEMA_PHOTOS,
} from '../data/cinemaData';
import {
  extractImageFileFromClipboard,
  isLikelyImageUrl,
  readAndCompressImageFile,
} from '../utils/imagePaste';
import { formatReopenLabel, getTheaterStatusMeta } from '../utils/theaterStatus';
import { CinemaImage } from './CinemaImage';

interface TheaterDetailModalProps {
  theater: TheaterItem | null;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (id: number) => void;
  onOpenBooking: (brand: 'CGV' | '롯데시네마' | '메가박스' | '기타', name: string, format: string) => void;
  onUpdateTheaterInfo: (theaterId: number, updates: Partial<TheaterItem>) => void;
  onResetTheaterInfo: (theaterId: number) => void;
  onDeleteTheater: (theaterId: number, theaterName: string) => void;
}

const STORAGE_KEY = 'cinehub_custom_theater_photos';
const REGIONS: TheaterItem['region'][] = [
  '서울',
  '경기/인천',
  '부산/경남',
  '대구/경북',
  '충청/대전',
  '호남/광주',
  '강원/제주',
];
const BRANDS: ('CGV' | '롯데시네마' | '메가박스' | '기타')[] = ['CGV', '롯데시네마', '메가박스', '기타'];
const QUICK_FORMATS = [
  'IMAX Laser',
  'Dolby Cinema',
  'Dolby Atmos',
  'SUPER PLEX',
  '광음시네마',
  '4DX',
  'ScreenX',
  '리클라이너',
  '일반관',
];

function appendFormatToken(currentText: string, token: string): string {
  const existing = currentText
    .split(/[/,]/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (existing.some((e) => e.toLowerCase() === token.toLowerCase())) {
    return existing.join(' / ');
  }
  return [...existing, token].join(' / ');
}

export const TheaterDetailModal: React.FC<TheaterDetailModalProps> = ({
  theater,
  onClose,
  isFavorite,
  onToggleFavorite,
  onOpenBooking,
  onUpdateTheaterInfo,
  onResetTheaterInfo,
  onDeleteTheater,
}) => {
  const [customPhoto, setCustomPhoto] = useState<string>('');
  const [isPhotoEditorOpen, setIsPhotoEditorOpen] = useState(false);
  const [inputUrl, setInputUrl] = useState('');
  const [pasteNotice, setPasteNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [isEditingStatus, setIsEditingStatus] = useState(false);
  const [editBrand, setEditBrand] = useState<'CGV' | '롯데시네마' | '메가박스' | '기타'>('CGV');
  const [editRegion, setEditRegion] = useState<TheaterItem['region']>('서울');
  const [editName, setEditName] = useState('');
  const [editFormat, setEditFormat] = useState('');
  const [editScreen, setEditScreen] = useState('');
  const [editScreenRatio, setEditScreenRatio] = useState('');
  const [editSound, setEditSound] = useState('');
  const [editSpec, setEditSpec] = useState('');
  const [editBestSeat, setEditBestSeat] = useState('');
  const [editBestSeatDetails, setEditBestSeatDetails] = useState('');
  const [editFeatures, setEditFeatures] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editStatus, setEditStatus] = useState<TheaterOperationalStatus>('open');
  const [editReopenDate, setEditReopenDate] = useState('');
  const [editStatusNote, setEditStatusNote] = useState('');

  useEffect(() => {
    if (theater) {
      try {
        const savedMap = localStorage.getItem(STORAGE_KEY);
        if (savedMap) {
          const parsed = JSON.parse(savedMap);
          setCustomPhoto(parsed[theater.id] || '');
        } else {
          setCustomPhoto('');
        }
      } catch {
        setCustomPhoto('');
      }
      setIsPhotoEditorOpen(false);
      setInputUrl('');
      setPasteNotice(null);
      setConfirmDelete(false);
      setIsEditingInfo(false);
      setIsEditingStatus(false);
      setEditBrand(theater.brand);
      setEditRegion(theater.region);
      setEditName(theater.name);
      setEditFormat(theater.format || theater.formats.join(' / '));
      setEditScreen(theater.screen);
      setEditScreenRatio(theater.screenRatio);
      setEditSound(theater.sound);
      setEditSpec(theater.spec);
      setEditBestSeat(theater.bestSeat);
      setEditBestSeatDetails(theater.bestSeatDetails || '');
      setEditFeatures((theater.features || []).join(', '));
      setEditAddress(theater.address || '');
      setEditStatus(theater.status || 'open');
      setEditReopenDate(theater.reopenDate || '');
      setEditStatusNote(theater.statusNote || '');
    }
  }, [theater]);

  const showNotice = useCallback((type: 'success' | 'error', text: string) => {
    setPasteNotice({ type, text });
    window.setTimeout(() => {
      setPasteNotice((prev) => (prev?.text === text ? null : prev));
    }, 3000);
  }, []);

  const handleSaveCustomPhoto = useCallback(
    (url: string, noticeText?: string) => {
      if (!theater || !url.trim()) return;
      try {
        const savedMap = localStorage.getItem(STORAGE_KEY);
        const parsed = savedMap ? JSON.parse(savedMap) : {};
        parsed[theater.id] = url.trim();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        setCustomPhoto(url.trim());
        setIsPhotoEditorOpen(false);
        setInputUrl('');
        showNotice('success', noticeText || '사진이 등록되었습니다.');
      } catch (err) {
        console.error(err);
        showNotice('error', '브라우저 저장 공간이 부족합니다. 일부 사진을 복원한 뒤 다시 시도해 주세요.');
      }
    },
    [theater, showNotice]
  );

  const handleImageBlob = useCallback(
    async (file: Blob, noticeText?: string) => {
      try {
        const compressed = await readAndCompressImageFile(file);
        handleSaveCustomPhoto(compressed, noticeText);
      } catch {
        showNotice('error', '이미지를 처리하는 데 실패했습니다.');
      }
    },
    [handleSaveCustomPhoto, showNotice]
  );

  useEffect(() => {
    if (!theater) return;

    const handleWindowPaste = (e: ClipboardEvent) => {
      const imageFile = extractImageFileFromClipboard(e.clipboardData);
      if (imageFile) {
        e.preventDefault();
        void handleImageBlob(imageFile, '복사한 사진이 바로 등록되었습니다.');
        return;
      }

      const activeTag = document.activeElement?.tagName;
      if (activeTag !== 'INPUT' && activeTag !== 'TEXTAREA') {
        const text = e.clipboardData?.getData('text/plain') || '';
        if (isLikelyImageUrl(text)) {
          e.preventDefault();
          handleSaveCustomPhoto(text, '이미지 주소가 붙여넣기로 등록되었습니다.');
        }
      }
    };

    window.addEventListener('paste', handleWindowPaste);
    return () => window.removeEventListener('paste', handleWindowPaste);
  }, [theater, handleImageBlob, handleSaveCustomPhoto]);

  if (!theater) return null;

  const defaultImg = getDefaultCinemaImage(theater.format, theater.brand);
  const displayImage = customPhoto || defaultImg;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void handleImageBlob(file);
    }
  };

  const handleClipboardButtonClick = async () => {
    try {
      if (navigator.clipboard?.read) {
        const clipboardItems = await navigator.clipboard.read();
        for (const clipItem of clipboardItems) {
          const imgType = clipItem.types.find((t) => t.startsWith('image/'));
          if (imgType) {
            const blob = await clipItem.getType(imgType);
            await handleImageBlob(blob, '클립보드 사진이 등록되었습니다.');
            return;
          }
        }
      }
      if (navigator.clipboard?.readText) {
        const text = await navigator.clipboard.readText();
        if (isLikelyImageUrl(text)) {
          handleSaveCustomPhoto(text, '클립보드 이미지 주소가 등록되었습니다.');
          return;
        }
      }
      showNotice('error', '클립보드에 사진이 없습니다. 이미지를 복사한 뒤 Ctrl+V (Mac: Cmd+V)를 눌러 보세요.');
    } catch {
      showNotice('error', '이 창이 열린 상태에서 바로 Ctrl+V (Cmd+V)를 눌러 주세요.');
    }
  };

  const handleDropImage = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      void handleImageBlob(file, '드래그한 사진이 등록되었습니다.');
      return;
    }
    const droppedUrl = e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain');
    if (droppedUrl && isLikelyImageUrl(droppedUrl)) {
      handleSaveCustomPhoto(droppedUrl, '드래그한 이미지가 등록되었습니다.');
    }
  };

  const handleResetPhoto = () => {
    try {
      const savedMap = localStorage.getItem(STORAGE_KEY);
      if (savedMap) {
        const parsed = JSON.parse(savedMap);
        delete parsed[theater.id];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
      setCustomPhoto('');
      setIsPhotoEditorOpen(false);
      showNotice('success', '기본 사진으로 복원되었습니다.');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 text-[#111827] max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#E5E7EB] pb-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[11px] font-mono-spec text-[#52525B] flex-wrap">
              <span className="text-black font-semibold">{theater.brand}</span>
              <span aria-hidden="true">·</span>
              <span>{theater.region}</span>
              <span aria-hidden="true">·</span>
              <span>{theater.category}</span>
              <span aria-hidden="true">·</span>
              <span className="text-black font-semibold">★ {theater.rating.toFixed(2)}</span>
              {theater.isFlagship && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#1428A0] font-semibold">대표 플래그십</span>
                </>
              )}
              {theater.status && theater.status !== 'open' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-700 font-semibold">{getTheaterStatusMeta(theater.status).shortLabel}</span>
                </>
              )}
            </div>
            <h3 className="text-2xl font-bold tracking-tight text-black">{theater.name}</h3>
            <p className="text-xs text-[#52525B]">{theater.format}</p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setIsEditingInfo((prev) => !prev);
                setIsEditingStatus(false);
                setConfirmDelete(false);
              }}
              className={`px-3.5 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                isEditingInfo
                  ? 'bg-black text-white border-black'
                  : 'border-[#D1D5DB] bg-white hover:border-black text-black'
              }`}
            >
              <PencilLine className="w-3.5 h-3.5" />
              <span>{isEditingInfo ? '닫기' : '정보 수정'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsEditingStatus((prev) => !prev);
                setIsEditingInfo(false);
                setConfirmDelete(false);
              }}
              className={`px-3.5 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                isEditingStatus
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'border-[#D1D5DB] bg-white hover:border-black text-[#52525B] hover:text-black'
              }`}
            >
              <HardHat className="w-3.5 h-3.5" />
              <span>{isEditingStatus ? '닫기' : '공사·휴관'}</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleFavorite(theater.id)}
              className={`p-2 rounded-full border transition-colors cursor-pointer ${
                isFavorite
                  ? 'border-[#1428A0] bg-[#1428A0]/10 text-[#1428A0]'
                  : 'border-[#E5E7EB] hover:border-black text-[#52525B] hover:text-black'
              }`}
              title={isFavorite ? '보관함 해제' : '보관함 저장'}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isFavorite ? 'fill-[#1428A0]' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full border border-[#E5E7EB] hover:border-black text-[#52525B] hover:text-black flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Operational Status Editor */}
        {isEditingStatus && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdateTheaterInfo(theater.id, {
                status: editStatus,
                reopenDate:
                  editStatus === 'construction' || editStatus === 'temp_closed'
                    ? editReopenDate.trim() || '미정'
                    : '',
                statusNote: editStatusNote.trim(),
                isEdited: !theater.isCustom,
              });
              setIsEditingStatus(false);
              showNotice('success', '운영 상태 및 해제 예정일이 저장되었습니다.');
            }}
            className="bg-[#F4F4F4] rounded-2xl p-5 space-y-3.5 text-xs"
          >
            <span className="font-bold text-black flex items-center gap-1.5">
              <CalendarClock className="w-4 h-4 text-[#1428A0]" />
              <span>관람 가능 상태 (공사중·휴관) &amp; 언제 풀리는지 입력</span>
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'open', label: '정상 운영', icon: CheckCircle2 },
                { id: 'construction', label: '공사중·리뉴얼', icon: HardHat },
                { id: 'temp_closed', label: '임시 휴관', icon: PauseCircle },
                { id: 'closed', label: '운영 종료', icon: Ban },
              ].map((opt) => {
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setEditStatus(opt.id as TheaterOperationalStatus)}
                    className={`p-2.5 rounded-xl border font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                      editStatus === opt.id
                        ? 'bg-black border-black text-white'
                        : 'bg-white border-[#E5E7EB] text-[#52525B] hover:text-black'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {(editStatus === 'construction' || editStatus === 'temp_closed') && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-black font-semibold block">언제 풀리는지 (재개 예정일)</label>
                  <div className="flex gap-1.5">
                    <input
                      type="date"
                      value={/^\d{4}-\d{2}-\d{2}$/.test(editReopenDate) ? editReopenDate : ''}
                      onChange={(e) => setEditReopenDate(e.target.value)}
                      className="px-2.5 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black"
                    />
                    <input
                      type="text"
                      value={editReopenDate}
                      onChange={(e) => setEditReopenDate(e.target.value)}
                      placeholder="예: 2026-10-15 또는 미정"
                      className="flex-grow px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-black font-semibold block">사유 메모</label>
                  <input
                    type="text"
                    value={editStatusNote}
                    onChange={(e) => setEditStatusNote(e.target.value)}
                    placeholder="공사/휴관 안내 내용"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditingStatus(false)}
                className="px-4 py-2 rounded-full border border-[#D1D5DB] bg-white text-[#52525B] hover:text-black font-medium cursor-pointer"
              >
                취소
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-black text-white font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>상태 저장</span>
              </button>
            </div>
          </form>
        )}

        {/* Inline Full Theater Info Editor */}
        {isEditingInfo && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const parsedFormats = editFormat
                .split(/[/,]/)
                .map((s) => s.trim())
                .filter(Boolean);
              const formatsList = parsedFormats.length > 0 ? parsedFormats : theater.formats;
              const featuresList = editFeatures
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);

              onUpdateTheaterInfo(theater.id, {
                brand: editBrand,
                region: editRegion,
                name: editName.trim() || theater.name,
                format: formatsList.join(' / '),
                formats: formatsList,
                screen: editScreen.trim() || theater.screen,
                screenRatio: editScreenRatio.trim() || theater.screenRatio,
                sound: editSound.trim() || theater.sound,
                spec: editSpec.trim() || theater.spec,
                bestSeat: editBestSeat.trim() || theater.bestSeat,
                bestSeatDetails: editBestSeatDetails.trim() || theater.bestSeatDetails,
                features: featuresList.length > 0 ? featuresList : theater.features,
                address: editAddress.trim(),
                status: editStatus,
                reopenDate:
                  editStatus === 'construction' || editStatus === 'temp_closed'
                    ? editReopenDate.trim() || '미정'
                    : '',
                statusNote: editStatusNote.trim(),
                isEdited: !theater.isCustom,
              });
              setIsEditingInfo(false);
              showNotice('success', '영화관 정보가 저장되었습니다.');
            }}
            className="bg-[#F4F4F4] rounded-2xl p-5 space-y-3.5 text-xs"
          >
            <div className="flex items-center justify-between border-b border-black/10 pb-2.5">
              <span className="font-bold text-black flex items-center gap-1.5">
                <PencilLine className="w-3.5 h-3.5 text-[#1428A0]" />
                <span>영화관 정보 및 운영 상태 직접 수정</span>
              </span>
              {theater.isEdited && !theater.isCustom && (
                <button
                  type="button"
                  onClick={() => {
                    onResetTheaterInfo(theater.id);
                    setIsEditingInfo(false);
                    showNotice('success', '기본 정보로 복원되었습니다.');
                  }}
                  className="text-[11px] text-[#52525B] hover:text-rose-600 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>원래 정보 복원</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="space-y-1">
                <label className="text-[#52525B] font-medium">영화사</label>
                <select
                  value={editBrand}
                  onChange={(e) => setEditBrand(e.target.value as typeof editBrand)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black"
                >
                  {BRANDS.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[#52525B] font-medium">권역</label>
                <select
                  value={editRegion}
                  onChange={(e) => setEditRegion(e.target.value as TheaterItem['region'])}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black"
                >
                  {REGIONS.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[#52525B] font-medium">지점명</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[#52525B] font-medium">보유 포맷 (쉼표나 / 로 구분)</label>
              <input
                type="text"
                value={editFormat}
                onChange={(e) => setEditFormat(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black"
              />
              <div className="flex flex-wrap gap-1">
                {QUICK_FORMATS.map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setEditFormat((prev) => appendFormatToken(prev, fmt))}
                    className="px-2.5 py-0.5 rounded-full bg-white border border-[#E5E7EB] hover:border-black text-[10px] text-[#52525B] hover:text-black cursor-pointer"
                  >
                    + {fmt}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-[#52525B] font-medium">추천 명당 좌석</label>
                <input
                  type="text"
                  value={editBestSeat}
                  onChange={(e) => setEditBestSeat(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[#52525B] font-medium">상세 위치 주소</label>
                <input
                  type="text"
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[#52525B] font-medium">명당 좌석 상세 가이드</label>
              <textarea
                rows={2}
                value={editBestSeatDetails}
                onChange={(e) => setEditBestSeatDetails(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="space-y-1">
                <label className="text-[#52525B] font-medium">스크린 규격</label>
                <input
                  type="text"
                  value={editScreen}
                  onChange={(e) => setEditScreen(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[#52525B] font-medium">화면비</label>
                <input
                  type="text"
                  value={editScreenRatio}
                  onChange={(e) => setEditScreenRatio(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[#52525B] font-medium">사운드 시스템</label>
                <input
                  type="text"
                  value={editSound}
                  onChange={(e) => setEditSound(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-[#52525B] font-medium">영사·음향 요약</label>
                <input
                  type="text"
                  value={editSpec}
                  onChange={(e) => setEditSpec(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[#52525B] font-medium">핵심 포인트 (쉼표 구분)</label>
                <input
                  type="text"
                  value={editFeatures}
                  onChange={(e) => setEditFeatures(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-black/10 space-y-2.5">
              <label className="text-black font-semibold block">관람 가능 상태 (공사중 · 휴관 · 폐점)</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'open', label: '정상 운영', icon: CheckCircle2 },
                  { id: 'construction', label: '공사중·리뉴얼', icon: HardHat },
                  { id: 'temp_closed', label: '임시 휴관', icon: PauseCircle },
                  { id: 'closed', label: '운영 종료', icon: Ban },
                ].map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setEditStatus(opt.id as TheaterOperationalStatus)}
                      className={`p-2 rounded-xl border font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                        editStatus === opt.id
                          ? 'bg-black border-black text-white'
                          : 'bg-white border-[#E5E7EB] text-[#52525B] hover:text-black'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {(editStatus === 'construction' || editStatus === 'temp_closed') && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="text-black font-semibold block">언제 풀리는지 (재개 예정일)</label>
                    <div className="flex gap-1.5">
                      <input
                        type="date"
                        value={/^\d{4}-\d{2}-\d{2}$/.test(editReopenDate) ? editReopenDate : ''}
                        onChange={(e) => setEditReopenDate(e.target.value)}
                        className="px-2.5 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black"
                      />
                      <input
                        type="text"
                        value={editReopenDate}
                        onChange={(e) => setEditReopenDate(e.target.value)}
                        placeholder="예: 2026-10-15 또는 미정"
                        className="flex-grow px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-black font-semibold block">사유 메모</label>
                    <input
                      type="text"
                      value={editStatusNote}
                      onChange={(e) => setEditStatusNote(e.target.value)}
                      placeholder="공사/휴관 안내 내용"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsEditingInfo(false)}
                className="px-4 py-2 rounded-full border border-[#D1D5DB] bg-white text-[#52525B] hover:text-black font-medium cursor-pointer"
              >
                취소
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-black text-white font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>수정 내용 저장</span>
              </button>
            </div>
          </form>
        )}

        {/* Operational Status Banner */}
        {theater.status && theater.status !== 'open' && !isEditingInfo && !isEditingStatus && (
          <div className={`border rounded-2xl p-4 space-y-2 ${getTheaterStatusMeta(theater.status).bannerClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>관람 제한 안내: {getTheaterStatusMeta(theater.status).label}</span>
              </div>
              {(theater.status === 'construction' || theater.status === 'temp_closed') && (
                <span className="inline-flex items-center gap-1 font-mono-spec">
                  <CalendarClock className="w-3.5 h-3.5" />
                  <span>{formatReopenLabel(theater.reopenDate)}</span>
                </span>
              )}
            </div>
            {theater.statusNote && <p className="text-xs opacity-90">{theater.statusNote}</p>}
            <button
              type="button"
              onClick={() => setIsEditingStatus(true)}
              className="text-[11px] underline font-semibold hover:opacity-80 cursor-pointer"
            >
              해제 예정일 또는 상태 수정 →
            </button>
          </div>
        )}

        {/* Theater Photo Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="font-mono-spec text-[11px] font-medium uppercase tracking-wider text-[#52525B]">
              상영관 전경 &amp; 시야각 사진 · Ctrl+V 지원
            </span>
            <button
              type="button"
              onClick={() => setIsPhotoEditorOpen(!isPhotoEditorOpen)}
              className="px-3.5 py-1.5 rounded-full border border-[#D1D5DB] hover:border-black bg-white text-xs font-semibold text-black flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5 text-[#1428A0]" />
              <span>{isPhotoEditorOpen ? '편집 닫기' : '사진 넣기 / 교체'}</span>
            </button>
          </div>

          {pasteNotice && (
            <div
              className={`px-3.5 py-2.5 rounded-xl text-xs font-medium border ${
                pasteNotice.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {pasteNotice.text}
            </div>
          )}

          {isPhotoEditorOpen && (
            <div className="bg-[#F4F4F4] rounded-2xl p-4 space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-[#1428A0] font-semibold">
                  사진 복사 후 Ctrl+V (Mac: Cmd+V) 또는 드래그로 등록
                </span>
                {customPhoto && (
                  <button
                    type="button"
                    onClick={handleResetPhoto}
                    className="text-[#52525B] hover:text-rose-600 flex items-center gap-1 text-[11px] cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>기본 복원</span>
                  </button>
                )}
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingOver(true);
                }}
                onDragLeave={() => setIsDraggingOver(false)}
                onDrop={handleDropImage}
                className={`border border-dashed rounded-xl p-3 flex flex-col sm:flex-row items-center justify-between gap-2 transition-colors ${
                  isDraggingOver ? 'border-emerald-500 bg-emerald-50' : 'border-[#D1D5DB] bg-white'
                }`}
              >
                <span className="text-[11px] text-[#52525B]">
                  클립보드 이미지를 바로 붙여넣거나 파일/드래그로 교체하세요.
                </span>
                <button
                  type="button"
                  onClick={handleClipboardButtonClick}
                  className="rounded-full bg-black hover:bg-zinc-800 text-white font-semibold px-3.5 py-1.5 text-xs flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  <span>클립보드 붙여넣기</span>
                </button>
              </div>

              <div className="flex gap-2">
                <input
                  type="url"
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  placeholder="또는 웹 이미지 URL 붙여넣기 (https://...)"
                  className="flex-grow bg-white border border-[#E5E7EB] rounded-xl px-3 py-2 text-xs text-black placeholder-zinc-400 focus:outline-none focus:border-black"
                />
                <button
                  type="button"
                  onClick={() => handleSaveCustomPhoto(inputUrl)}
                  className="rounded-full bg-black hover:bg-zinc-800 text-white font-semibold px-4 py-2 text-xs shrink-0 cursor-pointer"
                >
                  등록
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black/10">
                <label className="cursor-pointer rounded-full border border-[#D1D5DB] bg-white hover:border-black text-black font-medium px-3.5 py-1.5 text-xs flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  <span>파일 선택</span>
                  <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                </label>

                <div className="flex items-center gap-2 text-[11px] text-[#52525B]">
                  <span>기본 프리셋:</span>
                  <button
                    type="button"
                    onClick={() => handleSaveCustomPhoto(PRESET_CINEMA_PHOTOS.imax)}
                    className="hover:text-black underline cursor-pointer"
                  >
                    대형스크린
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveCustomPhoto(PRESET_CINEMA_PHOTOS.dolby)}
                    className="hover:text-black underline cursor-pointer"
                  >
                    돌비블루
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveCustomPhoto(PRESET_CINEMA_PHOTOS.luxury)}
                    className="hover:text-black underline cursor-pointer"
                  >
                    리클라이너
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Photo Frame */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingOver(true);
            }}
            onDragLeave={() => setIsDraggingOver(false)}
            onDrop={handleDropImage}
            className={`relative overflow-hidden rounded-2xl border bg-[#F4F4F4] aspect-[16/9] ${
              isDraggingOver ? 'border-emerald-500' : 'border-[#E5E7EB]'
            }`}
          >
            <CinemaImage
              src={displayImage}
              alt={theater.name}
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-3 left-4 right-4 flex justify-between items-center text-[11px] font-mono-spec text-white/90">
              <span className="truncate max-w-[75%]">
                {customPhoto ? '직접 등록한 사진' : `${theater.name} · ${theater.screenRatio}`}
              </span>
              <span className="text-white/75">Ctrl+V</span>
            </div>
          </div>
        </div>

        {/* Golden Seat Guide */}
        <div className="bg-[#F4F4F4] rounded-2xl p-5 space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono-spec text-[11px] font-semibold uppercase tracking-wider text-[#1428A0]">
              추천 명당 좌석
            </span>
            <span className="font-mono-spec text-sm font-bold text-black">
              {theater.bestSeat}
            </span>
          </div>
          <p className="text-xs text-[#3F3F46] leading-relaxed">{theater.bestSeatDetails}</p>
        </div>

        {/* Hardware & Venue Spec Ledger */}
        <dl className="border-t border-[#E5E7EB] divide-y divide-[#E5E7EB] text-xs">
          <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <dt className="text-[#52525B] shrink-0">스크린 규격 · 비율</dt>
            <dd className="text-black font-semibold sm:text-right">
              {theater.screen} · <span className="font-mono-spec text-[#52525B] font-normal">{theater.screenRatio}</span>
            </dd>
          </div>
          <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <dt className="text-[#52525B] shrink-0">사운드 · 영사</dt>
            <dd className="text-black font-semibold sm:text-right">
              {theater.sound} ({theater.spec})
            </dd>
          </div>
          <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <dt className="text-[#52525B] shrink-0">핵심 포인트</dt>
            <dd className="text-black font-medium sm:text-right flex flex-wrap sm:justify-end gap-x-2.5 gap-y-1">
              {theater.features.map((feat, idx) => (
                <span key={idx} className="inline-flex items-center gap-1">
                  <Check className="w-3 h-3 text-emerald-600" />
                  <span>{feat}</span>
                </span>
              ))}
            </dd>
          </div>
          {theater.address && (
            <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <dt className="text-[#52525B] shrink-0 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                <span>위치 주소</span>
              </dt>
              <dd className="text-[#3F3F46] font-medium sm:text-right">{theater.address}</dd>
            </div>
          )}
        </dl>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E5E7EB]">
          <div className="flex items-center gap-4">
            {theater.brand !== '기타' ? (
              <a
                href={BOOKING_URLS[theater.brand]}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-[#52525B] hover:text-black flex items-center gap-1 transition-colors"
              >
                <span>{theater.brand} 공식 홈</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ) : theater.sourceUrl ? (
              <a
                href={theater.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-[#52525B] hover:text-black flex items-center gap-1 transition-colors"
              >
                <span>Google 지도 보기</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ) : null}

            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="text-xs font-medium text-rose-600 hover:text-rose-700 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>지점 삭제</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    onDeleteTheater(theater.id, theater.name);
                    onClose();
                  }}
                  className="px-3 py-1 rounded-full bg-rose-600 text-white font-semibold cursor-pointer"
                >
                  삭제 확인
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-2.5 py-1 rounded-full border border-[#D1D5DB] text-[#52525B] cursor-pointer"
                >
                  취소
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full border border-[#D1D5DB] text-[#52525B] hover:text-black text-xs font-semibold transition-colors cursor-pointer"
            >
              닫기
            </button>
            {theater.brand === '기타' && theater.sourceUrl ? (
              <a
                href={theater.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-full bg-black hover:bg-zinc-800 text-white text-xs font-semibold transition-colors flex items-center gap-1.5"
              >
                <span>Google 지도로 이동</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenBooking(theater.brand, theater.name, theater.format);
                }}
                className="px-5 py-2.5 rounded-full bg-black hover:bg-zinc-800 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <span>{theater.brand} 예매하기</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

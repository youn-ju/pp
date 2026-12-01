import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  ExternalLink,
  CheckCircle2,
  MapPin,
  Camera,
  Upload,
  RotateCcw,
  ClipboardPaste,
  PencilLine,
  Check,
  HardHat,
  PauseCircle,
  Ban,
  Trash2,
  CalendarClock,
  AlertTriangle,
} from 'lucide-react';
import {
  BrandGuideItem,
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

interface FormatDetailModalProps {
  item: BrandGuideItem | null;
  onClose: () => void;
  onOpenBooking: (brand: 'CGV' | '롯데시네마' | '메가박스') => void;
  onUpdateItem: (id: string, updates: Partial<BrandGuideItem>) => void;
  onResetItem?: (id: string) => void;
  onDeleteItem?: (id: string, name: string) => void;
  isEdited?: boolean;
}

const STORAGE_KEY = 'cinehub_custom_format_photos';

export const FormatDetailModal: React.FC<FormatDetailModalProps> = ({
  item,
  onClose,
  onOpenBooking,
  onUpdateItem,
  onResetItem,
  onDeleteItem,
  isEdited = false,
}) => {
  const [customPhoto, setCustomPhoto] = useState<string>('');
  const [isPhotoEditorOpen, setIsPhotoEditorOpen] = useState(false);
  const [inputUrl, setInputUrl] = useState('');
  const [pasteNotice, setPasteNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [isEditingStatus, setIsEditingStatus] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [editName, setEditName] = useState('');
  const [editBadge, setEditBadge] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editHighlightsText, setEditHighlightsText] = useState('');
  const [editProjection, setEditProjection] = useState('');
  const [editSound, setEditSound] = useState('');
  const [editAspectRatio, setEditAspectRatio] = useState('');
  const [editLocations, setEditLocations] = useState('');
  const [editStatus, setEditStatus] = useState<TheaterOperationalStatus>('open');
  const [editReopenDate, setEditReopenDate] = useState('');
  const [editStatusNote, setEditStatusNote] = useState('');

  useEffect(() => {
    if (item) {
      try {
        const savedMap = localStorage.getItem(STORAGE_KEY);
        if (savedMap) {
          const parsed = JSON.parse(savedMap);
          setCustomPhoto(parsed[item.id] || '');
        } else {
          setCustomPhoto('');
        }
      } catch {
        setCustomPhoto('');
      }
      setIsPhotoEditorOpen(false);
      setInputUrl('');
      setPasteNotice(null);
      setIsEditingInfo(false);
      setIsEditingStatus(false);
      setConfirmDelete(false);
      setEditName(item.name);
      setEditBadge(item.badge);
      setEditDesc(item.desc);
      setEditHighlightsText((item.highlights || []).join('\n'));
      setEditProjection(item.techDetails.projection);
      setEditSound(item.techDetails.sound);
      setEditAspectRatio(item.techDetails.aspectRatio);
      setEditLocations(item.locations);
      setEditStatus(item.status || 'open');
      setEditReopenDate(item.reopenDate || '');
      setEditStatusNote(item.statusNote || '');
    }
  }, [item]);

  const showNotice = useCallback((type: 'success' | 'error', text: string) => {
    setPasteNotice({ type, text });
    window.setTimeout(() => {
      setPasteNotice((prev) => (prev?.text === text ? null : prev));
    }, 3000);
  }, []);

  const handleSaveCustomPhoto = useCallback(
    (url: string, noticeText?: string) => {
      if (!item || !url.trim()) return;
      try {
        const savedMap = localStorage.getItem(STORAGE_KEY);
        const parsed = savedMap ? JSON.parse(savedMap) : {};
        parsed[item.id] = url.trim();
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
    [item, showNotice]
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
    if (!item) return;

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
  }, [item, handleImageBlob, handleSaveCustomPhoto]);

  if (!item) return null;

  const defaultImg = getDefaultCinemaImage(item.name, item.brand);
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
        delete parsed[item.id];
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
              <span className="text-[#1428A0] font-semibold">{item.brand}</span>
              <span aria-hidden="true">·</span>
              <span>{item.badge}</span>
              {item.status && item.status !== 'open' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-700 font-semibold">{getTheaterStatusMeta(item.status).shortLabel}</span>
                </>
              )}
              {isEdited && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-black font-medium">수정됨</span>
                </>
              )}
            </div>
            <h3 className="text-2xl font-bold tracking-tight text-black">{item.name}</h3>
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
            {onDeleteItem && (
              !confirmDelete ? (
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDelete(true);
                    setIsEditingInfo(false);
                    setIsEditingStatus(false);
                  }}
                  className="px-3.5 py-1.5 rounded-full border border-[#E5E7EB] hover:border-rose-500 text-rose-600 text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>삭제</span>
                </button>
              ) : (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteItem(item.id, item.name);
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-full bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    삭제 확인
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-2.5 py-1.5 rounded-full border border-[#D1D5DB] text-[#52525B] text-xs cursor-pointer"
                  >
                    취소
                  </button>
                </div>
              )
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full border border-[#E5E7EB] hover:border-black text-[#52525B] hover:text-black flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Operational Status Editor */}
        {isEditingStatus && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdateItem(item.id, {
                status: editStatus,
                reopenDate:
                  editStatus === 'construction' || editStatus === 'temp_closed'
                    ? editReopenDate.trim() || '미정'
                    : '',
                statusNote: editStatusNote.trim(),
              });
              setIsEditingStatus(false);
              showNotice('success', '운영 상태 및 해제 예정일이 저장되었습니다.');
            }}
            className="bg-[#F4F4F4] rounded-2xl p-5 space-y-3.5 text-xs"
          >
            <span className="font-bold text-black flex items-center gap-1.5">
              <CalendarClock className="w-4 h-4 text-[#1428A0]" />
              <span>관람 가능 상태 · 공사 해제 예정일 설정</span>
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'open', label: '정상 운영', icon: CheckCircle2 },
                { id: 'construction', label: '공사중 · 리뉴얼', icon: HardHat },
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
                      placeholder="예: 2026-11-30 또는 미정"
                      className="flex-grow px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-black font-semibold block">안내 메모</label>
                  <input
                    type="text"
                    value={editStatusNote}
                    onChange={(e) => setEditStatusNote(e.target.value)}
                    placeholder="공사 또는 리뉴얼 안내 내용"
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

        {/* Operational Warning Banner */}
        {item.status && item.status !== 'open' && !isEditingStatus && (
          <div className={`border rounded-2xl p-4 space-y-1.5 ${getTheaterStatusMeta(item.status).bannerClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>관람 제한 안내: {getTheaterStatusMeta(item.status).label}</span>
              </div>
              {(item.status === 'construction' || item.status === 'temp_closed') && (
                <span className="inline-flex items-center gap-1 font-mono-spec">
                  <CalendarClock className="w-3.5 h-3.5" />
                  <span>{formatReopenLabel(item.reopenDate)}</span>
                </span>
              )}
            </div>
            {item.statusNote && <p className="text-xs opacity-90">{item.statusNote}</p>}
            <button
              type="button"
              onClick={() => setIsEditingStatus(true)}
              className="text-[11px] underline font-semibold hover:opacity-80 cursor-pointer"
            >
              해제 예정일 · 상태 변경 →
            </button>
          </div>
        )}

        {/* Inline Format Info Editor */}
        {isEditingInfo && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const parsedHighlights = editHighlightsText
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean);
              onUpdateItem(item.id, {
                name: editName.trim() || item.name,
                badge: editBadge.trim() || item.badge,
                desc: editDesc.trim() || item.desc,
                highlights: parsedHighlights.length > 0 ? parsedHighlights : item.highlights,
                techDetails: {
                  projection: editProjection.trim() || item.techDetails.projection,
                  sound: editSound.trim() || item.techDetails.sound,
                  aspectRatio: editAspectRatio.trim() || item.techDetails.aspectRatio,
                },
                locations: editLocations.trim() || item.locations,
              });
              setIsEditingInfo(false);
              showNotice('success', '특별관 정보가 수정되었습니다.');
            }}
            className="bg-[#F4F4F4] rounded-2xl p-5 space-y-3.5 text-xs"
          >
            <div className="flex items-center justify-between border-b border-black/10 pb-2.5">
              <span className="font-bold text-black flex items-center gap-1.5">
                <PencilLine className="w-3.5 h-3.5 text-[#1428A0]" />
                <span>특별관 정보 직접 수정</span>
              </span>
              {isEdited && onResetItem && (
                <button
                  type="button"
                  onClick={() => {
                    onResetItem(item.id);
                    setIsEditingInfo(false);
                    showNotice('success', '기본 정보로 복원되었습니다.');
                  }}
                  className="text-[11px] text-[#52525B] hover:text-rose-600 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>기본값 복원</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[#52525B] font-medium">특별관 이름</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black focus:outline-none focus:border-black"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[#52525B] font-medium">구분 문구</label>
                <input
                  type="text"
                  value={editBadge}
                  onChange={(e) => setEditBadge(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black focus:outline-none focus:border-black"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[#52525B] font-medium">포맷 핵심 개요</label>
              <textarea
                rows={2}
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black focus:outline-none focus:border-black"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[#52525B] font-medium">주요 특장점 (줄바꿈 구분)</label>
              <textarea
                rows={3}
                value={editHighlightsText}
                onChange={(e) => setEditHighlightsText(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black focus:outline-none focus:border-black"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[#52525B] font-medium">영사 시스템</label>
                <input
                  type="text"
                  value={editProjection}
                  onChange={(e) => setEditProjection(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black focus:outline-none focus:border-black"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[#52525B] font-medium">음향 시스템</label>
                <input
                  type="text"
                  value={editSound}
                  onChange={(e) => setEditSound(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black focus:outline-none focus:border-black"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[#52525B] font-medium">화면 비율</label>
                <input
                  type="text"
                  value={editAspectRatio}
                  onChange={(e) => setEditAspectRatio(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black focus:outline-none focus:border-black"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[#52525B] font-medium">대표 보유 지점</label>
              <textarea
                rows={2}
                value={editLocations}
                onChange={(e) => setEditLocations(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black focus:outline-none focus:border-black"
              />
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
                <span>저장하기</span>
              </button>
            </div>
          </form>
        )}

        {/* Photo Frame & Quick Paste Editor */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="font-mono-spec text-[11px] font-medium uppercase tracking-wider text-[#52525B]">
              상영관 실물 사진 · Ctrl+V 바로 붙여넣기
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
                  이미지 복사 후 Ctrl+V (Mac: Cmd+V) 또는 드래그해서 등록하세요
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
                  클립보드 이미지를 바로 붙여넣거나 파일/드래그로 교체할 수 있습니다.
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
              alt={item.name}
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-3 left-4 right-4 flex justify-between items-center text-[11px] font-mono-spec text-white/90">
              <span className="truncate max-w-[75%]">
                {customPhoto ? '직접 등록한 사진' : `${item.name} · ${item.techDetails.aspectRatio.split('(')[0]}`}
              </span>
              <span className="text-white/75">Ctrl+V</span>
            </div>
          </div>
        </div>

        {/* Overview & Highlights */}
        <div className="space-y-4 pt-2 border-t border-[#E5E7EB]">
          <p className="text-sm text-[#3F3F46] leading-relaxed">{item.desc}</p>

          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            {item.highlights.map((h, idx) => (
              <li key={idx} className="bg-[#F4F4F4] rounded-xl p-3.5 flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span className="text-black font-medium">{h}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Technical Spec Ledger */}
        <dl className="border-t border-[#E5E7EB] divide-y divide-[#E5E7EB] text-xs">
          <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <dt className="text-[#52525B] shrink-0">영사 시스템</dt>
            <dd className="text-black font-semibold sm:text-right">{item.techDetails.projection}</dd>
          </div>
          <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <dt className="text-[#52525B] shrink-0">음향 시스템</dt>
            <dd className="text-black font-semibold sm:text-right">{item.techDetails.sound}</dd>
          </div>
          <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <dt className="text-[#52525B] shrink-0">화면 비율</dt>
            <dd className="text-black font-mono-spec font-medium sm:text-right">{item.techDetails.aspectRatio}</dd>
          </div>
          <div className="py-3 space-y-1.5">
            <dt className="text-[#1428A0] font-semibold flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>보유 지점</span>
            </dt>
            <dd className="text-[#52525B] leading-relaxed">{item.locations}</dd>
          </div>
        </dl>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E5E7EB]">
          <a
            href={BOOKING_URLS[item.brand]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-[#52525B] hover:text-black flex items-center gap-1 transition-colors"
          >
            <span>{item.brand} 공식 홈페이지</span>
            <ExternalLink className="w-3 h-3" />
          </a>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full border border-[#D1D5DB] text-[#52525B] hover:text-black text-xs font-semibold transition-colors cursor-pointer"
            >
              닫기
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenBooking(item.brand);
              }}
              className="px-5 py-2.5 rounded-full bg-black hover:bg-zinc-800 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span>{item.brand} 예매하기</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

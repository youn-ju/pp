import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  PlusCircle,
  Search,
  CheckCircle2,
  AlertTriangle,
  CalendarClock,
  Trash2,
  Ban,
  HardHat,
  PauseCircle,
  ChevronDown,
} from 'lucide-react';
import {
  TheaterItem,
  TheaterOperationalStatus,
} from '../data/cinemaData';
import {
  formatReopenLabel,
  getTheaterStatusMeta,
} from '../utils/theaterStatus';

export type UpdateModalTab = 'manual_add' | 'edit_status';

interface CinemaUpdateModalProps {
  isOpen: boolean;
  initialTab?: UpdateModalTab;
  targetTheater?: TheaterItem | null;
  theaters: TheaterItem[];
  onClose: () => void;
  onAddTheater: (theater: TheaterItem) => void;
  onUpdateTheaterInfo: (theaterId: number, updates: Partial<TheaterItem>) => void;
  onDeleteTheater: (theaterId: number, theaterName: string) => void;
}

const REGIONS: TheaterItem['region'][] = [
  '서울',
  '경기/인천',
  '부산/경남',
  '대구/경북',
  '충청/대전',
  '호남/광주',
  '강원/제주',
];

const BRANDS: ('CGV' | '롯데시네마' | '메가박스')[] = ['CGV', '롯데시네마', '메가박스'];

const CATEGORIES: TheaterItem['category'][] = [
  '화질/스크린',
  '사운드',
  '체험/모션',
  '프리미엄',
];

const QUICK_FORMATS = [
  'IMAX Laser',
  'Dolby Cinema',
  'Dolby Vision+Atmos',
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

export const CinemaUpdateModal: React.FC<CinemaUpdateModalProps> = ({
  isOpen,
  initialTab = 'manual_add',
  targetTheater = null,
  theaters,
  onClose,
  onAddTheater,
  onUpdateTheaterInfo,
  onDeleteTheater,
}) => {
  const [activeTab, setActiveTab] = useState<UpdateModalTab>(initialTab);
  const [showExtraSpecs, setShowExtraSpecs] = useState(false);

  const [addBrand, setAddBrand] = useState<'CGV' | '롯데시네마' | '메가박스'>('CGV');
  const [addRegion, setAddRegion] = useState<TheaterItem['region']>('서울');
  const [addName, setAddName] = useState('');
  const [addFormat, setAddFormat] = useState('IMAX Laser');
  const [addCategory, setAddCategory] = useState<TheaterItem['category']>('화질/스크린');
  const [addSpec, setAddSpec] = useState('4K 레이저 영사기 + 입체 음향');
  const [addScreen, setAddScreen] = useState('대형 와이드 스크린');
  const [addScreenRatio, setAddScreenRatio] = useState('1.85:1 / 2.39:1');
  const [addSound, setAddSound] = useState('Dolby Atmos / 고출력 서라운드');
  const [addBestSeat, setAddBestSeat] = useState('G열~I열 중앙');
  const [addBestSeatDetails, setAddBestSeatDetails] = useState('');
  const [addFeatures, setAddFeatures] = useState('');
  const [addAddress, setAddAddress] = useState('');
  const [addStatus, setAddStatus] = useState<TheaterOperationalStatus>('open');
  const [addReopenDate, setAddReopenDate] = useState('');
  const [addStatusNote, setAddStatusNote] = useState('');
  const [addError, setAddError] = useState<string | null>(null);

  const [editTheaterSearch, setEditTheaterSearch] = useState('');
  const [selectedEditTheaterId, setSelectedEditTheaterId] = useState<number | null>(null);
  const [editStatus, setEditStatus] = useState<TheaterOperationalStatus>('open');
  const [editReopenDate, setEditReopenDate] = useState('');
  const [editStatusNote, setEditStatusNote] = useState('');
  const [confirmDeleteEdit, setConfirmDeleteEdit] = useState(false);

  const loadTheaterIntoStatusForm = (t: TheaterItem) => {
    setSelectedEditTheaterId(t.id);
    setEditStatus(t.status || 'open');
    setEditReopenDate(t.reopenDate || '');
    setEditStatusNote(t.statusNote || '');
    setConfirmDeleteEdit(false);
  };

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab(initialTab);
    setAddError(null);
    setConfirmDeleteEdit(false);

    if (targetTheater) {
      loadTheaterIntoStatusForm(targetTheater);
    } else if (theaters.length > 0) {
      const existing = theaters.find((t) => t.id === selectedEditTheaterId) || theaters[0];
      loadTheaterIntoStatusForm(existing);
    }
  }, [isOpen, initialTab, targetTheater]);

  const selectedEditTheater = useMemo(
    () => theaters.find((t) => t.id === selectedEditTheaterId) || null,
    [theaters, selectedEditTheaterId]
  );

  const filteredEditCandidates = useMemo(() => {
    const q = editTheaterSearch.trim().toLowerCase();
    if (!q) return theaters.slice(0, 40);
    return theaters
      .filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.brand.toLowerCase().includes(q) ||
          t.region.toLowerCase().includes(q) ||
          t.format.toLowerCase().includes(q)
      )
      .slice(0, 40);
  }, [theaters, editTheaterSearch]);

  if (!isOpen) return null;

  const handleManualAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addName.trim()) {
      setAddError('영화관 지점명을 입력해 주세요. (예: CGV 청담씨네시티)');
      return;
    }

    const parsedFormats = addFormat
      .split(/[/,]/)
      .map((s) => s.trim())
      .filter(Boolean);
    const formatsList = parsedFormats.length > 0 ? parsedFormats : ['일반관'];
    const featuresList = addFeatures
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const newTheater: TheaterItem = {
      id: Date.now(),
      brand: addBrand,
      region: addRegion,
      name: addName.trim(),
      format: formatsList.join(' / '),
      formats: formatsList,
      category: addCategory,
      categories: [addCategory],
      spec: addSpec.trim() || '직접 등록 상영관 스펙',
      screen: addScreen.trim() || '대형 와이드 스크린',
      screenRatio: addScreenRatio.trim() || '1.85:1 / 2.39:1',
      sound: addSound.trim() || '서라운드 입체 음향',
      bestSeat: addBestSeat.trim() || '중앙 좌석 추천',
      bestSeatDetails:
        addBestSeatDetails.trim() || `${addName.trim()} 직접 등록 특별관/상영관입니다.`,
      rating: 4.5,
      reviewCount: 0,
      address: addAddress.trim(),
      features: featuresList.length > 0 ? featuresList : ['직접 등록 지점', ...formatsList.slice(0, 3)],
      searchKeywords: [addName.trim(), addBrand, addRegion, ...formatsList],
      status: addStatus,
      reopenDate:
        addStatus === 'construction' || addStatus === 'temp_closed'
          ? addReopenDate.trim() || '미정'
          : '',
      statusNote: addStatusNote.trim(),
      isCustom: true,
    };

    onAddTheater(newTheater);
    setAddName('');
    setAddAddress('');
    setAddBestSeatDetails('');
    setAddFeatures('');
    setAddReopenDate('');
    setAddStatusNote('');
    setAddStatus('open');
    onClose();
  };

  const handleSaveStatusUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEditTheater) return;

    onUpdateTheaterInfo(selectedEditTheater.id, {
      status: editStatus,
      reopenDate:
        editStatus === 'construction' || editStatus === 'temp_closed'
          ? editReopenDate.trim() || '미정'
          : '',
      statusNote: editStatusNote.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-white border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 text-[#111827] max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#E5E7EB] pb-4">
          <div className="space-y-1">
            <p className="font-mono-spec text-[11px] font-medium uppercase tracking-widest text-[#1428A0]">
              Venue Management
            </p>
            <h3 className="text-xl font-bold text-black">영화관 추가 · 삭제 · 공사중 관리</h3>
            <p className="text-xs text-[#52525B]">
              새 지점을 추가하거나 기존 지점을 삭제하고, 공사중·휴관 및 해제 예정일을 입력합니다.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-[#E5E7EB] hover:border-black text-[#52525B] hover:text-black flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Clean Underline Mode Tabs */}
        <div className="flex items-center gap-6 border-b border-[#E5E7EB]">
          <button
            type="button"
            onClick={() => setActiveTab('manual_add')}
            className={`relative pb-3 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'manual_add'
                ? 'text-black font-bold'
                : 'text-[#52525B] hover:text-black'
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>새 영화관 추가</span>
            {activeTab === 'manual_add' && (
              <span className="absolute inset-x-0 bottom-0 h-[2px] bg-black" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('edit_status')}
            className={`relative pb-3 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'edit_status'
                ? 'text-[#1428A0] font-bold'
                : 'text-[#52525B] hover:text-black'
            }`}
          >
            <HardHat className="w-3.5 h-3.5" />
            <span>공사중 · 휴관 · 삭제 관리</span>
            {activeTab === 'edit_status' && (
              <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#1428A0]" />
            )}
          </button>
        </div>

        {/* TAB 1: MANUAL ADD NEW THEATER */}
        {activeTab === 'manual_add' && (
          <form onSubmit={handleManualAddSubmit} className="space-y-4 text-xs">
            {addError && (
              <div className="bg-rose-50 border border-rose-200 rounded-xl text-rose-800 px-3.5 py-2.5 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{addError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[#52525B] font-semibold block">영화사 *</label>
                <select
                  value={addBrand}
                  onChange={(e) => setAddBrand(e.target.value as typeof addBrand)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F4F4F4] border border-transparent focus:border-[#D1D5DB] focus:bg-white text-black focus:outline-none"
                >
                  {BRANDS.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[#52525B] font-semibold block">권역 *</label>
                <select
                  value={addRegion}
                  onChange={(e) => setAddRegion(e.target.value as TheaterItem['region'])}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F4F4F4] border border-transparent focus:border-[#D1D5DB] focus:bg-white text-black focus:outline-none"
                >
                  {REGIONS.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[#52525B] font-semibold block">카테고리</label>
                <select
                  value={addCategory}
                  onChange={(e) => setAddCategory(e.target.value as TheaterItem['category'])}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F4F4F4] border border-transparent focus:border-[#D1D5DB] focus:bg-white text-black focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[#52525B] font-semibold block">영화관 지점명 *</label>
                <input
                  type="text"
                  value={addName}
                  onChange={(e) => setAddName(e.target.value)}
                  placeholder="예: CGV 강남 / 메가박스 구의"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F4F4] border border-transparent focus:border-[#D1D5DB] focus:bg-white text-black placeholder-zinc-400 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[#52525B] font-semibold block">보유 포맷 (쉼표나 / 로 구분)</label>
                <input
                  type="text"
                  value={addFormat}
                  onChange={(e) => setAddFormat(e.target.value)}
                  placeholder="예: Dolby Cinema / 일반관"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F4F4] border border-transparent focus:border-[#D1D5DB] focus:bg-white text-black placeholder-zinc-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-[#52525B] font-medium mr-1">포맷 추가:</span>
              {QUICK_FORMATS.map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setAddFormat((prev) => appendFormatToken(prev, fmt))}
                  className="px-2.5 py-1 rounded-full bg-[#F4F4F4] hover:bg-[#EAECEF] border border-[#E5E7EB] text-[11px] text-black cursor-pointer"
                >
                  + {fmt}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[#52525B] font-semibold block">추천 명당 좌석</label>
                <input
                  type="text"
                  value={addBestSeat}
                  onChange={(e) => setAddBestSeat(e.target.value)}
                  placeholder="예: G열~I열 정중앙"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F4F4] border border-transparent focus:border-[#D1D5DB] focus:bg-white text-black placeholder-zinc-400 focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[#52525B] font-semibold block">주소 (선택)</label>
                <input
                  type="text"
                  value={addAddress}
                  onChange={(e) => setAddAddress(e.target.value)}
                  placeholder="예: 서울특별시 광진구 아차산로..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F4F4] border border-transparent focus:border-[#D1D5DB] focus:bg-white text-black placeholder-zinc-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Progressive Disclosure for Additional Hardware Specs */}
            <div className="border-t border-[#E5E7EB] pt-3">
              <button
                type="button"
                onClick={() => setShowExtraSpecs((prev) => !prev)}
                className="flex items-center gap-1.5 text-xs font-medium text-[#52525B] hover:text-black cursor-pointer"
              >
                <span>스크린 · 음향 · 좌석 상세 제원 {showExtraSpecs ? '접기' : '선택 입력'}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${showExtraSpecs ? 'rotate-180' : ''}`}
                />
              </button>

              {showExtraSpecs && (
                <div className="mt-3 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[#52525B] font-medium block">명당 좌석 상세 팁</label>
                      <input
                        type="text"
                        value={addBestSeatDetails}
                        onChange={(e) => setAddBestSeatDetails(e.target.value)}
                        placeholder="예: H열 10~14번이 눈높이와 스크린이 딱 맞습니다."
                        className="w-full px-3 py-2 rounded-xl bg-[#F4F4F4] border border-transparent focus:border-[#D1D5DB] focus:bg-white text-black placeholder-zinc-400"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[#52525B] font-medium block">핵심 포인트 (쉼표 구분)</label>
                      <input
                        type="text"
                        value={addFeatures}
                        onChange={(e) => setAddFeatures(e.target.value)}
                        placeholder="예: 4K 레이저, 리클라이너"
                        className="w-full px-3 py-2 rounded-xl bg-[#F4F4F4] border border-transparent focus:border-[#D1D5DB] focus:bg-white text-black placeholder-zinc-400"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-[#52525B] font-medium block">영사·음향 요약</label>
                      <input
                        type="text"
                        value={addSpec}
                        onChange={(e) => setAddSpec(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#F4F4F4] border border-transparent focus:border-[#D1D5DB] focus:bg-white text-black"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[#52525B] font-medium block">스크린 규격</label>
                      <input
                        type="text"
                        value={addScreen}
                        onChange={(e) => setAddScreen(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#F4F4F4] border border-transparent focus:border-[#D1D5DB] focus:bg-white text-black"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[#52525B] font-medium block">화면비</label>
                      <input
                        type="text"
                        value={addScreenRatio}
                        onChange={(e) => setAddScreenRatio(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#F4F4F4] border border-transparent focus:border-[#D1D5DB] focus:bg-white text-black"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[#52525B] font-medium block">사운드 시스템</label>
                    <input
                      type="text"
                      value={addSound}
                      onChange={(e) => setAddSound(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#F4F4F4] border border-transparent focus:border-[#D1D5DB] focus:bg-white text-black"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Operational Status + Reopen Date */}
            <div className="bg-[#F4F4F4] rounded-2xl p-4 space-y-3">
              <p className="font-bold text-black flex items-center gap-1.5">
                <CalendarClock className="w-4 h-4 text-[#1428A0]" />
                <span>현재 운영 상태 및 공사·휴관 해제 예정일</span>
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'open', label: '정상 운영' },
                  { id: 'construction', label: '공사중 · 리뉴얼' },
                  { id: 'temp_closed', label: '임시 휴관' },
                  { id: 'closed', label: '운영 종료' },
                ].map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setAddStatus(st.id as TheaterOperationalStatus)}
                    className={`py-2 px-2.5 rounded-xl font-semibold border transition-colors cursor-pointer ${
                      addStatus === st.id
                        ? 'bg-black border-black text-white'
                        : 'bg-white border-[#E5E7EB] text-[#52525B] hover:text-black'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {(addStatus === 'construction' || addStatus === 'temp_closed') && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1">
                    <label className="font-semibold text-black block">
                      언제 풀리는지 (관람 가능 예정일)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="date"
                        value={/^\d{4}-\d{2}-\d{2}$/.test(addReopenDate) ? addReopenDate : ''}
                        onChange={(e) => setAddReopenDate(e.target.value)}
                        className="px-2.5 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black"
                      />
                      <input
                        type="text"
                        value={addReopenDate}
                        onChange={(e) => setAddReopenDate(e.target.value)}
                        placeholder="예: 2026-11-20 또는 12월 말"
                        className="flex-grow px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black placeholder-zinc-400"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-black font-semibold block">공사·휴관 사유 메모</label>
                    <input
                      type="text"
                      value={addStatusNote}
                      onChange={(e) => setAddStatusNote(e.target.value)}
                      placeholder="예: 레이저 영사기 교체 리뉴얼"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] text-black placeholder-zinc-400"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-full border border-[#D1D5DB] text-[#52525B] hover:text-black font-medium cursor-pointer"
              >
                취소
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-black hover:bg-zinc-800 text-white font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>영화관 추가하기</span>
              </button>
            </div>
          </form>
        )}

        {/* TAB 2: CONSTRUCTION STATUS / REOPEN DATE / DELETE */}
        {activeTab === 'edit_status' && (
          <form onSubmit={handleSaveStatusUpdate} className="space-y-4 text-xs">
            <div className="bg-[#F4F4F4] rounded-2xl p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="font-bold text-black">관리할 영화관 선택</span>
                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-zinc-400" />
                  <input
                    type="text"
                    value={editTheaterSearch}
                    onChange={(e) => setEditTheaterSearch(e.target.value)}
                    placeholder="지점명 검색 (예: 용산, 수지, 센텀)"
                    className="w-full pl-8 pr-3 py-2 rounded-full bg-white border border-[#E5E7EB] text-xs text-black placeholder-zinc-400 focus:outline-none focus:border-black"
                  />
                </div>
              </div>

              <div className="max-h-44 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 pr-1">
                {filteredEditCandidates.map((t) => {
                  const isPicked = t.id === selectedEditTheaterId;
                  const meta = getTheaterStatusMeta(t.status);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => loadTheaterIntoStatusForm(t)}
                      className={`text-left px-3.5 py-2.5 rounded-xl border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        isPicked
                          ? 'bg-black border-black text-white'
                          : 'bg-white border-[#E5E7EB] text-black hover:border-black'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{t.name}</p>
                        <p className={`text-[10px] truncate ${isPicked ? 'text-zinc-300' : 'text-[#52525B]'}`}>
                          {t.region} · {t.format}
                        </p>
                      </div>
                      {meta.isUnavailable && (
                        <span className={`text-[10px] shrink-0 font-mono-spec font-semibold ${isPicked ? 'text-amber-300' : 'text-amber-700'}`}>
                          {meta.shortLabel}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedEditTheater && (
              <div className="bg-[#F4F4F4] rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 pb-3">
                  <div>
                    <span className="text-[11px] font-mono-spec text-[#52525B] block">선택된 지점</span>
                    <h4 className="text-base font-bold text-black">
                      {selectedEditTheater.name}
                    </h4>
                  </div>

                  {!confirmDeleteEdit ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteEdit(true)}
                      className="px-4 py-2 rounded-full border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>이 영화관 삭제</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteTheater(selectedEditTheater.id, selectedEditTheater.name);
                          setConfirmDeleteEdit(false);
                          onClose();
                        }}
                        className="px-3.5 py-1.5 rounded-full bg-rose-600 text-white font-semibold cursor-pointer"
                      >
                        삭제 확인
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteEdit(false)}
                        className="px-3 py-1.5 rounded-full border border-[#D1D5DB] bg-white text-[#52525B] cursor-pointer"
                      >
                        취소
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-black font-semibold block">현재 관람 가능 상태</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: 'open', label: '정상 운영', icon: CheckCircle2 },
                      { id: 'construction', label: '공사중 · 리뉴얼', icon: HardHat },
                      { id: 'temp_closed', label: '임시 휴관', icon: PauseCircle },
                      { id: 'closed', label: '운영 종료', icon: Ban },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      const isActive = editStatus === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setEditStatus(opt.id as TheaterOperationalStatus)}
                          className={`p-2.5 rounded-xl border font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                            isActive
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
                </div>

                {(editStatus === 'construction' || editStatus === 'temp_closed') && (
                  <div className="bg-white border border-amber-200 rounded-2xl p-4 space-y-3">
                    <div className="space-y-1">
                      <label className="font-bold text-black flex items-center gap-1.5">
                        <CalendarClock className="w-4 h-4 text-amber-600" />
                        <span>언제 풀리는지 (관람 재개 예정일 입력)</span>
                      </label>
                      <p className="text-[11px] text-[#52525B]">
                        날짜를 선택하거나 “2026년 12월 말”, “미정” 등 텍스트로 입력할 수 있습니다.
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="date"
                        value={/^\d{4}-\d{2}-\d{2}$/.test(editReopenDate) ? editReopenDate : ''}
                        onChange={(e) => setEditReopenDate(e.target.value)}
                        className="px-3 py-2 rounded-xl bg-[#F4F4F4] border border-transparent text-black"
                      />
                      <input
                        type="text"
                        value={editReopenDate}
                        onChange={(e) => setEditReopenDate(e.target.value)}
                        placeholder="예: 2026-10-15 또는 2026년 하반기 예정"
                        className="flex-grow px-3 py-2 rounded-xl bg-[#F4F4F4] border border-transparent text-black placeholder-zinc-400"
                      />
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {['미정', '이번 주말 재개 예정', '다음 달 재개 예정', '2026년 하반기 예정'].map(
                        (preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setEditReopenDate(preset)}
                            className="px-2.5 py-1 rounded-full bg-[#F4F4F4] hover:bg-[#EAECEF] border border-[#E5E7EB] text-[11px] text-black cursor-pointer"
                          >
                            {preset}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-black font-semibold block">상태 상세 메모 (선택)</label>
                  <input
                    type="text"
                    value={editStatusNote}
                    onChange={(e) => setEditStatusNote(e.target.value)}
                    placeholder="예: IMAX 리뉴얼 공사로 인해 임시 휴관 중 (10월 재오픈 예정)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E7EB] text-black placeholder-zinc-400"
                  />
                </div>

                {editStatus !== 'open' && (
                  <div className="text-[11px] text-amber-800 bg-amber-50 rounded-xl px-3.5 py-2.5 border border-amber-200">
                    미리보기: <strong>{getTheaterStatusMeta(editStatus).shortLabel}</strong>
                    {(editStatus === 'construction' || editStatus === 'temp_closed') &&
                      ` · ${formatReopenLabel(editReopenDate)}`}
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 rounded-full border border-[#D1D5DB] bg-white text-[#52525B] hover:text-black font-medium cursor-pointer"
                  >
                    취소
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-black hover:bg-zinc-800 text-white font-semibold cursor-pointer"
                  >
                    저장하기
                  </button>
                </div>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
};

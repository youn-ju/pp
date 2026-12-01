import React from 'react';
import { X, ExternalLink, Clock } from 'lucide-react';
import { BOOKING_URLS } from '../data/cinemaData';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetBrand?: 'CGV' | '롯데시네마' | '메가박스' | null;
  targetTheaterName?: string;
  targetFormat?: string;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  targetBrand,
  targetTheaterName,
  targetFormat,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-white border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 text-[#111827]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#E5E7EB] pb-4">
          <div className="space-y-1">
            <p className="font-mono-spec text-[11px] font-medium uppercase tracking-widest text-[#1428A0]">
              Official Ticketing
            </p>
            <h3 className="text-lg font-bold text-black">
              {targetBrand ? `${targetBrand} 공식 예매처 연결` : '영화사 공식 예매 센터'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-[#E5E7EB] hover:border-black text-[#52525B] hover:text-black flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Selected target info if present */}
        {targetTheaterName && (
          <div className="bg-[#F4F4F4] rounded-2xl p-4 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono-spec text-[#52525B]">
              <span>선택한 상영관</span>
              {targetFormat && <span className="text-[#1428A0] font-semibold">{targetFormat}</span>}
            </div>
            <p className="text-base font-bold text-black">{targetTheaterName}</p>
          </div>
        )}

        {/* Action Links */}
        <div className="border-t border-b border-[#E5E7EB] divide-y divide-[#E5E7EB]">
          {(!targetBrand || targetBrand === 'CGV') && (
            <a
              href={BOOKING_URLS.CGV}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between py-4 px-2 hover:bg-[#F7F7F7] transition-colors group"
            >
              <div className="space-y-0.5">
                <span className="font-mono-spec text-[11px] font-semibold text-red-600 block">CGV</span>
                <span className="text-sm font-semibold text-black">CGV 공식 예매 바로가기</span>
              </div>
              <ExternalLink className="w-4 h-4 text-zinc-400 group-hover:text-black transition-colors" />
            </a>
          )}

          {(!targetBrand || targetBrand === '메가박스') && (
            <a
              href={BOOKING_URLS.메가박스}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between py-4 px-2 hover:bg-[#F7F7F7] transition-colors group"
            >
              <div className="space-y-0.5">
                <span className="font-mono-spec text-[11px] font-semibold text-purple-700 block">MEGABOX</span>
                <span className="text-sm font-semibold text-black">메가박스 공식 예매 바로가기</span>
              </div>
              <ExternalLink className="w-4 h-4 text-zinc-400 group-hover:text-black transition-colors" />
            </a>
          )}

          {(!targetBrand || targetBrand === '롯데시네마') && (
            <a
              href={BOOKING_URLS.롯데시네마}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between py-4 px-2 hover:bg-[#F7F7F7] transition-colors group"
            >
              <div className="space-y-0.5">
                <span className="font-mono-spec text-[11px] font-semibold text-[#1428A0] block">LOTTE CINEMA</span>
                <span className="text-sm font-semibold text-black">롯데시네마 공식 예매 바로가기</span>
              </div>
              <ExternalLink className="w-4 h-4 text-zinc-400 group-hover:text-black transition-colors" />
            </a>
          )}
        </div>

        {/* Reservation Tips */}
        <div className="bg-[#F4F4F4] rounded-2xl p-4 space-y-2 text-xs text-[#52525B]">
          <span className="font-mono-spec text-[11px] font-semibold text-[#1428A0] block">예매 · 취소표 팁</span>
          <ul className="space-y-1.5">
            <li className="flex items-start gap-2">
              <Clock className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
              <span>수요일 오후 ~ 금요일 오전 사이 다음 주차 상영표가 집중 오픈됩니다.</span>
            </li>
            <li className="flex items-start gap-2">
              <Clock className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
              <span>상영 시작 2시간 ~ 30분 전 수수료 기준 시점에 취소표가 다수 발생합니다.</span>
            </li>
          </ul>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-full border border-[#D1D5DB] hover:border-black text-black text-xs font-semibold transition-colors cursor-pointer"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};

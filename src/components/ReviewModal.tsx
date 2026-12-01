import React, { useState } from 'react';
import { X } from 'lucide-react';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (review: {
    theater: string;
    format: string;
    tip: string;
    content: string;
    rating: number;
    soundScore: number;
    screenScore: number;
  }) => void;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [theater, setTheater] = useState('');
  const [format, setFormat] = useState('IMAX');
  const [tip, setTip] = useState('');
  const [content, setContent] = useState('');
  const [rating, setRating] = useState(5.0);
  const [soundScore, setSoundScore] = useState(5.0);
  const [screenScore, setScreenScore] = useState(5.0);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!theater.trim() || !tip.trim() || !content.trim()) return;

    onSubmit({
      theater: theater.trim(),
      format,
      tip: tip.trim(),
      content: content.trim(),
      rating,
      soundScore,
      screenScore,
    });

    setTheater('');
    setTip('');
    setContent('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-white border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5 text-[#111827] max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-[#E5E7EB] pb-4">
          <div className="space-y-1">
            <p className="font-mono-spec text-[11px] font-medium uppercase tracking-widest text-[#1428A0]">
              New Field Note
            </p>
            <h3 className="text-lg font-bold text-black">관람 기록 &amp; 명당 팁 작성</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-[#E5E7EB] hover:border-black text-[#52525B] hover:text-black flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="space-y-1.5">
            <label className="block text-black font-semibold">상영관 · 지점명 *</label>
            <input
              type="text"
              required
              value={theater}
              onChange={(e) => setTheater(e.target.value)}
              placeholder="예: CGV 용산아이파크몰 IMAX"
              className="w-full bg-[#F4F4F4] border border-transparent focus:border-[#D1D5DB] focus:bg-white rounded-xl px-3.5 py-2.5 text-sm text-black focus:outline-none placeholder-zinc-400 transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-black font-semibold">포맷 선택 *</label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="w-full bg-[#F4F4F4] border border-transparent focus:border-[#D1D5DB] focus:bg-white rounded-xl px-3 py-2.5 text-sm text-black focus:outline-none"
              >
                <option value="IMAX">IMAX / IMAX Laser</option>
                <option value="돌비시네마">돌비시네마 (Dolby Cinema)</option>
                <option value="수퍼플렉스">수퍼플렉스 (SUPER PLEX)</option>
                <option value="4DX">4DX / SUPER MX4D</option>
                <option value="ScreenX">ScreenX</option>
                <option value="샤롯데/부티크">샤롯데 / 부티크 스위트</option>
                <option value="돌비애트모스">돌비 애트모스</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-black font-semibold">추천 명당 좌석 *</label>
              <input
                type="text"
                required
                value={tip}
                onChange={(e) => setTip(e.target.value)}
                placeholder="예: H열 15~18번 정중앙"
                className="w-full bg-[#F4F4F4] border border-transparent focus:border-[#D1D5DB] focus:bg-white rounded-xl px-3.5 py-2.5 text-sm text-black focus:outline-none placeholder-zinc-400 transition-colors"
              />
            </div>
          </div>

          <div className="bg-[#F4F4F4] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-black font-semibold">
                종합 평점 <span className="font-mono-spec text-[#1428A0] ml-1">{rating.toFixed(1)}</span>
              </span>
              <input
                type="range"
                min="1.0"
                max="5.0"
                step="0.1"
                value={rating}
                onChange={(e) => setRating(parseFloat(e.target.value))}
                className="w-36 accent-black cursor-pointer"
              />
            </div>
            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-black/10">
              <div className="space-y-1">
                <span className="text-[11px] text-[#52525B] font-mono-spec">
                  사운드 {soundScore.toFixed(1)}
                </span>
                <input
                  type="range"
                  min="1.0"
                  max="5.0"
                  step="0.1"
                  value={soundScore}
                  onChange={(e) => setSoundScore(parseFloat(e.target.value))}
                  className="w-full accent-[#1428A0] cursor-pointer"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[11px] text-[#52525B] font-mono-spec">
                  화면 {screenScore.toFixed(1)}
                </span>
                <input
                  type="range"
                  min="1.0"
                  max="5.0"
                  step="0.1"
                  value={screenScore}
                  onChange={(e) => setScreenScore(parseFloat(e.target.value))}
                  className="w-full accent-black cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-black font-semibold">상세 관람 메모 *</label>
            <textarea
              required
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="단차, 시선 높이, 음압, 마스킹 등 실제 관람 경험을 기록해 주세요."
              className="w-full bg-[#F4F4F4] border border-transparent focus:border-[#D1D5DB] focus:bg-white rounded-xl px-3.5 py-2.5 text-sm text-black focus:outline-none placeholder-zinc-400 resize-none transition-colors"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E7EB]">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full border border-[#D1D5DB] text-[#52525B] hover:text-black font-medium transition-colors cursor-pointer"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-black hover:bg-zinc-800 text-white font-semibold transition-colors cursor-pointer"
            >
              등록하기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

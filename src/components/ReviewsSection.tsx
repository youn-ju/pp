import React, { useState } from 'react';
import {
  PenSquare,
  Search,
  ThumbsUp,
  ArrowUpDown,
  Trash2,
  X,
} from 'lucide-react';
import { ReviewItem } from '../data/cinemaData';
import { CinemaMascot } from './CinemaMascot';

interface ReviewsSectionProps {
  reviews: ReviewItem[];
  onLikeReview: (id: number) => void;
  onDeleteReview: (id: number) => void;
  onOpenWriteModal: () => void;
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({
  reviews,
  onLikeReview,
  onDeleteReview,
  onOpenWriteModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFormat, setSelectedFormat] = useState('all');
  const [sortBy, setSortBy] = useState<'likes' | 'latest' | 'rating'>('likes');
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const filteredReviews = reviews
    .filter((r) => {
      const query = searchQuery.toLowerCase().trim();
      const matchSearch =
        !query ||
        r.theater.toLowerCase().includes(query) ||
        r.content.toLowerCase().includes(query) ||
        r.tip.toLowerCase().includes(query) ||
        r.author.toLowerCase().includes(query);

      const matchFormat =
        selectedFormat === 'all' ||
        r.format.replace(/\s+/g, '').includes(selectedFormat.replace(/\s+/g, ''));

      return matchSearch && matchFormat;
    })
    .sort((a, b) => {
      if (sortBy === 'likes') return b.likes - a.likes;
      if (sortBy === 'rating') return b.rating - a.rating;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

  return (
    <div className="space-y-8">
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E5E7EB] pb-8">
        <div className="space-y-2">
          <p className="font-mono-spec text-[11px] font-medium tracking-[0.14em] uppercase text-[#1428A0]">
            Field Notes · {reviews.length} Entries
          </p>
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-black">
            특별관 관람 기록 &amp; 명당 팁
          </h2>
          <p className="text-xs sm:text-sm text-[#52525B] max-w-xl">
            단차, 눈높이, 사운드 체감, 실제 추천 좌석 기록을 남기고 찾아볼 수 있습니다.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenWriteModal}
          className="px-5 py-2.5 rounded-full bg-black hover:bg-zinc-800 text-white text-xs font-semibold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <PenSquare className="w-3.5 h-3.5" />
          <span>관람 기록 작성</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-grow max-w-md">
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="지점명, 좌석 번호, 키워드 검색"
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

        <div className="flex items-center gap-2.5 shrink-0">
          <select
            value={selectedFormat}
            onChange={(e) => setSelectedFormat(e.target.value)}
            className="rounded-full bg-white border border-[#E5E7EB] px-4 py-2 text-xs font-medium text-black focus:outline-none focus:border-black cursor-pointer"
          >
            <option value="all">모든 포맷</option>
            <option value="IMAX">IMAX</option>
            <option value="돌비시네마">돌비시네마</option>
            <option value="수퍼플렉스">수퍼플렉스</option>
            <option value="4DX">4DX / MX4D</option>
            <option value="ScreenX">ScreenX</option>
            <option value="돌비애트모스">돌비 애트모스</option>
          </select>

          <div className="flex items-center rounded-full border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-medium text-black">
            <ArrowUpDown className="w-3 h-3 text-zinc-400 mr-1.5" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'likes' | 'latest' | 'rating')}
              className="bg-transparent text-black focus:outline-none cursor-pointer"
            >
              <option value="likes">추천순</option>
              <option value="latest">최신순</option>
              <option value="rating">평점순</option>
            </select>
          </div>
        </div>
      </div>

      {/* Empty State or Modular Cards Grid */}
      {filteredReviews.length === 0 ? (
        <div className="bg-gradient-to-br from-[#F7F8FA] via-[#F4F5F8] to-[#ECF0F9] border border-[#E2E6EF] rounded-3xl py-14 px-6 text-center space-y-4">
          <CinemaMascot pose="review" className="w-24 h-24 mx-auto" />
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-black">
              {reviews.length === 0 ? '아직 등록된 관람 기록이 없습니다.' : '조건과 일치하는 기록이 없습니다.'}
            </h3>
            <p className="text-xs text-[#52525B] max-w-md mx-auto">
              직접 관람한 상영관의 시야각, 사운드, 추천 좌석 정보를 첫 번째로 기록해 보세요.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenWriteModal}
            className="px-6 py-2.5 rounded-full bg-black hover:bg-[#1428A0] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            첫 관람 기록 작성하기
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredReviews.map((r) => (
            <div
              key={r.id}
              className="bg-[#F8F9FB] hover:bg-white border border-[#E5E7EB] hover:border-black/25 hover:shadow-md rounded-2xl p-6 flex flex-col justify-between gap-5 transition-all duration-200"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono-spec text-[#52525B]">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-black">{r.format}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#1428A0]">★ {r.rating.toFixed(1)}</span>
                  </div>
                  <span>{r.date}</span>
                </div>

                <h4 className="text-lg font-bold text-black tracking-tight">{r.theater}</h4>

                <dl className="pt-3 border-t border-black/10 space-y-1.5 text-xs">
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-[#52525B] shrink-0">추천 명당</dt>
                    <dd className="text-black font-semibold text-right">{r.tip}</dd>
                  </div>
                  {(r.soundScore || r.screenScore) && (
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-[#52525B] shrink-0">세부 평가</dt>
                      <dd className="font-mono-spec text-[#52525B] text-right">
                        {r.soundScore ? `사운드 ${r.soundScore.toFixed(1)}` : ''}
                        {r.soundScore && r.screenScore ? ' · ' : ''}
                        {r.screenScore ? `화면 ${r.screenScore.toFixed(1)}` : ''}
                      </dd>
                    </div>
                  )}
                </dl>

                <p className="text-xs sm:text-sm text-[#3F3F46] leading-relaxed pt-1">{r.content}</p>
              </div>

              <div className="pt-4 border-t border-black/10 flex items-center justify-between gap-2 text-xs text-[#52525B]">
                <div className="flex items-center gap-2.5">
                  <span className="font-medium text-black">{r.author}</span>
                  <span aria-hidden="true">·</span>
                  {deleteConfirmId === r.id ? (
                    <span className="flex items-center gap-1.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteReview(r.id);
                          setDeleteConfirmId(null);
                        }}
                        className="text-rose-600 font-semibold cursor-pointer"
                      >
                        삭제 확인
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(null)}
                        className="text-[#52525B] cursor-pointer"
                      >
                        취소
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(r.id)}
                      className="text-[#52525B] hover:text-rose-600 inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>삭제</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onLikeReview(r.id)}
                  className="px-3.5 py-1.5 rounded-full bg-white hover:bg-black border border-[#E5E7EB] hover:border-black text-black hover:text-white transition-colors inline-flex items-center gap-1.5 font-mono-spec font-medium cursor-pointer"
                >
                  <ThumbsUp className="w-3 h-3" />
                  <span>추천 {r.likes}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

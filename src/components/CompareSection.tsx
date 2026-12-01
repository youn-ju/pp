import React, { useState } from 'react';
import {
  Check,
  AlertTriangle,
  ExternalLink,
  ArrowRight,
  RotateCcw,
  ChevronDown,
  SlidersHorizontal,
} from 'lucide-react';
import { compareData } from '../data/cinemaData';

interface CompareSectionProps {
  onOpenBookingModal: (brand?: 'CGV' | '롯데시네마' | '메가박스') => void;
}

export const CompareSection: React.FC<CompareSectionProps> = ({
  onOpenBookingModal,
}) => {
  const [selectedGenreId, setSelectedGenreId] = useState<string>('sci-fi');
  const [selectedRegion, setSelectedRegion] = useState<string>('전국');
  const [expandedCardIdx, setExpandedCardIdx] = useState<Record<number, boolean>>({});
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<{ priority?: string; companion?: string }>({});
  const [quizResult, setQuizResult] = useState<string | null>(null);

  const currentCategory = compareData.find((c) => c.id === selectedGenreId) || compareData[0];

  const getRegionRecommendationText = (region: string) => {
    switch (region) {
      case '서울':
        return '용산아이파크몰 IMAX (용아맥) · 메가박스 코엑스 (코돌비) · 영등포 ScreenX · 롯데 월드타워 수퍼플렉스';
      case '경기/인천':
        return '남양주현대아울렛 돌비 (남돌비) · 수원스타필드 돌비 · 수원 IMAX · 동탄 수퍼플렉스';
      case '지방':
        return '부산 센텀시티 IMAX · 대전신세계 돌비시네마 · 대구신세계 돌비시네마 · 광주터미널 IMAX';
      default:
        return 'CGV 용산아이파크몰 IMAX · 메가박스 남양주현대아울렛 (남돌비) · 롯데시네마 월드타워 수퍼플렉스';
    }
  };

  const runQuizEvaluation = (ans: { priority?: string; companion?: string }) => {
    if (ans.priority === 'screen') {
      setQuizResult('IMAX Laser 추천 — 초대형 커브드 스크린과 확장 화면비가 시각적 몰입을 극대화합니다.');
    } else if (ans.priority === 'sound') {
      setQuizResult('Dolby Cinema 추천 — 순수 블랙 명암비와 Dolby Atmos 입체음향의 밸런스가 가장 뛰어납니다.');
    } else if (ans.priority === 'motion') {
      setQuizResult('4DX / ULTRA 4DX 추천 — 정교한 모션체어와 환경 효과로 체감형 관람이 가능합니다.');
    } else {
      setQuizResult('샤롯데 · 부티크 스위트 추천 — 전동 리클라이너와 독립적인 라운지 환경으로 편안하게 관람할 수 있습니다.');
    }
  };

  const toggleCardDetail = (idx: number) => {
    setExpandedCardIdx((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E5E7EB] pb-8">
        <div className="space-y-2">
          <p className="font-mono-spec text-[11px] font-medium tracking-[0.14em] uppercase text-[#1428A0]">
            Comparison · Genre &amp; Format Matrix
          </p>
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-black text-balance">
            장르별 최적 포맷 비교
          </h2>
          <p className="text-xs sm:text-sm text-[#52525B] max-w-xl">
            관람할 영화 장르와 권역을 고르면 추천 포맷의 강점과 고려 사항, 대표 거점을 비교합니다.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setQuizOpen((prev) => !prev);
            setQuizStep(0);
            setQuizResult(null);
          }}
          className="px-5 py-2.5 rounded-full bg-black hover:bg-zinc-800 text-xs font-semibold text-white transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>{quizOpen ? '맞춤 진단 닫기' : '3초 맞춤 포맷 진단'}</span>
        </button>
      </div>

      {/* Collapsible 3-Second Format Matcher */}
      {quizOpen && (
        <div className="bg-[#F4F4F4] rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between border-b border-black/10 pb-3">
            <span className="text-sm font-bold text-black">
              맞춤 특별관 진단
            </span>
            <button
              type="button"
              onClick={() => setQuizOpen(false)}
              className="text-xs text-[#52525B] hover:text-black font-medium cursor-pointer"
            >
              닫기
            </button>
          </div>

          {!quizResult ? (
            <div className="space-y-4">
              {quizStep === 0 && (
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-black">
                    01. 관람 시 가장 우선하는 요소는 무엇인가요?
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {[
                      { id: 'screen', title: '압도적인 대화면 스케일', desc: '시야를 가득 채우는 스크린 비율' },
                      { id: 'sound', title: '입체음향 & 명암비', desc: '정확한 공간음향과 깊은 블랙 표현' },
                      { id: 'motion', title: '오감 모션 체감', desc: '움직임·바람·특수효과 체험' },
                      { id: 'comfort', title: '좌석 안락함 & 프라이빗', desc: '리클라이너 소파와 여유로운 공간' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setQuizAnswers({ ...quizAnswers, priority: opt.id });
                          setQuizStep(1);
                        }}
                        className="p-4 rounded-xl bg-white hover:bg-[#EAECEF] border border-[#E5E7EB] text-left transition-colors cursor-pointer space-y-1"
                      >
                        <div className="font-bold text-black">{opt.title}</div>
                        <div className="text-[#52525B]">{opt.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {quizStep === 1 && (
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-black">
                    02. 누구와 함께 관람하시나요?
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {[
                      { id: 'solo', title: '혼자 집중 관람', desc: '영화 자체의 디테일에 몰입' },
                      { id: 'date', title: '연인과 함께', desc: '특별한 분위기 또는 쾌적한 좌석' },
                      { id: 'friends', title: '친구들과 함께', desc: '역동적이고 강렬한 체험' },
                      { id: 'family', title: '가족 · 부모님 동반', desc: '피로감 없는 시야와 편안함' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          const newAns = { ...quizAnswers, companion: opt.id };
                          setQuizAnswers(newAns);
                          runQuizEvaluation(newAns);
                        }}
                        className="p-4 rounded-xl bg-white hover:bg-[#EAECEF] border border-[#E5E7EB] text-left transition-colors cursor-pointer space-y-1"
                      >
                        <div className="font-bold text-black">{opt.title}</div>
                        <div className="text-[#52525B]">{opt.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4 py-2">
              <p className="font-mono-spec text-[11px] font-semibold uppercase tracking-widest text-[#1428A0]">
                진단 결과
              </p>
              <p className="text-sm sm:text-base font-medium text-black leading-relaxed">
                {quizResult}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setQuizStep(0);
                    setQuizResult(null);
                  }}
                  className="px-4 py-2 rounded-full border border-[#D1D5DB] bg-white text-xs font-medium text-black hover:border-black transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>다시 선택</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenBookingModal()}
                  className="px-5 py-2 rounded-full bg-black hover:bg-zinc-800 text-xs font-semibold text-white transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <span>공식 예매처 이동</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Clean Genre Underline Tabs + Region Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E5E7EB]">
        <div className="flex items-center gap-7 overflow-x-auto">
          {compareData.map((cat) => {
            const isSelected = selectedGenreId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedGenreId(cat.id);
                  setExpandedCardIdx({});
                }}
                className={`relative pb-3.5 text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'text-black font-bold'
                    : 'text-[#52525B] hover:text-black font-medium'
                }`}
              >
                {cat.title}
                {isSelected && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-black" />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center rounded-full bg-[#F4F4F4] p-1 self-start lg:self-auto mb-2 lg:mb-0">
          {['전국', '서울', '경기/인천', '지방'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setSelectedRegion(r)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedRegion === r
                  ? 'bg-black text-white font-semibold'
                  : 'text-[#52525B] hover:text-black'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Category Summary & Regional Anchor Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 py-1 items-center">
        <div className="lg:col-span-7 space-y-2">
          <p className="font-mono-spec text-[11px] font-medium text-[#1428A0]">{currentCategory.badge}</p>
          <h3 className="text-xl font-bold text-black">{currentCategory.title}</h3>
          <p className="text-xs sm:text-sm text-[#52525B] leading-relaxed">{currentCategory.desc}</p>
          <p className="text-xs text-[#71717A] pt-1">
            대표 추천작 <span className="text-black font-medium ml-1">{currentCategory.recommendedMovies.join(' · ')}</span>
          </p>
        </div>

        <div className="lg:col-span-5 bg-gradient-to-br from-[#F7F8FA] to-[#EFF3FB] border border-[#E2E6EF] rounded-2xl p-5 space-y-1.5 self-start">
          <span className="font-mono-spec text-[11px] font-semibold text-[#1428A0] block">
            {selectedRegion} 권역 최적 추천 거점
          </span>
          <p className="text-xs text-black font-medium leading-relaxed">
            {getRegionRecommendationText(selectedRegion)}
          </p>
        </div>
      </div>

      {/* 3-Column Comparison Showcase Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {currentCategory.formats.map((f, idx) => {
          const isTopRank = idx === 0;
          const isExpanded = Boolean(expandedCardIdx[idx]);

          return (
            <div
              key={idx}
              className={`relative overflow-hidden rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6 border transition-all duration-200 ${
                isTopRank
                  ? 'bg-gradient-to-b from-[#F4F7FF] to-white border-[#1428A0]/25 shadow-sm'
                  : 'bg-[#F8F9FB] border-[#E5E7EB] hover:bg-white hover:shadow-md'
              }`}
            >
              {isTopRank && (
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-[#1428A0]" />
              )}
              <div className="space-y-5">
                {/* Rank & Brand Kicker */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-[11px] font-mono-spec text-[#52525B]">
                      <span className="font-semibold text-black">{String(idx + 1).padStart(2, '0')}</span>
                      <span aria-hidden="true">·</span>
                      <span>{f.brand}</span>
                      {isTopRank && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#1428A0] font-semibold">1순위 추천</span>
                        </>
                      )}
                    </div>
                    <h4 className="text-lg font-bold text-black tracking-tight">{f.name}</h4>
                  </div>

                  <span className="font-mono-spec text-lg font-bold text-black shrink-0">
                    {f.score.toFixed(1)}
                  </span>
                </div>

                {/* Core Pros & Best For */}
                <div className="space-y-3 pt-4 border-t border-black/10 text-xs">
                  <div className="space-y-1">
                    <span className="text-emerald-700 font-semibold inline-flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      <span>핵심 장점</span>
                    </span>
                    <p className="text-[#52525B] leading-relaxed">{f.pros}</p>
                  </div>

                  <div className="space-y-1">
                    <span className="text-black font-semibold block">최적 추천 대상</span>
                    <p className="text-[#52525B] leading-relaxed">{f.bestFor}</p>
                  </div>
                </div>

                {/* Progressive Disclosure Toggle: Tech Specs & Caveats */}
                <div className="pt-3 border-t border-black/10">
                  <button
                    type="button"
                    onClick={() => toggleCardDetail(idx)}
                    className="w-full flex items-center justify-between text-xs font-medium text-[#52525B] hover:text-black transition-colors py-1 cursor-pointer"
                  >
                    <span>기술 포인트 · 고려할 점 {isExpanded ? '접기' : '자세히 보기'}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isExpanded && (
                    <div className="mt-3 pt-3 border-t border-black/10 space-y-3 text-xs">
                      <ul className="space-y-1 text-[#52525B]">
                        {f.techPoints.map((pt, pIdx) => (
                          <li key={pIdx} className="flex items-baseline gap-2">
                            <span className="text-zinc-400 font-mono-spec text-[10px]">—</span>
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="space-y-1 pt-2 border-t border-black/10">
                        <span className="text-rose-700 font-semibold inline-flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>고려할 점</span>
                        </span>
                        <p className="text-[#52525B] leading-relaxed">{f.cons}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action */}
              <button
                type="button"
                onClick={() =>
                  onOpenBookingModal(f.brand === '공통' ? undefined : f.brand)
                }
                className="w-full py-2.5 rounded-full bg-white hover:bg-black text-black hover:text-white border border-[#D1D5DB] hover:border-black text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>{selectedRegion} 추천 지점 예매</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

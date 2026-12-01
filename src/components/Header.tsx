import React, { useState } from 'react';
import { Menu, X, Film } from 'lucide-react';

interface HeaderProps {
  activeTab: 'dashboard' | 'nearby' | 'theaters' | 'compare' | 'community';
  onSelectTab: (tab: 'dashboard' | 'nearby' | 'theaters' | 'compare' | 'community') => void;
  onOpenBookingModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  onOpenBookingModal,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: '아카이브' },
    { id: 'nearby', label: '가까운 극장' },
    { id: 'theaters', label: '전체 지점' },
    { id: 'compare', label: '포맷 비교' },
    { id: 'community', label: '관람 기록' },
  ] as const;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5E7EB]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Bold Wordmark + Minimal Emblem */}
        <button
          type="button"
          onClick={() => {
            onSelectTab('dashboard');
            setIsMobileMenuOpen(false);
          }}
          className="inline-flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-black hover:opacity-80 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="w-7 h-7 rounded-lg bg-black text-white flex items-center justify-center shadow-xs">
            <Film className="w-3.5 h-3.5" />
          </span>
          <span>CINEHUB</span>
        </button>

        {/* Zone 2: Clean Samsung-style Center Navigation */}
        <nav className="hidden md:flex items-center gap-7">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-2 text-[13px] tracking-tight transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-black font-bold'
                    : 'text-[#52525B] hover:text-black font-medium'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-[17px] h-[2.5px] rounded-full bg-black" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Pill Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBookingModal}
            className="px-5 py-2 rounded-full bg-black hover:bg-zinc-800 text-white text-xs font-semibold tracking-tight transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            공식 예매
          </button>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label="메뉴 열기"
            className="md:hidden text-zinc-700 hover:text-black p-2 rounded-full border border-[#E5E7EB] cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Minimal Light Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-[#E5E7EB] px-6 py-4 space-y-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={`block w-full text-left py-3 text-sm border-b border-[#F4F4F4] last:border-b-0 transition-colors cursor-pointer ${
                  isActive ? 'text-black font-bold' : 'text-[#52525B] hover:text-black font-medium'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};

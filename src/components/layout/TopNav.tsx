/**
 * Primary navigation bar with unified Light/Dark theme toggle.
 * @author MULWA
 */
import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, Moon, Sun, X } from 'lucide-react';
import { KawaiiCubeLogo } from '../../components/ui/CubeDoodles';
import { NavSection } from '../../types';

interface TopNavProps {
  active: NavSection;
  onNavigate: (section: NavSection) => void;
  onPrefetch?: (section: NavSection) => void;
  hasStartedLearning: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const PRIMARY_LINKS: { id: NavSection; label: string; activeBg: string }[] = [
  { id: 'learn', label: 'Learn', activeBg: 'bg-[#DFF4FF] text-[#1A2238] border-[#1A2238]' },
  { id: 'lab', label: 'Cube Lab', activeBg: 'bg-[#DCFAED] text-[#1A2238] border-[#1A2238]' },
  { id: 'tutor', label: 'Tutor', activeBg: 'bg-[#FFE3EE] text-[#1A2238] border-[#1A2238]' },
  { id: 'games', label: 'Games', activeBg: 'bg-[#FFF3B0] text-[#1A2238] border-[#1A2238]' },
];

const MORE_LINKS: { id: NavSection; label: string }[] = [
  { id: 'algorithms', label: 'Algorithms' },
  { id: 'solver', label: 'Solver' },
  { id: 'timer', label: 'Timer' },
  { id: 'progress', label: 'Trophies' },
  { id: 'settings', label: 'Settings' },
];

export const TopNav: React.FC<TopNavProps> = ({
  active,
  onNavigate,
  onPrefetch,
  hasStartedLearning,
  theme,
  onToggleTheme,
}) => {
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const isMoreActive = MORE_LINKS.some((l) => l.id === active);

  const handleNav = (id: NavSection) => {
    onNavigate(id);
    setMoreOpen(false);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b-2 border-[#1A2238] dark:border-white/20 bg-[#FFFDF7] dark:bg-[#151A30]">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8">
        {/* Playful kawaii sprout-cube logo */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FF6B9D] rounded-xl"
          aria-label="CUBEVERSE Home"
        >
          <KawaiiCubeLogo className="w-9 h-9 shrink-0" />
          <span className="font-display text-2xl font-extrabold tracking-tight text-[#1A2238] dark:text-[#FFFDF7] flex items-baseline">
            <span>CUBE</span>
            <span className="text-[#FF6B9D] dark:text-[#FACC15]">VERSE</span>
          </span>
        </button>

        {/* Colorful playful rounded primary nav */}
        <nav className="hidden lg:flex items-center gap-2 text-sm font-bold" aria-label="Primary navigation">
          {PRIMARY_LINKS.map((link) => {
            const isActive = active === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                onMouseEnter={() => onPrefetch?.(link.id)}
                onFocus={() => onPrefetch?.(link.id)}
                className={`px-3.5 py-1.5 rounded-xl border-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isActive
                    ? `${link.activeBg} dark:bg-[#FACC15] dark:text-[#1A2238] dark:border-[#FACC15]`
                    : 'border-transparent text-[#1A2238]/75 hover:bg-[#FFF3B0]/55 hover:text-[#1A2238] dark:text-[#FFFDF7]/80 dark:hover:bg-white/10 dark:hover:text-white'
                }`}
              >
                {link.label}
              </button>
            );
          })}

          <div className="relative" ref={moreRef}>
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-expanded={moreOpen}
              aria-haspopup="menu"
              className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl border-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                isMoreActive
                  ? 'bg-[#EDE6FF] text-[#1A2238] border-[#1A2238] dark:bg-[#A78BFA] dark:text-[#1A2238]'
                  : 'border-transparent text-[#1A2238]/75 hover:bg-[#EDE6FF]/65 hover:text-[#1A2238] dark:text-[#FFFDF7]/80 dark:hover:bg-white/10'
              }`}
            >
              <span>More</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${moreOpen ? 'rotate-180' : ''}`} />
            </button>

            {moreOpen && (
              <div
                role="menu"
                className="absolute right-0 top-12 w-48 rounded-2xl border-2 border-[#1A2238] dark:border-white/25 bg-[#FFFDF7] dark:bg-[#1E2542] p-1.5"
              >
                {MORE_LINKS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    onClick={() => handleNav(item.id)}
                    onMouseEnter={() => onPrefetch?.(item.id)}
                    onFocus={() => onPrefetch?.(item.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2 text-left text-sm font-bold transition-colors cursor-pointer ${
                      active === item.id
                        ? 'bg-[#FACC15] text-[#1A2238]'
                        : 'text-[#1A2238] hover:bg-[#FFF3B0]/65 dark:text-[#FFFDF7] dark:hover:bg-white/10'
                    }`}
                  >
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Unified Light/Dark toggle + primary CTA + compact icon-only mobile drawer toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="toy-btn inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#1A2238] dark:border-white/25 bg-[#EDE6FF] dark:bg-[#232A4A] text-[#1A2238] dark:text-[#FACC15] hover:bg-[#DDD0FF] dark:hover:bg-[#2E365C] cursor-pointer shrink-0"
          >
            {theme === 'dark' ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
          </button>

          <button
            type="button"
            onClick={() => handleNav('learn')}
            className="toy-btn hidden sm:inline-flex items-center justify-center rounded-xl border-2 border-[#1A2238] dark:border-[#FACC15] bg-[#FF6B9D] px-5 py-2 text-sm font-extrabold text-[#FFFDF7] hover:bg-[#FF558F] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {hasStartedLearning ? 'Keep Learning' : 'Start Playing'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#1A2238] dark:border-white/25 bg-[#FFF3B0] dark:bg-[#1E2542] text-[#1A2238] dark:text-[#FFFDF7] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t-2 border-[#1A2238] dark:border-white/20 bg-[#FFFDF7] dark:bg-[#151A30] px-4 py-3 grid grid-cols-2 gap-2"
        >
          {[{ id: 'home' as NavSection, label: 'Home' }, ...PRIMARY_LINKS, ...MORE_LINKS].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`rounded-xl border-2 px-3.5 py-2.5 text-left text-sm font-bold transition-colors cursor-pointer ${
                active === item.id
                  ? 'border-[#1A2238] bg-[#FACC15] text-[#1A2238]'
                  : 'border-[#1A2238]/20 dark:border-white/20 bg-[#FFF8EB] dark:bg-[#1E2542] text-[#1A2238] dark:text-[#FFFDF7]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
};

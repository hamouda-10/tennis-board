import React, { useEffect, useState } from 'react';
import { Calendar, ShoppingBag } from 'lucide-react';
import { MEDIA_ASSETS } from '../data/assets';
import { BellacorteLogo } from './Icons';

export type NavTone = 'film' | 'ink' | 'paper' | 'felt';

interface NavbarProps {
  tone: NavTone;
  isFilmOpen: boolean;
  cartCount: number;
  onOpenCart: () => void;
  onMenuOpenChange: (open: boolean) => void;
}

const NAV_LINKS = [
  { href: '#club', label: 'النادي' },
  { href: '#courts', label: 'الملاعب' },
  { href: '#academy', label: 'الأكاديمية' },
  { href: '#shop', label: 'المتجر' },
];

export const Navbar: React.FC<NavbarProps> = ({
  tone,
  isFilmOpen,
  cartCount,
  onOpenCart,
  onMenuOpenChange,
}) => {
  const [unfolded, setUnfolded] = useState(false);

  const toggleMenu = () => {
    setUnfolded((prev) => {
      const next = !prev;
      onMenuOpenChange(next);
      return next;
    });
  };

  const closeMenu = () => {
    setUnfolded(false);
    onMenuOpenChange(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && unfolded) closeMenu();
    };
    const onResize = () => {
      if (window.innerWidth > window.innerHeight && unfolded) closeMenu();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [unfolded]);

  const effectiveTone = unfolded ? 'film' : tone;
  const isLightText = effectiveTone === 'film' || effectiveTone === 'felt';
  const bgStyle =
    effectiveTone === 'paper'
      ? 'bg-[#f6f0e0]/95 backdrop-blur-md border-b border-[#1b3a28]/15'
      : effectiveTone === 'felt'
      ? 'bg-[#0e2419]/95 backdrop-blur-md border-b border-[#d9b555]/30'
      : isFilmOpen
      ? 'bg-transparent border-b border-transparent'
      : 'bg-[#071810]/65 backdrop-blur-md border-b border-[#d9b555]/40';

  return (
    <nav
      aria-label="القائمة الرئيسية"
      data-tone={effectiveTone}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${bgStyle} ${
        isLightText ? 'text-[#f4ecd6]' : 'text-[#1b3a28]'
      }`}
    >
      {/* Subtle dark gradient cap behind transparent bar when film is fully open */}
      <div
        className={`menu-cap fixed inset-x-0 top-0 h-[130px] pointer-events-none -z-10 transition-opacity duration-200 ${
          isFilmOpen && effectiveTone === 'film' && !unfolded ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden="true"
      />

      <div className="relative flex items-center justify-between gap-4 px-[clamp(16px,3vw,44px)] h-[clamp(66px,8.2vh,80px)]">
        {/* Desktop Links (Start / Right in RTL) */}
        <div className="hidden md:flex items-center gap-[clamp(18px,2.6vw,38px)] h-full">
          {NAV_LINKS.map((link, idx) => (
            <a
              key={link.href}
              href={link.href}
              className={`relative h-full inline-flex items-center font-ui text-[clamp(15px,1.9vh,17px)] whitespace-nowrap shrink-0 transition-colors ${
                isLightText
                  ? 'text-[#f4ecd6]/92 hover:text-[#f5df96]'
                  : 'text-[#1b3a28] hover:text-[#2f7a4a]'
              }`}
            >
              {link.label}
              {idx === 0 && effectiveTone === 'film' && !isFilmOpen && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2.5px] bg-gradient-to-r from-[#a98124] via-[#f5df96] to-[#a98124]"
                />
              )}
            </a>
          ))}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          aria-expanded={unfolded}
          aria-controls="mobile-nav-links"
          onClick={toggleMenu}
          className="md:hidden font-ruqaa text-[clamp(20px,5vw,28px)] leading-none p-2 -m-2 cursor-pointer whitespace-nowrap shrink-0"
        >
          {unfolded ? 'إغلاق' : 'القائمة'}
        </button>

        {/* Centered Brand Emblem Shield Crest */}
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            closeMenu();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          aria-label="نادي بيلاكورتي للتنس والبادل"
          className="absolute left-1/2 -translate-x-1/2 top-[6px] flex items-center justify-center transition-transform hover:scale-105"
        >
          {effectiveTone === 'film' && !isFilmOpen ? (
            <div className="relative flex flex-col items-center justify-center pt-1 pb-2 px-3 rounded-b-2xl bg-[#071810] border-x border-b border-[#d9b555]/75 shadow-[0_10px_28px_rgba(0,0,0,0.45)]">
              <img
                src={MEDIA_ASSETS.clubBadge}
                alt="شعار نادي بيلاكورتي"
                referrerPolicy="no-referrer"
                className="w-[clamp(48px,6.8vh,66px)] h-[clamp(48px,6.8vh,66px)] object-contain drop-shadow-[0_2px_8px_rgba(217,181,85,0.28)]"
              />
            </div>
          ) : (
            <div
              className="flex items-center justify-center"
              style={{ width: 'clamp(38px, 5.2vh, 52px)', height: 'clamp(38px, 5.2vh, 52px)' }}
            >
              <BellacorteLogo className="w-full h-full" />
            </div>
          )}
        </a>

        {/* Primary Action: Book Court + Gold-outlined Shopping Bag */}
        <div className="flex items-center gap-[clamp(10px,1.8vw,22px)] shrink-0">
          <a
            href="#book"
            className={`hidden sm:inline-flex items-center gap-2 font-ui whitespace-nowrap shrink-0 text-[clamp(14px,1.8vh,16px)] transition-colors ${
              isLightText
                ? 'text-[#f4ecd6] hover:text-[#f5df96]'
                : 'text-[#1b3a28] hover:text-[#2f7a4a]'
            }`}
          >
            <Calendar className="w-4 h-4 opacity-90" aria-hidden="true" />
            <span>احجز ملعبك</span>
          </a>
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`سلة التسوق، ${cartCount} منتجات`}
            className={`relative inline-flex items-center gap-2 font-ui text-[14px] whitespace-nowrap shrink-0 px-4 py-1.5 rounded-full border transition-all cursor-pointer ${
              effectiveTone === 'film' && !isFilmOpen
                ? 'border-[#d9b555]/85 text-[#f4ecd6] bg-[#071810]/60 hover:bg-[#d9b555] hover:text-[#071810]'
                : isLightText
                ? 'border-[#f4ecd6]/60 hover:bg-[#f4ecd6] hover:text-[#1b3a28]'
                : 'border-[#1b3a28]/45 hover:bg-[#1b3a28] hover:text-[#f4ecd6]'
            }`}
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">السلة</span>
            <span className="tabular-nums font-semibold">{cartCount}</span>
          </button>
        </div>
      </div>

      {/* Fullscreen Unfolded Mobile Drawer */}
      <div
        id="mobile-nav-links"
        className={`md:hidden fixed inset-0 -z-10 flex flex-col justify-center gap-5 px-[7vw] pt-20 pb-16 stage-bg text-[#f4ecd6] transition-[clip-path,visibility] duration-[600ms] ease-[cubic-bezier(.6,0,.2,1)] ${
          unfolded ? 'visible' : 'invisible pointer-events-none'
        }`}
        style={{
          clipPath: unfolded ? 'circle(150vmax at 88vw 30px)' : 'circle(0px at 88vw 30px)',
          backgroundImage: `url(${MEDIA_ASSETS.flowersCorner}), radial-gradient(circle at 50% 42%, #133222 0%, #0b2116 55%, #06140d 100%)`,
          backgroundRepeat: 'no-repeat, no-repeat',
          backgroundPosition: 'left -6vw bottom -6vw, center',
          backgroundSize: 'min(78vw, 42vh), cover',
        }}
      >
        {[...NAV_LINKS, { href: '#book', label: 'احجز ملعبك' }].map((link, idx) => (
          <a
            key={link.href}
            href={link.href}
            onClick={closeMenu}
            className="font-ruqaa font-bold text-[min(15vw,9vh)] leading-[1.08] text-right transition-all duration-500"
            style={{
              paddingRight: idx % 2 === 1 ? '10vw' : '0',
              opacity: unfolded ? 1 : 0,
              transform: unfolded ? 'translateY(0)' : 'translateY(40%)',
              transitionDelay: unfolded ? `${140 + idx * 65}ms` : '0ms',
            }}
          >
            {link.label}
          </a>
        ))}
      </div>
    </nav>
  );
};

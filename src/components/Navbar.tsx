import React, { useEffect, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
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
  { href: '#book', label: 'الحجز' },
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
      ? 'bg-[#f6f0e0]/95 backdrop-blur-sm border-b border-[#1b3a28]/10'
      : effectiveTone === 'felt'
      ? 'bg-[#1d3e2a]/95 backdrop-blur-sm border-b border-[#f4ecd6]/10'
      : 'bg-transparent';

  return (
    <nav
      aria-label="القائمة الرئيسية"
      data-tone={effectiveTone}
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${bgStyle} ${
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

      <div className="relative flex items-center justify-between gap-4 px-[clamp(16px,3vw,44px)] py-[clamp(14px,2.4vh,26px)]">
        {/* Desktop Links (Start / Right in RTL) */}
        <div className="hidden md:flex items-center gap-[clamp(16px,2.4vw,36px)]">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-editorial whitespace-nowrap shrink-0 text-[clamp(17px,2.2vh,22px)] hover:underline underline-offset-[0.28em] decoration-1 transition-opacity hover:opacity-85"
            >
              {link.label}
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

        {/* Centered Brand Logo */}
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            closeMenu();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          aria-label="نادي بيلاكورتي للتنس والبادل"
          className="absolute left-1/2 -translate-x-1/2 top-[clamp(8px,1.5vh,16px)] flex items-center justify-center transition-transform hover:scale-105"
          style={{ width: 'clamp(38px, 5.4vh, 54px)', height: 'clamp(38px, 5.4vh, 54px)' }}
        >
          <BellacorteLogo className="w-full h-full" />
        </a>

        {/* Primary Action: Shopping Bag + Book link */}
        <div className="flex items-center gap-[clamp(12px,2vw,24px)] shrink-0">
          <a
            href="#book"
            className="hidden sm:inline-block font-editorial whitespace-nowrap shrink-0 text-[clamp(16px,2.1vh,21px)] hover:underline underline-offset-[0.28em] decoration-1"
          >
            احجز ملعبك
          </a>
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`سلة التسوق، ${cartCount} منتجات`}
            className={`relative inline-flex items-center gap-2 font-ui text-[14px] md:text-[15px] whitespace-nowrap shrink-0 px-3.5 py-2 rounded-full border transition-colors cursor-pointer ${
              isLightText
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
          backgroundImage: `url(${MEDIA_ASSETS.flowersCorner}), radial-gradient(circle at 50% 42%, #24492f 0%, #1b3a28 55%, #142d1f 100%)`,
          backgroundRepeat: 'no-repeat, no-repeat',
          backgroundPosition: 'left -6vw bottom -6vw, center',
          backgroundSize: 'min(78vw, 42vh), cover',
        }}
      >
        {NAV_LINKS.map((link, idx) => (
          <a
            key={link.href}
            href={link.href}
            onClick={closeMenu}
            className="font-ruqaa font-bold text-[min(17vw,10vh)] leading-[1.05] text-right transition-all duration-500"
            style={{
              paddingRight: idx % 2 === 1 ? '10vw' : '0',
              opacity: unfolded ? 1 : 0,
              transform: unfolded ? 'translateY(0)' : 'translateY(40%)',
              transitionDelay: unfolded ? `${160 + idx * 70}ms` : '0ms',
            }}
          >
            {link.label}
          </a>
        ))}
      </div>
    </nav>
  );
};

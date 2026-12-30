import React from 'react';

export const BellacorteLogo: React.FC<{ className?: string; ariaHidden?: boolean }> = ({
  className = '',
  ariaHidden = true,
}) => (
  <svg
    viewBox="26 27 88 88"
    fill="currentColor"
    className={className}
    aria-hidden={ariaHidden}
  >
    {/* Tall four-pointed concave star */}
    <path d="M70 47 C71.6 62 73 66 81 71 C73 76 71.6 80 70 95 C68.4 80 67 76 59 71 C67 66 68.4 62 70 47 Z" />
    {/* Upper-right calligraphic tennis seam crescent hooking to the star */}
    <path d="M40 53 C53 31 92 31 103 60 C107 71 97 76 83 71.2 C94 69.5 98 63 94 55 C86 38 55 37 40 53 Z" />
    {/* Lower-left calligraphic tennis seam crescent hooking to the star */}
    <path d="M100 89 C87 111 48 111 37 82 C33 71 43 66 57 70.8 C46 72.5 42 79 46 87 C54 104 85 105 100 89 Z" />
  </svg>
);

export const FourPointStar: React.FC<{ className?: string; style?: React.CSSProperties }> = ({
  className = '',
  style,
}) => (
  <svg
    viewBox="0 0 40 40"
    fill="currentColor"
    className={className}
    style={style}
    aria-hidden="true"
  >
    <path d="M20 2 C21.5 14 26 18.5 38 20 C26 21.5 21.5 26 20 38 C18.5 26 14 21.5 2 20 C14 18.5 18.5 14 20 2 Z" />
  </svg>
);

export const EmbossFilterSvg: React.FC = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
    <defs>
      <filter
        id="press"
        x="-5%"
        y="-8%"
        width="110%"
        height="116%"
        colorInterpolationFilters="sRGB"
      >
        <feGaussianBlur in="SourceAlpha" stdDeviation="1.7" result="blur" />
        <feDiffuseLighting
          in="blur"
          surfaceScale="1.8"
          lightingColor="#ffffff"
          result="light"
        >
          <feDistantLight azimuth="235" elevation="50" />
        </feDiffuseLighting>
        <feColorMatrix
          in="light"
          type="matrix"
          values="0 0 0 0 0.72  0 0 0 0 0.86  0 0 0 0 0.66  1.05 0 0 0 -0.815"
          result="hi"
        />
        <feColorMatrix
          in="light"
          type="matrix"
          values="0 0 0 0 0  0 0 0 0 0.05  0 0 0 0 0.02  -0.68 0 0 0 0.512"
          result="sh"
        />
        <feMerge>
          <feMergeNode in="sh" />
          <feMergeNode in="hi" />
        </feMerge>
      </filter>
    </defs>
  </svg>
);

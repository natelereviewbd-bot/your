import React from 'react';
import { Category } from '../types';

export const ShopBagLogo: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
    {/* Blue back bag */}
    <path d="M12 24L38 18L44 64L16 68L12 24Z" fill="#1D63DC" stroke="#0E3E99" strokeWidth="1.5" />
    <path d="M21 22C21 15 29 14 31 20" stroke="#93C5FD" strokeWidth="2.8" strokeLinecap="round" />
    {/* Pink/Red front bag */}
    <path d="M30 28L66 24L72 68L34 72L30 28Z" fill="#EC1C5A" stroke="#BE123C" strokeWidth="1.5" />
    <path d="M43 26C43 16 55 15 56 25" stroke="#FDA4AF" strokeWidth="3" strokeLinecap="round" />
    {/* White shopping cart icon on front bag */}
    <path
      d="M42 42H45L47.5 53H58L60 45H46.5"
      stroke="#FFFFFF"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="48.5" cy="56.5" r="1.8" fill="#FFFFFF" />
    <circle cx="57" cy="56.5" r="1.8" fill="#FFFFFF" />
  </svg>
);

export const FootballIllustration: React.FC<{ className?: string }> = ({ className = 'w-24 h-24' }) => (
  <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
    <defs>
      <radialGradient id="ballGrad" cx="38%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="68%" stopColor="#E2E8F0" />
        <stop offset="100%" stopColor="#94A3B8" />
      </radialGradient>
    </defs>
    <circle cx="60" cy="60" r="52" fill="url(#ballGrad)" stroke="#1E293B" strokeWidth="2.5" />
    {/* Center pentagon */}
    <polygon points="60,39 79,53 72,75 48,75 41,53" fill="#1E293B" />
    {/* Seam lines */}
    <path d="M60 39V15M79 53L102 43M72 75L88 98M48 75L32 98M41 53L18 43" stroke="#334155" strokeWidth="2.2" />
    {/* Outer pentagon accents */}
    <polygon points="60,8 73,16 60,22 47,16" fill="#1E293B" />
    <polygon points="108,42 103,58 95,48 100,34" fill="#1E293B" />
    <polygon points="12,42 20,34 25,48 17,58" fill="#1E293B" />
    <polygon points="94,96 79,106 81,92 92,86" fill="#1E293B" />
    <polygon points="26,96 28,86 39,92 41,106" fill="#1E293B" />
  </svg>
);

export const CategoryCardIllustration: React.FC<{ type: Category['iconType']; className?: string }> = ({
  type,
  className = 'w-14 h-14',
}) => {
  switch (type) {
    case 'shirt':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path
            d="M22 12L10 20L15 30L21 26V52H43V26L49 30L54 20L42 12C39 16 25 16 22 12Z"
            fill="#F43F5E"
            stroke="#BE123C"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M25 13C27.5 18 36.5 18 39 13" stroke="#FFE4E6" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'smartphone':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <rect x="14" y="8" width="28" height="48" rx="4" fill="#0F172A" />
          <rect x="17" y="12" width="22" height="38" rx="2" fill="#38BDF8" />
          <path d="M17 34L29 22L39 32V50H17V34Z" fill="#0284C7" />
          <rect x="28" y="14" width="22" height="40" rx="4" fill="#E2E8F0" stroke="#475569" strokeWidth="1.5" />
          <circle cx="34" cy="20" r="2.2" fill="#1E293B" />
          <circle cx="34" cy="26" r="2.2" fill="#1E293B" />
        </svg>
      );
    case 'home':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M10 30L32 12L54 30" stroke="#EF4444" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="16" y="29" width="32" height="23" rx="2" fill="#FBBF24" stroke="#D97706" strokeWidth="1.8" />
          <rect x="27" y="37" width="10" height="15" rx="1" fill="#78350F" />
          <rect x="19" y="34" width="6" height="6" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1" />
          <rect x="39" y="34" width="6" height="6" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1" />
        </svg>
      );
    case 'book':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <rect x="12" y="14" width="40" height="10" rx="2" fill="#22C55E" stroke="#15803D" strokeWidth="1.5" />
          <rect x="14" y="26" width="36" height="10" rx="2" fill="#EF4444" stroke="#B91C1C" strokeWidth="1.5" />
          <rect x="10" y="38" width="44" height="11" rx="2" fill="#2563EB" stroke="#1D4ED8" strokeWidth="1.5" />
          <path d="M18 19H46M20 31H44M16 43H48" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
        </svg>
      );
    case 'sparkles':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <rect x="14" y="32" width="12" height="22" rx="1.5" fill="#1E293B" />
          <rect x="16" y="20" width="8" height="12" fill="#EC4899" />
          <path d="M16 20L20 13L24 20H16Z" fill="#DB2777" />
          <rect x="29" y="28" width="12" height="26" rx="1.5" fill="#0F172A" />
          <rect x="31" y="16" width="8" height="12" fill="#E11D48" />
          <path d="M31 16L35 9L39 16H31Z" fill="#BE123C" />
          <rect x="44" y="35" width="9" height="19" rx="2" fill="#F59E0B" />
          <circle cx="48.5" cy="31" r="3.5" fill="#78350F" />
        </svg>
      );
    case 'trophy':
      return <FootballIllustration className={className} />;
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <rect x="14" y="14" width="36" height="36" rx="8" fill="#2563EB" />
          <circle cx="32" cy="32" r="10" fill="#FFFFFF" />
        </svg>
      );
  }
};

export const BkashLogo: React.FC<{ className?: string }> = ({ className = 'h-10' }) => (
  <div className={`inline-flex items-center gap-1.5 ${className}`}>
    <svg viewBox="0 0 40 40" className="w-9 h-9" fill="none" aria-hidden="true">
      <path d="M18 6L34 15L22 25L18 6Z" fill="#E2136E" />
      <path d="M6 16L18 6L22 25L12 31L6 16Z" fill="#C90B5D" />
      <path d="M22 25L34 15L28 33L12 31L22 25Z" fill="#F43F8E" />
    </svg>
    <span className="text-2xl font-bold text-[#E2136E] tracking-tight">বিকাশ</span>
  </div>
);

export const NagadLogo: React.FC<{ className?: string }> = ({ className = 'h-10' }) => (
  <div className={`inline-flex items-center gap-1.5 ${className}`}>
    <svg viewBox="0 0 40 40" className="w-9 h-9" fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="16" fill="#F26522" />
      <path d="M13 24C13 17 18 12 26 12C23 16 23 21 27 25C22 27 16 27 13 24Z" fill="#FFD100" />
      <circle cx="22" cy="18" r="3" fill="#ED1C24" />
    </svg>
    <span className="text-2xl font-bold text-[#F26522] tracking-tight">নগদ</span>
  </div>
);

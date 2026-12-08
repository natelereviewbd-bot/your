import React from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Settings,
  Home,
  Shirt,
  Smartphone,
  BookOpen,
  Sparkles,
  Trophy,
  ShoppingCart,
  ShieldCheck,
  Handshake,
  Tag,
  User as UserIcon,
  LogOut,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { Category, SiteSettings } from '../types';
import { ShopBagLogo } from './ShopIllustrations';

interface StorefrontHeaderProps {
  settings: SiteSettings;
  categories: Category[];
  activeCategoryId: string;
  onSelectCategory: (catId: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenAdmin: () => void;
  onOpenAuth: () => void;
  user: User | null;
  onSignOut: () => void;
}

const CategoryNavIcon: React.FC<{ iconType: Category['iconType'] }> = ({ iconType }) => {
  switch (iconType) {
    case 'shirt':
      return <Shirt className="w-4 h-4 shrink-0" />;
    case 'smartphone':
      return <Smartphone className="w-4 h-4 shrink-0" />;
    case 'home':
      return <Home className="w-4 h-4 shrink-0" />;
    case 'book':
      return <BookOpen className="w-4 h-4 shrink-0" />;
    case 'sparkles':
      return <Sparkles className="w-4 h-4 shrink-0" />;
    case 'trophy':
      return <Trophy className="w-4 h-4 shrink-0" />;
    default:
      return <Tag className="w-4 h-4 shrink-0" />;
  }
};

export const StorefrontHeader: React.FC<StorefrontHeaderProps> = ({
  settings,
  categories,
  activeCategoryId,
  onSelectCategory,
  cartCount,
  onOpenCart,
  onOpenAdmin,
  onOpenAuth,
  user,
  onSignOut,
}) => {
  return (
    <header className="w-full shadow-md relative z-30">
      {/* 1. Top Dark Navy Contact & Auth Utility Bar */}
      <div className="bg-[#082258] text-white text-xs sm:text-[13px]">
        <div className="max-w-[1320px] mx-auto px-3 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <a
              href={`tel:${settings.phone}`}
              className="inline-flex items-center gap-1.5 hover:text-amber-300 transition-colors tabular-nums whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              <span>{settings.phone}</span>
            </a>
            <a
              href={`mailto:${settings.email}`}
              className="inline-flex items-center gap-1.5 hover:text-amber-300 transition-colors whitespace-nowrap"
            >
              <Mail className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span className="truncate max-w-[200px] sm:max-w-none">{settings.email}</span>
            </a>
            <span className="hidden md:inline-flex items-center gap-1.5 text-slate-200 whitespace-nowrap">
              <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>{settings.address}</span>
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0 ml-auto">
            {user ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="inline-flex items-center gap-1.5 text-sky-100 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  <span className="max-w-[110px] truncate">{user.displayName || 'অ্যাকাউন্ট'}</span>
                </button>
                <span className="text-white/30">|</span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1 text-slate-200 hover:text-rose-300 transition-colors whitespace-nowrap cursor-pointer"
                  title="লগ আউট"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">লগ আউট</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="text-slate-100 hover:text-amber-300 transition-colors font-medium whitespace-nowrap cursor-pointer"
              >
                Login | Register
              </button>
            )}

            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 bg-[#1a6eff] hover:bg-[#0e5be0] text-white font-semibold px-3 py-1.5 rounded-md shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Admin Panel</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Brand Logo, Tagline & 3 USP Badges Bar */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-[1320px] mx-auto px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className="flex items-center gap-2.5 text-left cursor-pointer shrink-0 group"
          >
            <ShopBagLogo className="w-11 h-11 sm:w-12 sm:h-12 transition-transform group-hover:scale-105" />
            <span className="text-3xl sm:text-4xl font-extrabold text-[#e11d1d] tracking-tight leading-none">
              {settings.shopName}
            </span>
          </button>

          <p className="text-base sm:text-xl font-bold text-[#0c3c8c] text-center flex-1 min-w-[220px]">
            {settings.tagline}
          </p>

          <div className="hidden lg:flex items-center gap-6 shrink-0">
            {settings.usps.slice(0, 3).map((usp, idx) => (
              <div key={idx} className="flex items-center gap-2 text-center">
                {usp.iconType === 'shield' && (
                  <ShieldCheck className="w-7 h-7 text-emerald-600 shrink-0" />
                )}
                {usp.iconType === 'handshake' && (
                  <Handshake className="w-7 h-7 text-[#0052b4] shrink-0" />
                )}
                {usp.iconType === 'tag' && (
                  <Tag className="w-7 h-7 text-[#e11d48] shrink-0" />
                )}
                <span className="text-xs font-bold text-slate-800 max-w-[90px] leading-tight">
                  {usp.title}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Main Category Navigation Bar */}
      <nav className="bg-gradient-to-r from-[#0044a8] via-[#0059cc] to-[#0044a8] text-white">
        <div className="max-w-[1320px] mx-auto px-3 sm:px-6 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-0.5">
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeCategoryId === 'all'
                  ? 'bg-[#e63928] text-white shadow'
                  : 'text-white/95 hover:bg-white/15'
              }`}
            >
              <Home className="w-4 h-4 shrink-0" />
              <span>হোম</span>
            </button>

            {categories.map((cat) => {
              const isActive = activeCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[13px] sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#0044a8] shadow'
                      : 'text-white/95 hover:bg-white/15'
                  }`}
                >
                  <CategoryNavIcon iconType={cat.iconType} />
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label="শপিং কার্ট দেখুন"
            className="relative inline-flex items-center justify-center bg-white/15 hover:bg-white/25 text-white px-3 py-2 rounded-lg transition-colors shrink-0 cursor-pointer"
          >
            <ShoppingCart className="w-5 h-5" />
            <span className="ml-1.5 text-xs font-bold tabular-nums bg-[#e63928] text-white rounded-full min-w-[20px] h-5 px-1.5 inline-flex items-center justify-center">
              {cartCount}
            </span>
          </button>
        </div>
      </nav>
    </header>
  );
};

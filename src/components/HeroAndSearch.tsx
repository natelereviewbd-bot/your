import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Search,
  ArrowRight,
  ShoppingBag,
} from 'lucide-react';
import { Category, SiteSettings } from '../types';
import { CategoryCardIllustration } from './ShopIllustrations';

interface HeroAndSearchProps {
  settings: SiteSettings;
  categories: Category[];
  activeCategoryId: string;
  onSelectCategory: (catId: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onShopNow: () => void;
}

export const HeroAndSearch: React.FC<HeroAndSearchProps> = ({
  settings,
  categories,
  activeCategoryId,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onShopNow,
}) => {
  const [slideIndex, setSlideIndex] = useState(0);

  const slides = [
    {
      title: settings.heroTitle,
      subtitle: settings.heroSubtitle,
      cta: settings.heroCtaText,
      whyTitle: settings.whyTitle,
      whyPoints: settings.whyPoints,
    },
    {
      title: settings.shopName,
      subtitle: 'সারা দেশে দ্রুত ডেলিভারি ও সহজ ক্যাশ অন ডেলিভারি সুবিধা!',
      cta: 'অফার দেখুন',
      whyTitle: 'আমাদের বিশেষ নিশ্চয়তা',
      whyPoints: settings.benefits.slice(0, 3),
    },
  ];

  const currentSlide = slides[slideIndex % slides.length];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const el = document.getElementById('products-section');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="max-w-[1320px] mx-auto px-3 sm:px-6 pt-3 pb-4 space-y-3.5">
      {/* Hero Banner Carousel */}
      <div className="relative rounded-2xl overflow-hidden shadow-md border border-sky-200 bg-gradient-to-r from-[#d8f1ff] via-[#eef8ff] to-[#dff3ff] min-h-[260px] sm:min-h-[300px]">
        {/* Hero Background Image */}
        {settings.heroImageUrl ? (
          <img
            src={settings.heroImageUrl}
            alt={settings.shopName}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-90"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center opacity-20">
            <ShoppingBag className="w-44 h-44 text-sky-600" />
          </div>
        )}

        {/* Balanced readability gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/35 to-white/90 md:from-white/85 md:via-transparent md:to-white/85" />

        {/* Content Grid */}
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 items-center gap-4 px-10 sm:px-14 py-7 sm:py-9 min-h-[260px] sm:min-h-[300px]">
          {/* Left Hero Callout */}
          <div className="md:col-span-5 text-center md:text-left space-y-2.5">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#e11d1d] drop-shadow-sm leading-tight">
              {currentSlide.title}
            </h1>
            <p className="text-lg sm:text-2xl font-bold text-[#0c3c8c] leading-snug max-w-md mx-auto md:mx-0">
              {currentSlide.subtitle}
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={onShopNow}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-[#e61e56] to-[#ff3366] hover:from-[#cf164a] hover:to-[#e61e56] text-white font-bold px-6 py-2.5 rounded-full shadow-md transition-transform hover:-translate-y-0.5 cursor-pointer"
              >
                <span>{currentSlide.cta}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Center spacer for cart artwork */}
          <div className="hidden md:block md:col-span-3" />

          {/* Right Why Shop Ribbon + Checkpoints */}
          <div className="md:col-span-4 flex flex-col items-center md:items-start space-y-3 bg-white/80 md:bg-white/75 backdrop-blur-xs rounded-xl p-4 border border-white/80 shadow-sm">
            <div className="bg-gradient-to-r from-[#c81e1e] to-[#e11d48] text-white font-bold text-sm sm:text-base px-4 py-1.5 rounded-lg shadow-sm w-full text-center">
              {currentSlide.whyTitle}
            </div>
            <ul className="space-y-2 w-full">
              {currentSlide.whyPoints.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm sm:text-[15px] font-semibold text-slate-900">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Left / Right Carousel Arrows */}
        <button
          type="button"
          onClick={() => setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length)}
          aria-label="আগের স্লাইড"
          className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-[#082258]/70 hover:bg-[#082258] text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => setSlideIndex((prev) => (prev + 1) % slides.length)}
          aria-label="পরের স্লাইড"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-[#082258]/70 hover:bg-[#082258] text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Bottom Indicator Dots */}
        <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setSlideIndex(i)}
              aria-label={`স্লাইড ${i + 1}`}
              className={`w-2.5 h-2.5 rounded-full transition-colors cursor-pointer ${
                slideIndex % slides.length === i ? 'bg-[#0c3c8c]' : 'bg-white/80 border border-slate-400'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Search Bar */}
      <form
        onSubmit={handleSearchSubmit}
        className="flex items-center bg-white rounded-xl border border-slate-200 shadow-sm p-1.5 gap-2"
      >
        <div className="flex items-center gap-2.5 flex-1 pl-3">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="পণ্য সার্চ করুন... (যেমন: শার্ট, মোবাইল, বই ইত্যাদি)"
            className="w-full py-2 text-sm sm:text-base text-slate-800 placeholder:text-slate-400 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="text-xs text-slate-500 hover:text-slate-800 px-2 py-1 cursor-pointer"
            >
              মুছুন
            </button>
          )}
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 bg-[#0e5fd8] hover:bg-[#0b4eb5] text-white font-bold text-sm px-5 py-2.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Search className="w-4 h-4" />
          <span>সন্ধান করুন</span>
        </button>
      </form>

      {/* 6 Category Showcase Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {categories.map((cat) => {
          const isSelected = activeCategoryId === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                onSelectCategory(isSelected ? 'all' : cat.id);
                const el = document.getElementById('products-section');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`bg-white rounded-xl border p-3.5 flex flex-col items-center justify-center text-center gap-2 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer ${
                isSelected ? 'border-[#0e5fd8] ring-2 ring-[#0e5fd8]/25' : 'border-slate-200'
              }`}
            >
              <CategoryCardIllustration type={cat.iconType} className="w-14 h-14" />
              <span className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
                {cat.name}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

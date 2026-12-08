import React, { useState } from 'react';
import { Star, ArrowRight, Check, ShoppingBag, PackageOpen } from 'lucide-react';
import { Category, Product } from '../types';
import { FootballIllustration } from './ShopIllustrations';

interface ProductGridProps {
  products: Product[];
  categories: Category[];
  activeCategoryId: string;
  searchQuery: string;
  showAll: boolean;
  onToggleShowAll: () => void;
  onResetFilters: () => void;
  onViewProduct: (product: Product) => void;
  onOrderNow: (product: Product) => void;
}

export const ProductCardImage: React.FC<{ product: Product }> = ({ product }) => {
  const [imgError, setImgError] = useState(false);

  if (!product.imageUrl || imgError) {
    if (product.categoryId === 'sports' || product.title.includes('ফুটবল')) {
      return (
        <div className="w-full h-24 sm:h-36 bg-white flex items-center justify-center p-1.5 sm:p-2">
          <FootballIllustration className="w-20 h-20 sm:w-28 sm:h-28" />
        </div>
      );
    }
    return (
      <div className="w-full h-24 sm:h-36 bg-slate-50 flex flex-col items-center justify-center gap-1 text-slate-400 p-1.5 sm:p-2">
        <PackageOpen className="w-8 h-8 sm:w-10 sm:h-10" />
        <span className="text-[10px] sm:text-[11px] font-medium text-center line-clamp-1">{product.title}</span>
      </div>
    );
  }

  return (
    <div className="w-full h-24 sm:h-36 bg-white flex items-center justify-center p-1.5 sm:p-2 overflow-hidden">
      <img
        src={product.imageUrl}
        alt={product.title}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-105"
      />
    </div>
  );
};

export const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  categories,
  activeCategoryId,
  searchQuery,
  showAll,
  onToggleShowAll,
  onResetFilters,
  onViewProduct,
  onOrderNow,
}) => {
  const activeCategoryName =
    activeCategoryId === 'all'
      ? null
      : categories.find((c) => c.id === activeCategoryId)?.name || null;

  const displayedProducts = showAll || activeCategoryId !== 'all' || searchQuery.trim() !== ''
    ? products
    : products.slice(0, 12);

  return (
    <section id="products-section" className="max-w-[1320px] mx-auto px-3 sm:px-6 py-3">
      {/* Section Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-[#0845a3] to-[#1a73e8] text-white font-bold text-sm sm:text-base px-4 py-1.5 rounded-r-full rounded-l-lg shadow-sm">
            <Star className="w-4 h-4 fill-amber-300 text-amber-300 shrink-0" />
            <span>{activeCategoryName || 'জনপ্রিয় পণ্য সমূহ'}</span>
          </div>

          {(activeCategoryId !== 'all' || searchQuery.trim() !== '') && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
            >
              ফিল্টার মুছুন ({products.length}টি পণ্য)
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleShowAll}
          className="inline-flex items-center gap-1 text-sm font-bold text-[#0845a3] hover:text-blue-800 transition-colors cursor-pointer"
        >
          <span>{showAll ? 'জনপ্রিয় পণ্য দেখুন' : 'সব পণ্য দেখুন'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Products Grid */}
      {displayedProducts.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-3">
          <PackageOpen className="w-12 h-12 text-slate-300 mx-auto" />
          <p className="text-base font-bold text-slate-700">কোনো পণ্য পাওয়া যায়নি</p>
          <p className="text-sm text-slate-500">
            অন্য কোনো নাম দিয়ে সার্চ করুন অথবা সব ক্যাটাগরি দেখুন।
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="px-4 py-2 bg-[#0e5fd8] text-white text-sm font-semibold rounded-lg hover:bg-blue-700 cursor-pointer"
          >
            সব পণ্য দেখুন
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3.5">
          {displayedProducts.map((product) => (
            <article
              key={product.id}
              className="group bg-white rounded-xl border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between p-2 sm:p-3"
            >
              <div>
                <div
                  onClick={() => onViewProduct(product)}
                  className="cursor-pointer rounded-lg overflow-hidden mb-1.5 sm:mb-2"
                >
                  <ProductCardImage product={product} />
                </div>

                <h3
                  onClick={() => onViewProduct(product)}
                  className="text-xs sm:text-sm font-bold text-slate-900 text-center leading-snug line-clamp-2 min-h-[34px] sm:min-h-[38px] flex items-center justify-center cursor-pointer hover:text-[#0e5fd8]"
                >
                  {product.title}
                </h3>

                <p className="text-center text-sm sm:text-base font-extrabold text-[#c81e1e] tabular-nums mt-0.5 sm:mt-1">
                  ৳ {product.price.toLocaleString('en-US')}
                </p>

                <div className="flex items-center justify-center gap-1 text-[10px] sm:text-xs font-semibold mt-0.5 mb-2">
                  {product.stock > 0 ? (
                    <span className="inline-flex items-center gap-0.5 sm:gap-1 text-emerald-700 tabular-nums">
                      <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[3]" />
                      <span>স্টক: {product.stock} পিস</span>
                    </span>
                  ) : (
                    <span className="text-rose-600">স্টক শেষ</span>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => onViewProduct(product)}
                  className="w-full py-1.5 px-2 sm:px-3 bg-[#0d63d4] hover:bg-[#094eb0] text-white text-[11px] sm:text-xs font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  বিস্তারিত দেখুন
                </button>
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() => onOrderNow(product)}
                  className="w-full py-1.5 px-2 sm:px-3 bg-gradient-to-r from-[#e61e56] to-[#d91a5b] hover:from-[#cc1549] hover:to-[#b8134a] disabled:opacity-50 text-white text-[11px] sm:text-xs font-bold rounded-md inline-flex items-center justify-center gap-1 sm:gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ShoppingBag className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                  <span>অর্ডার করুন</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

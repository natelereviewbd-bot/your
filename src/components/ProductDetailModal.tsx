import React, { useState } from 'react';
import { X, ShoppingCart, Check, Zap, Minus, Plus } from 'lucide-react';
import { Product } from '../types';
import { ProductCardImage } from './ProductGrid';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, qty: number) => void;
  onOrderNow: (product: Product, qty: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onOrderNow,
}) => {
  const [qty, setQty] = useState(1);

  if (!product) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#082258] text-white">
          <span className="text-sm font-bold">{product.categoryName}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="p-1 hover:bg-white/15 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
          <div className="bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-center p-6">
            <div className="w-full scale-125">
              <ProductCardImage product={product} />
            </div>
          </div>

          <div className="flex flex-col justify-between space-y-4">
            <div className="space-y-2.5">
              <h2 className="text-2xl font-extrabold text-slate-900 leading-snug">
                {product.title}
              </h2>
              <p className="text-2xl font-extrabold text-[#c81e1e] tabular-nums">
                ৳ {product.price.toLocaleString('en-US')}
              </p>
              <div className="text-sm font-semibold">
                {product.stock > 0 ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700">
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>স্টক আছে: {product.stock} পিস</span>
                  </span>
                ) : (
                  <span className="text-rose-600">বর্তমানে স্টক নেই</span>
                )}
              </div>
              <p className="text-sm text-slate-600 leading-relaxed pt-1">
                {product.description || '১০০% অরিজিনাল এবং মানসম্মত পণ্য।'}
              </p>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-slate-700">পরিমাণ:</span>
                <div className="inline-flex items-center border border-slate-300 rounded-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="p-2 hover:bg-slate-100 cursor-pointer"
                    aria-label="কমান"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 py-1.5 text-sm font-bold tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                    className="p-2 hover:bg-slate-100 cursor-pointer"
                    aria-label="বাড়ান"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() => {
                    onAddToCart(product, qty);
                    onClose();
                  }}
                  className="py-2.5 px-3 bg-[#e6f0fc] hover:bg-[#d2e4fa] disabled:opacity-50 text-[#0c4a9e] font-bold text-sm rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>কার্টে নিন</span>
                </button>
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() => {
                    onOrderNow(product, qty);
                    onClose();
                  }}
                  className="py-2.5 px-3 bg-gradient-to-r from-[#e61e56] to-[#ff3366] hover:from-[#cf164a] hover:to-[#e61e56] disabled:opacity-50 text-white font-bold text-sm rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  <span>এখনই অর্ডার করুন</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

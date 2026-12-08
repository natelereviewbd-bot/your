import React from 'react';
import { X, ShoppingCart, Trash2, Plus, Minus, ArrowRight } from 'lucide-react';
import { CartItem } from '../types';
import { ProductCardImage } from './ProductGrid';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onProceedToOrder: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToOrder,
}) => {
  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-end">
      <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col">
        <div className="bg-[#082258] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-lg">
            <ShoppingCart className="w-5 h-5" />
            <span>আপনার শপিং কার্ট ({cart.reduce((s, i) => s + i.quantity, 0)})</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="কার্ট বন্ধ করুন"
            className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3 text-slate-500">
              <ShoppingCart className="w-14 h-14 text-slate-300" />
              <p className="font-bold text-slate-700">আপনার কার্ট এখনো খালি</p>
              <p className="text-sm">পছন্দের পণ্যগুলোতে "কার্টে নিন" বাটনে ক্লিক করুন।</p>
            </div>
          ) : (
            cart.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3"
              >
                <div className="w-16 h-16 bg-white rounded-lg overflow-hidden shrink-0 border border-slate-200 flex items-center justify-center">
                  <div className="scale-50 w-32">
                    <ProductCardImage product={product} />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-slate-900 truncate">{product.title}</h4>
                  <p className="text-sm font-extrabold text-[#c81e1e] tabular-nums">
                    ৳ {(product.price * quantity).toLocaleString('en-US')}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <div className="inline-flex items-center border border-slate-300 bg-white rounded-md">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(product.id, -1)}
                        className="p-1 hover:bg-slate-100 cursor-pointer"
                        aria-label="কমান"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-bold tabular-nums">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(product.id, 1)}
                        className="p-1 hover:bg-slate-100 cursor-pointer"
                        aria-label="বাড়ান"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveItem(product.id)}
                  aria-label="মুছে ফেলুন"
                  className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-slate-200 p-4 space-y-3 bg-slate-50">
            <div className="flex items-center justify-between text-base font-extrabold text-slate-900">
              <span>মোট মূল্য:</span>
              <span className="text-xl text-[#c81e1e] tabular-nums">
                ৳ {subtotal.toLocaleString('en-US')}
              </span>
            </div>
            <button
              type="button"
              onClick={onProceedToOrder}
              className="w-full py-3 px-4 bg-gradient-to-r from-[#e61e56] to-[#ff3366] hover:from-[#cf164a] hover:to-[#e61e56] text-white font-bold rounded-xl shadow-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>অর্ডার নিশ্চিত করতে এগিয়ে যান</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

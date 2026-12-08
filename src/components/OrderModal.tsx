import React, { useEffect, useState } from 'react';
import { X, ShoppingCart, Send, Minus, Plus } from 'lucide-react';
import { User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  CartItem,
  FIELD_LIMITS,
  OrderItem,
  PaymentMethod,
  Product,
  SiteSettings,
} from '../types';

interface OrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: SiteSettings;
  selectedProduct: Product | null;
  initialQty: number;
  cart: CartItem[];
  isCartCheckout: boolean;
  user: User | null;
  savedPhone?: string;
  savedAddress?: string;
  onOrderSuccess: (orderSummary: {
    orderId: string;
    customerName: string;
    productName: string;
    totalAmount: number;
    paymentMethod: PaymentMethod;
  }) => void;
}

export const OrderModal: React.FC<OrderModalProps> = ({
  isOpen,
  onClose,
  settings,
  selectedProduct,
  initialQty,
  cart,
  isCartCheckout,
  user,
  savedPhone,
  savedAddress,
  onOrderSuccess,
}) => {
  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState(savedPhone || '');
  const [address, setAddress] = useState(savedAddress || '');
  const [qty, setQty] = useState(initialQty || 1);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bkash');
  const [transactionId, setTransactionId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setQty(Math.max(1, initialQty || 1));
      setErrorMsg('');
      setTransactionId('');
    }
  }, [isOpen, initialQty, selectedProduct]);

  useEffect(() => {
    if (user?.displayName && !customerName) setCustomerName(user.displayName);
    if (savedPhone && !phone) setPhone(savedPhone);
    if (savedAddress && !address) setAddress(savedAddress);
  }, [user, savedPhone, savedAddress, customerName, phone, address]);

  if (!isOpen) return null;

  const productSummaryText = isCartCheckout
    ? cart.map((c) => `${c.product.title} (${c.quantity}টি)`).join(', ')
    : selectedProduct
      ? `${selectedProduct.title} (${qty}টি)`
      : '';

  const totalAmount = isCartCheckout
    ? cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
    : selectedProduct
      ? selectedProduct.price * qty
      : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = customerName.trim().slice(0, FIELD_LIMITS.customerNameMax);
    const cleanPhone = phone.trim().slice(0, FIELD_LIMITS.phoneMax);
    const cleanAddress = address.trim().slice(0, FIELD_LIMITS.orderAddressMax);
    const cleanProduct = productSummaryText.trim().slice(0, FIELD_LIMITS.productNameSummaryMax);
    const cleanTrx = transactionId.trim().slice(0, FIELD_LIMITS.transactionIdMax);

    if (!cleanName || cleanPhone.length < 5 || cleanAddress.length < 2 || !cleanProduct) {
      setErrorMsg('অনুগ্রহ করে নাম, সঠিক মোবাইল নম্বর এবং ঠিকানা সঠিকভাবে পূরণ করুন।');
      return;
    }

    const orderItems: OrderItem[] = isCartCheckout
      ? cart.slice(0, 30).map((c) => ({
          productId: c.product.id,
          title: c.product.title.slice(0, FIELD_LIMITS.productTitleMax),
          price: c.product.price,
          quantity: c.quantity,
        }))
      : selectedProduct
        ? [
            {
              productId: selectedProduct.id,
              title: selectedProduct.title.slice(0, FIELD_LIMITS.productTitleMax),
              price: selectedProduct.price,
              quantity: qty,
            },
          ]
        : [];

    const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const path = `orders/${orderId}`;

    setSubmitting(true);
    try {
      await setDoc(doc(db, 'orders', orderId), {
        customerName: cleanName,
        phone: cleanPhone,
        address: cleanAddress,
        productName: cleanProduct,
        items: orderItems,
        totalAmount,
        paymentMethod,
        transactionId: cleanTrx,
        status: 'pending',
        userId: user?.uid || 'guest',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      onClose();
      onOrderSuccess({
        orderId,
        customerName: cleanName,
        productName: cleanProduct,
        totalAmount,
        paymentMethod,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col">
        {/* Red Header */}
        <div className="bg-gradient-to-r from-[#d91a1a] to-[#ef2d2d] text-white px-5 py-3.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 font-bold text-base sm:text-lg">
            <ShoppingCart className="w-5 h-5 shrink-0" />
            <span>অর্ডার করুন</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-3.5 overflow-y-auto">
          {errorMsg && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          {/* Selected Product & Quantity Summary */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-500">নির্বাচিত পণ্য</span>
              <span className="text-base font-extrabold text-[#c81e1e] tabular-nums">
                মোট: ৳ {totalAmount.toLocaleString('en-US')}
              </span>
            </div>
            <p className="text-sm font-bold text-slate-900">{productSummaryText}</p>

            {!isCartCheckout && selectedProduct && (
              <div className="flex items-center gap-3 pt-1">
                <span className="text-xs font-bold text-slate-700">পরিমাণ:</span>
                <div className="inline-flex items-center border border-slate-300 bg-white rounded-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="p-1.5 hover:bg-slate-100 cursor-pointer"
                    aria-label="কমান"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 py-1 text-xs font-bold tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setQty((q) => Math.min(Math.max(1, selectedProduct.stock), q + 1))
                    }
                    className="p-1.5 hover:bg-slate-100 cursor-pointer"
                    aria-label="বাড়ান"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                আপনার নাম <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={FIELD_LIMITS.customerNameMax}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="নাম লিখুন"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#0d63d4] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                মোবাইল নম্বর <span className="text-rose-600">*</span>
              </label>
              <input
                type="tel"
                required
                maxLength={FIELD_LIMITS.phoneMax}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="মোবাইল নম্বর দিন"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#0d63d4] focus:outline-none tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              ঠিকানা <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={FIELD_LIMITS.orderAddressMax}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="সম্পূর্ণ ঠিকানা লিখুন"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#0d63d4] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                পেমেন্ট পদ্ধতি
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#0d63d4] focus:outline-none"
              >
                <option value="bkash">বিকাশ ({settings.bkashNumber})</option>
                <option value="nagad">নগদ ({settings.nagadNumber})</option>
                <option value="cod">ক্যাশ অন ডেলিভারি</option>
              </select>
            </div>

            {paymentMethod !== 'cod' && (
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  ট্রানজেকশন আইডি (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.transactionIdMax}
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="TrxID লিখুন"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#0d63d4] focus:outline-none"
                />
              </div>
            )}
          </div>

          {paymentMethod !== 'cod' && (
            <p className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              {paymentMethod === 'bkash' ? 'বিকাশ' : 'নগদ'} নম্বর:{' '}
              <strong className="tabular-nums">
                {paymentMethod === 'bkash' ? settings.bkashNumber : settings.nagadNumber}
              </strong>{' '}
              — {settings.paymentNotice}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 bg-gradient-to-r from-[#e61e56] to-[#d91a5b] hover:from-[#cc1549] hover:to-[#b8134a] disabled:opacity-60 text-white font-bold text-sm sm:text-base rounded-lg shadow-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? 'অর্ডার জমা হচ্ছে...' : 'অর্ডার নিশ্চিত করুন'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

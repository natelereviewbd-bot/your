import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Headphones,
  AlertTriangle,
  Copy,
  Check,
} from 'lucide-react';
import { SiteSettings } from '../types';
import { BkashLogo, NagadLogo } from './ShopIllustrations';

interface OrderPaymentBenefitsProps {
  settings: SiteSettings;
}

export const OrderPaymentBenefits: React.FC<OrderPaymentBenefitsProps> = ({ settings }) => {
  const [copiedKey, setCopiedKey] = useState<'bkash' | 'nagad' | null>(null);

  const handleCopy = async (num: string, type: 'bkash' | 'nagad') => {
    try {
      await navigator.clipboard.writeText(num);
      setCopiedKey(type);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <section className="max-w-[1320px] mx-auto px-3 sm:px-6 py-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
        {/* Payment Info (পেমেন্ট করুন বিকাশ / নগদ) */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="bg-gradient-to-r from-[#0b4ca8] to-[#1a73e8] text-white px-4 py-2.5 flex items-center gap-2 font-bold text-base">
            <ShieldCheck className="w-5 h-5 shrink-0" />
            <span>পেমেন্ট করুন (বিকাশ / নগদ)</span>
          </div>

          <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
            <div className="grid grid-cols-2 gap-3 pt-2">
              {/* bKash Box */}
              <div className="rounded-xl border border-pink-100 bg-pink-50/40 p-3 flex flex-col items-center justify-center text-center space-y-2">
                <BkashLogo />
                <p className="text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
                  {settings.bkashNumber}
                </p>
                <button
                  type="button"
                  onClick={() => handleCopy(settings.bkashNumber, 'bkash')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#E2136E] hover:underline cursor-pointer"
                >
                  {copiedKey === 'bkash' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>কপি হয়েছে</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>নম্বর কপি করুন</span>
                    </>
                  )}
                </button>
              </div>

              {/* Nagad Box */}
              <div className="rounded-xl border border-orange-100 bg-orange-50/40 p-3 flex flex-col items-center justify-center text-center space-y-2">
                <NagadLogo />
                <p className="text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
                  {settings.nagadNumber}
                </p>
                <button
                  type="button"
                  onClick={() => handleCopy(settings.nagadNumber, 'nagad')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#F26522] hover:underline cursor-pointer"
                >
                  {copiedKey === 'nagad' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>কপি হয়েছে</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>নম্বর কপি করুন</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="bg-[#fff3cd] border border-[#ffe69c] rounded-xl p-3.5 flex items-center justify-center gap-2.5 text-center">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
              <p className="text-sm font-bold text-slate-800 leading-snug">
                {settings.paymentNotice}
              </p>
            </div>
          </div>
        </div>

        {/* Benefits & Customer Care (আমাদের সুবিধাসমূহ) */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="bg-gradient-to-r from-[#137b36] to-[#1e9e49] text-white px-4 py-2.5 flex items-center gap-2 font-bold text-base">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>আমাদের সুবিধাসমূহ</span>
          </div>

          <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
            <ul className="space-y-1.5">
              {settings.benefits.map((benefit, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm font-semibold text-slate-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>

            <a
              href={`tel:${settings.phone}`}
              className="w-full bg-gradient-to-r from-[#137b36] to-[#1ea34d] hover:from-[#0f682d] hover:to-[#178a3f] text-white rounded-xl px-4 py-3 flex items-center justify-center gap-3 shadow-sm transition-colors"
            >
              <Headphones className="w-8 h-8 shrink-0" />
              <div className="text-left leading-tight">
                <div className="text-xs font-semibold text-emerald-100">গ্রাহক সেবা</div>
                <div className="text-lg sm:text-xl font-extrabold tabular-nums">
                  {settings.phone}
                </div>
              </div>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

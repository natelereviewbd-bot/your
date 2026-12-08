import React, { useState } from 'react';
import {
  Home,
  User,
  MessageCircle,
  Phone,
  Mail,
  MapPin,
  Database,
  ShieldCheck,
  Settings,
  X,
} from 'lucide-react';
import { SiteSettings } from '../types';
import { ShopBagLogo } from './ShopIllustrations';

interface StorefrontFooterProps {
  settings: SiteSettings;
  onScrollHome: () => void;
  onOpenAdmin: () => void;
}

export const StorefrontFooter: React.FC<StorefrontFooterProps> = ({
  settings,
  onScrollHome,
  onOpenAdmin,
}) => {
  const [infoModal, setInfoModal] = useState<'about' | 'contact' | 'security' | null>(null);

  return (
    <>
      <footer className="bg-[#071e4c] text-slate-200 mt-4">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Summary */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <ShopBagLogo className="w-11 h-11" />
              <span className="text-3xl font-extrabold text-[#ff3b3b]">{settings.shopName}</span>
            </div>
            <p className="text-sm text-sky-100 leading-relaxed font-medium">
              {settings.tagline}
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-2.5">
            <h3 className="text-base font-bold text-[#fbbf24]">দ্রুত লিংক</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={onScrollHome}
                  className="inline-flex items-center gap-2 hover:text-amber-300 transition-colors cursor-pointer"
                >
                  <Home className="w-4 h-4 text-sky-300" />
                  <span>হোম</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal('about')}
                  className="inline-flex items-center gap-2 hover:text-amber-300 transition-colors cursor-pointer"
                >
                  <User className="w-4 h-4 text-sky-300" />
                  <span>আমাদের সম্পর্কে</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal('contact')}
                  className="inline-flex items-center gap-2 hover:text-amber-300 transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 text-sky-300" />
                  <span>যোগাযোগ</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-2.5">
            <h3 className="text-base font-bold text-[#fbbf24]">যোগাযোগ করুন</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href={`tel:${settings.phone}`}
                  className="inline-flex items-center gap-2 hover:text-amber-300 transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4 text-sky-300 shrink-0" />
                  <span>{settings.phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${settings.email}`}
                  className="inline-flex items-center gap-2 hover:text-amber-300 transition-colors break-all"
                >
                  <Mail className="w-4 h-4 text-sky-300 shrink-0" />
                  <span>{settings.email}</span>
                </a>
              </li>
              <li className="inline-flex items-center gap-2">
                <MapPin className="w-4 h-4 text-sky-300 shrink-0" />
                <span>{settings.address}</span>
              </li>
            </ul>
          </div>

          {/* Security & Updates */}
          <div className="space-y-2.5">
            <h3 className="text-base font-bold text-[#fbbf24]">সুরক্ষা ও আপডেট</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex items-center gap-2 hover:text-amber-300 transition-colors cursor-pointer"
                >
                  <Database className="w-4 h-4 text-sky-300" />
                  <span>ডাটাবেজ ব্যাকআপ</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal('security')}
                  className="inline-flex items-center gap-2 hover:text-amber-300 transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-sky-300" />
                  <span>সিকিউরিটি আপডেট</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex items-center gap-2 hover:text-amber-300 transition-colors cursor-pointer"
                >
                  <Settings className="w-4 h-4 text-sky-300" />
                  <span>অ্যাডমিন প্যানেল</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Owner Bar */}
        <div className="border-t border-white/15 bg-[#05183d]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-3.5 flex flex-col md:flex-row items-center justify-between gap-2 text-xs sm:text-sm">
            <p className="text-slate-300 text-center md:text-left">{settings.copyrightText}</p>
            <p className="font-extrabold text-[#fbbf24] tracking-wide uppercase">
              {settings.ownerName}
            </p>
            <p className="inline-flex items-center gap-1.5 text-slate-200">
              <span>Made with</span>
              <span className="text-rose-500" aria-label="love">
                ♥
              </span>
              <span>in Bangladesh</span>
              {/* Bangladesh Flag SVG */}
              <svg viewBox="0 0 24 16" className="w-5 h-3.5 rounded-xs shrink-0" aria-hidden="true">
                <rect width="24" height="16" fill="#006A4E" />
                <circle cx="10.5" cy="8" r="4.5" fill="#F42A41" />
              </svg>
            </p>
          </div>
        </div>
      </footer>

      {/* Footer Info Modal */}
      {infoModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-[#082258] text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-bold text-base">
                {infoModal === 'about' && 'আমাদের সম্পর্কে'}
                {infoModal === 'contact' && 'যোগাযোগ করুন'}
                {infoModal === 'security' && 'সুরক্ষা ও নিরাপদ কেনাকাটা'}
              </h3>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-sm text-slate-700 leading-relaxed">
              {infoModal === 'about' && <p>{settings.aboutText}</p>}
              {infoModal === 'contact' && (
                <div className="space-y-2">
                  <p>
                    <strong>মোবাইল:</strong> {settings.phone}
                  </p>
                  <p>
                    <strong>ইমেইল:</strong> {settings.email}
                  </p>
                  <p>
                    <strong>ঠিকানা:</strong> {settings.address}
                  </p>
                </div>
              )}
              {infoModal === 'security' && (
                <p>
                  আমাদের ওয়েবসাইটের সকল পণ্য ও অর্ডার তথ্য ক্লাউড ফায়ারস্টোর ডাটাবেজে সুরক্ষিত থাকে। কেবল ভেরিফায়েড অ্যাডমিনই পণ্য ও অর্ডার পরিবর্তন করতে পারেন।
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

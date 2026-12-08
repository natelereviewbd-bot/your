import React, { useEffect, useState } from 'react';
import { X, LogIn, UserCheck, Package, Save } from 'lucide-react';
import { User, signInWithPopup } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import { FIELD_LIMITS, Order, UserProfile } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  profile: UserProfile | null;
  onProfileUpdated: (profile: UserProfile) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  user,
  profile,
  onProfileUpdated,
}) => {
  const [phone, setPhone] = useState(profile?.phone || '');
  const [address, setAddress] = useState(profile?.address || '');
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    setPhone(profile?.phone || '');
    setAddress(profile?.address || '');
  }, [profile]);

  useEffect(() => {
    if (!isOpen || !user) return;
    const loadMyOrders = async () => {
      setLoadingOrders(true);
      try {
        const q = query(
          collection(db, 'orders'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc'),
          limit(20)
        );
        const snap = await getDocs(q);
        setMyOrders(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) })));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'orders');
      } finally {
        setLoadingOrders(false);
      }
    };
    loadMyOrders();
  }, [isOpen, user]);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setStatusMsg('');
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const u = cred.user;
      const userRef = doc(db, 'users', u.uid);
      if (!profile) {
        const newProfile: UserProfile = {
          uid: u.uid,
          displayName: (u.displayName || 'গ্রাহক').slice(0, FIELD_LIMITS.customerNameMax),
          email: (u.email || 'user@example.com').slice(0, FIELD_LIMITS.emailMax),
          phone: '',
          address: '',
        };
        await setDoc(
          userRef,
          {
            ...newProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        onProfileUpdated(newProfile);
      }
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'লগইন করতে সমস্যা হয়েছে');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setStatusMsg('');
    const cleanPhone = phone.trim().slice(0, FIELD_LIMITS.phoneMax);
    const cleanAddress = address.trim().slice(0, FIELD_LIMITS.orderAddressMax);
    const cleanName = (user.displayName || 'গ্রাহক').slice(0, FIELD_LIMITS.customerNameMax);

    try {
      await setDoc(
        doc(db, 'users', user.uid),
        {
          uid: user.uid,
          displayName: cleanName,
          email: (user.email || 'user@example.com').slice(0, FIELD_LIMITS.emailMax),
          phone: cleanPhone,
          address: cleanAddress,
          createdAt: profile?.createdAt || serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      onProfileUpdated({
        uid: user.uid,
        displayName: cleanName,
        email: user.email || '',
        phone: cleanPhone,
        address: cleanAddress,
      });
      setStatusMsg('তথ্য সফলভাবে সংরক্ষণ করা হয়েছে!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
    } finally {
      setSaving(false);
    }
  };

  const statusLabels: Record<string, string> = {
    pending: 'অপেক্ষমান',
    confirmed: 'নিশ্চিত হয়েছে',
    shipped: 'ডেলিভারিতে আছে',
    delivered: 'সম্পন্ন হয়েছে',
    cancelled: 'বাতিল',
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="bg-[#082258] text-white px-5 py-4 flex items-center justify-between">
          <h2 className="font-bold text-lg flex items-center gap-2">
            <UserCheck className="w-5 h-5" />
            <span>{user ? 'আপনার অ্যাকাউন্ট ও অর্ডার' : 'লগইন / রেজিস্টার'}</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {!user ? (
            <div className="text-center space-y-4 py-4">
              <p className="text-sm text-slate-600">
                দ্রুত অর্ডার করতে এবং আপনার অর্ডার হিস্ট্রি দেখতে Google অ্যাকাউন্ট দিয়ে লগইন করুন।
              </p>
              {statusMsg && (
                <p className="text-xs font-semibold text-rose-600 bg-rose-50 p-2 rounded-lg">
                  {statusMsg}
                </p>
              )}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="w-full py-3 px-5 bg-[#0d63d4] hover:bg-[#094eb0] text-white font-bold rounded-xl shadow-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogIn className="w-5 h-5" />
                <span>Google দিয়ে লগইন / রেজিস্টার করুন</span>
              </button>
            </div>
          ) : (
            <>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-sm">
                <p className="font-bold text-slate-900">{user.displayName}</p>
                <p className="text-slate-600 text-xs">{user.email}</p>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-3">
                <h3 className="font-bold text-sm text-slate-800">ডেলিভারির ঠিকানা সেভ করুন</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="tel"
                    maxLength={FIELD_LIMITS.phoneMax}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="মোবাইল নম্বর"
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                  <input
                    type="text"
                    maxLength={FIELD_LIMITS.orderAddressMax}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="বিস্তারিত ঠিকানা"
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                {statusMsg && (
                  <p className="text-xs font-semibold text-emerald-700">{statusMsg}</p>
                )}
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0d63d4] text-white text-xs font-bold rounded-lg hover:bg-blue-700 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'সেভ হচ্ছে...' : 'তথ্য সংরক্ষণ করুন'}</span>
                </button>
              </form>

              <div className="space-y-2 pt-2 border-t border-slate-200">
                <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
                  <Package className="w-4 h-4 text-[#0d63d4]" />
                  <span>আপনার অর্ডারসমূহ</span>
                </h3>
                {loadingOrders ? (
                  <p className="text-xs text-slate-500">লোড হচ্ছে...</p>
                ) : myOrders.length === 0 ? (
                  <p className="text-xs text-slate-500">আপনার এখনো কোনো অর্ডার নেই।</p>
                ) : (
                  <div className="space-y-2">
                    {myOrders.map((ord) => (
                      <div
                        key={ord.id}
                        className="p-3 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 truncate">{ord.productName}</p>
                          <p className="text-slate-600 tabular-nums">
                            ৳ {ord.totalAmount.toLocaleString('en-US')} · {ord.paymentMethod.toUpperCase()}
                          </p>
                        </div>
                        <span className="font-bold text-[#0d63d4] shrink-0">
                          {statusLabels[ord.status] || ord.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

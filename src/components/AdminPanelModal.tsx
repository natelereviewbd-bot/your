import React, { useEffect, useState } from 'react';
import {
  X,
  Lock,
  LogIn,
  Package,
  ShoppingBag,
  Layers,
  Image as ImageIcon,
  Settings,
  Plus,
  Pencil,
  Trash2,
  Save,
  Upload,
  Download,
  RefreshCw,
  CheckCircle2,
  Database,
} from 'lucide-react';
import { User, signInWithPopup } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  ADMIN_PASSCODE,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  Category,
  FIELD_LIMITS,
  Order,
  OrderStatus,
  Product,
  SiteSettings,
} from '../types';
import { compressImageFile } from '../utils/imageCompressor';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_SETTINGS,
} from '../data/defaultStoreData';

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  settings: SiteSettings;
  categories: Category[];
  products: Product[];
  onRefreshStore: () => Promise<void>;
}

type AdminTab = 'orders' | 'products' | 'categories' | 'hero' | 'settings';

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  isOpen,
  onClose,
  user,
  settings,
  categories,
  products,
  onRefreshStore,
}) => {
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeVerified, setPasscodeVerified] = useState(false);
  const [passcodeError, setPasscodeError] = useState('');

  const [isAdminUser, setIsAdminUser] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [toastMsg, setToastMsg] = useState('');
  const [busy, setBusy] = useState(false);

  // Orders state
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Product editor state
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [pTitle, setPTitle] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pStock, setPStock] = useState('20');
  const [pCategoryId, setPCategoryId] = useState(categories[0]?.id || 'clothing');
  const [pImageUrl, setPImageUrl] = useState('');
  const [pDescription, setPDescription] = useState('');
  const [pPopular, setPPopular] = useState(true);

  // Category editor state
  const [catName, setCatName] = useState('');
  const [catIcon, setCatIcon] = useState<Category['iconType']>('tag');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);

  // Editable Settings draft
  const [draftSettings, setDraftSettings] = useState<SiteSettings>(settings);
  const [newBenefit, setNewBenefit] = useState('');

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (!categories.find((c) => c.id === pCategoryId) && categories.length > 0) {
      setPCategoryId(categories[0].id);
    }
  }, [categories, pCategoryId]);

  // Verify admin privileges once user is signed in and modal is open
  useEffect(() => {
    if (!isOpen || !passcodeVerified) return;
    const verifyAdmin = async () => {
      if (!user) {
        setIsAdminUser(false);
        return;
      }
      if (user.email === ADMIN_EMAIL && user.emailVerified) {
        setIsAdminUser(true);
        return;
      }
      setCheckingAdmin(true);
      try {
        const adminDoc = await getDoc(doc(db, 'admins', user.uid));
        setIsAdminUser(adminDoc.exists());
      } catch {
        setIsAdminUser(false);
      } finally {
        setCheckingAdmin(false);
      }
    };
    verifyAdmin();
  }, [isOpen, passcodeVerified, user]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3500);
  };

  const loadOrders = async () => {
    if (!isAdminUser) return;
    setLoadingOrders(true);
    try {
      const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(60));
      const snap = await getDocs(q);
      setOrders(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) })));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'orders');
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (isOpen && passcodeVerified && isAdminUser) {
      loadOrders();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, passcodeVerified, isAdminUser]);

  if (!isOpen) return null;

  const handlePasscodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcodeInput.trim() === ADMIN_PASSCODE) {
      setPasscodeVerified(true);
      setPasscodeError('');
    } else {
      setPasscodeError('ভুল অ্যাডমিন কোড! সঠিক কোড দিন (যেমন: nozrulshop03)');
    }
  };

  const handleAdminGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'লগইন ব্যর্থ হয়েছে');
    }
  };

  // Helper to ensure default settings/categories/products exist in Firestore before partial edits
  const saveSettingsToFirestore = async (nextSettings: SiteSettings, successText: string) => {
    setBusy(true);
    try {
      const sanitized: SiteSettings = {
        shopName: (nextSettings.shopName || DEFAULT_SETTINGS.shopName).slice(0, FIELD_LIMITS.shopNameMax),
        tagline: (nextSettings.tagline || '').slice(0, FIELD_LIMITS.taglineMax),
        phone: (nextSettings.phone || '').slice(0, FIELD_LIMITS.phoneMax),
        email: (nextSettings.email || '').slice(0, FIELD_LIMITS.emailMax),
        address: (nextSettings.address || '').slice(0, FIELD_LIMITS.addressMax),
        bkashNumber: (nextSettings.bkashNumber || '').slice(0, FIELD_LIMITS.phoneMax),
        nagadNumber: (nextSettings.nagadNumber || '').slice(0, FIELD_LIMITS.phoneMax),
        paymentNotice: (nextSettings.paymentNotice || '').slice(0, 200),
        ownerName: (nextSettings.ownerName || DEFAULT_SETTINGS.ownerName).slice(0, FIELD_LIMITS.ownerNameMax),
        copyrightText: (nextSettings.copyrightText || '').slice(0, FIELD_LIMITS.copyrightMax),
        aboutText: (nextSettings.aboutText || '').slice(0, FIELD_LIMITS.aboutTextMax),
        heroTitle: (nextSettings.heroTitle || '').slice(0, FIELD_LIMITS.heroTitleMax),
        heroSubtitle: (nextSettings.heroSubtitle || '').slice(0, FIELD_LIMITS.heroSubtitleMax),
        heroCtaText: (nextSettings.heroCtaText || '').slice(0, FIELD_LIMITS.heroCtaMax),
        heroImageUrl: (nextSettings.heroImageUrl || '').slice(0, FIELD_LIMITS.imageUrlMax),
        whyTitle: (nextSettings.whyTitle || '').slice(0, FIELD_LIMITS.whyTitleMax),
        whyPoints: (nextSettings.whyPoints || []).slice(0, 8),
        usps: (nextSettings.usps || []).slice(0, 6),
        benefits: (nextSettings.benefits || []).slice(0, 12),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'site_settings', 'main'), sanitized);
      await onRefreshStore();
      showToast(successText);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'site_settings/main');
    } finally {
      setBusy(false);
    }
  };

  const handleSeedDefaults = async () => {
    setBusy(true);
    try {
      await setDoc(doc(db, 'site_settings', 'main'), {
        ...DEFAULT_SETTINGS,
        updatedAt: serverTimestamp(),
      });
      for (const cat of DEFAULT_CATEGORIES) {
        await setDoc(doc(db, 'categories', cat.id), {
          name: cat.name,
          iconType: cat.iconType,
          orderIndex: cat.orderIndex,
          updatedAt: serverTimestamp(),
        });
      }
      for (const prod of DEFAULT_PRODUCTS) {
        await setDoc(doc(db, 'products', prod.id), {
          title: prod.title,
          price: prod.price,
          stock: prod.stock,
          categoryId: prod.categoryId,
          categoryName: prod.categoryName,
          imageUrl: prod.imageUrl,
          description: prod.description,
          isPopular: prod.isPopular,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await onRefreshStore();
      showToast('সকল ডিফল্ট ক্যাটাগরি, পণ্য ও সেটিংস ডাটাবেজে সংরক্ষণ হয়েছে!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'products');
    } finally {
      setBusy(false);
    }
  };

  // Product Handlers
  const resetProductForm = () => {
    setEditingProductId(null);
    setPTitle('');
    setPPrice('');
    setPStock('20');
    setPCategoryId(categories[0]?.id || 'clothing');
    setPImageUrl('');
    setPDescription('');
    setPPopular(true);
  };

  const startEditProduct = (prod: Product) => {
    setEditingProductId(prod.id);
    setPTitle(prod.title);
    setPPrice(String(prod.price));
    setPStock(String(prod.stock));
    setPCategoryId(prod.categoryId);
    setPImageUrl(prod.imageUrl);
    setPDescription(prod.description);
    setPPopular(prod.isPopular);
  };

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 520);
      setPImageUrl(compressed);
      showToast('ছবি সফলভাবে প্রস্তুত হয়েছে!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'ছবি আপলোড সমস্যা');
    }
  };

  const handleHeroImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 960);
      setDraftSettings((prev) => ({ ...prev, heroImageUrl: compressed }));
      showToast('ব্যানার ছবি প্রস্তুত হয়েছে! নিচের "সেভ করুন" বাটনে ক্লিক করুন।');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'ছবি আপলোড সমস্যা');
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = pTitle.trim().slice(0, FIELD_LIMITS.productTitleMax);
    const numPrice = Math.max(0, Number(pPrice) || 0);
    const numStock = Math.max(0, Math.floor(Number(pStock) || 0));
    const cat = categories.find((c) => c.id === pCategoryId) || categories[0];

    if (!cleanTitle || !cat) {
      showToast('পণ্যের নাম ও ক্যাটাগরি দিন।');
      return;
    }

    setBusy(true);
    const targetId = editingProductId || `prod_${Date.now()}`;
    const path = `products/${targetId}`;
    try {
      const existingSnap = editingProductId ? await getDoc(doc(db, 'products', targetId)) : null;
      const payload = {
        title: cleanTitle,
        price: numPrice,
        stock: numStock,
        categoryId: cat.id,
        categoryName: cat.name.slice(0, FIELD_LIMITS.categoryNameMax),
        imageUrl: pImageUrl.trim().slice(0, FIELD_LIMITS.imageUrlMax),
        description: pDescription.trim().slice(0, FIELD_LIMITS.productDescMax),
        isPopular: pPopular,
        createdAt: existingSnap?.exists() ? existingSnap.data().createdAt : serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'products', targetId), payload);
      await onRefreshStore();
      resetProductForm();
      showToast(editingProductId ? 'পণ্য আপডেট করা হয়েছে!' : 'নতুন পণ্য যোগ করা হয়েছে!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'products', id));
      await onRefreshStore();
      showToast('পণ্য মুছে ফেলা হয়েছে!');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${id}`);
    } finally {
      setBusy(false);
    }
  };

  // Category Handlers
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = catName.trim().slice(0, FIELD_LIMITS.categoryNameMax);
    if (!cleanName) return;
    setBusy(true);
    const id = editingCatId || `cat_${Date.now()}`;
    try {
      const existingCat = categories.find((c) => c.id === id);
      await setDoc(doc(db, 'categories', id), {
        name: cleanName,
        iconType: catIcon,
        orderIndex: existingCat ? existingCat.orderIndex : categories.length + 1,
        updatedAt: serverTimestamp(),
      });
      await onRefreshStore();
      setCatName('');
      setEditingCatId(null);
      showToast('ক্যাটাগরি সংরক্ষণ করা হয়েছে!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `categories/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'categories', id));
      await onRefreshStore();
      showToast('ক্যাটাগরি মুছে ফেলা হয়েছে!');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `categories/${id}`);
    } finally {
      setBusy(false);
    }
  };

  // Order Status Handler
  const handleOrderStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setBusy(true);
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)));
      showToast('অর্ডার স্ট্যাটাস আপডেট হয়েছে!');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'orders', orderId));
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      showToast('অর্ডার মুছে ফেলা হয়েছে!');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `orders/${orderId}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadBackup = () => {
    const backup = {
      exportedAt: new Date().toISOString(),
      settings: draftSettings,
      categories,
      products,
      orders,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shop-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('ডাটাবেজ ব্যাকআপ ডাউনলোড শুরু হয়েছে!');
  };

  const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;
  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-2xl w-full max-w-5xl max-h-[92vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Top Modal Header */}
        <div className="bg-[#082258] text-white px-5 py-3.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <Settings className="w-5 h-5 text-sky-300" />
            <h2 className="font-bold text-base sm:text-lg">
              অ্যাডমিন প্যানেল — সম্পূর্ণ ওয়েবসাইট নিয়ন্ত্রণ
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="অ্যাডমিন প্যানেল বন্ধ করুন"
            className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toast Notification */}
        {toastMsg && (
          <div className="bg-emerald-600 text-white text-xs sm:text-sm font-bold px-4 py-2 flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Step 1: Passcode Lock Screen */}
        {!passcodeVerified ? (
          <div className="p-8 max-w-md mx-auto w-full my-auto text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-blue-50 text-[#0d63d4] flex items-center justify-center mx-auto">
              <Lock className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900">অ্যাডমিন কোড দিন</h3>
            <p className="text-sm text-slate-600">
              পণ্য, ব্যানার, পেমেন্ট নম্বর ও অর্ডার পরিবর্তন করতে অ্যাডমিন পাসকোড প্রবেশ করান।
            </p>
            <form onSubmit={handlePasscodeSubmit} className="space-y-3">
              <input
                type="password"
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="অ্যাডমিন কোড লিখুন..."
                autoFocus
                className="w-full px-4 py-3 text-center text-base font-bold tracking-wider border border-slate-300 rounded-xl focus:border-[#0d63d4] focus:outline-none"
              />
              {passcodeError && (
                <p className="text-xs font-bold text-rose-600">{passcodeError}</p>
              )}
              <button
                type="submit"
                className="w-full py-3 bg-[#0d63d4] hover:bg-[#094eb0] text-white font-bold rounded-xl shadow-sm cursor-pointer"
              >
                আনলক করুন
              </button>
            </form>
          </div>
        ) : !user || (!isAdminUser && !checkingAdmin) ? (
          /* Step 2: Secure Google Admin Verification */
          <div className="p-8 max-w-md mx-auto w-full my-auto text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900">ক্লাউড ডাটাবেজ ভেরিফিকেশন</h3>
            {user ? (
              <div className="space-y-3">
                <p className="text-sm text-rose-600 font-semibold">
                  বর্তমান অ্যাকাউন্ট ({user.email}) অ্যাডমিন হিসেবে অনুমোদিত নয়। অনুগ্রহ করে{' '}
                  <strong>{ADMIN_EMAIL}</strong> দিয়ে লগইন করুন।
                </p>
                <button
                  type="button"
                  onClick={handleAdminGoogleLogin}
                  className="w-full py-3 px-4 bg-[#0d63d4] hover:bg-[#094eb0] text-white font-bold rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-5 h-5" />
                  <span>অ্যাডমিন Google অ্যাকাউন্ট দিয়ে লগইন করুন</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-slate-600">
                  কোড যাচাই সম্পন্ন! এবার নিরাপদে ডাটাবেজ পরিবর্তন করতে আপনার অ্যাডমিন Google অ্যাকাউন্ট ({ADMIN_EMAIL}) দিয়ে লগইন করুন।
                </p>
                <button
                  type="button"
                  onClick={handleAdminGoogleLogin}
                  className="w-full py-3 px-4 bg-[#0d63d4] hover:bg-[#094eb0] text-white font-bold rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-5 h-5" />
                  <span>Google দিয়ে অ্যাডমিন লগইন করুন</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Step 3: Full Easy-to-Use Admin Dashboard */
          <div className="flex flex-col flex-1 overflow-hidden">
            {/* Navigation Tabs */}
            <div className="bg-slate-100 border-b border-slate-200 px-3 sm:px-5 py-2 flex items-center gap-1.5 overflow-x-auto shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  activeTab === 'orders'
                    ? 'bg-[#0d63d4] text-white shadow-xs'
                    : 'bg-white text-slate-700 hover:bg-slate-200'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>অর্ডারসমূহ ({orders.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('products')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  activeTab === 'products'
                    ? 'bg-[#0d63d4] text-white shadow-xs'
                    : 'bg-white text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Package className="w-4 h-4" />
                <span>পণ্য ({products.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('categories')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  activeTab === 'categories'
                    ? 'bg-[#0d63d4] text-white shadow-xs'
                    : 'bg-white text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>ক্যাটাগরি ও সুবিধা</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('hero')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  activeTab === 'hero'
                    ? 'bg-[#0d63d4] text-white shadow-xs'
                    : 'bg-white text-slate-700 hover:bg-slate-200'
                }`}
              >
                <ImageIcon className="w-4 h-4" />
                <span>ব্যানার ও ব্র্যান্ড</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  activeTab === 'settings'
                    ? 'bg-[#0d63d4] text-white shadow-xs'
                    : 'bg-white text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Settings className="w-4 h-4" />
                <span>যোগাযোগ, পেমেন্ট ও ব্যাকআপ</span>
              </button>
            </div>

            {/* Tab Content Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-slate-50">
              {/* TAB 1: ORDERS */}
              {activeTab === 'orders' && (
                <div className="space-y-4">
                  {/* KPI Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-white rounded-xl border border-slate-200 p-3.5">
                      <p className="text-xs font-semibold text-slate-500">মোট অর্ডার</p>
                      <p className="text-2xl font-extrabold text-slate-900 tabular-nums">{orders.length}</p>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-3.5">
                      <p className="text-xs font-semibold text-slate-500">অপেক্ষমান অর্ডার</p>
                      <p className="text-2xl font-extrabold text-amber-600 tabular-nums">{pendingOrdersCount}</p>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-3.5">
                      <p className="text-xs font-semibold text-slate-500">মোট বিক্রি</p>
                      <p className="text-2xl font-extrabold text-emerald-700 tabular-nums">
                        ৳ {totalRevenue.toLocaleString('en-US')}
                      </p>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-3.5">
                      <p className="text-xs font-semibold text-slate-500">মোট পণ্য</p>
                      <p className="text-2xl font-extrabold text-[#0d63d4] tabular-nums">{products.length}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-base text-slate-900">কাস্টমার অর্ডারের তালিকা</h3>
                    <button
                      type="button"
                      onClick={loadOrders}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${loadingOrders ? 'animate-spin' : ''}`} />
                      <span>রিফ্রেশ করুন</span>
                    </button>
                  </div>

                  {orders.length === 0 ? (
                    <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                      এখনো কোনো অর্ডার আসেনি।
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {orders.map((ord) => (
                        <div
                          key={ord.id}
                          className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1 text-sm">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-extrabold text-slate-900">{ord.customerName}</span>
                              <span className="text-xs font-bold text-[#0d63d4] tabular-nums">
                                ({ord.phone})
                              </span>
                            </div>
                            <p className="text-xs text-slate-600">ঠিকানা: {ord.address}</p>
                            <p className="text-xs font-bold text-slate-800">
                              পণ্য: {ord.productName} ·{' '}
                              <span className="text-[#c81e1e] tabular-nums">
                                ৳ {ord.totalAmount.toLocaleString('en-US')}
                              </span>{' '}
                              · পেমেন্ট: {ord.paymentMethod.toUpperCase()}
                              {ord.transactionId ? ` (TrxID: ${ord.transactionId})` : ''}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <select
                              value={ord.status}
                              disabled={busy}
                              onChange={(e) =>
                                handleOrderStatusChange(ord.id, e.target.value as OrderStatus)
                              }
                              className="px-3 py-1.5 text-xs font-bold rounded-lg border border-slate-300 bg-slate-50"
                            >
                              <option value="pending">অপেক্ষমান</option>
                              <option value="confirmed">নিশ্চিত</option>
                              <option value="shipped">ডেলিভারিতে</option>
                              <option value="delivered">সম্পন্ন</option>
                              <option value="cancelled">বাতিল</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => handleDeleteOrder(ord.id)}
                              disabled={busy}
                              className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                              title="অর্ডার মুছুন"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: PRODUCTS */}
              {activeTab === 'products' && (
                <div className="space-y-5">
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs sm:text-sm text-amber-900 font-semibold flex items-center gap-2">
                      <Database className="w-4 h-4 shrink-0" />
                      <span>প্রথমবার ব্যবহার করলে অথবা রিসেট করতে চাইলে ডিফল্ট ৬টি পণ্য ও সেটিংস সেভ করুন:</span>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleSeedDefaults}
                      className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg cursor-pointer shrink-0"
                    >
                      ডিফল্ট ডাটা ডাটাবেজে সেভ করুন
                    </button>
                  </div>

                  {/* Add / Edit Product Form */}
                  <form
                    onSubmit={handleSaveProduct}
                    className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 space-y-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                        <Plus className="w-5 h-5 text-[#0d63d4]" />
                        <span>{editingProductId ? 'পণ্য পরিবর্তন করুন' : 'নতুন পণ্য যোগ করুন'}</span>
                      </h3>
                      {editingProductId && (
                        <button
                          type="button"
                          onClick={resetProductForm}
                          className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
                        >
                          বাতিল করুন
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">পণ্যের নাম *</label>
                        <input
                          type="text"
                          required
                          maxLength={FIELD_LIMITS.productTitleMax}
                          value={pTitle}
                          onChange={(e) => setPTitle(e.target.value)}
                          placeholder="যেমন: কটন টি-শার্ট"
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">দাম (৳) *</label>
                        <input
                          type="number"
                          required
                          min={0}
                          value={pPrice}
                          onChange={(e) => setPPrice(e.target.value)}
                          placeholder="350"
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">স্টক (পিস) *</label>
                        <input
                          type="number"
                          required
                          min={0}
                          value={pStock}
                          onChange={(e) => setPStock(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">ক্যাটাগরি *</label>
                        <select
                          value={pCategoryId}
                          onChange={(e) => setPCategoryId(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        >
                          {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          ছবির লিংক (URL) অথবা নিচের বাটন থেকে ছবি আপলোড করুন
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={pImageUrl}
                            onChange={(e) => setPImageUrl(e.target.value)}
                            placeholder="ছবির লিংক বা আপলোড..."
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                          />
                          <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg text-xs font-bold text-slate-800 cursor-pointer shrink-0">
                            <Upload className="w-4 h-4" />
                            <span>আপলোড</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleProductImageUpload}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">বিস্তারিত বিবরণ</label>
                        <input
                          type="text"
                          maxLength={FIELD_LIMITS.productDescMax}
                          value={pDescription}
                          onChange={(e) => setPDescription(e.target.value)}
                          placeholder="পণ্য সম্পর্কে সংক্ষিপ্ত বিবরণ লিখুন..."
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={pPopular}
                          onChange={(e) => setPPopular(e.target.checked)}
                          className="w-4 h-4 accent-[#0d63d4]"
                        />
                        <span>জনপ্রিয় পণ্য হিসেবে দেখান</span>
                      </label>

                      <button
                        type="submit"
                        disabled={busy}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0d63d4] hover:bg-[#094eb0] text-white text-sm font-bold rounded-lg shadow-xs cursor-pointer"
                      >
                        <Save className="w-4 h-4" />
                        <span>{editingProductId ? 'আপডেট সেভ করুন' : 'পণ্য যোগ করুন'}</span>
                      </button>
                    </div>
                  </form>

                  {/* Product List */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {products.map((prod) => (
                      <div
                        key={prod.id}
                        className="bg-white rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-12 h-12 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0">
                            {prod.imageUrl ? (
                              <img
                                src={prod.imageUrl}
                                alt={prod.title}
                                className="w-full h-full object-contain"
                              />
                            ) : (
                              <Package className="w-5 h-5 text-slate-400" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">{prod.title}</p>
                            <p className="text-xs text-slate-600 tabular-nums">
                              ৳ {prod.price.toLocaleString('en-US')} · স্টক: {prod.stock} · {prod.categoryName}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditProduct(prod)}
                            className="p-2 text-[#0d63d4] hover:bg-blue-50 rounded-lg cursor-pointer"
                            title="এডিট করুন"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(prod.id)}
                            className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                            title="মুছে ফেলুন"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: CATEGORIES & BENEFITS */}
              {activeTab === 'categories' && (
                <div className="space-y-5">
                  <form
                    onSubmit={handleSaveCategory}
                    className="bg-white rounded-xl border border-slate-200 p-4 space-y-3"
                  >
                    <h3 className="font-extrabold text-base text-slate-900">
                      {editingCatId ? 'ক্যাটাগরি পরিবর্তন করুন' : 'নতুন ক্যাটাগরি যোগ করুন'}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.categoryNameMax}
                        value={catName}
                        onChange={(e) => setCatName(e.target.value)}
                        placeholder="ক্যাটাগরির নাম"
                        className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                      <select
                        value={catIcon}
                        onChange={(e) => setCatIcon(e.target.value as Category['iconType'])}
                        className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      >
                        <option value="shirt">পোশাক (টি-শার্ট)</option>
                        <option value="smartphone">ইলেকট্রনিক্স (ফোন)</option>
                        <option value="home">গৃহস্থালি (ঘর)</option>
                        <option value="book">বই ও স্টেশনারি</option>
                        <option value="sparkles">কসমেটিকস</option>
                        <option value="trophy">খেলাধুলা (ফুটবল)</option>
                        <option value="tag">সাধারণ ট্যাগ</option>
                      </select>
                      <button
                        type="submit"
                        disabled={busy}
                        className="px-4 py-2 bg-[#0d63d4] text-white text-sm font-bold rounded-lg hover:bg-blue-700 cursor-pointer"
                      >
                        {editingCatId ? 'আপডেট করুন' : 'যোগ করুন'}
                      </button>
                    </div>
                  </form>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {categories.map((cat) => (
                      <div
                        key={cat.id}
                        className="bg-white rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-2"
                      >
                        <span className="text-sm font-bold text-slate-800 truncate">{cat.name}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCatId(cat.id);
                              setCatName(cat.name);
                              setCatIcon(cat.iconType);
                            }}
                            className="p-1.5 text-[#0d63d4] hover:bg-blue-50 rounded-lg cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(cat.id)}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Benefits & USP Editor */}
                  <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-4">
                    <h3 className="font-extrabold text-base text-slate-900">
                      আমাদের সুবিধাসমূহ (ডান পাশের সবুজ বক্স)
                    </h3>
                    <div className="space-y-2">
                      {draftSettings.benefits.map((b, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={b}
                            onChange={(e) => {
                              const next = [...draftSettings.benefits];
                              next[idx] = e.target.value;
                              setDraftSettings((prev) => ({ ...prev, benefits: next }));
                            }}
                            className="flex-1 px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = draftSettings.benefits.filter((_, i) => i !== idx);
                              setDraftSettings((prev) => ({ ...prev, benefits: next }));
                            }}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={newBenefit}
                        onChange={(e) => setNewBenefit(e.target.value)}
                        placeholder="নতুন সুবিধা যোগ করুন..."
                        className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newBenefit.trim()) return;
                          setDraftSettings((prev) => ({
                            ...prev,
                            benefits: [...prev.benefits, newBenefit.trim()].slice(0, 12),
                          }));
                          setNewBenefit('');
                        }}
                        className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-lg cursor-pointer"
                      >
                        যোগ করুন
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        saveSettingsToFirestore(draftSettings, 'সুবিধাসমূহ সেভ করা হয়েছে!')
                      }
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0d63d4] text-white text-sm font-bold rounded-lg cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>সুবিধাসমূহ সেভ করুন</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 4: HERO BANNER & BRANDING */}
              {activeTab === 'hero' && (
                <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 space-y-4">
                  <h3 className="font-extrabold text-base text-slate-900">
                    শপের নাম, ট্যাগলাইন ও হিরো ব্যানার পরিবর্তন করুন
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">দোকানের নাম (লোগো টেক্সট)</label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.shopNameMax}
                        value={draftSettings.shopName}
                        onChange={(e) =>
                          setDraftSettings((prev) => ({ ...prev, shopName: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">উপরের স্লোগান (Tagline)</label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.taglineMax}
                        value={draftSettings.tagline}
                        onChange={(e) =>
                          setDraftSettings((prev) => ({ ...prev, tagline: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ব্যানার বড় শিরোনাম</label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.heroTitleMax}
                        value={draftSettings.heroTitle}
                        onChange={(e) =>
                          setDraftSettings((prev) => ({ ...prev, heroTitle: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ব্যানার উপ-শিরোনাম</label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.heroSubtitleMax}
                        value={draftSettings.heroSubtitle}
                        onChange={(e) =>
                          setDraftSettings((prev) => ({ ...prev, heroSubtitle: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">বাটনের লেখা (CTA)</label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.heroCtaMax}
                        value={draftSettings.heroCtaText}
                        onChange={(e) =>
                          setDraftSettings((prev) => ({ ...prev, heroCtaText: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">লাল ফিতার শিরোনাম (কেন কিনবেন?)</label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.whyTitleMax}
                        value={draftSettings.whyTitle}
                        onChange={(e) =>
                          setDraftSettings((prev) => ({ ...prev, whyTitle: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      ব্যানার ছবি পরিবর্তন (URL দিন অথবা ছবি আপলোড করুন)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={draftSettings.heroImageUrl}
                        onChange={(e) =>
                          setDraftSettings((prev) => ({ ...prev, heroImageUrl: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg text-xs font-bold text-slate-800 cursor-pointer shrink-0">
                        <Upload className="w-4 h-4" />
                        <span>আপলোড</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleHeroImageUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700">
                      ব্যানারের ৩টি বৈশিষ্ট্য (কেন শপ থেকে কেনাকাটা করবেন?)
                    </label>
                    {draftSettings.whyPoints.map((pt, idx) => (
                      <input
                        key={idx}
                        type="text"
                        value={pt}
                        onChange={(e) => {
                          const next = [...draftSettings.whyPoints];
                          next[idx] = e.target.value;
                          setDraftSettings((prev) => ({ ...prev, whyPoints: next }));
                        }}
                        className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      saveSettingsToFirestore(draftSettings, 'ব্যানার ও ব্র্যান্ডিং আপডেট হয়েছে!')
                    }
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0d63d4] hover:bg-[#094eb0] text-white text-sm font-bold rounded-lg cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>পরিবর্তন সেভ করুন</span>
                  </button>
                </div>
              )}

              {/* TAB 5: CONTACT, PAYMENT, FOOTER & BACKUP */}
              {activeTab === 'settings' && (
                <div className="space-y-5">
                  <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 space-y-4">
                    <h3 className="font-extrabold text-base text-slate-900">
                      যোগাযোগ, বিকাশ/নগদ ও ফুটার সেটিংস
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">মোবাইল / হেল্পলাইন</label>
                        <input
                          type="text"
                          maxLength={FIELD_LIMITS.phoneMax}
                          value={draftSettings.phone}
                          onChange={(e) =>
                            setDraftSettings((prev) => ({ ...prev, phone: e.target.value }))
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">ইমেইল</label>
                        <input
                          type="email"
                          maxLength={FIELD_LIMITS.emailMax}
                          value={draftSettings.email}
                          onChange={(e) =>
                            setDraftSettings((prev) => ({ ...prev, email: e.target.value }))
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">ঠিকানা</label>
                        <input
                          type="text"
                          maxLength={FIELD_LIMITS.addressMax}
                          value={draftSettings.address}
                          onChange={(e) =>
                            setDraftSettings((prev) => ({ ...prev, address: e.target.value }))
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">বিকাশ নম্বর</label>
                        <input
                          type="text"
                          maxLength={FIELD_LIMITS.phoneMax}
                          value={draftSettings.bkashNumber}
                          onChange={(e) =>
                            setDraftSettings((prev) => ({ ...prev, bkashNumber: e.target.value }))
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">নগদ নম্বর</label>
                        <input
                          type="text"
                          maxLength={FIELD_LIMITS.phoneMax}
                          value={draftSettings.nagadNumber}
                          onChange={(e) =>
                            setDraftSettings((prev) => ({ ...prev, nagadNumber: e.target.value }))
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">পেমেন্ট নির্দেশনা</label>
                        <input
                          type="text"
                          maxLength={200}
                          value={draftSettings.paymentNotice}
                          onChange={(e) =>
                            setDraftSettings((prev) => ({ ...prev, paymentNotice: e.target.value }))
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">মালিকের নাম (Owner Credit)</label>
                        <input
                          type="text"
                          maxLength={FIELD_LIMITS.ownerNameMax}
                          value={draftSettings.ownerName}
                          onChange={(e) =>
                            setDraftSettings((prev) => ({ ...prev, ownerName: e.target.value }))
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">কপিরাইট লেখা</label>
                        <input
                          type="text"
                          maxLength={FIELD_LIMITS.copyrightMax}
                          value={draftSettings.copyrightText}
                          onChange={(e) =>
                            setDraftSettings((prev) => ({ ...prev, copyrightText: e.target.value }))
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">আমাদের সম্পর্কে (About Us)</label>
                      <textarea
                        rows={3}
                        maxLength={FIELD_LIMITS.aboutTextMax}
                        value={draftSettings.aboutText}
                        onChange={(e) =>
                          setDraftSettings((prev) => ({ ...prev, aboutText: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          saveSettingsToFirestore(draftSettings, 'সকল সেটিংস সফলভাবে সেভ হয়েছে!')
                        }
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0d63d4] hover:bg-[#094eb0] text-white text-sm font-bold rounded-lg cursor-pointer"
                      >
                        <Save className="w-4 h-4" />
                        <span>সব সেটিংস সেভ করুন</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleDownloadBackup}
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs sm:text-sm font-bold rounded-lg cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>ডাটাবেজ ব্যাকআপ ডাউনলোড (JSON)</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

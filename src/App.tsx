import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
} from 'firebase/firestore';
import { CheckCircle2, X } from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType, testConnection } from './firebase';
import {
  CartItem,
  Category,
  PaymentMethod,
  Product,
  SiteSettings,
  UserProfile,
} from './types';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_SETTINGS,
} from './data/defaultStoreData';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StorefrontHeader } from './components/StorefrontHeader';
import { HeroAndSearch } from './components/HeroAndSearch';
import { ProductGrid } from './components/ProductGrid';
import { ProductDetailModal } from './components/ProductDetailModal';
import { OrderPaymentBenefits } from './components/OrderPaymentBenefits';
import { StorefrontFooter } from './components/StorefrontFooter';
import { CartDrawer } from './components/CartDrawer';
import { AuthModal } from './components/AuthModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { OrderModal } from './components/OrderModal';

function StorefrontApp() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);

  const [activeCategoryId, setActiveCategoryId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAllProducts, setShowAllProducts] = useState<boolean>(false);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('shop_cart_v1');
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [orderTargetProduct, setOrderTargetProduct] = useState<Product | null>(null);
  const [orderInitialQty, setOrderInitialQty] = useState<number>(1);
  const [isCartCheckout, setIsCartCheckout] = useState<boolean>(false);

  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  const [cartToast, setCartToast] = useState('');
  const [orderReceipt, setOrderReceipt] = useState<{
    orderId: string;
    customerName: string;
    productName: string;
    totalAmount: number;
    paymentMethod: PaymentMethod;
  } | null>(null);

  // Persist cart locally
  useEffect(() => {
    try {
      localStorage.setItem('shop_cart_v1', JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  // Fetch public catalog & settings from Firestore
  const loadStoreData = useCallback(async () => {
    try {
      const [settingsSnap, catSnap, prodSnap] = await Promise.all([
        getDoc(doc(db, 'site_settings', 'main')),
        getDocs(query(collection(db, 'categories'), orderBy('orderIndex', 'asc'), limit(30))),
        getDocs(query(collection(db, 'products'), limit(100))),
      ]);

      if (settingsSnap.exists()) {
        setSettings({
          ...DEFAULT_SETTINGS,
          ...(settingsSnap.data() as Partial<SiteSettings>),
        });
      } else {
        setSettings(DEFAULT_SETTINGS);
      }

      if (!catSnap.empty) {
        setCategories(
          catSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Category, 'id'>),
          }))
        );
      } else {
        setCategories(DEFAULT_CATEGORIES);
      }

      if (!prodSnap.empty) {
        setProducts(
          prodSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Product, 'id'>),
          }))
        );
      } else {
        setProducts(DEFAULT_PRODUCTS);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, 'site_settings/main');
    }
  }, []);

  useEffect(() => {
    testConnection();
    loadStoreData();
  }, [loadStoreData]);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        try {
          const profSnap = await getDoc(doc(db, 'users', u.uid));
          if (profSnap.exists()) {
            setUserProfile(profSnap.data() as UserProfile);
          } else {
            setUserProfile(null);
          }
        } catch {
          setUserProfile(null);
        }
      } else {
        setUserProfile(null);
      }
    });
    return unsub;
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat = activeCategoryId === 'all' || p.categoryId === activeCategoryId;
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [products, activeCategoryId, searchQuery]);

  const handleAddToCart = (product: Product, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(product.stock || 99, item.quantity + qty) }
            : item
        );
      }
      return [...prev, { product, quantity: qty }];
    });
    setCartToast(`"${product.title}" কার্টে যোগ করা হয়েছে!`);
    setTimeout(() => setCartToast(''), 2500);
  };

  const handleUpdateCartQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleProceedCartToOrder = () => {
    if (cart.length === 0) return;
    setIsCartCheckout(true);
    setOrderTargetProduct(null);
    setIsCartOpen(false);
    setIsOrderModalOpen(true);
  };

  const handleDirectOrderFromProduct = (product: Product, qty: number) => {
    setIsCartCheckout(false);
    setOrderTargetProduct(product);
    setOrderInitialQty(qty);
    setIsOrderModalOpen(true);
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#eef3f9]">
      <StorefrontHeader
        settings={settings}
        categories={categories}
        activeCategoryId={activeCategoryId}
        onSelectCategory={(catId) => {
          setActiveCategoryId(catId);
        }}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        user={user}
        onSignOut={() => signOut(auth)}
      />

      <main className="flex-1">
        <HeroAndSearch
          settings={settings}
          categories={categories}
          activeCategoryId={activeCategoryId}
          onSelectCategory={setActiveCategoryId}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onShopNow={() => {
            document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        <ProductGrid
          products={filteredProducts}
          categories={categories}
          activeCategoryId={activeCategoryId}
          searchQuery={searchQuery}
          showAll={showAllProducts}
          onToggleShowAll={() => setShowAllProducts((s) => !s)}
          onResetFilters={() => {
            setActiveCategoryId('all');
            setSearchQuery('');
            setShowAllProducts(false);
          }}
          onViewProduct={setSelectedProduct}
          onOrderNow={(p) => handleDirectOrderFromProduct(p, 1)}
        />

        <OrderPaymentBenefits settings={settings} />
      </main>

      <StorefrontFooter
        settings={settings}
        onScrollHome={() => {
          setActiveCategoryId('all');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAdmin={() => setIsAdminOpen(true)}
      />

      {/* Cart Feedback Toast */}
      {cartToast && (
        <div className="fixed bottom-5 right-5 z-40 bg-[#082258] text-white text-sm font-bold px-4 py-3 rounded-xl shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{cartToast}</span>
        </div>
      )}

      {/* Order Confirmation Receipt Modal */}
      {orderReceipt && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-emerald-600 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-lg">
                <CheckCircle2 className="w-6 h-6" />
                <span>অর্ডার সফলভাবে গৃহীত হয়েছে!</span>
              </div>
              <button
                type="button"
                onClick={() => setOrderReceipt(null)}
                className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-sm text-slate-700">
              <p>
                ধন্যবাদ <strong>{orderReceipt.customerName}</strong>! আপনার অর্ডারটি সফলভাবে জমা হয়েছে। আমাদের প্রতিনিধি শীঘ্রই আপনার সাথে যোগাযোগ করবেন।
              </p>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1.5 text-xs">
                <p>
                  <strong>অর্ডার আইডি:</strong> <span className="font-mono">{orderReceipt.orderId}</span>
                </p>
                <p>
                  <strong>পণ্য:</strong> {orderReceipt.productName}
                </p>
                <p>
                  <strong>মোট মূল্য:</strong>{' '}
                  <span className="font-bold text-[#c81e1e] tabular-nums">
                    ৳ {orderReceipt.totalAmount.toLocaleString('en-US')}
                  </span>
                </p>
                <p>
                  <strong>পেমেন্ট পদ্ধতি:</strong> {orderReceipt.paymentMethod.toUpperCase()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOrderReceipt(null)}
                className="w-full py-2.5 bg-[#0d63d4] text-white font-bold rounded-xl cursor-pointer"
              >
                ঠিক আছে
              </button>
            </div>
          </div>
        </div>
      )}

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onOrderNow={handleDirectOrderFromProduct}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onProceedToOrder={handleProceedCartToOrder}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        user={user}
        profile={userProfile}
        onProfileUpdated={setUserProfile}
      />

      <OrderModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        settings={settings}
        selectedProduct={orderTargetProduct}
        initialQty={orderInitialQty}
        cart={cart}
        isCartCheckout={isCartCheckout}
        user={user}
        savedPhone={userProfile?.phone}
        savedAddress={userProfile?.address}
        onOrderSuccess={(summary) => {
          setOrderReceipt(summary);
          if (isCartCheckout) {
            setCart([]);
          }
        }}
      />

      <AdminPanelModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        user={user}
        settings={settings}
        categories={categories}
        products={products}
        onRefreshStore={loadStoreData}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StorefrontApp />
    </ErrorBoundary>
  );
}

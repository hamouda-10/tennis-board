import { useCallback, useEffect, useState } from 'react';
import { AcademySection } from './components/AcademySection';
import { BookingSection } from './components/BookingSection';
import { CartCheckoutDrawer, DrawerView } from './components/CartCheckoutDrawer';
import { ClubPages } from './components/ClubPages';
import { FilmStage, StageScrollState } from './components/FilmStage';
import { Footer } from './components/Footer';
import { Navbar, NavTone } from './components/Navbar';
import { ProductModal } from './components/ProductModal';
import { ShopSection } from './components/ShopSection';
import { CartItem, SavedOrder } from './data/egyptPayments';
import { Product } from './data/products';

const CART_KEY = 'bellacorte-cart';
const ORDERS_KEY = 'bellacorte-orders';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [stageState, setStageState] = useState<StageScrollState>({
    reveal: 0,
    exitProgress: 0,
    isOpen: false,
    ending: 0,
  });
  const [navTone, setNavTone] = useState<NavTone>('film');
  const [menuOpen, setMenuOpen] = useState(false);

  // Shop / Cart / Orders state
  const [cart, setCart] = useState<CartItem[]>(() => readJson(CART_KEY, []));
  const [orders, setOrders] = useState<SavedOrder[]>(() => readJson(ORDERS_KEY, []));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerView, setDrawerView] = useState<DrawerView>('cart');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  // Compute dynamic menu tone based on active section & scroll exit progress
  useEffect(() => {
    const computeTone = () => {
      const sections = Array.from(
        document.querySelectorAll<HTMLElement>('[data-nav-tone]')
      );
      let active: HTMLElement | null = null;
      const midMenu = 36;
      for (const sec of sections) {
        if (sec.getBoundingClientRect().top <= midMenu) {
          active = sec;
        }
      }

      if (!active || (active.id === 'club' && stageState.exitProgress < 0.99)) {
        setNavTone(stageState.exitProgress > 0.285 ? 'ink' : 'film');
      } else {
        const t = active.getAttribute('data-nav-tone') as NavTone | null;
        setNavTone(t === 'felt' ? 'felt' : 'paper');
      }
    };

    computeTone();
    window.addEventListener('scroll', computeTone, { passive: true });
    window.addEventListener('resize', computeTone);
    return () => {
      window.removeEventListener('scroll', computeTone);
      window.removeEventListener('resize', computeTone);
    };
  }, [stageState.exitProgress]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2400);
  }, []);

  const handleAddToCart = useCallback(
    (product: Product, variantId: string, qty = 1) => {
      const variant =
        product.variants.find((v) => v.id === variantId) || product.variants[0];
      const unitPriceEgp = product.priceEgp + (variant.priceDeltaEgp || 0);
      const key = `${product.id}__${variant.id}`;

      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, qty: item.qty + qty } : item
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            variantId: variant.id,
            name: product.name,
            variantLabel: variant.label,
            unitPriceEgp,
            image: product.image,
            qty,
          },
        ];
      });
      showToast(`تمت إضافة "${product.name}" إلى السلة`);
    },
    [showToast]
  );

  const handleBuyNow = useCallback(
    (product: Product, variantId: string, qty: number) => {
      handleAddToCart(product, variantId, qty);
      setDrawerView('checkout');
      setDrawerOpen(true);
    },
    [handleAddToCart]
  );

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handlePlaceOrder = useCallback(
    (order: SavedOrder) => {
      setOrders((prev) => [order, ...prev]);
      setCart([]);
      showToast(`تم تأكيد طلبك رقم ${order.orderNumber}`);
    },
    [showToast]
  );

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div className="relative min-h-screen w-full overflow-x-clip">
      <Navbar
        tone={navTone}
        isFilmOpen={stageState.isOpen && stageState.exitProgress < 0.2}
        cartCount={cartCount}
        onOpenCart={() => {
          setDrawerView('cart');
          setDrawerOpen(true);
        }}
        onMenuOpenChange={setMenuOpen}
      />

      <div aria-hidden={menuOpen || undefined} className={menuOpen ? 'pointer-events-none' : undefined}>
        <FilmStage onStateChange={setStageState} />

        {/* Pages wrapper overlaps bottom of pinned stage (-100vh) so About rises smoothly */}
        <div className="pages relative z-0 -mt-[100vh] bg-[#f6f0e0] text-[#1b3a28]">
          <ClubPages />
          <AcademySection />
          <ShopSection
            onAddToCart={handleAddToCart}
            onSelectProduct={setActiveProduct}
            onOpenCart={() => {
              setDrawerView('cart');
              setDrawerOpen(true);
            }}
            onOpenOrders={() => {
              setDrawerView('orders');
              setDrawerOpen(true);
            }}
            ordersCount={orders.length}
          />
          <BookingSection />
          <Footer />
        </div>
      </div>

      <ProductModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
      />

      <CartCheckoutDrawer
        open={drawerOpen}
        view={drawerView}
        onChangeView={setDrawerView}
        onClose={() => setDrawerOpen(false)}
        cart={cart}
        orders={orders}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onPlaceOrder={handlePlaceOrder}
      />

      {/* Subtle Toast Confirmation */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-[100] bg-[#1b3a28] text-[#f4ecd6] font-ui text-[13px] px-5 py-3 rounded-full shadow-[0_12px_28px_rgba(0,0,0,0.3)] border border-[#f4ecd6]/20"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

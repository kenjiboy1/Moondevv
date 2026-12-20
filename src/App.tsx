import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CartItem,
  DiscordUserProfile,
  Framework,
  LicenseType,
  PageRoute,
  ScriptProduct,
} from './types/moondev';
import { SCRIPTS } from './data/scripts';
import { REMAKES } from './data/remakes';
import { Navbar } from './components/Navbar';
import { Footer, type BackgroundMode } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { Snowfall } from './components/Snowfall';
import { AccountModal } from './components/AccountModal';
import { OwnerPanelModal } from './components/OwnerPanelModal';
import { ChristmasBanner } from './components/ChristmasBanner';
import { HomePage } from './pages/HomePage';
import { ScriptsPage } from './pages/ScriptsPage';
import { ScriptDetailPage } from './pages/ScriptDetailPage';
import { RemakesPage } from './pages/RemakesPage';
import { DocsPage } from './pages/DocsPage';
import { StatusPage } from './pages/StatusPage';
import { TermsPage } from './pages/TermsPage';

const CART_STORAGE_KEY = 'moondev_cart_v1';
const BG_STORAGE_KEY = 'moondev_bg_mode_v1';
const SNOW_STORAGE_KEY = 'moondev_snow_v1';
const LOCAL_PRODUCTS_KEY = 'moondev_local_products_v1';
const LOCAL_DELETED_SEEDS_KEY = 'moondev_deleted_seeds_v1';
const XMAS_DISMISS_KEY = 'moondev_xmas_banner_dismissed_v1';

const FALLBACK_PRODUCTS: ScriptProduct[] = [...SCRIPTS, ...REMAKES];
const SEED_IDS = new Set(FALLBACK_PRODUCTS.map((p) => p.id));

function mergeMissingSeeds(stored: ScriptProduct[]): ScriptProduct[] {
  const deletedIds = new Set(loadJson<string[]>(LOCAL_DELETED_SEEDS_KEY, []));
  const existingIds = new Set(stored.map((p) => p.id));
  const missing = FALLBACK_PRODUCTS.filter(
    (p) => !existingIds.has(p.id) && !deletedIds.has(p.id)
  );
  return missing.length > 0 ? [...stored, ...missing] : stored;
}

function parseHash(): { route: PageRoute; slug?: string } {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { route: 'home' };
  const [segment, param] = raw.split('/');
  switch (segment) {
    case 'scripts':
      if (param) return { route: 'script-detail', slug: param };
      return { route: 'scripts' };
    case 'remakes':
    case 'maatwerk':
      return { route: 'remakes' };
    case 'docs':
      return { route: 'docs' };
    case 'status':
      return { route: 'status' };
    case 'terms':
    case 'voorwaarden':
      return { route: 'terms' };
    default:
      return { route: 'home' };
  }
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const initial = useMemo(() => parseHash(), []);
  const [route, setRoute] = useState<PageRoute>(initial.route);
  const [activeSlug, setActiveSlug] = useState<string>(initial.slug || '');
  const [cartOpen, setCartOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [ownerOpen, setOwnerOpen] = useState(false);

  const [products, setProducts] = useState<ScriptProduct[]>(() => {
    const saved = loadJson<ScriptProduct[] | null>(LOCAL_PRODUCTS_KEY, null);
    return saved && Array.isArray(saved) ? mergeMissingSeeds(saved) : FALLBACK_PRODUCTS;
  });
  const [storageMode, setStorageMode] = useState<'server' | 'kv' | 'local'>('local');
  const [authUser, setAuthUser] = useState<DiscordUserProfile | null>(null);
  const [oauthConfigured, setOauthConfigured] = useState(true);
  const [redirectUri, setRedirectUri] = useState('');

  const [cart, setCart] = useState<CartItem[]>(() =>
    loadJson<CartItem[]>(CART_STORAGE_KEY, [])
  );
  const [bgMode, setBgMode] = useState<BackgroundMode>(() =>
    loadJson<BackgroundMode>(BG_STORAGE_KEY, 'subtiel')
  );
  const [snowEnabled, setSnowEnabled] = useState<boolean>(() =>
    loadJson<boolean>(SNOW_STORAGE_KEY, true)
  );
  const [xmasBannerOpen, setXmasBannerOpen] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(XMAS_DISMISS_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [toast, setToast] = useState<string | null>(null);

  const fetchAuthStatus = useCallback(async () => {
    try {
      const resp = await fetch('/api/auth/status', { credentials: 'include' });
      const contentType = resp.headers.get('content-type') || '';
      if (!resp.ok || !contentType.includes('application/json')) {
        setOauthConfigured(false);
        return;
      }
      const data = (await resp.json()) as {
        connected: boolean;
        configured?: boolean;
        redirectUri?: string;
        storageMode?: 'server' | 'kv' | 'local';
        user: DiscordUserProfile | null;
      };
      setAuthUser(data.user);
      if (typeof data.configured === 'boolean') setOauthConfigured(data.configured);
      if (typeof data.redirectUri === 'string') setRedirectUri(data.redirectUri);
      if (data.storageMode) setStorageMode(data.storageMode);
    } catch {
      // Static hosting without backend gracefully stays logged out
      setOauthConfigured(false);
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      const resp = await fetch('/api/products');
      const contentType = resp.headers.get('content-type') || '';
      if (!resp.ok || !contentType.includes('application/json')) return;
      const data = (await resp.json()) as {
        products?: ScriptProduct[];
        storageMode?: 'server' | 'kv' | 'local';
      };
      if (data.storageMode) setStorageMode(data.storageMode);
      if (data.storageMode === 'local') {
        // Keep owner's localStorage edits if present, while still showing newly added built-in products
        const localSaved = loadJson<ScriptProduct[] | null>(LOCAL_PRODUCTS_KEY, null);
        if (localSaved && Array.isArray(localSaved)) {
          const merged = mergeMissingSeeds(localSaved);
          setProducts(merged);
          return;
        }
      }
      if (Array.isArray(data.products)) {
        setProducts(data.products);
        const validIds = new Set(data.products.map((p) => p.id));
        setCart((prev) => prev.filter((item) => validIds.has(item.scriptId)));
      }
    } catch {
      // Keep fallback seed products if running purely statically
    }
  }, []);

  useEffect(() => {
    void fetchAuthStatus();
    void fetchProducts();
  }, [fetchAuthStatus, fetchProducts]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paymentState = params.get('payment');
    if (!paymentState) return;

    if (paymentState === 'success') {
      const orderRef = params.get('order');
      setCart([]);
      setToast(
        orderRef
          ? `Betaling geslaagd (${orderRef}). Open een Discord-ticket voor levering.`
          : 'Betaling geslaagd! Open een Discord-ticket voor levering.'
      );
      window.setTimeout(() => setToast(null), 6000);
    } else if (paymentState === 'cancelled') {
      setToast('Betaling geannuleerd. Je winkelwagen staat nog klaar.');
      window.setTimeout(() => setToast(null), 4000);
    }

    params.delete('payment');
    params.delete('order');
    const cleanSearch = params.toString();
    const nextUrl = `${window.location.pathname}${cleanSearch ? `?${cleanSearch}` : ''}${window.location.hash}`;
    window.history.replaceState({}, '', nextUrl);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHash();
      setRoute(parsed.route);
      if (parsed.slug) setActiveSlug(parsed.slug);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(BG_STORAGE_KEY, JSON.stringify(bgMode));
    } catch {
      // Ignore storage errors
    }
  }, [bgMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SNOW_STORAGE_KEY, JSON.stringify(snowEnabled));
    } catch {
      // Ignore storage errors
    }
  }, [snowEnabled]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const navigate = (target: PageRoute, slug?: string) => {
    setRoute(target);
    if (target === 'script-detail' && slug) {
      setActiveSlug(slug);
      window.location.hash = `#/scripts/${slug}`;
    } else if (target === 'home') {
      window.location.hash = '#/';
    } else {
      window.location.hash = `#/${target}`;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (
    script: ScriptProduct,
    framework: Framework,
    license: LicenseType = 'escrow'
  ) => {
    setCart((prev) => {
      const exists = prev.find((i) => i.scriptId === script.id);
      if (exists) {
        return prev.map((i) =>
          i.scriptId === script.id ? { ...i, framework, license } : i
        );
      }
      return [...prev, { scriptId: script.id, framework, license }];
    });
    showToast(`${script.name} toegevoegd aan winkelwagen`);
  };

  const handleUpdateLicense = (scriptId: string, license: LicenseType) => {
    setCart((prev) =>
      prev.map((i) => (i.scriptId === scriptId ? { ...i, license } : i))
    );
  };

  const handleRemoveFromCart = (scriptId: string) => {
    setCart((prev) => prev.filter((i) => i.scriptId !== scriptId));
  };

  const handleProductsUpdated = (nextProducts: ScriptProduct[], persistedLocally = false) => {
    setProducts(nextProducts);
    if (persistedLocally) {
      try {
        window.localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(nextProducts));
        const nextIds = new Set(nextProducts.map((p) => p.id));
        const deletedSeeds = [...SEED_IDS].filter((id) => !nextIds.has(id));
        window.localStorage.setItem(LOCAL_DELETED_SEEDS_KEY, JSON.stringify(deletedSeeds));
      } catch {
        // Ignore quota errors
      }
    }
    const validIds = new Set(nextProducts.map((p) => p.id));
    setCart((prev) => prev.filter((item) => validIds.has(item.scriptId)));
  };

  const scriptsList = useMemo(
    () => products.filter((p) => p.category !== 'Remakes'),
    [products]
  );
  const remakesList = useMemo(
    () => products.filter((p) => p.category === 'Remakes'),
    [products]
  );

  const selectedIds = useMemo(() => new Set(cart.map((c) => c.scriptId)), [cart]);
  const activeScript = useMemo(
    () => scriptsList.find((s) => s.slug === activeSlug) || scriptsList[0] || null,
    [scriptsList, activeSlug]
  );

  const isOwner = Boolean(authUser?.isOwner);

  const bgImageClass =
    bgMode === 'helder'
      ? 'opacity-50 scale-[1.01]'
      : bgMode === 'subtiel'
      ? 'opacity-26 blur-[1.5px] scale-[1.02]'
      : 'opacity-0';

  const scrimClass =
    bgMode === 'helder'
      ? 'bg-gradient-to-b from-[#09090B]/62 via-[#09090B]/58 to-[#09090B]/78'
      : bgMode === 'subtiel'
      ? 'bg-gradient-to-b from-[#09090B]/76 via-[#09090B]/72 to-[#09090B]/88'
      : 'bg-[#09090B]';

  return (
    <div className="relative flex min-h-screen flex-col bg-[#09090B] text-[#F4F4F5]">
      {/* Fixed web background banner */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <img
          src="/assets/aistudio/IMG_7434_571c73f5.jpg"
          alt=""
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover object-center transition-opacity duration-300 ${bgImageClass}`}
        />
        <div className={`absolute inset-0 transition-colors duration-300 ${scrimClass}`} />
      </div>

      {/* Animated snowfall layer */}
      <Snowfall enabled={snowEnabled} />

      <div className="relative z-10 flex min-h-screen flex-col">
        <div className="sticky top-0 z-40">
          {xmasBannerOpen && (
            <ChristmasBanner
              onNavigate={navigate}
              onDismiss={() => {
                setXmasBannerOpen(false);
                try {
                  window.sessionStorage.setItem(XMAS_DISMISS_KEY, '1');
                } catch {
                  // Ignore sessionStorage error
                }
              }}
            />
          )}
          <Navbar
            route={route}
            cartCount={cart.length}
            user={authUser}
            onNavigate={navigate}
            onOpenCart={() => setCartOpen(true)}
            onOpenAccount={() => setAccountOpen(true)}
          />
        </div>

        <main className="flex-1">
          {route === 'home' && (
            <HomePage scripts={scriptsList} onNavigate={navigate} />
          )}
          {route === 'scripts' && (
            <ScriptsPage
              scripts={scriptsList}
              selectedIds={selectedIds}
              isOwner={isOwner}
              onNavigate={navigate}
              onAddToCart={(script, fw) => handleAddToCart(script, fw, 'escrow')}
              onOpenOwnerPanel={() => setOwnerOpen(true)}
            />
          )}
          {route === 'script-detail' && activeScript ? (
            <ScriptDetailPage
              script={activeScript}
              isInCart={selectedIds.has(activeScript.id)}
              onBack={() => navigate('scripts')}
              onAddToCart={handleAddToCart}
              onNavigate={navigate}
            />
          ) : (
            route === 'script-detail' && (
              <ScriptsPage
                scripts={scriptsList}
                selectedIds={selectedIds}
                isOwner={isOwner}
                onNavigate={navigate}
                onAddToCart={(script, fw) => handleAddToCart(script, fw, 'escrow')}
                onOpenOwnerPanel={() => setOwnerOpen(true)}
              />
            )
          )}
          {route === 'remakes' && (
            <RemakesPage
              remakes={remakesList}
              selectedIds={selectedIds}
              isOwner={isOwner}
              onAddToCart={handleAddToCart}
              onOpenOwnerPanel={() => setOwnerOpen(true)}
            />
          )}
          {route === 'docs' && <DocsPage />}
          {route === 'status' && (
            <StatusPage scripts={scriptsList} onNavigate={navigate} />
          )}
          {route === 'terms' && <TermsPage />}
        </main>

        <Footer
          bgMode={bgMode}
          snowEnabled={snowEnabled}
          onChangeBgMode={setBgMode}
          onToggleSnow={() => setSnowEnabled((prev) => !prev)}
          onNavigate={navigate}
        />
      </div>

      <CartDrawer
        open={cartOpen}
        items={cart}
        products={products}
        onClose={() => setCartOpen(false)}
        onUpdateLicense={handleUpdateLicense}
        onRemove={handleRemoveFromCart}
        onClear={() => setCart([])}
        onNavigate={navigate}
      />

      <AccountModal
        open={accountOpen}
        user={authUser}
        configured={oauthConfigured}
        redirectUri={redirectUri}
        onClose={() => setAccountOpen(false)}
        onAuthChanged={fetchAuthStatus}
        onOpenOwnerPanel={() => setOwnerOpen(true)}
      />

      {isOwner && (
        <OwnerPanelModal
          open={ownerOpen}
          products={products}
          storageMode={storageMode}
          onClose={() => setOwnerOpen(false)}
          onProductsUpdated={handleProductsUpdated}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-[#32323b] bg-[#16161c]/95 px-4 py-2.5 text-sm font-medium text-[#F4F4F5] shadow-lg backdrop-blur-md"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

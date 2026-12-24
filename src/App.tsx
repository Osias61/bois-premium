import { Component, lazy, Suspense, useEffect, type ErrorInfo, type ReactNode } from "react";
import { BrowserRouter, Link, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { SeoHead } from "@/components/seo/SeoHead";
import { trackMetaPageView } from "@/lib/metaPixel";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { CookieConsentProvider, useCookieConsent } from "@/context/CookieConsentContext";
import { CustomerAccountProvider } from "@/context/CustomerAccountContext";
import { LanguageProvider, useLanguage } from "@/context/LanguageContext";
import { ToastProvider } from "@/context/ToastContext";
import { CookieBanner } from "@/components/features/CookieBanner";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { HomePage } from "@/pages/HomePage";
import { OrderConfirmedPage } from "@/pages/OrderConfirmedPage";

const CategoryCatalogPage = lazy(() =>
  import("@/pages/CategoryCatalogPage").then((m) => ({
    default: m.CategoryCatalogPage,
  })),
);
const ProductDetailPage = lazy(() =>
  import("@/pages/ProductDetailPage").then((m) => ({ default: m.ProductDetailPage })),
);
const CartPage = lazy(() =>
  import("@/pages/CartPage").then((m) => ({ default: m.CartPage })),
);
const GalleryPage = lazy(() =>
  import("@/pages/GalleryPage").then((m) => ({ default: m.GalleryPage })),
);
const TrackOrderPage = lazy(() =>
  import("@/pages/TrackOrderPage").then((m) => ({ default: m.TrackOrderPage })),
);
const FaqPage = lazy(() =>
  import("@/pages/FaqPage").then((m) => ({ default: m.FaqPage })),
);
const ContactPage = lazy(() =>
  import("@/pages/ContactPage").then((m) => ({ default: m.ContactPage })),
);
const AboutPage = lazy(() =>
  import("@/pages/AboutPage").then((m) => ({ default: m.AboutPage })),
);
const AccountPage = lazy(() =>
  import("@/pages/AccountPage").then((m) => ({ default: m.AccountPage })),
);
const LegalPage = lazy(() =>
  import("@/pages/LegalPage").then((m) => ({ default: m.LegalPage })),
);
const AdminLoginPage = lazy(() =>
  import("@/pages/admin/AdminLoginPage").then((m) => ({ default: m.AdminLoginPage })),
);
const AdminProductsPage = lazy(() =>
  import("@/pages/admin/AdminProductsPage").then((m) => ({ default: m.AdminProductsPage })),
);
const AdminOrdersPage = lazy(() =>
  import("@/pages/admin/AdminOrdersPage").then((m) => ({ default: m.AdminOrdersPage })),
);
const AdminEmailsPage = lazy(() =>
  import("@/pages/admin/AdminEmailsPage").then((m) => ({ default: m.AdminEmailsPage })),
);
const AdminContactPage = lazy(() =>
  import("@/pages/admin/AdminContactPage").then((m) => ({ default: m.AdminContactPage })),
);
const AdminCustomEmailPage = lazy(() =>
  import("@/pages/admin/AdminCustomEmailPage").then((m) => ({
    default: m.AdminCustomEmailPage,
  })),
);

function RouteLoadingFallback() {
  const { language } = useLanguage();
  const label =
    language === "de" ? "Wird geladen" : language === "nb" ? "Laster" : "Chargement";
  return (
    <div
      role="status"
      aria-label={label}
      className="flex min-h-[60vh] items-center justify-center bg-background"
    >
      <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-primary/25 border-t-primary" />
    </div>
  );
}

interface RouteErrorBoundaryState {
  hasError: boolean;
}

class RouteErrorBoundary extends Component<
  { children: ReactNode },
  RouteErrorBoundaryState
> {
  state: RouteErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): RouteErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, _info: ErrorInfo) {
    const msg = error.message || "";
    const isChunkError =
      msg.includes("Failed to fetch dynamically imported module") ||
      msg.includes("Importing a module script failed") ||
      msg.includes("Loading chunk");
    if (isChunkError && typeof window !== "undefined") {
      const key = "bois_chunk_reload_attempted";
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, "1");
        window.location.reload();
      }
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto flex min-h-[55vh] max-w-md flex-col items-center justify-center px-4 py-16 text-center">
          <p className="text-sm font-semibold text-muted-foreground">
            Une mise à jour du site est disponible.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground"
          >
            Actualiser la page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function PublicShell() {
  return (
    <SiteLayout shellRoot>
      <RouteErrorBoundary>
        <Suspense fallback={<RouteLoadingFallback />}>
          <Outlet />
        </Suspense>
      </RouteErrorBoundary>
    </SiteLayout>
  );
}

function NotFoundPage() {
  const { language, t } = useLanguage();
  const title =
    language === "de"
      ? "Seite nicht gefunden"
      : language === "nb"
        ? "Siden ble ikke funnet"
        : "Page introuvable";
  const desc =
    language === "de"
      ? "Die angeforderte Seite existiert nicht oder wurde verschoben."
      : language === "nb"
        ? "Siden du leter etter finnes ikke eller har blitt flyttet."
        : "La page demandée n'existe pas ou a été déplacée.";
  return (
    <SiteLayout>
      <SeoHead title={`${title} | Bois Premium`} description={desc} noIndex />
      <div className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
        <p className="font-mono text-sm font-bold text-primary">404</p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-wood">{title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">{desc}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground btn-glow"
          >
            {t.cart.backHome}
          </Link>
        </div>
      </div>
    </SiteLayout>
  );
}

function MetaPixelRouteTracker() {
  const location = useLocation();
  const { isMarketingAllowed } = useCookieConsent();

  useEffect(() => {
    trackMetaPageView(isMarketingAllowed, location.pathname);
  }, [isMarketingAllowed, location.pathname]);

  return null;
}

function LocalizedRouter() {
  const { routeBasename } = useLanguage();
  return (
    <BrowserRouter key={routeBasename} basename={routeBasename}>
      <MetaPixelRouteTracker />
      <Routes>
        <Route element={<PublicShell />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalogue" element={<CategoryCatalogPage />} />
          <Route path="/catalogue/:category" element={<CategoryCatalogPage />} />
          <Route path="/produit/:slug" element={<ProductDetailPage />} />
          <Route path="/panier" element={<CartPage />} />
          <Route path="/commande-confirmee" element={<OrderConfirmedPage />} />
          <Route path="/galerie" element={<GalleryPage />} />
          <Route path="/suivi-commande" element={<TrackOrderPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/a-propos" element={<AboutPage />} />
          <Route path="/compte" element={<AccountPage />} />

          <Route
            path="/mentions-legales"
            element={<LegalPage slug="mentions-legales" />}
          />
          <Route path="/cgv" element={<LegalPage slug="cgv" />} />
          <Route path="/cgu" element={<LegalPage slug="cgu" />} />
          <Route
            path="/politique-confidentialite"
            element={<LegalPage slug="politique-confidentialite" />}
          />
          <Route
            path="/politique-retour"
            element={<LegalPage slug="politique-retour" />}
          />
          <Route
            path="/politique-cookies"
            element={<LegalPage slug="politique-cookies" />}
          />
        </Route>

        <Route
          path="/admin/login"
          element={
            <Suspense fallback={<RouteLoadingFallback />}>
              <AdminLoginPage />
            </Suspense>
          }
        />
        <Route
          path="/admin"
          element={
            <Suspense fallback={<RouteLoadingFallback />}>
              <AdminProductsPage />
            </Suspense>
          }
        />
        <Route
          path="/admin/commandes"
          element={
            <Suspense fallback={<RouteLoadingFallback />}>
              <AdminOrdersPage />
            </Suspense>
          }
        />
        <Route
          path="/admin/emails"
          element={
            <Suspense fallback={<RouteLoadingFallback />}>
              <AdminEmailsPage />
            </Suspense>
          }
        />
        <Route
          path="/admin/contact"
          element={
            <Suspense fallback={<RouteLoadingFallback />}>
              <AdminContactPage />
            </Suspense>
          }
        />
        <Route
          path="/admin/mail-client"
          element={
            <Suspense fallback={<RouteLoadingFallback />}>
              <AdminCustomEmailPage />
            </Suspense>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <CookieBanner />
    </BrowserRouter>
  );
}

export function App() {
  useEffect(() => {
    const prefetch = () => {
      void import("@/pages/CategoryCatalogPage");
      void import("@/pages/ProductDetailPage");
      void import("@/pages/CartPage");
      void import("@/pages/GalleryPage");
      void import("@/pages/TrackOrderPage");
      void import("@/pages/FaqPage");
      void import("@/pages/ContactPage");
      void import("@/pages/AboutPage");
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === "function") {
      const id = w.requestIdleCallback(prefetch, { timeout: 1200 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(prefetch, 400);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <LanguageProvider>
      <CookieConsentProvider>
        <ToastProvider>
          <AuthProvider>
            <CustomerAccountProvider>
              <CartProvider>
                <LocalizedRouter />
              </CartProvider>
            </CustomerAccountProvider>
          </AuthProvider>
        </ToastProvider>
      </CookieConsentProvider>
    </LanguageProvider>
  );
}

export default App;

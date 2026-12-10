import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { CookieConsentProvider } from "@/context/CookieConsentContext";
import { CustomerAccountProvider } from "@/context/CustomerAccountContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { ToastProvider } from "@/context/ToastContext";
import { CookieBanner } from "@/components/features/CookieBanner";
import { HomePage } from "@/pages/HomePage";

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
const OrderConfirmedPage = lazy(() =>
  import("@/pages/OrderConfirmedPage").then((m) => ({ default: m.OrderConfirmedPage })),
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

function RouteLoadingFallback() {
  return (
    <div
      role="status"
      aria-label="Chargement"
      className="flex min-h-screen items-center justify-center bg-background"
    >
      <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-primary/25 border-t-primary" />
    </div>
  );
}

export function App() {
  useEffect(() => {
    // Préchargement en arrière-plan des pages principales pour des transitions instantanées
    const prefetch = () => {
      void import("@/pages/CategoryCatalogPage");
      void import("@/pages/ProductDetailPage");
      void import("@/pages/CartPage");
      void import("@/pages/GalleryPage");
      void import("@/pages/TrackOrderPage");
      void import("@/pages/FaqPage");
      void import("@/pages/ContactPage");
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === "function") {
      const id = w.requestIdleCallback(prefetch, { timeout: 1500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(prefetch, 600);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <BrowserRouter>
      <LanguageProvider>
        <CookieConsentProvider>
          <ToastProvider>
            <AuthProvider>
              <CustomerAccountProvider>
                <CartProvider>
                  <Suspense fallback={<RouteLoadingFallback />}>
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route
                        path="/catalogue"
                        element={<Navigate to="/catalogue/bois-chauffage" replace />}
                      />
                      <Route path="/catalogue/:category" element={<CategoryCatalogPage />} />
                      <Route path="/produit/:slug" element={<ProductDetailPage />} />
                      <Route path="/panier" element={<CartPage />} />
                      <Route path="/commande-confirmee" element={<OrderConfirmedPage />} />
                      <Route path="/galerie" element={<GalleryPage />} />
                      <Route path="/suivi-commande" element={<TrackOrderPage />} />
                      <Route path="/faq" element={<FaqPage />} />
                      <Route path="/contact" element={<ContactPage />} />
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

                      <Route path="/admin/login" element={<AdminLoginPage />} />
                      <Route path="/admin" element={<AdminProductsPage />} />
                      <Route path="/admin/commandes" element={<AdminOrdersPage />} />
                      <Route path="/admin/emails" element={<AdminEmailsPage />} />

                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </Suspense>
                  <CookieBanner />
                </CartProvider>
              </CustomerAccountProvider>
            </AuthProvider>
          </ToastProvider>
        </CookieConsentProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

export default App;

import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { CookieConsentProvider } from "@/context/CookieConsentContext";
import { CustomerAccountProvider } from "@/context/CustomerAccountContext";
import { ToastProvider } from "@/context/ToastContext";
import { CookieBanner } from "@/components/features/CookieBanner";
import { HomePage } from "@/pages/HomePage";
import { ProductDetailPage } from "@/pages/ProductDetailPage";
import { CartPage } from "@/pages/CartPage";
import { OrderConfirmedPage } from "@/pages/OrderConfirmedPage";
import { GalleryPage } from "@/pages/GalleryPage";
import { TrackOrderPage } from "@/pages/TrackOrderPage";
import { FaqPage } from "@/pages/FaqPage";
import { AccountPage } from "@/pages/AccountPage";
import { LegalPage } from "@/pages/LegalPage";
import { AdminLoginPage } from "@/pages/admin/AdminLoginPage";
import { AdminProductsPage } from "@/pages/admin/AdminProductsPage";
import { AdminOrdersPage } from "@/pages/admin/AdminOrdersPage";
import { AdminEmailsPage } from "@/pages/admin/AdminEmailsPage";

export function App() {
  return (
    <BrowserRouter>
      <CookieConsentProvider>
        <ToastProvider>
          <AuthProvider>
            <CustomerAccountProvider>
              <CartProvider>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/produit/:slug" element={<ProductDetailPage />} />
                  <Route path="/panier" element={<CartPage />} />
                  <Route path="/commande-confirmee" element={<OrderConfirmedPage />} />
                  <Route path="/galerie" element={<GalleryPage />} />
                  <Route path="/suivi-commande" element={<TrackOrderPage />} />
                  <Route path="/faq" element={<FaqPage />} />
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
                <CookieBanner />
              </CartProvider>
            </CustomerAccountProvider>
          </AuthProvider>
        </ToastProvider>
      </CookieConsentProvider>
    </BrowserRouter>
  );
}

export default App;

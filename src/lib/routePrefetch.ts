const PREFETCHERS: Record<string, () => Promise<unknown>> = {
  "/catalogue/bois-chauffage": () => import("@/pages/CategoryCatalogPage"),
  "/catalogue/bois-compresse": () => import("@/pages/CategoryCatalogPage"),
  "/suivi-commande": () => import("@/pages/TrackOrderPage"),
  "/galerie": () => import("@/pages/GalleryPage"),
  "/contact": () => import("@/pages/ContactPage"),
  "/a-propos": () => import("@/pages/AboutPage"),
  "/faq": () => import("@/pages/FaqPage"),
  "/compte": () => import("@/pages/AccountPage"),
  "/panier": () => import("@/pages/CartPage"),
};

export function prefetchRoute(path: string): void {
  const loader = PREFETCHERS[path];
  if (loader) {
    void loader();
    return;
  }
  if (path.startsWith("/produit/")) {
    void import("@/pages/ProductDetailPage");
  }
}

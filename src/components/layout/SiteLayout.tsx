import { useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Camera,
  Flame,
  HelpCircle,
  Menu,
  Package,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { cn } from "@/lib/utils";

export function SiteLayout({ children }: { children: ReactNode }) {
  const { totalCount } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { to: "/galerie", label: "Galerie", icon: Camera },
    { to: "/suivi-commande", label: "Suivi de commande", icon: Package },
    { to: "/faq", label: "FAQ", icon: HelpCircle },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Bandeau de réassurance brun boisé dominant */}
      <div className="bg-wood text-wood-foreground">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-1 px-4 py-2 text-xs font-medium">
          <span className="inline-flex items-center gap-1.5">
            <Truck className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
            Livraison offerte partout en France métropolitaine
          </span>
          <span className="hidden opacity-40 sm:inline">|</span>
          <span className="inline-flex items-center gap-1.5">
            <Flame className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
            Bois sec prêt à brûler (≤ 20 % d&apos;humidité)
          </span>
        </div>
      </div>

      {/* Header principal */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-wood text-amber-200 shadow-sm">
              <Flame className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <span className="block font-serif text-lg font-bold leading-tight text-wood">
                Bois Premium
              </span>
              <span className="block text-[11px] font-medium text-muted-foreground">
                Chauffage bois sec &amp; palettes
              </span>
            </div>
          </Link>

          {/* Navigation desktop */}
          <nav aria-label="Navigation principale" className="hidden items-center gap-2 md:flex">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors",
                    isActive
                      ? "bg-wood text-wood-foreground shadow-xs"
                      : "text-foreground/85 hover:bg-secondary hover:text-wood",
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4",
                      isActive ? "text-amber-200" : "text-primary",
                    )}
                    aria-hidden="true"
                  />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Actions droite */}
          <div className="flex items-center gap-2">
            <Link
              to="/panier"
              aria-label={`Voir le panier (${totalCount} article${totalCount > 1 ? "s" : ""})`}
              className="relative inline-flex h-10 items-center gap-2 rounded-lg border border-primary/30 bg-card px-3.5 text-sm font-semibold text-foreground shadow-xs transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ShoppingBag className="h-4 w-4 text-primary" aria-hidden="true" />
              <span className="hidden sm:inline">Panier</span>
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-accent px-1.5 py-0.5 text-xs font-bold text-accent-foreground">
                {totalCount}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Ouvrir le menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card text-foreground md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Menu mobile */}
        {mobileMenuOpen && (
          <nav
            aria-label="Navigation mobile"
            className="border-t border-border bg-card px-4 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1.5">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold text-foreground hover:bg-muted"
                  >
                    <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                    {link.label}
                  </Link>
                );
              })}
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted"
              >
                Catalogue bois de chauffe
              </Link>
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted"
              >
                Espace vendeur (Admin)
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="mt-16 border-t border-border bg-secondary/50">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6">
          <div>
            <div className="flex items-center gap-2 font-serif text-lg font-bold">
              <Flame className="h-5 w-5 text-primary" aria-hidden="true" />
              Bois Premium
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Bois de chauffage sec prêt à brûler, issu de forêts françaises gérées durablement et livré gratuitement sur palette.
            </p>
          </div>

          <div>
            <h3 className="font-sans text-sm font-semibold text-foreground">
              Commande &amp; Paiement
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                Lien de paiement Stripe envoyé après validation
              </li>
              <li>Livraison offerte en palette filmée</li>
              <li>Expédition rapide sous 48 h ouvrées</li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-sm font-semibold text-foreground">
              Accès rapides
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm">
              <li>
                <Link to="/" className="text-muted-foreground hover:text-foreground">
                  Catalogue bois de chauffage
                </Link>
              </li>
              <li>
                <Link to="/galerie" className="text-muted-foreground hover:text-foreground">
                  Galerie photos
                </Link>
              </li>
              <li>
                <Link to="/suivi-commande" className="text-muted-foreground hover:text-foreground">
                  Suivi de commande
                </Link>
              </li>
              <li>
                <Link to="/faq" className="text-muted-foreground hover:text-foreground">
                  Questions fréquentes (FAQ)
                </Link>
              </li>
              <li>
                <Link to="/admin" className="text-muted-foreground hover:text-foreground">
                  Espace administration
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Bois Premium — Tous droits réservés.
        </div>
      </footer>
    </div>
  );
}

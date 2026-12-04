import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Camera,
  Cookie,
  Flame,
  HelpCircle,
  Menu,
  Package,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useCookieConsent } from "@/context/CookieConsentContext";
import { useCustomerAccount } from "@/context/CustomerAccountContext";
import { LEGAL_LINKS_LIST } from "@/data/legalDocuments";
import { cn } from "@/lib/utils";

export function SiteLayout({ children }: { children: ReactNode }) {
  const { totalCount } = useCart();
  const { openSettings } = useCookieConsent();
  const { isConnected, account } = useCustomerAccount();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === "/";

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 32);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { to: "/", label: "Bois de chauffage", icon: Flame },
    { to: "/suivi-commande", label: "Suivi de commande", icon: Package },
    { to: "/faq", label: "FAQ", icon: HelpCircle },
    { to: "/galerie", label: "Galerie", icon: Camera },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Barre de navigation flottante glassmorphism aux bords arrondis */}
      <header className="pointer-events-none fixed inset-x-0 top-3 z-50 px-3 sm:px-6">
        <nav
          aria-label="Navigation principale"
          className={cn(
            "pointer-events-auto mx-auto max-w-6xl rounded-2xl border transition-all duration-300 ease-out md:rounded-full",
            isScrolled
              ? "border-border/90 bg-background/95 py-2 shadow-[0_14px_34px_-10px_rgba(35,25,22,0.28)] backdrop-blur-xl"
              : "border-white/60 bg-background/85 py-3 shadow-[0_10px_28px_-8px_rgba(35,25,22,0.2)] backdrop-blur-xl",
            "px-4 sm:px-6",
          )}
        >
          <div className="flex items-center justify-between gap-3">
            {/* Logo Bois Premium */}
            <Link
              to="/"
              className="group inline-flex items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-wood text-amber-200 shadow-sm transition-transform duration-200 group-hover:scale-105 group-hover:bg-primary group-hover:text-white">
                <Flame className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="leading-tight">
                <span className="block font-serif text-base font-bold tracking-tight text-wood sm:text-lg">
                  Bois Premium
                </span>
                <span className="hidden text-[10px] font-semibold uppercase tracking-wider text-muted-foreground sm:block">
                  Bois sec • Livraison offerte
                </span>
              </div>
            </Link>

            {/* Navigation desktop — 4 liens exacts */}
            <div className="hidden items-center gap-1 lg:gap-1.5 md:flex">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.to;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={cn(
                      "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-bold transition-all duration-200",
                      isActive
                        ? "bg-wood text-wood-foreground shadow-sm"
                        : "text-foreground/85 hover:-translate-y-0.5 hover:bg-secondary hover:text-wood",
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4 transition-colors",
                        isActive ? "text-amber-300" : "text-primary",
                      )}
                      aria-hidden="true"
                    />
                    {link.label}
                  </Link>
                );
              })}
            </div>

            {/* Compte + Panier + CTA Commander + Menu mobile */}
            <div className="flex items-center gap-2">
              <Link
                to="/compte"
                aria-label={
                  isConnected
                    ? `Mon compte (${account?.fullName || account?.email})`
                    : "Se connecter ou créer un compte"
                }
                className={cn(
                  "relative inline-flex h-10 items-center gap-1.5 rounded-full border px-3 text-xs font-bold shadow-xs transition-all duration-200 hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-3.5 sm:text-sm",
                  location.pathname === "/compte"
                    ? "border-wood bg-wood text-wood-foreground"
                    : "border-border bg-card text-foreground hover:border-primary/50 hover:bg-secondary",
                )}
              >
                <User
                  className={cn(
                    "h-4 w-4",
                    location.pathname === "/compte" ? "text-amber-300" : "text-primary",
                  )}
                  aria-hidden="true"
                />
                <span className="hidden lg:inline max-w-24 truncate">
                  {isConnected && account?.fullName
                    ? account.fullName.split(" ")[0]
                    : "Compte"}
                </span>
                {isConnected && (
                  <span
                    className="h-2 w-2 rounded-full bg-accent"
                    title="Compte connecté"
                    aria-hidden="true"
                  />
                )}
              </Link>

              <Link
                to="/panier"
                aria-label={`Accéder au panier (${totalCount} article${totalCount > 1 ? "s" : ""})`}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:bg-secondary active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ShoppingBag className="h-4 w-4 text-wood" aria-hidden="true" />
                <span className="absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 font-mono text-[11px] font-bold text-accent-foreground tabular-nums shadow-xs">
                  {totalCount}
                </span>
              </Link>

              <a
                href={isHome ? "#catalogue" : "/#catalogue"}
                className="hidden sm:inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground btn-glow active:scale-95"
              >
                Commander
              </a>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-label="Ouvrir le menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-secondary md:hidden"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Menu mobile déroulant */}
          {mobileMenuOpen && (
            <div className="mt-3 flex flex-col gap-1.5 border-t border-border/70 pt-3 md:hidden">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.to;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "inline-flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-bold transition-colors",
                      isActive
                        ? "bg-wood text-wood-foreground"
                        : "text-foreground hover:bg-secondary",
                    )}
                  >
                    <Icon
                      className={cn("h-4 w-4", isActive ? "text-amber-300" : "text-primary")}
                      aria-hidden="true"
                    />
                    {link.label}
                  </Link>
                );
              })}
              <Link
                to="/compte"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-semibold text-foreground hover:bg-secondary"
              >
                <User className="h-4 w-4 text-primary" aria-hidden="true" />
                {isConnected ? `Mon compte (${account?.email})` : "Compte client"}
              </Link>
              <Link
                to="/panier"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-semibold text-primary hover:bg-secondary"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                Mon panier ({totalCount})
              </Link>
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3.5 py-2 text-xs font-medium text-muted-foreground hover:bg-muted"
              >
                Espace vendeur (Admin)
              </Link>
            </div>
          )}
        </nav>
      </header>

      {/* Espacement haut sur les pages autres que l'accueil pour la barre flottante */}
      <main className={cn("flex-1", !isHome && "pt-22 sm:pt-24")}>{children}</main>

      {/* Footer complet avec section légale & gestion des cookies */}
      <footer
        id="contact"
        className="border-t border-border bg-secondary/70 py-12 text-foreground"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 border-b border-border pb-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-wood text-amber-200">
                  <Flame className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="font-serif text-lg font-bold text-wood">
                  Bois Premium
                </span>
              </div>
              <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
                Bois de chauffe français séché à cœur, conditionné en palettes filmées et
                livré gratuitement partout en France métropolitaine.
              </p>
            </div>

            <div className="space-y-2.5">
              <h3 className="font-sans text-sm font-bold text-foreground">Navigation</h3>
              <ul className="space-y-1.5 text-sm text-muted-foreground">
                <li>
                  <Link to="/" className="transition-colors hover:text-primary">
                    Bois de chauffage &amp; palettes
                  </Link>
                </li>
                <li>
                  <Link
                    to="/suivi-commande"
                    className="transition-colors hover:text-primary"
                  >
                    Suivi de commande
                  </Link>
                </li>
                <li>
                  <Link to="/faq" className="transition-colors hover:text-primary">
                    Questions fréquentes (FAQ)
                  </Link>
                </li>
                <li>
                  <Link to="/galerie" className="transition-colors hover:text-primary">
                    Galerie photos
                  </Link>
                </li>
                <li>
                  <Link to="/compte" className="transition-colors hover:text-primary">
                    Mon compte client
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="transition-colors hover:text-primary">
                    Espace administration
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h3 className="font-sans text-sm font-bold text-foreground">
                Informations légales
              </h3>
              <ul className="space-y-1.5 text-sm text-muted-foreground">
                {LEGAL_LINKS_LIST.map((doc) => (
                  <li key={doc.slug}>
                    <Link
                      to={`/${doc.slug}`}
                      className="transition-colors hover:text-primary"
                    >
                      {doc.title}
                    </Link>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={openSettings}
                    className="inline-flex items-center gap-1.5 font-semibold text-primary transition-colors hover:text-wood"
                  >
                    <Cookie className="h-3.5 w-3.5" aria-hidden="true" />
                    Gérer mes cookies
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h3 className="font-sans text-sm font-bold text-foreground">
                Contact &amp; Commandes
              </h3>
              <p className="text-sm text-muted-foreground">commandes@bois-premium.fr</p>
              <p className="font-mono text-sm text-muted-foreground tabular-nums">
                Support réactif 6j/7 • Expédition sous 48 h ouvrées
              </p>
              <div className="inline-flex items-center gap-2 rounded-full bg-accent/12 px-3 py-1 text-xs font-semibold text-accent">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Paiement Stripe envoyé après validation
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 pt-6 text-xs text-muted-foreground sm:flex-row">
            <p>© {new Date().getFullYear()} Bois Premium — Tous droits réservés.</p>
            <p>Paiement sécurisé via lien Stripe envoyé après validation.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

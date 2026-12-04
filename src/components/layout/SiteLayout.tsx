import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Camera,
  Cookie,
  Flame,
  Globe,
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
import { useLanguage } from "@/context/LanguageContext";
import { LEGAL_LINKS_LIST } from "@/data/legalDocuments";
import { SUPPORTED_LANGUAGES } from "@/i18n/translations";
import { cn } from "@/lib/utils";

export function SiteLayout({ children }: { children: ReactNode }) {
  const { totalCount } = useCart();
  const { openSettings } = useCookieConsent();
  const { isConnected, account } = useCustomerAccount();
  const { language, setLanguage, t } = useLanguage();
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
    { to: "/", label: t.nav.firewood, icon: Flame },
    { to: "/suivi-commande", label: t.nav.trackOrder, icon: Package },
    { to: "/faq", label: t.nav.faq, icon: HelpCircle },
    { to: "/galerie", label: t.nav.gallery, icon: Camera },
  ];

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-background text-foreground">
      {/* Barre de navigation flottante mobile-first aux bords arrondis */}
      <header className="pointer-events-none fixed inset-x-0 top-2.5 z-50 px-2.5 sm:top-3 sm:px-6">
        <nav
          aria-label="Navigation principale"
          className={cn(
            "pointer-events-auto mx-auto max-w-6xl rounded-2xl border transition-all duration-300 ease-out lg:rounded-full",
            isScrolled
              ? "border-border/90 bg-background/95 py-2 shadow-[0_14px_34px_-10px_rgba(35,25,22,0.28)] backdrop-blur-xl"
              : "border-white/60 bg-background/88 py-2.5 shadow-[0_10px_28px_-8px_rgba(35,25,22,0.2)] backdrop-blur-xl sm:py-3",
            "px-3 sm:px-5",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            {/* Logo Bois Premium */}
            <Link
              to="/"
              className="group inline-flex min-w-0 items-center gap-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-wood text-amber-200 shadow-sm transition-transform duration-200 group-hover:scale-105 group-hover:bg-primary group-hover:text-white">
                <Flame className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 leading-tight">
                <span className="block truncate font-serif text-base font-bold tracking-tight text-wood sm:text-lg">
                  Bois Premium
                </span>
                <span className="hidden truncate text-[10px] font-semibold uppercase tracking-wider text-muted-foreground sm:block">
                  {t.nav.tagline}
                </span>
              </div>
            </Link>

            {/* Navigation desktop — 4 liens exacts */}
            <div className="hidden items-center gap-0.5 lg:flex">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.to;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={cn(
                      "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-xs font-bold transition-all duration-200 xl:px-3.5 xl:text-sm",
                      isActive
                        ? "bg-wood text-wood-foreground shadow-sm"
                        : "text-foreground/85 hover:-translate-y-0.5 hover:bg-secondary hover:text-wood",
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-3.5 w-3.5 xl:h-4 xl:w-4",
                        isActive ? "text-amber-300" : "text-primary",
                      )}
                      aria-hidden="true"
                    />
                    {link.label}
                  </Link>
                );
              })}
            </div>

            {/* Langues + Compte + Panier + CTA Commander + Menu mobile */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {/* Sélecteur de langue FR / DE / NO */}
              <div
                role="group"
                aria-label="Language"
                className="hidden items-center rounded-full border border-border bg-card p-0.5 sm:inline-flex"
              >
                <Globe
                  className="mx-1.5 h-3.5 w-3.5 text-muted-foreground"
                  aria-hidden="true"
                />
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setLanguage(lang.code)}
                    aria-pressed={language === lang.code}
                    title={lang.name}
                    className={cn(
                      "rounded-full px-2 py-1 text-[11px] font-bold transition-colors",
                      language === lang.code
                        ? "bg-wood text-wood-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {lang.shortLabel}
                  </button>
                ))}
              </div>

              <Link
                to="/compte"
                aria-label={
                  isConnected
                    ? `${t.nav.account} (${account?.fullName || account?.email})`
                    : t.nav.account
                }
                className={cn(
                  "relative inline-flex h-10 items-center gap-1.5 rounded-full border px-2.5 text-xs font-bold shadow-xs transition-all duration-200 hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-3",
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
                <span className="hidden xl:inline max-w-20 truncate">
                  {isConnected && account?.fullName
                    ? account.fullName.split(" ")[0]
                    : t.nav.account}
                </span>
                {isConnected && (
                  <span
                    className="h-2 w-2 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                )}
              </Link>

              <Link
                to="/panier"
                aria-label={`${t.nav.cart} (${totalCount})`}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:bg-secondary active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ShoppingBag className="h-4 w-4 text-wood" aria-hidden="true" />
                <span className="absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 font-mono text-[11px] font-bold text-accent-foreground tabular-nums shadow-xs">
                  {totalCount}
                </span>
              </Link>

              <a
                href={isHome ? "#catalogue" : "/#catalogue"}
                className="hidden sm:inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground btn-glow active:scale-95 xl:px-5 xl:py-2.5 xl:text-sm"
              >
                {t.nav.orderNow}
              </a>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-label="Menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-secondary lg:hidden"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Menu mobile & tablette déroulant */}
          {mobileMenuOpen && (
            <div className="mt-3 flex flex-col gap-1.5 border-t border-border/70 pt-3 lg:hidden">
              {/* Sélecteur de langue bien accessible sur mobile */}
              <div className="mb-1 flex items-center justify-between rounded-xl bg-secondary/50 px-3 py-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-wood">
                  <Globe className="h-4 w-4 text-primary" aria-hidden="true" />
                  Langue / Sprache / Språk
                </span>
                <div className="flex gap-1">
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => setLanguage(lang.code)}
                      className={cn(
                        "rounded-full px-3 py-1 text-xs font-bold",
                        language === lang.code
                          ? "bg-wood text-wood-foreground"
                          : "bg-card text-foreground",
                      )}
                    >
                      {lang.shortLabel}
                    </button>
                  ))}
                </div>
              </div>

              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.to;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "inline-flex min-h-[44px] items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-bold transition-colors",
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
                className="inline-flex min-h-[44px] items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-semibold text-foreground hover:bg-secondary"
              >
                <User className="h-4 w-4 text-primary" aria-hidden="true" />
                {isConnected ? `${t.nav.account} (${account?.email})` : t.nav.account}
              </Link>

              <Link
                to="/panier"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex min-h-[44px] items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-semibold text-primary hover:bg-secondary"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                {t.nav.cart} ({totalCount})
              </Link>

              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3.5 py-2 text-xs font-medium text-muted-foreground hover:bg-muted"
              >
                {t.nav.adminLink}
              </Link>
            </div>
          )}
        </nav>
      </header>

      <main className={cn("flex-1", !isHome && "pt-20 sm:pt-24")}>{children}</main>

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
                {t.footer.description}
              </p>
            </div>

            <div className="space-y-2.5">
              <h3 className="font-sans text-sm font-bold text-foreground">
                {t.footer.navTitle}
              </h3>
              <ul className="space-y-1.5 text-sm text-muted-foreground">
                <li>
                  <Link to="/" className="transition-colors hover:text-primary">
                    {t.nav.firewood}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/suivi-commande"
                    className="transition-colors hover:text-primary"
                  >
                    {t.nav.trackOrder}
                  </Link>
                </li>
                <li>
                  <Link to="/faq" className="transition-colors hover:text-primary">
                    {t.nav.faq}
                  </Link>
                </li>
                <li>
                  <Link to="/galerie" className="transition-colors hover:text-primary">
                    {t.nav.gallery}
                  </Link>
                </li>
                <li>
                  <Link to="/compte" className="transition-colors hover:text-primary">
                    {t.nav.account}
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="transition-colors hover:text-primary">
                    {t.nav.adminLink}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h3 className="font-sans text-sm font-bold text-foreground">
                {t.footer.legalTitle}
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
                    {t.footer.manageCookies}
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h3 className="font-sans text-sm font-bold text-foreground">
                {t.footer.contactTitle}
              </h3>
              <p className="text-sm text-muted-foreground">commandes@bois-premium.fr</p>
              <p className="font-mono text-xs text-muted-foreground tabular-nums">
                {t.hero.trustDispatch}
              </p>
              <div className="inline-flex items-center gap-2 rounded-full bg-accent/12 px-3 py-1 text-xs font-semibold text-accent">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                {t.footer.stripeBadge}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 pt-6 text-xs text-muted-foreground sm:flex-row">
            <p>
              © {new Date().getFullYear()} {t.footer.copyright}
            </p>
            <p>{t.footer.stripeFooterNote}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

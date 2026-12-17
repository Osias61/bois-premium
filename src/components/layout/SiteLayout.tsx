import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Camera,
  Check,
  ChevronDown,
  Cookie,
  Flame,
  Globe,
  Info,
  Layers,
  Mail,
  Menu,
  Package,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { useCookieConsent } from "@/context/CookieConsentContext";
import { useCustomerAccount } from "@/context/CustomerAccountContext";
import { useLanguage } from "@/context/LanguageContext";
import { getLegalLinksList } from "@/data/legalDocuments";
import { SUPPORTED_LANGUAGES } from "@/i18n/translations";
import { prefetchRoute } from "@/lib/routePrefetch";
import { cn } from "@/lib/utils";

const SiteShellContext = createContext(false);

export function SiteLayout({
  children,
  shellRoot = false,
}: {
  children: ReactNode;
  shellRoot?: boolean;
}) {
  const insideShell = useContext(SiteShellContext);
  if (insideShell && !shellRoot) {
    return <>{children}</>;
  }

  return (
    <SiteShellContext.Provider value={true}>
      <SiteLayoutInner>{children}</SiteLayoutInner>
    </SiteShellContext.Provider>
  );
}

function SiteLayoutInner({ children }: { children: ReactNode }) {
  const { totalCount } = useCart();
  const { openSettings } = useCookieConsent();
  const { isConnected, account } = useCustomerAccount();
  const { language, setLanguage, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [catalogDropdownOpen, setCatalogDropdownOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [mobileCatalogExpanded, setMobileCatalogExpanded] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const langDropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const isHome = location.pathname === "/";
  const isCatalogActive =
    isHome || location.pathname.startsWith("/catalogue") || location.pathname.startsWith("/produit/");

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 32);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setCatalogDropdownOpen(false);
    setLangDropdownOpen(false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [location.pathname]);

  useEffect(() => {
    if (!catalogDropdownOpen && !langDropdownOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setCatalogDropdownOpen(false);
      }
      if (
        langDropdownRef.current &&
        !langDropdownRef.current.contains(event.target as Node)
      ) {
        setLangDropdownOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setCatalogDropdownOpen(false);
        setLangDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [catalogDropdownOpen, langDropdownOpen]);

  const catalogCategories = [
    {
      to: "/catalogue/bois-chauffage",
      label: t.nav.firewood,
      subtitle: t.nav.firewoodSubtitle,
      icon: Flame,
    },
    {
      to: "/catalogue/bois-compresse",
      label: t.nav.compressedWood,
      subtitle: t.nav.compressedSubtitle,
      icon: Layers,
    },
  ];

  const secondaryNavLinks = [
    { to: "/suivi-commande", label: t.nav.trackOrder, icon: Package },
    { to: "/galerie", label: t.nav.gallery, icon: Camera },
    { to: "/contact", label: t.nav.contact, icon: Mail },
  ];

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-background text-foreground">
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
              <BrandLogo
                size="md"
                className="group-hover:scale-105"
              />
              <div className="min-w-0 leading-tight">
                <span className="block truncate font-serif text-lg font-extrabold tracking-tight text-wood sm:text-xl">
                  Bois Premium
                </span>
                <span className="hidden truncate text-[11px] font-semibold uppercase tracking-wider text-muted-foreground sm:block">
                  {t.nav.tagline}
                </span>
              </div>
            </Link>

            {/* Navigation desktop — Catalogue + Suivi + Galerie + Contact */}
            <div className="hidden items-center gap-1 lg:flex">
              <div ref={dropdownRef} className="relative">
                <button
                  type="button"
                  aria-expanded={catalogDropdownOpen}
                  aria-haspopup="menu"
                  onClick={() => {
                    setLangDropdownOpen(false);
                    setCatalogDropdownOpen((prev) => !prev);
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2.5 text-sm font-bold transition-all duration-200 xl:px-4 xl:text-[15.5px]",
                    isCatalogActive
                      ? "bg-wood text-wood-foreground shadow-sm"
                      : "text-foreground/90 hover:-translate-y-0.5 hover:bg-secondary hover:text-wood",
                  )}
                >
                  <Flame
                    className={cn(
                      "h-4 w-4",
                      isCatalogActive ? "text-amber-300" : "text-primary",
                    )}
                    aria-hidden="true"
                  />
                  {t.nav.catalog}
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 transition-transform duration-200",
                      catalogDropdownOpen && "rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </button>

                {catalogDropdownOpen && (
                  <div
                    role="menu"
                    aria-label={t.nav.catalog}
                    className="absolute top-full left-0 mt-2.5 w-84 overflow-hidden rounded-2xl border border-border bg-card p-2 shadow-2xl"
                  >
                    {catalogCategories.map((cat) => {
                      const CatIcon = cat.icon;
                      const catActive = location.pathname === cat.to;
                      return (
                        <Link
                          key={cat.to}
                          to={cat.to}
                          role="menuitem"
                          onMouseEnter={() => prefetchRoute(cat.to)}
                          onFocus={() => prefetchRoute(cat.to)}
                          onClick={() => setCatalogDropdownOpen(false)}
                          className={cn(
                            "flex items-start gap-3 rounded-xl px-3.5 py-3 transition-colors",
                            catActive
                              ? "bg-secondary text-wood"
                              : "hover:bg-secondary/70",
                          )}
                        >
                          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-wood text-amber-200">
                            <CatIcon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <span className="block text-[15px] font-bold text-foreground">
                              {cat.label}
                            </span>
                            <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">
                              {cat.subtitle}
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              {secondaryNavLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.to;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onMouseEnter={() => prefetchRoute(link.to)}
                    onFocus={() => prefetchRoute(link.to)}
                    className={cn(
                      "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2.5 text-sm font-bold transition-all duration-200 xl:px-4 xl:text-[15.5px]",
                      isActive
                        ? "bg-wood text-wood-foreground shadow-sm"
                        : "text-foreground/90 hover:-translate-y-0.5 hover:bg-secondary hover:text-wood",
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4",
                        isActive ? "text-amber-300" : "text-primary",
                      )}
                      aria-hidden="true"
                    />
                    {link.label}
                  </Link>
                );
              })}
            </div>

            {/* Compte (icône seule) + Panier + Langue + Menu mobile */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <Link
                to="/compte"
                rel="nofollow"
                onMouseEnter={() => prefetchRoute("/compte")}
                onFocus={() => prefetchRoute("/compte")}
                title={
                  isConnected
                    ? `${t.nav.account} (${account?.fullName || account?.email})`
                    : t.nav.account
                }
                aria-label={
                  isConnected
                    ? `${t.nav.account} (${account?.fullName || account?.email})`
                    : t.nav.account
                }
                className={cn(
                  "relative hidden h-10 w-10 items-center justify-center rounded-full border shadow-xs transition-all duration-200 hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:inline-flex",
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
                {isConnected && (
                  <span
                    className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                )}
              </Link>

              <Link
                to="/panier"
                rel="nofollow"
                onMouseEnter={() => prefetchRoute("/panier")}
                onFocus={() => prefetchRoute("/panier")}
                title={t.nav.cart}
                aria-label={`${t.nav.cart} (${totalCount})`}
                className="relative hidden h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:bg-secondary active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:inline-flex"
              >
                <ShoppingBag className="h-4 w-4 text-wood" aria-hidden="true" />
                <span className="absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 font-mono text-[11px] font-bold text-accent-foreground tabular-nums shadow-xs">
                  {totalCount}
                </span>
              </Link>

              <div ref={langDropdownRef} className="relative">
                <button
                  type="button"
                  aria-expanded={langDropdownOpen}
                  aria-haspopup="menu"
                  aria-label="Language / Langue"
                  onClick={() => {
                    setCatalogDropdownOpen(false);
                    setLangDropdownOpen((prev) => !prev);
                  }}
                  className={cn(
                    "inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-card px-2.5 text-sm font-bold text-foreground shadow-xs transition-all duration-200 hover:border-primary/50 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-3",
                    langDropdownOpen && "border-primary/60 bg-secondary",
                  )}
                >
                  <Globe className="h-4 w-4 text-primary" aria-hidden="true" />
                  <CountryFlag code={language} className="h-3.5 w-5" />
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 text-muted-foreground transition-transform duration-200",
                      langDropdownOpen && "rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </button>

                {langDropdownOpen && (
                  <div
                    role="menu"
                    aria-label="Choisir la langue"
                    className="absolute top-full right-0 mt-2.5 w-52 overflow-hidden rounded-2xl border border-border bg-card p-1.5 shadow-2xl"
                  >
                    {SUPPORTED_LANGUAGES.map((lang) => {
                      const active = language === lang.code;
                      return (
                        <button
                          key={lang.code}
                          type="button"
                          role="menuitemradio"
                          aria-checked={active}
                          onClick={() => {
                            setLanguage(lang.code);
                            setLangDropdownOpen(false);
                          }}
                          className={cn(
                            "flex min-h-[42px] w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-bold transition-colors",
                            active
                              ? "bg-wood text-wood-foreground"
                              : "text-foreground hover:bg-secondary",
                          )}
                        >
                          <span className="inline-flex items-center gap-2.5">
                            <CountryFlag code={lang.code} className="h-4 w-6" />
                            <span>
                              {lang.name}
                              {lang.code === "fr" ? " (FR / BE)" : ""}
                            </span>
                          </span>
                          {active && (
                            <Check className="h-4 w-4 text-amber-300" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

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

              {/* Catalogue avec sous-catégories tactiles */}
              <div className="rounded-xl border border-border/70 bg-card/60 p-1.5">
                <button
                  type="button"
                  onClick={() => setMobileCatalogExpanded((prev) => !prev)}
                  aria-expanded={mobileCatalogExpanded}
                  className={cn(
                    "flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-bold transition-colors",
                    isCatalogActive
                      ? "bg-wood text-wood-foreground"
                      : "text-foreground hover:bg-secondary",
                  )}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Flame
                      className={cn(
                        "h-4 w-4",
                        isCatalogActive ? "text-amber-300" : "text-primary",
                      )}
                      aria-hidden="true"
                    />
                    {t.nav.catalog}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 transition-transform duration-200",
                      mobileCatalogExpanded && "rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </button>

                {mobileCatalogExpanded && (
                  <div className="mt-1.5 grid gap-1.5 pl-1">
                    {catalogCategories.map((cat) => {
                      const CatIcon = cat.icon;
                      const catActive = location.pathname === cat.to;
                      return (
                        <Link
                          key={cat.to}
                          to={cat.to}
                          onClick={() => setMobileMenuOpen(false)}
                          className={cn(
                            "flex min-h-[46px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                            catActive
                              ? "bg-primary/15 text-primary"
                              : "bg-secondary/50 text-foreground hover:bg-secondary",
                          )}
                        >
                          <CatIcon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                          <div className="min-w-0">
                            <span className="block">{cat.label}</span>
                            <span className="block truncate text-[11px] font-normal text-muted-foreground">
                              {cat.subtitle}
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              {secondaryNavLinks.map((link) => {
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
                to="/a-propos"
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "inline-flex min-h-[44px] items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-bold transition-colors",
                  location.pathname === "/a-propos"
                    ? "bg-wood text-wood-foreground"
                    : "text-foreground hover:bg-secondary",
                )}
              >
                <Info
                  className={cn(
                    "h-4 w-4",
                    location.pathname === "/a-propos" ? "text-amber-300" : "text-primary",
                  )}
                  aria-hidden="true"
                />
                {t.nav.about}
              </Link>

              <Link
                to="/compte"
                rel="nofollow"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex min-h-[44px] items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-semibold text-foreground hover:bg-secondary"
              >
                <User className="h-4 w-4 text-primary" aria-hidden="true" />
                {isConnected ? `${t.nav.account} (${account?.email})` : t.nav.account}
              </Link>

              <Link
                to="/panier"
                rel="nofollow"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex min-h-[44px] items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-semibold text-primary hover:bg-secondary"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                {t.nav.cart} ({totalCount})
              </Link>
            </div>
          )}
        </nav>
      </header>

      <main
        key={location.pathname}
        className={cn("flex-1 animate-page-enter", !isHome && "pt-20 sm:pt-24")}
      >
        {children}
      </main>

      {/* Footer complet avec section légale & gestion des cookies */}
      <footer
        id="contact"
        className="border-t border-border bg-secondary/70 py-12 text-foreground"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 border-b border-border pb-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-3">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <BrandLogo size="md" />
                <span className="font-serif text-lg font-bold text-wood">
                  Bois Premium
                </span>
              </Link>
              <p className="max-w-xs text-[15px] leading-relaxed text-muted-foreground">
                {t.footer.description}
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="font-sans text-base font-bold text-foreground">
                {t.footer.navTitle}
              </h3>
              <ul className="space-y-2 text-[15px] text-muted-foreground">
                <li>
                  <Link
                    to="/catalogue/bois-chauffage"
                    className="transition-colors hover:text-primary"
                  >
                    {t.nav.firewood}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/catalogue/bois-compresse"
                    className="transition-colors hover:text-primary"
                  >
                    {t.nav.compressedWood}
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
                  <Link to="/a-propos" className="transition-colors hover:text-primary">
                    {t.nav.about}
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="transition-colors hover:text-primary">
                    {t.nav.contact}
                  </Link>
                </li>
                <li>
                  <Link to="/compte" rel="nofollow" className="transition-colors hover:text-primary">
                    {t.nav.account}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="font-sans text-base font-bold text-foreground">
                {t.footer.legalTitle}
              </h3>
              <ul className="space-y-2 text-[15px] text-muted-foreground">
                {getLegalLinksList(language).map((doc) => (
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
                    <Cookie className="h-4 w-4" aria-hidden="true" />
                    {t.footer.manageCookies}
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="font-sans text-base font-bold text-foreground">
                {t.footer.contactTitle}
              </h3>
              <ul className="space-y-2 text-[15px] text-muted-foreground">
                <li>
                  <a
                    href="mailto:contact@bois-premium.com"
                    className="inline-flex items-center gap-2 transition-colors hover:text-primary"
                  >
                    <span aria-hidden="true">✉️</span>
                    <span>contact@bois-premium.com</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://wa.me/33677710025"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 font-mono text-sm font-semibold transition-colors hover:text-primary"
                  >
                    <span aria-hidden="true">📞💬</span>
                    <span>+33 6 77 71 00 25</span>
                  </a>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <span aria-hidden="true">📍</span>
                  <span>1 Allée des Acacias, 42155 Saint-Léger-sur-Roanne, France</span>
                </li>
              </ul>
              <p className="font-mono text-xs text-muted-foreground tabular-nums">
                {t.hero.trustDispatch}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 pt-6 text-sm text-muted-foreground sm:flex-row">
            <p>
              © {new Date().getFullYear()} {t.footer.copyright}{" "}
              <span className="text-xs text-muted-foreground/80">
                • SIREN 514 665 629 • SIRET 514 665 629 00028
              </span>
            </p>
            <p>{t.footer.deliveryFooterNote}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

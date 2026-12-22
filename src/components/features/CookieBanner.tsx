import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Cookie, Settings2, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useCookieConsent } from "@/context/CookieConsentContext";
import { useLanguage } from "@/context/LanguageContext";

export function CookieBanner() {
  const { t } = useLanguage();
  const {
    consent,
    hasDecided,
    isSettingsOpen,
    openSettings,
    closeSettings,
    acceptAll,
    rejectOptional,
    savePreferences,
  } = useCookieConsent();

  const [prefsEnabled, setPrefsEnabled] = useState(consent?.preferences ?? true);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(consent?.analytics ?? false);
  const [marketingEnabled, setMarketingEnabled] = useState(consent?.marketing ?? true);

  useEffect(() => {
    if (consent) {
      setPrefsEnabled(consent.preferences);
      setAnalyticsEnabled(consent.analytics);
      setMarketingEnabled(consent.marketing);
    }
  }, [consent]);

  return (
    <>
      {/* Bandeau initial tant que l'utilisateur n'a pas fait son choix */}
      {!hasDecided && !isSettingsOpen && (
        <aside
          aria-label={t.cookies.title}
          className="fixed right-4 bottom-4 left-4 z-50 mx-auto max-w-4xl rounded-2xl border border-border bg-card/95 p-5 shadow-2xl backdrop-blur-xl sm:p-6"
        >
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-wood text-amber-200">
                <Cookie className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <h2 className="font-serif text-base font-bold text-foreground">
                  {t.cookies.title}
                </h2>
                <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  {t.cookies.desc}{" "}
                  <Link
                    to="/politique-cookies"
                    className="font-semibold text-primary underline underline-offset-2 hover:text-wood"
                  >
                    {t.cookies.learnMore}
                  </Link>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={openSettings}
              >
                <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
                {t.cookies.customize}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={rejectOptional}
              >
                {t.cookies.essentialOnly}
              </Button>
              <Button type="button" variant="primary" size="sm" onClick={acceptAll}>
                {t.cookies.acceptAll}
              </Button>
            </div>
          </div>
        </aside>
      )}

      {/* Modale de personnalisation détaillée */}
      {isSettingsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
            <div className="flex items-center justify-between bg-wood px-6 py-4 text-wood-foreground">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-amber-200" aria-hidden="true" />
                <h2 id="cookie-modal-title" className="font-serif text-lg font-bold">
                  {t.cookies.modalTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeSettings}
                aria-label="Close"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4 p-6 text-sm">
              <div className="rounded-xl border border-border bg-secondary/35 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-foreground">
                    {t.cookies.necessaryTitle}
                  </span>
                  <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-bold text-accent">
                    {t.cookies.alwaysActive}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {t.cookies.necessaryDesc}
                </p>
              </div>

              <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-border p-4 hover:bg-muted/40">
                <div>
                  <span className="block font-bold text-foreground">
                    {t.cookies.prefsTitle}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {t.cookies.prefsDesc}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={prefsEnabled}
                  onChange={(e) => setPrefsEnabled(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-primary"
                />
              </label>

              <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-border p-4 hover:bg-muted/40">
                <div>
                  <span className="block font-bold text-foreground">
                    {t.cookies.analyticsTitle}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {t.cookies.analyticsDesc}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={analyticsEnabled}
                  onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-primary"
                />
              </label>

              <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-border p-4 hover:bg-muted/40">
                <div>
                  <span className="block font-bold text-foreground">
                    {t.cookies.marketingTitle}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {t.cookies.marketingDesc}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={marketingEnabled}
                  onChange={(e) => setMarketingEnabled(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-primary"
                />
              </label>

              <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
                <Button type="button" variant="outline" size="sm" onClick={rejectOptional}>
                  {t.cookies.refuseOptional}
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    savePreferences(prefsEnabled, analyticsEnabled, marketingEnabled)
                  }
                >
                  {t.cookies.saveChoices}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

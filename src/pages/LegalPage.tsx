import { Link } from "react-router-dom";
import { Cookie, FileText, Settings2 } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { SeoHead } from "@/components/seo/SeoHead";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useCookieConsent } from "@/context/CookieConsentContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  getLegalDocuments,
  getLegalLinksList,
  type LegalDocSlug,
} from "@/data/legalDocuments";
import type { SupportedLanguage } from "@/i18n/translations";
import { cn } from "@/lib/utils";

const LEGAL_PAGE_UI: Record<
  SupportedLanguage,
  {
    headerBadgePrefix: string;
    sidebarTitle: string;
    sidebarAria: string;
    manageCookies: string;
    openPreferences: string;
  }
> = {
  fr: {
    headerBadgePrefix: "Informations légales • Mise à jour",
    sidebarTitle: "Documents légaux & Politiques",
    sidebarAria: "Navigation des pages légales",
    manageCookies: "Gérer mes cookies",
    openPreferences: "Ouvrir mes préférences de cookies",
  },
  de: {
    headerBadgePrefix: "Rechtliche Hinweise • Stand",
    sidebarTitle: "Rechtliche Dokumente & Richtlinien",
    sidebarAria: "Navigation rechtliche Seiten",
    manageCookies: "Cookies verwalten",
    openPreferences: "Cookie-Einstellungen öffnen",
  },
  nb: {
    headerBadgePrefix: "Juridisk informasjon • Oppdatert",
    sidebarTitle: "Juridiske dokumenter & retningslinjer",
    sidebarAria: "Navigasjon juridiske sider",
    manageCookies: "Administrer cookies",
    openPreferences: "Åpne mine cookie-innstillinger",
  },
};

export function LegalPage({ slug }: { slug: LegalDocSlug }) {
  const { language } = useLanguage();
  const docs = getLegalDocuments(language);
  const linksList = getLegalLinksList(language);
  const doc = docs[slug];
  const ui = LEGAL_PAGE_UI[language];
  const { openSettings } = useCookieConsent();

  return (
    <SiteLayout>
      <SeoHead
        title={`${doc.title} | Bois Premium`}
        description={doc.subtitle}
        canonicalPath={`/${slug}`}
      />
      <section className="border-b border-border bg-wood py-10 text-wood-foreground sm:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1 text-xs font-semibold text-amber-200">
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            {ui.headerBadgePrefix} : {doc.lastUpdated}
          </div>
          <h1 className="mt-3 font-serif text-3xl font-bold sm:text-4xl">
            {doc.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-wood-foreground/85 sm:text-base">
            {doc.subtitle}
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12">
        {/* Sommaire latéral */}
        <aside className="lg:col-span-4">
          <Card className="p-4 lg:sticky lg:top-24">
            <h2 className="px-3 pb-2 font-sans text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {ui.sidebarTitle}
            </h2>
            <nav aria-label={ui.sidebarAria} className="space-y-1">
              {linksList.map((item) => {
                const active = item.slug === slug;
                return (
                  <Link
                    key={item.slug}
                    to={`/${item.slug}`}
                    className={cn(
                      "block rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
                      active
                        ? "bg-wood text-wood-foreground"
                        : "text-foreground/85 hover:bg-secondary",
                    )}
                  >
                    {item.title}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-4 border-t border-border pt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={openSettings}
                className="w-full"
              >
                <Cookie className="h-4 w-4 text-primary" aria-hidden="true" />
                {ui.manageCookies}
              </Button>
            </div>
          </Card>
        </aside>

        {/* Contenu principal */}
        <article className="space-y-6 lg:col-span-8">
          <Card className="divide-y divide-border p-6 sm:p-8">
            {doc.sections.map((section) => (
              <section key={section.title} className="py-5 first:pt-0 last:pb-0">
                <h2 className="font-serif text-xl font-bold text-wood">
                  {section.title}
                </h2>
                <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
                  {section.paragraphs.map((text, idx) => (
                    <p key={idx}>{text}</p>
                  ))}
                </div>
              </section>
            ))}

            {slug === "politique-cookies" && (
              <div className="pt-6">
                <Button type="button" variant="primary" onClick={openSettings}>
                  <Settings2 className="h-4 w-4" aria-hidden="true" />
                  {ui.openPreferences}
                </Button>
              </div>
            )}
          </Card>
        </article>
      </div>
    </SiteLayout>
  );
}

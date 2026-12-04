import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, HelpCircle, Package, ShoppingBag } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { SeoHead } from "@/components/seo/SeoHead";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

export function FaqPage() {
  const { t } = useLanguage();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqSchema = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: t.faq.items.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    }),
    [t.faq.items],
  );

  return (
    <SiteLayout>
      <SeoHead
        title={`${t.faq.title} | Bois Premium`}
        description={t.faq.subtitle}
        canonicalPath="/faq"
        structuredData={faqSchema}
      />
      <section className="border-b border-border bg-secondary/50 py-10 sm:py-14">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <Badge variant="default" className="mb-3">
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            {t.faq.badge}
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {t.faq.title}
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
            {t.faq.subtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="space-y-3">
          {t.faq.items.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${idx}`;
            return (
              <Card key={item.question} className="overflow-hidden">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-muted/50"
                >
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-primary">
                      {item.category}
                    </span>
                    <span className="mt-0.5 block font-serif text-base font-semibold text-foreground sm:text-lg">
                      {item.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={cn(
                      "h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200",
                      isOpen && "rotate-180 text-primary",
                    )}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div
                    id={panelId}
                    className="border-t border-border bg-secondary/25 px-5 py-4 text-sm leading-relaxed text-muted-foreground"
                  >
                    {item.answer}
                  </div>
                )}
              </Card>
            );
          })}
        </div>

        <Card className="mt-10 flex flex-col items-center justify-between gap-4 bg-secondary/40 p-6 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="text-lg font-semibold text-foreground">{t.faq.ctaTitle}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t.faq.ctaSubtitle}</p>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5">
            <Link
              to="/suivi-commande"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-semibold text-foreground hover:bg-muted"
            >
              <Package className="h-4 w-4 text-primary" aria-hidden="true" />
              {t.nav.trackOrder}
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              {t.nav.firewood}
            </Link>
          </div>
        </Card>
      </section>
    </SiteLayout>
  );
}

import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  Layers,
  Leaf,
  ShieldCheck,
  Trees,
  Truck,
} from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { SeoHead } from "@/components/seo/SeoHead";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { useLanguage } from "@/context/LanguageContext";

export function AboutPage() {
  const { language, t } = useLanguage();

  const pillars = [
    {
      icon: Leaf,
      title: t.about.pillar1Title,
      desc: t.about.pillar1Desc,
    },
    {
      icon: Flame,
      title: t.about.pillar2Title,
      desc: t.about.pillar2Desc,
    },
    {
      icon: Truck,
      title: t.about.pillar3Title,
      desc: t.about.pillar3Desc,
    },
    {
      icon: ShieldCheck,
      title: t.about.pillar4Title,
      desc: t.about.pillar4Desc,
    },
  ];

  return (
    <SiteLayout>
      <SeoHead
        title={`${t.about.seoTitle} — Bois Premium`}
        description={t.about.seoDescription}
        canonicalPath="/a-propos"
      />

      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-border bg-wood-dark text-wood-foreground">
        <div className="absolute inset-0">
          <img
            src="/hero-bois.jpg"
            alt={t.about.heroImageAlt}
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-wood-dark/95 via-wood-dark/80 to-wood-dark/45" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:py-24">
          <div className="max-w-3xl">
            <Badge className="border-amber-400/40 bg-amber-500/20 text-amber-200">
              <Trees className="h-3.5 w-3.5" aria-hidden="true" />
              {t.about.eyebrow}
            </Badge>

            <h1 className="mt-4 font-serif text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              {t.about.title}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-amber-50/90 sm:text-xl">
              {t.about.subtitle}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/catalogue/bois-chauffage"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-lg transition-transform hover:-translate-y-0.5 btn-glow"
              >
                <Flame className="h-4 w-4" aria-hidden="true" />
                {t.about.ctaFirewood}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/catalogue/bois-compresse"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                <Layers className="h-4 w-4" aria-hidden="true" />
                {t.about.ctaCompressed}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Chiffres / repères concrets */}
      <section className="border-b border-border bg-secondary/40 py-8">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {[
            { value: "≤ 20 %", label: t.about.stat1Label },
            { value: "< 8–10 %", label: t.about.stat2Label },
            { value: "5", label: t.about.stat3Label },
            { value: language === "fr" ? "3–5 j" : "3–5 d", label: t.about.stat4Label },
          ].map((stat) => (
            <Card key={stat.label} className="p-4 text-center">
              <p className="font-mono text-2xl font-extrabold text-primary sm:text-3xl">
                {stat.value}
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {stat.label}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* Notre histoire & bannière visuelle */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <span className="text-xs font-extrabold uppercase tracking-wider text-primary">
              {t.about.storyEyebrow}
            </span>
            <h2 className="mt-2 font-serif text-2xl font-extrabold text-wood sm:text-3xl">
              {t.about.storyTitle}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              {t.about.storyParagraph1}
            </p>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              {t.about.storyParagraph2}
            </p>

            <ul className="mt-6 space-y-2.5 text-sm font-semibold text-foreground">
              {[
                t.about.commitment1,
                t.about.commitment2,
                t.about.commitment3,
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6">
            <Card className="overflow-hidden border-2 border-primary/20 shadow-lg">
              <img
                src="/galerie/50-bois-alignes-travailleur1000x560.jpg.webp"
                alt={t.about.storyImageAlt}
                width={1000}
                height={560}
                loading="lazy"
                decoding="async"
                className="aspect-[16/10] w-full object-cover"
              />
            </Card>
          </div>
        </div>
      </section>

      {/* Piliers qualité */}
      <section className="border-t border-border bg-secondary/35 py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="secondary">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              {t.about.pillarsEyebrow}
            </Badge>
            <h2 className="mt-3 font-serif text-2xl font-extrabold text-wood sm:text-3xl">
              {t.about.pillarsTitle}
            </h2>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Card key={pillar.title} className="p-5">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-serif text-lg font-bold text-wood">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {pillar.desc}
                  </p>
                </Card>
              );
            })}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/galerie"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-bold text-foreground transition-colors hover:border-primary/50 hover:bg-secondary"
            >
              {t.about.ctaGallery}
            </Link>
            <Link
              to="/contact"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-wood px-5 py-2.5 text-sm font-bold text-wood-foreground transition-colors hover:bg-wood/90"
            >
              {t.about.ctaContact}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}

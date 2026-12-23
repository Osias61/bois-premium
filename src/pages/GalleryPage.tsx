import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Camera, ChevronLeft, ChevronRight, ShoppingBag, X, ZoomIn } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { SeoHead } from "@/components/seo/SeoHead";
import { Badge } from "@/components/ui/Badge";
import { useLanguage } from "@/context/LanguageContext";
import type { SupportedLanguage } from "@/i18n/translations";
import {
  GALLERY_CATEGORIES,
  GALLERY_PHOTOS,
  type GalleryCategory,
  type GalleryPhoto,
} from "@/data/galleryImages";
import { cn } from "@/lib/utils";

const GALLERY_CATEGORY_LABELS: Record<GalleryCategory, Record<SupportedLanguage, string>> = {
  Toutes: { fr: "Toutes", de: "Alle", nb: "Alle" },
  "Livraison & Transport": {
    fr: "Livraison & Transport",
    de: "Lieferung & Transport",
    nb: "Levering & Transport",
  },
  "Forêt & Récolte": {
    fr: "Forêt & Récolte",
    de: "Wald & Ernte",
    nb: "Skog & Hogst",
  },
  "Bûches & Qualité": {
    fr: "Bûches & Qualité",
    de: "Scheite & Qualität",
    nb: "Ved & Kvalitet",
  },
  "Cheminée & Stockage": {
    fr: "Cheminée & Stockage",
    de: "Kamin & Lagerung",
    nb: "Peis & Lagring",
  },
};

export function GalleryPage() {
  const { language, t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<GalleryCategory>("Toutes");
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);

  const filteredPhotos = useMemo(() => {
    if (selectedCategory === "Toutes") return GALLERY_PHOTOS;
    return GALLERY_PHOTOS.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  const getPhotoTitle = (photo: GalleryPhoto) => {
    if (language === "fr") return photo.title;
    const catLabel = GALLERY_CATEGORY_LABELS[photo.category][language];
    const photoWord = language === "de" ? "Foto" : "Bilde";
    return `${catLabel} — ${photoWord} #${photo.id}`;
  };

  const activePhoto: GalleryPhoto | null =
    activePhotoIndex !== null ? filteredPhotos[activePhotoIndex] ?? null : null;

  useEffect(() => {
    if (activePhotoIndex === null) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActivePhotoIndex(null);
      } else if (e.key === "ArrowRight") {
        setActivePhotoIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredPhotos.length,
        );
      } else if (e.key === "ArrowLeft") {
        setActivePhotoIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredPhotos.length) % filteredPhotos.length,
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activePhotoIndex, filteredPhotos.length]);

  return (
    <SiteLayout>
      <SeoHead
        title={`${t.gallery.title} | Bois Premium`}
        description={t.gallery.subtitle}
        canonicalPath="/galerie"
      />
      {/* Bandeau d'intro */}
      <section className="border-b border-border bg-secondary/50 py-10 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <Badge variant="default" className="mb-3">
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                {t.gallery.badge}
              </Badge>
              <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {t.gallery.title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {t.gallery.subtitle}
              </p>
            </div>

            <Link
              to="/"
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              {t.gallery.orderCta}
            </Link>
          </div>

          {/* Filtres par catégorie */}
          <div
            role="tablist"
            aria-label={t.gallery.title}
            className="mt-7 flex flex-wrap gap-2"
          >
            {GALLERY_CATEGORIES.map((category) => {
              const count =
                category === "Toutes"
                  ? GALLERY_PHOTOS.length
                  : GALLERY_PHOTOS.filter((p) => p.category === category).length;
              const isSelected = selectedCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setSelectedCategory(category);
                    setActivePhotoIndex(null);
                  }}
                  className={cn(
                    "inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border bg-card text-foreground hover:bg-muted",
                  )}
                >
                  {GALLERY_CATEGORY_LABELS[category][language]}
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[11px]",
                      isSelected
                        ? "bg-white/20 text-primary-foreground"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Grille des photos */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filteredPhotos.map((photo, index) => {
            const displayTitle = getPhotoTitle(photo);
            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => setActivePhotoIndex(index)}
                aria-label={displayTitle}
                className="group relative aspect-[4/5] overflow-hidden rounded-xl border border-border bg-muted text-left shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <img
                  src={photo.src}
                  alt={displayTitle}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-black/75 via-black/10 to-transparent p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <span className="self-end rounded-full bg-black/50 p-1.5 text-white">
                    <ZoomIn className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-wide text-amber-200">
                      {GALLERY_CATEGORY_LABELS[photo.category][language]}
                    </span>
                    <span className="mt-0.5 block line-clamp-2 text-xs font-semibold text-white">
                      {displayTitle}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Lightbox */}
      {activePhoto && activePhotoIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={getPhotoTitle(activePhoto)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
          onClick={() => setActivePhotoIndex(null)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-4xl flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActivePhotoIndex(null)}
              aria-label={
                language === "de"
                  ? "Vorschau schließen"
                  : language === "nb"
                    ? "Lukk forhåndsvisning"
                    : "Fermer l'aperçu"
              }
              className="absolute -top-2 right-0 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="relative flex w-full items-center justify-center">
              <button
                type="button"
                onClick={() =>
                  setActivePhotoIndex(
                    (activePhotoIndex - 1 + filteredPhotos.length) %
                      filteredPhotos.length,
                  )
                }
                aria-label={
                  language === "de"
                    ? "Vorheriges Foto"
                    : language === "nb"
                      ? "Forrige bilde"
                      : "Photo précédente"
                }
                className="mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 sm:mr-4"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>

              <img
                src={activePhoto.src}
                alt={getPhotoTitle(activePhoto)}
                className="max-h-[75vh] w-auto rounded-xl object-contain shadow-2xl"
              />

              <button
                type="button"
                onClick={() =>
                  setActivePhotoIndex((activePhotoIndex + 1) % filteredPhotos.length)
                }
                aria-label={
                  language === "de"
                    ? "Nächstes Foto"
                    : language === "nb"
                      ? "Neste bilde"
                      : "Photo suivante"
                }
                className="ml-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 sm:ml-4"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 text-center text-white">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                {GALLERY_CATEGORY_LABELS[activePhoto.category][language]} •{" "}
                {activePhotoIndex + 1} / {filteredPhotos.length}
              </p>
              <p className="mt-1 text-base font-semibold">{getPhotoTitle(activePhoto)}</p>
            </div>
          </div>
        </div>
      )}
    </SiteLayout>
  );
}

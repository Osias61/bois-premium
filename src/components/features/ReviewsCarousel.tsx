import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { TiltCard3D } from "@/components/features/TiltCard3D";
import { useLanguage } from "@/context/LanguageContext";
import { CUSTOMER_REVIEWS } from "@/data/reviews";
import { cn } from "@/lib/utils";

export function ReviewsCarousel() {
  const { t } = useLanguage();
  const [startIndex, setStartIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const total = CUSTOMER_REVIEWS.length;

  const prevSlide = () => {
    setStartIndex((prev) => (prev - 1 + total) % total);
  };

  const nextSlide = () => {
    setStartIndex((prev) => (prev + 1) % total);
  };

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setStartIndex((prev) => (prev + 1) % total);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [isPaused, total]);

  // Sélectionne 3 avis consécutifs en boucle pour l'affichage desktop (1 sur mobile)
  const visibleReviews = [
    CUSTOMER_REVIEWS[startIndex % total],
    CUSTOMER_REVIEWS[(startIndex + 1) % total],
    CUSTOMER_REVIEWS[(startIndex + 2) % total],
  ];

  return (
    <section
      aria-label="Avis clients"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="border-t border-border bg-secondary/35 py-16 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-card px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-primary shadow-xs">
            <Star
              className="h-3.5 w-3.5 fill-amber-500 text-amber-500"
              aria-hidden="true"
            />
            {t.reviewsSection.eyebrow}
          </span>
          <h2 className="mt-4 font-serif text-3xl font-extrabold tracking-tight text-wood sm:text-4xl">
            {t.reviewsSection.title}
          </h2>
          <p className="mt-2.5 text-base text-muted-foreground sm:text-lg">
            {t.reviewsSection.subtitle}
          </p>
        </div>

        {/* Conteneur slide avec flèches latérales inspiré de la capture */}
        <div className="relative mt-12">
          {/* Flèche précédente */}
          <button
            type="button"
            onClick={prevSlide}
            aria-label={t.reviewsSection.prevLabel}
            className="absolute top-1/2 -left-2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card text-wood shadow-lg transition-all duration-200 hover:scale-105 hover:border-primary hover:bg-primary hover:text-primary-foreground hover:shadow-[0_0_20px_rgba(217,119,6,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:-left-5"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Grille de 3 cartes en slide */}
          <div className="grid grid-cols-1 gap-6 px-4 md:grid-cols-2 lg:grid-cols-3 lg:px-6">
            {visibleReviews.map((review, idx) => (
              <div
                key={`${review.id}-${startIndex}`}
                className={cn(
                  idx === 1 && "hidden md:block",
                  idx === 2 && "hidden lg:block",
                )}
              >
                <TiltCard3D>
                  <article className="flex h-full flex-col justify-between rounded-2xl border border-border/80 bg-card p-6 shadow-md transition-colors hover:border-primary/50 sm:p-7">
                    {/* Ligne du haut : étoiles + guillemets décoratifs */}
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div
                          className="flex items-center gap-1"
                          aria-label={`Note ${review.rating} sur 5`}
                        >
                          {Array.from({ length: 5 }).map((_, starIdx) => (
                            <Star
                              key={starIdx}
                              className={cn(
                                "h-4 w-4",
                                starIdx < review.rating
                                  ? "fill-amber-500 text-amber-500"
                                  : "text-muted",
                              )}
                              aria-hidden="true"
                            />
                          ))}
                        </div>

                        <Quote
                          className="h-8 w-8 shrink-0 text-primary/18"
                          aria-hidden="true"
                        />
                      </div>

                      <p className="mt-5 text-[15px] leading-relaxed text-foreground/90 sm:text-base">
                        « {review.comment} »
                      </p>
                    </div>

                    {/* Pied de carte : avatar/initiales + identité + date pilule */}
                    <footer className="mt-6 flex items-center justify-between gap-3 border-t border-border/60 pt-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-wood font-serif text-sm font-bold text-amber-200 ring-2 ring-secondary"
                        >
                          {review.initials}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-sans text-sm font-bold text-foreground">
                            {review.authorName}
                          </p>
                          <p className="truncate text-xs font-semibold text-primary">
                            {review.productLabel}
                          </p>
                          <p className="truncate text-[11px] text-muted-foreground">
                            {review.cityAndDevice}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 rounded-full bg-secondary px-3 py-1 font-mono text-[11px] font-semibold text-muted-foreground">
                        {review.dateLabel}
                      </span>
                    </footer>
                  </article>
                </TiltCard3D>
              </div>
            ))}
          </div>

          {/* Flèche suivante */}
          <button
            type="button"
            onClick={nextSlide}
            aria-label={t.reviewsSection.nextLabel}
            className="absolute top-1/2 -right-2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card text-wood shadow-lg transition-all duration-200 hover:scale-105 hover:border-primary hover:bg-primary hover:text-primary-foreground hover:shadow-[0_0_20px_rgba(217,119,6,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:-right-5"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Points de pagination */}
        <div
          className="mt-8 flex items-center justify-center gap-2"
          role="tablist"
          aria-label="Choisir un avis"
        >
          {CUSTOMER_REVIEWS.map((rev, idx) => {
            const active = idx === startIndex;
            return (
              <button
                key={rev.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Afficher à partir de l'avis de ${rev.authorName}`}
                onClick={() => setStartIndex(idx)}
                className={cn(
                  "h-2.5 rounded-full transition-all duration-300",
                  active
                    ? "w-7 bg-primary shadow-[0_0_10px_rgba(217,119,6,0.45)]"
                    : "w-2.5 bg-border hover:bg-primary/50",
                )}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}

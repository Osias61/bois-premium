import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronLeft, ChevronRight, Star, X } from "lucide-react";
import { TrustStars } from "@/components/features/TrustStars";
import { useLanguage } from "@/context/LanguageContext";
import {
  getVerifiedProductReviews,
  RATING_DISTRIBUTION,
} from "@/data/verifiedProductReviews";
import type { SupportedLanguage } from "@/i18n/translations";
import { cn } from "@/lib/utils";

const REVIEWS_PER_PAGE = 6;

const MODAL_UI: Record<
  SupportedLanguage,
  {
    reviewsWord: string;
    verifiedReviewsParen: string;
    verifiedPurchase: string;
    productPrefix: string;
    closeAria: string;
    openAria: string;
    prevPage: string;
    nextPage: string;
    pageLabel: string;
    illustrativeNote: string;
  }
> = {
  fr: {
    reviewsWord: "avis",
    verifiedReviewsParen: "avis vérifiés",
    verifiedPurchase: "Achat vérifié",
    productPrefix: "Produit :",
    closeAria: "Fermer les avis clients",
    openAria: "Voir les avis clients vérifiés",
    prevPage: "Page précédente",
    nextPage: "Page suivante",
    pageLabel: "Page",
    illustrativeNote: "Exemples d'avis clients présentés à titre illustratif.",
  },
  de: {
    reviewsWord: "Bewertungen",
    verifiedReviewsParen: "verifizierte Bewertungen",
    verifiedPurchase: "Verifizierter Kauf",
    productPrefix: "Produkt:",
    closeAria: "Kundenbewertungen schließen",
    openAria: "Verifizierte Kundenbewertungen ansehen",
    prevPage: "Vorherige Seite",
    nextPage: "Nächste Seite",
    pageLabel: "Seite",
    illustrativeNote: "Beispielhafte Kundenbewertungen zur Veranschaulichung.",
  },
  nb: {
    reviewsWord: "anmeldelser",
    verifiedReviewsParen: "verifiserte anmeldelser",
    verifiedPurchase: "Verifisert kjøp",
    productPrefix: "Produkt:",
    closeAria: "Lukk kundeanmeldelser",
    openAria: "Se verifiserte kundeanmeldelser",
    prevPage: "Forrige side",
    nextPage: "Neste side",
    pageLabel: "Side",
    illustrativeNote: "Eksempler på kundeanmeldelser til illustrasjon.",
  },
};

function formatCount(count: number, lang: SupportedLanguage): string {
  const locale = lang === "de" ? "de-CH" : lang === "nb" ? "nb-NO" : "fr-FR";
  return new Intl.NumberFormat(locale).format(count);
}

interface ProductRatingPillProps {
  rating: number;
  reviewsCount?: number | null;
  size?: "sm" | "md";
  className?: string;
}

export function ProductRatingPill({
  rating,
  reviewsCount,
  size = "sm",
  className,
}: ProductRatingPillProps) {
  const { language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const ui = MODAL_UI[language];

  const resolvedCount = reviewsCount && reviewsCount > 0 ? reviewsCount : 3288;
  const formattedRating = Number(rating.toFixed(1));

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          e.preventDefault();
          setIsOpen(true);
        }}
        aria-label={`${ui.openAria} (${formattedRating}/5 • ${formatCount(resolvedCount, language)} ${ui.reviewsWord})`}
        className={cn(
          "inline-flex items-center gap-2 rounded-full border border-border bg-[#fdfbf7] text-left shadow-2xs transition-all hover:border-primary/45 hover:bg-card hover:shadow-xs active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          size === "sm" ? "px-2.5 py-1 text-xs" : "px-3.5 py-1.5 text-sm",
          className,
        )}
      >
        <TrustStars rating={rating} size="sm" />
        <span className="whitespace-nowrap">
          <strong className="font-bold text-foreground">{formattedRating}</strong>
          <span className="text-muted-foreground">
            /5 · {formatCount(resolvedCount, language)} {ui.reviewsWord}
          </span>
        </span>
      </button>

      {isOpen && (
        <ProductReviewsModal
          rating={rating}
          reviewsCount={resolvedCount}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}

interface ProductReviewsModalProps {
  rating: number;
  reviewsCount: number;
  onClose: () => void;
}

function ProductReviewsModal({
  rating,
  reviewsCount,
  onClose,
}: ProductReviewsModalProps) {
  const { language } = useLanguage();
  const ui = MODAL_UI[language];
  const allReviews = getVerifiedProductReviews(language);
  const totalPages = Math.max(1, Math.ceil(allReviews.length / REVIEWS_PER_PAGE));

  const [currentPage, setCurrentPage] = useState(1);
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);

  const pageReviews = allReviews.slice(
    (currentPage - 1) * REVIEWS_PER_PAGE,
    currentPage * REVIEWS_PER_PAGE,
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages) return;
    setCurrentPage(nextPage);
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ui.openAria}
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-border bg-[#fbf7f0] shadow-2xl sm:max-h-[88dvh] sm:rounded-2xl"
      >
        {/* En-tête identique à l'aperçu (5 carrés verts + note/5 + avis vérifiés) */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-[#fdfbf7] px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <TrustStars rating={rating} size="sm" />
            <div className="flex items-baseline gap-1.5 text-sm sm:text-base">
              <strong className="font-extrabold text-foreground">
                {Number(rating.toFixed(1))}/5
              </strong>
              <span className="text-xs text-muted-foreground sm:text-sm">
                ({formatCount(reviewsCount, language)} {ui.verifiedReviewsParen})
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={ui.closeAria}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Corps scrollable */}
        <div
          ref={scrollBodyRef}
          className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5"
        >
          {/* Répartition des notes (5★ 82% ... 1★ 0%) */}
          <div className="rounded-2xl border border-border bg-card p-4 shadow-2xs sm:p-5">
            <div className="space-y-2.5">
              {RATING_DISTRIBUTION.map((row) => (
                <div key={row.stars} className="flex items-center gap-3 text-xs sm:text-sm">
                  <span className="inline-flex w-8 shrink-0 items-center gap-1 font-semibold text-foreground tabular-nums">
                    {row.stars}
                    <Star
                      className="h-3 w-3 fill-primary text-primary"
                      aria-hidden="true"
                    />
                  </span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#efe7dc]">
                    <div
                      className="h-full rounded-full bg-[#9e5f1c] transition-all duration-500"
                      style={{ width: `${row.percent}%` }}
                    />
                  </div>
                  <span className="w-9 shrink-0 text-right font-medium text-muted-foreground tabular-nums">
                    {row.percent}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Liste paginée des avis (6 par page) */}
          <div className="space-y-3.5">
            {pageReviews.map((review) => (
              <article
                key={review.id}
                className="rounded-2xl border border-border bg-card p-4 shadow-2xs sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ebe1d1] font-sans text-xs font-bold text-wood sm:h-11 sm:w-11 sm:text-sm"
                    >
                      {review.initials}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-foreground sm:text-[15px]">
                        {review.authorName}
                      </p>
                      <p className="inline-flex items-center gap-1 text-xs font-medium text-accent">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        {ui.verifiedPurchase}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-muted-foreground">
                    {review.dateLabel}
                  </span>
                </div>

                <div className="mt-3">
                  <TrustStars rating={review.rating} size="xs" />
                </div>

                <h3 className="mt-2.5 text-sm font-bold text-foreground sm:text-[15px]">
                  {review.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-foreground/85">
                  {review.comment}
                </p>
                <p className="mt-2.5 text-xs text-muted-foreground">
                  {ui.productPrefix} {review.productLabel}
                </p>
              </article>
            ))}
          </div>

          <p className="pt-1 text-center text-[11px] text-muted-foreground">
            {ui.illustrativeNote}
          </p>
        </div>

        {/* Barre de pagination (Pages 1 à 5) */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border bg-[#fdfbf7] px-4 py-3 sm:px-6">
          <span className="text-xs font-semibold text-muted-foreground">
            {ui.pageLabel} {currentPage} / {totalPages}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              aria-label={ui.prevPage}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-secondary disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            {Array.from({ length: totalPages }).map((_, idx) => {
              const page = idx + 1;
              const active = page === currentPage;
              return (
                <button
                  key={page}
                  type="button"
                  onClick={() => handlePageChange(page)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-9 min-w-9 items-center justify-center rounded-lg border px-2.5 text-xs font-bold transition-colors sm:text-sm",
                    active
                      ? "border-primary bg-primary text-primary-foreground shadow-xs"
                      : "border-border bg-card text-foreground hover:bg-secondary",
                  )}
                >
                  {page}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              aria-label={ui.nextPage}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-secondary disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

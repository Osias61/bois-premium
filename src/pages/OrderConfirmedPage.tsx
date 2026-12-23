import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, Mail, MapPin, PackageCheck, Receipt, Truck } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { SeoHead } from "@/components/seo/SeoHead";
import { Card } from "@/components/ui/Card";
import { useLanguage } from "@/context/LanguageContext";
import { formatPrice } from "@/lib/utils";

interface ConfirmationState {
  orderNumber?: string;
  shippingCents?: number;
  totalCents?: number;
  customerName?: string;
  customerEmail?: string;
  deliveryAddress?: string;
}

function readStoredConfirmation(): ConfirmationState {
  try {
    const raw = sessionStorage.getItem("bois_last_order_confirmation");
    if (!raw) return {};
    return JSON.parse(raw) as ConfirmationState;
  } catch {
    return {};
  }
}

export function OrderConfirmedPage() {
  const location = useLocation();
  const { language, t } = useLanguage();
  const routeState = (location.state ?? null) as ConfirmationState | null;
  const state = routeState?.orderNumber ? routeState : readStoredConfirmation();
  const hasPaidShipping = (state.shippingCents ?? 0) > 0;

  const step3Text = hasPaidShipping
    ? language === "de"
      ? "Lieferung in 3–5 Werktagen (Versand: 19,00 CHF)."
      : language === "nb"
        ? "Levering på 3–5 virkedager (frakt: 19,00 CHF)."
        : "Livraison sous 3 à 5 jours ouvrés (frais de port : 19,00 CHF)."
    : t.cart.nextStep3;

  const stepWord =
    language === "de" ? "Schritt" : language === "nb" ? "Steg" : "Étape";

  const steps = [
    {
      num: "1",
      emoji: "📩",
      icon: Mail,
      text: t.cart.nextStep1,
    },
    {
      num: "2",
      emoji: "🪵",
      icon: PackageCheck,
      text: t.cart.nextStep2,
    },
    {
      num: "3",
      emoji: "🚚",
      icon: Truck,
      text: step3Text,
    },
  ];

  return (
    <SiteLayout>
      <SeoHead
        title={`${t.cart.confirmedTitle} — Bois Premium`}
        description={t.cart.confirmedSubtitle}
        canonicalPath="/commande-confirmee"
        noIndex
      />
      <div className="mx-auto max-w-2xl px-4 pt-24 pb-12 sm:px-6 sm:pt-28 sm:pb-16 lg:max-w-3xl">
        <Card className="overflow-hidden border-border/90 shadow-xl">
          {/* En-tête chaleureux mobile-first */}
          <div className="relative overflow-hidden bg-gradient-to-br from-wood-dark via-wood to-[#4a3123] px-5 py-7 text-center text-[#fff8f3] sm:px-8 sm:py-9">
            <div
              aria-hidden="true"
              className="pointer-events-none -top-12 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-amber-400/20 blur-3xl absolute"
            />
            <div className="relative flex flex-col items-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-emerald-300/40 bg-emerald-500/20 text-emerald-300 shadow-[0_0_24px_rgba(16,185,129,0.28)]">
                <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
              </span>

              <h1 className="mt-4 break-words font-serif text-2xl font-extrabold tracking-tight text-[#fff8f3] sm:text-3xl">
                {t.cart.confirmedTitle}
                {state.customerName ? `, ${state.customerName}` : ""} !
              </h1>

              {state.orderNumber && (
                <div className="mt-3.5 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-amber-300/35 bg-white/10 px-4 py-1.5 backdrop-blur-md">
                  <Receipt className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                  <span className="text-xs font-semibold text-[#f2ded8]">
                    {t.cart.orderNumberLabel}
                  </span>
                  <span className="font-mono text-xs font-extrabold tracking-wide text-amber-200 sm:text-sm">
                    {state.orderNumber}
                  </span>
                </div>
              )}

              <p className="mt-4 max-w-lg text-sm leading-relaxed font-medium text-[#f6eae5]/95 sm:text-base">
                ✅ {t.cart.confirmedSubtitle}
              </p>

              <div className="mt-4 w-full max-w-md rounded-2xl border border-amber-300/45 bg-amber-400/15 px-4 py-3 text-center backdrop-blur-sm">
                <p className="inline-flex flex-wrap items-center justify-center gap-2 text-sm font-extrabold text-amber-100 sm:text-base">
                  <Mail className="h-4 w-4 shrink-0 text-amber-200" aria-hidden="true" />
                  <span>{t.cart.checkEmailPayment}</span>
                </p>
                {state.customerEmail && (
                  <p className="mt-1 break-all font-mono text-xs font-semibold text-[#fff8f3]">
                    {state.customerEmail}
                  </p>
                )}
                <p className="mt-1 text-xs leading-snug text-amber-100/85">
                  {t.cart.checkEmailPaymentHint}
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-8">
            {/* Récapitulatif rapide montant & adresse */}
            {(state.totalCents !== undefined || state.deliveryAddress) && (
              <div className="grid gap-3 rounded-2xl border border-border bg-secondary/45 p-4 sm:grid-cols-2 sm:gap-4 sm:p-5">
                {state.totalCents !== undefined && (
                  <div className="flex flex-col justify-center rounded-xl bg-card/80 p-3.5 shadow-2xs">
                    <span className="text-xs font-semibold text-muted-foreground">
                      💳 {t.cart.totalConfirmedLabel}
                      {hasPaidShipping && state.shippingCents
                        ? ` (${formatPrice(state.shippingCents)} ${t.cart.deliveryLabel.toLowerCase()})`
                        : ` (${t.cart.freeValue.toLowerCase()})`}
                    </span>
                    <span className="mt-1 font-serif text-xl font-extrabold text-wood tabular-nums sm:text-2xl">
                      {formatPrice(state.totalCents)}
                    </span>
                  </div>
                )}

                {state.deliveryAddress && (
                  <div className="flex flex-col justify-center rounded-xl bg-card/80 p-3.5 shadow-2xs">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      {t.cart.shippingAddressLabel}
                    </span>
                    <span className="mt-1 break-words text-sm font-semibold leading-snug text-foreground">
                      {state.deliveryAddress}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Étapes suivantes : Et maintenant ? */}
            <div className="mt-6">
              <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-wood sm:text-xl">
                <span>✨ {t.cart.nextStepsTitle}</span>
              </h2>

              <div className="mt-3.5 grid gap-3">
                {steps.map((step) => {
                  const Icon = step.icon;
                  return (
                    <div
                      key={step.num}
                      className="flex items-start gap-3.5 rounded-2xl border border-border/85 bg-card p-3.5 shadow-2xs transition-colors hover:border-primary/40 sm:p-4"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-base shadow-2xs sm:h-10 sm:w-10">
                        <span aria-hidden="true">{step.emoji}</span>
                      </span>
                      <div className="min-w-0 flex-1 pt-0.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-primary">
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{stepWord} {step.num}</span>
                        </div>
                        <p className="mt-0.5 text-sm leading-relaxed font-medium text-foreground">
                          {step.text}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Actions mobile-first & tablette */}
            <div className="mt-7 grid gap-2.5 sm:mt-8 sm:grid-cols-3 sm:gap-3">
              <Link
                to={
                  state.orderNumber && state.customerEmail
                    ? `/suivi-commande?order=${encodeURIComponent(state.orderNumber)}&email=${encodeURIComponent(state.customerEmail)}`
                    : "/suivi-commande"
                }
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-border bg-card px-4 text-center text-sm font-bold text-foreground transition-colors hover:bg-muted sm:min-h-11"
              >
                {t.cart.trackMyOrder}
              </Link>
              <Link
                to="/compte"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-primary/35 bg-secondary px-4 text-center text-sm font-bold text-wood transition-colors hover:bg-secondary/80 sm:min-h-11"
              >
                {t.cart.saveAccount}
              </Link>
              <Link
                to="/"
                className="btn-glow inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-5 text-center text-sm font-bold text-primary-foreground sm:min-h-11"
              >
                {t.cart.backHome}
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </SiteLayout>
  );
}

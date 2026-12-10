import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, Mail, ShieldCheck, Truck } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { SeoHead } from "@/components/seo/SeoHead";
import { Card } from "@/components/ui/Card";
import { useLanguage } from "@/context/LanguageContext";
import { formatPrice } from "@/lib/utils";

interface ConfirmationState {
  orderNumber?: string;
  totalCents?: number;
  customerName?: string;
  customerEmail?: string;
  deliveryAddress?: string;
}

export function OrderConfirmedPage() {
  const location = useLocation();
  const { t } = useLanguage();
  const state = (location.state ?? {}) as ConfirmationState;

  return (
    <SiteLayout>
      <SeoHead
        title={`${t.cart.confirmedTitle} — Bois Premium`}
        description={t.cart.confirmedSubtitle}
        canonicalPath="/commande-confirmee"
        noIndex
      />
      <div className="mx-auto max-w-2xl px-4 pt-24 pb-12 sm:px-6 sm:pt-28 sm:pb-16">
        <Card className="p-5 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </span>
            <h1 className="mt-4 font-serif text-2xl font-extrabold text-wood sm:text-3xl">
              {t.cart.confirmedTitle}
              {state.customerName ? `, ${state.customerName}` : ""} !
            </h1>
            {state.orderNumber && (
              <p className="mt-2.5 rounded-full bg-secondary px-4 py-1.5 font-mono text-xs font-bold text-wood sm:text-sm">
                {t.cart.orderNumberLabel} {state.orderNumber}
              </p>
            )}
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {t.cart.confirmedSubtitle}
              {state.customerEmail ? ` (${state.customerEmail})` : ""}
            </p>
          </div>

          {(state.totalCents !== undefined || state.deliveryAddress) && (
            <div className="mt-6 space-y-2.5 rounded-xl border border-border bg-secondary/40 p-4 text-sm">
              {state.totalCents !== undefined && (
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">{t.cart.totalConfirmedLabel}</span>
                  <span className="font-bold text-wood tabular-nums">
                    {formatPrice(state.totalCents)}
                  </span>
                </div>
              )}
              {state.deliveryAddress && (
                <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
                  <span className="shrink-0 text-muted-foreground">{t.cart.shippingAddressLabel}</span>
                  <span className="font-medium text-foreground sm:text-right">
                    {state.deliveryAddress}
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="mt-6 space-y-3 text-sm">
            <h2 className="font-semibold text-foreground">{t.cart.nextStepsTitle}</h2>
            <div className="flex items-start gap-3 rounded-lg border border-border p-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <p className="text-muted-foreground">{t.cart.nextStep1}</p>
            </div>
            <div className="flex items-start gap-3 rounded-lg border border-border p-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <p className="text-muted-foreground">{t.cart.nextStep2}</p>
            </div>
            <div className="flex items-start gap-3 rounded-lg border border-border p-3">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <p className="text-muted-foreground">{t.cart.nextStep3}</p>
            </div>
          </div>

          <div className="mt-7 flex flex-col justify-center gap-2.5 sm:mt-8 sm:flex-row sm:flex-wrap sm:gap-3">
            <Link
              to={
                state.orderNumber && state.customerEmail
                  ? `/suivi-commande?order=${encodeURIComponent(state.orderNumber)}&email=${encodeURIComponent(state.customerEmail)}`
                  : "/suivi-commande"
              }
              className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-border bg-card px-5 text-sm font-bold text-foreground hover:bg-muted sm:w-auto"
            >
              {t.cart.trackMyOrder}
            </Link>
            <Link
              to="/compte"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-primary/35 bg-secondary px-5 text-sm font-bold text-wood hover:bg-secondary/80 sm:w-auto"
            >
              {t.cart.saveAccount}
            </Link>
            <Link
              to="/"
              className="btn-glow inline-flex min-h-11 w-full items-center justify-center rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground sm:w-auto"
            >
              {t.cart.backHome}
            </Link>
          </div>
        </Card>
      </div>
    </SiteLayout>
  );
}

import { useEffect, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  Hash,
  Mail,
  MapPin,
  Package,
  Search,
  ShieldCheck,
  Truck,
  X,
  XCircle,
} from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { SeoHead } from "@/components/seo/SeoHead";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useCustomerAccount } from "@/context/CustomerAccountContext";
import { useLanguage } from "@/context/LanguageContext";
import { useToast } from "@/context/ToastContext";
import type { SupportedLanguage } from "@/i18n/translations";
import { cn, formatDateTime, formatPrice, ORDER_STATUS_META } from "@/lib/utils";
import { trackCustomerOrder } from "@/services/shopService";
import type { OrderStatus, TrackedOrder } from "@/types";

function getTrackUiStrings(lang: SupportedLanguage) {
  if (lang === "de") {
    return {
      orderStepErrorNumber: "Bitte geben Sie Ihre Bestellnummer ein (z. B. BP-20261204-A1B2C).",
      orderStepErrorEmail: "Bitte geben Sie die beim Kauf verwendete E-Mail-Adresse ein.",
      fetchError: "Sendungsverfolgung derzeit nicht abrufbar.",
      closeAria: "Schließen und zurück zum Shop",
      orderLabel: "Bestellung",
      placedOn: "Bestellt am",
      cancelledText: "Diese Bestellung wurde storniert. Kontaktieren Sie uns bei Bedarf.",
      stripeSentOn: "Stripe-Zahlungslink gesendet am",
      shippingHeading: "Lieferung",
      summaryHeading: "Übersicht",
      freePalletNote: "Kostenlose Lieferung auf folierter Palette (CH, FR, BE, DE, NO)",
      attachedToast: "Bestellung mit Ihrem Konto verknüpft (Cookie):",
      steps: [
        {
          status: "pending_payment" as OrderStatus,
          label: "Bestellung erfasst",
          description: "Warten auf Versand oder Bezahlung Ihres Stripe-Zahlungslinks.",
        },
        {
          status: "paid" as OrderStatus,
          label: "Zahlung bestätigt",
          description: "Zahlung eingegangen, Bestellung an unser Lager übermittelt.",
        },
        {
          status: "preparing" as OrderStatus,
          label: "In Vorbereitung / Zustellung",
          description: "Folierte Palette und Übergabe an unseren Spediteur.",
        },
        {
          status: "delivered" as OrderStatus,
          label: "Zugestellt",
          description: "Ihr Brennholz wurde erfolgreich bei Ihnen angeliefert.",
        },
      ],
      statusLabels: {
        pending_payment: "Zahlung ausstehend",
        paid: "Bezahlt",
        preparing: "In Vorbereitung",
        delivered: "Zugestellt",
        cancelled: "Storniert",
      } as Record<OrderStatus, string>,
    };
  }
  if (lang === "nb") {
    return {
      orderStepErrorNumber: "Vennligst oppgi ordrenummeret ditt (f.eks. BP-20261204-A1B2C).",
      orderStepErrorEmail: "Vennligst oppgi e-postadressen brukt ved kjøpet.",
      fetchError: "Kan ikke hente ordresporing akkurat nå.",
      closeAria: "Lukk og tilbake til butikken",
      orderLabel: "Bestilling",
      placedOn: "Bestilt den",
      cancelledText: "Denne bestillingen er kansellert. Kontakt oss hvis du trenger hjelp.",
      stripeSentOn: "Stripe-betalingslenke sendt den",
      shippingHeading: "Levering",
      summaryHeading: "Sammendrag",
      freePalletNote: "Gratis levering på pakket pall (CH, FR, BE, DE, NO)",
      attachedToast: "Bestilling lagret til din konto (cookie):",
      steps: [
        {
          status: "pending_payment" as OrderStatus,
          label: "Bestilling registrert",
          description: "Venter på utsending eller betaling av din Stripe-lenke.",
        },
        {
          status: "paid" as OrderStatus,
          label: "Betaling bekreftet",
          description: "Betaling bekreftet og sendt til vårt lager.",
        },
        {
          status: "preparing" as OrderStatus,
          label: "Under klargjøring / transport",
          description: "Pallen er pakket og hentet av vår transportør.",
        },
        {
          status: "delivered" as OrderStatus,
          label: "Levert",
          description: "Veden din er levert hjem til deg.",
        },
      ],
      statusLabels: {
        pending_payment: "Venter på betaling",
        paid: "Betalt",
        preparing: "Under klargjøring",
        delivered: "Levert",
        cancelled: "Kansellert",
      } as Record<OrderStatus, string>,
    };
  }
  return {
    orderStepErrorNumber:
      "Veuillez saisir votre numéro de commande (ex. BP-20261204-A1B2C).",
    orderStepErrorEmail: "Veuillez saisir l'adresse e-mail utilisée lors de votre commande.",
    fetchError: "Impossible de consulter le suivi pour le moment.",
    closeAria: "Fermer et retourner à la boutique",
    orderLabel: "Commande",
    placedOn: "Passée le",
    cancelledText: "Cette commande a été annulée. Contactez-nous si besoin d'aide.",
    stripeSentOn: "Lien de paiement Stripe envoyé le",
    shippingHeading: "Livraison",
    summaryHeading: "Récapitulatif",
    freePalletNote: "Livraison offerte sur palette filmée (CH, FR, BE, DE, NO)",
    attachedToast: "Commande rattachée à votre compte (cookie) :",
    steps: [
      {
        status: "pending_payment" as OrderStatus,
        label: "Commande enregistrée",
        description: "En attente de l'envoi ou du règlement de votre lien Stripe.",
      },
      {
        status: "paid" as OrderStatus,
        label: "Paiement validé",
        description: "Règlement confirmé, commande transmise à notre entrepôt.",
      },
      {
        status: "preparing" as OrderStatus,
        label: "En préparation / livraison",
        description: "Palette filmée et prise en charge par notre transporteur.",
      },
      {
        status: "delivered" as OrderStatus,
        label: "Livrée",
        description: "Votre bois de chauffage a bien été livré chez vous.",
      },
    ],
    statusLabels: {
      pending_payment: ORDER_STATUS_META.pending_payment.label,
      paid: ORDER_STATUS_META.paid.label,
      preparing: ORDER_STATUS_META.preparing.label,
      delivered: ORDER_STATUS_META.delivered.label,
      cancelled: ORDER_STATUS_META.cancelled.label,
    } as Record<OrderStatus, string>,
  };
}

function getStepIndex(
  status: OrderStatus,
  steps: { status: OrderStatus; label: string; description: string }[],
): number {
  if (status === "cancelled") return -1;
  return steps.findIndex((s) => s.status === status);
}

export function TrackOrderPage() {
  const [searchParams] = useSearchParams();
  const { account, isConnected, attachOrderToAccount } = useCustomerAccount();
  const { language, t } = useLanguage();
  const { showToast } = useToast();
  const ui = getTrackUiStrings(language);

  const initialOrder = searchParams.get("order") ?? "";
  const initialEmail = searchParams.get("email") ?? account?.email ?? "";

  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [email, setEmail] = useState(initialEmail);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [trackedOrder, setTrackedOrder] = useState<TrackedOrder | null>(null);

  const runTracking = async (targetOrder: string, targetEmail: string) => {
    setError(null);
    setNotFound(false);
    setIsLoading(true);
    try {
      const result = await trackCustomerOrder(targetOrder, targetEmail);
      if (!result) {
        setTrackedOrder(null);
        setNotFound(true);
      } else {
        setTrackedOrder(result);
        if (
          isConnected &&
          account?.email.toLowerCase() === targetEmail.trim().toLowerCase()
        ) {
          attachOrderToAccount(result.orderNumber, targetEmail);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : ui.fetchError);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrder && initialEmail) {
      runTracking(initialOrder, initialEmail);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotFound(false);

    if (!orderNumber.trim()) {
      setError(ui.orderStepErrorNumber);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(ui.orderStepErrorEmail);
      return;
    }

    await runTracking(orderNumber, email);
  };

  const activeStepIndex = trackedOrder ? getStepIndex(trackedOrder.status, ui.steps) : -1;

  return (
    <SiteLayout>
      <SeoHead
        title={`${t.track.headerTitle} — Bois Premium`}
        description={t.track.subtitle}
        canonicalPath="/suivi-commande"
      />
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-14">
        <Card className="overflow-hidden rounded-2xl border-border shadow-xl">
          {/* En-tête boisé */}
          <div className="flex items-center justify-between bg-wood px-5 py-4 text-wood-foreground sm:px-6">
            <div className="flex items-center gap-2.5">
              <Package className="h-5 w-5 text-amber-200" aria-hidden="true" />
              <h1 className="font-serif text-lg font-bold tracking-tight sm:text-xl">
                {t.track.headerTitle}
              </h1>
            </div>
            <Link
              to="/"
              aria-label={ui.closeAria}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Corps crème */}
          <div className="bg-background px-5 py-7 sm:px-10 sm:py-10">
            <div className="mx-auto max-w-xl text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-wood text-wood-foreground shadow-sm">
                <Search className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-serif text-2xl font-bold text-foreground sm:text-3xl">
                {t.track.title}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">{t.track.subtitle}</p>
            </div>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="mx-auto mt-7 max-w-2xl space-y-5"
            >
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-destructive/40 bg-red-50 p-3.5 text-sm font-medium text-destructive"
                >
                  {error}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="track-order-number"
                    className="flex items-center gap-1.5 text-sm font-semibold text-foreground"
                  >
                    <Hash className="h-4 w-4 text-primary" aria-hidden="true" />
                    {t.track.orderNumberLabel}
                  </label>
                  <Input
                    id="track-order-number"
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    placeholder="Ex : BP-20261204-A1B2C"
                    className="border-primary/50 focus-visible:ring-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="track-order-email"
                    className="flex items-center gap-1.5 text-sm font-semibold text-foreground"
                  >
                    <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
                    {t.track.emailLabel}
                  </label>
                  <Input
                    id="track-order-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@exemple.com"
                  />
                </div>
              </div>

              <p className="text-xs leading-relaxed text-muted-foreground">
                {t.track.helperText}
              </p>

              {isConnected && account && account.attachedOrderNumbers.length > 0 && (
                <div className="rounded-xl border border-border bg-secondary/45 p-3">
                  <p className="text-xs font-semibold text-foreground">
                    {t.track.attachedOrdersLabel}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {account.attachedOrderNumbers.map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => {
                          setOrderNumber(num);
                          setEmail(account.email);
                          runTracking(num, account.email);
                        }}
                        className="min-h-10 rounded-full border border-primary/35 bg-card px-3.5 py-1 font-mono text-xs font-bold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-1">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={isLoading}
                  className="min-h-12 w-full rounded-full px-7 sm:w-auto"
                >
                  {t.track.submitButton}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </form>

            {/* Résultat introuvable */}
            {notFound && (
              <div
                role="status"
                className="mx-auto mt-8 max-w-2xl rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950"
              >
                <p className="font-semibold">{t.track.notFoundTitle}</p>
                <p className="mt-1 text-xs leading-relaxed">{t.track.notFoundDesc}</p>
              </div>
            )}

            {/* Résultat trouvé */}
            {trackedOrder && (
              <div className="mx-auto mt-8 max-w-2xl space-y-6 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      {ui.orderLabel}
                    </p>
                    <p className="font-mono text-lg font-bold text-foreground">
                      {trackedOrder.orderNumber}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {ui.placedOn} {formatDateTime(trackedOrder.createdAt)}
                    </p>
                  </div>

                  <span
                    className={cn(
                      "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold",
                      ORDER_STATUS_META[trackedOrder.status].badgeClass,
                    )}
                  >
                    {ui.statusLabels[trackedOrder.status]}
                  </span>
                </div>

                {/* Frise des étapes */}
                {trackedOrder.status === "cancelled" ? (
                  <div className="flex items-center gap-3 rounded-xl border border-destructive/30 bg-red-50 p-4 text-sm text-destructive">
                    <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <p>{ui.cancelledText}</p>
                  </div>
                ) : (
                  <ol className="space-y-3">
                    {ui.steps.map((step, index) => {
                      const done = index <= activeStepIndex;
                      const current = index === activeStepIndex;
                      return (
                        <li
                          key={step.status}
                          className={cn(
                            "flex items-start gap-3 rounded-xl border p-3.5 transition-colors",
                            current
                              ? "border-primary/40 bg-primary/5"
                              : done
                                ? "border-emerald-200 bg-emerald-50/50"
                                : "border-border bg-background opacity-65",
                          )}
                        >
                          <span
                            className={cn(
                              "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                              done
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted text-muted-foreground",
                            )}
                          >
                            {done ? (
                              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              index + 1
                            )}
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-foreground">
                              {step.label}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {step.description}
                            </p>
                            {step.status === "pending_payment" &&
                              trackedOrder.stripeLinkSentAt && (
                                <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                  {ui.stripeSentOn}{" "}
                                  {formatDateTime(trackedOrder.stripeLinkSentAt)}
                                </p>
                              )}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}

                {/* Détails livraison & articles */}
                <div className="grid gap-4 border-t border-border pt-4 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {ui.shippingHeading}
                    </p>
                    <p className="mt-1 font-medium text-foreground">
                      {trackedOrder.customerName}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      {trackedOrder.deliveryPostalCode} {trackedOrder.deliveryCity}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-primary">
                      <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                      {(trackedOrder.shippingCents ?? 0) > 0
                        ? `${t.cart.deliveryLabel} : ${formatPrice(trackedOrder.shippingCents ?? 2000)}`
                        : ui.freePalletNote}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {ui.summaryHeading} ({formatPrice(trackedOrder.totalCents)})
                    </p>
                    <ul className="mt-1.5 space-y-1 text-xs text-foreground">
                      {trackedOrder.items.map((item, idx) => (
                        <li key={idx} className="flex justify-between gap-2">
                          <span>
                            {item.quantity}× {item.productName}
                          </span>
                          <span className="whitespace-nowrap font-semibold">
                            {formatPrice(item.subtotalCents)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-secondary/50 px-3 py-2.5 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>{t.track.helpText}</span>
                  </div>

                  {!account?.attachedOrderNumbers.includes(trackedOrder.orderNumber) && (
                    <button
                      type="button"
                      onClick={() => {
                        attachOrderToAccount(
                          trackedOrder.orderNumber,
                          email.trim(),
                          trackedOrder.customerName,
                        );
                        showToast(`${ui.attachedToast} ${trackedOrder.orderNumber}`);
                      }}
                      className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-full border border-primary/30 bg-card px-3.5 py-1.5 font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                    >
                      <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.track.attachButton}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </SiteLayout>
  );
}

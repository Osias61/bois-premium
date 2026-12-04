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
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useCustomerAccount } from "@/context/CustomerAccountContext";
import { useToast } from "@/context/ToastContext";
import { cn, formatDateTime, formatPrice, ORDER_STATUS_META } from "@/lib/utils";
import { trackCustomerOrder } from "@/services/shopService";
import type { OrderStatus, TrackedOrder } from "@/types";

const ORDER_STEPS: { status: OrderStatus; label: string; description: string }[] = [
  {
    status: "pending_payment",
    label: "Commande enregistrée",
    description: "En attente de l'envoi ou du règlement de votre lien Stripe.",
  },
  {
    status: "paid",
    label: "Paiement validé",
    description: "Règlement confirmé, commande transmise à notre entrepôt.",
  },
  {
    status: "preparing",
    label: "En préparation / livraison",
    description: "Palette filmée et prise en charge par notre transporteur.",
  },
  {
    status: "delivered",
    label: "Livrée",
    description: "Votre bois de chauffage a bien été livré chez vous.",
  },
];

function getStepIndex(status: OrderStatus): number {
  if (status === "cancelled") return -1;
  return ORDER_STEPS.findIndex((s) => s.status === status);
}

export function TrackOrderPage() {
  const [searchParams] = useSearchParams();
  const { account, isConnected, attachOrderToAccount } = useCustomerAccount();
  const { showToast } = useToast();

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
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de consulter le suivi pour le moment.",
      );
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
      setError("Veuillez saisir votre numéro de commande (ex. BP-20261204-A1B2C).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Veuillez saisir l'adresse e-mail utilisée lors de votre commande.");
      return;
    }

    await runTracking(orderNumber, email);
  };

  const activeStepIndex = trackedOrder ? getStepIndex(trackedOrder.status) : -1;

  return (
    <SiteLayout>
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <Card className="overflow-hidden rounded-2xl border-border shadow-xl">
          {/* En-tête boisé fidèle à la maquette */}
          <div className="flex items-center justify-between bg-wood px-6 py-4 text-wood-foreground">
            <div className="flex items-center gap-2.5">
              <Package className="h-5 w-5 text-amber-200" aria-hidden="true" />
              <h1 className="font-serif text-lg font-bold tracking-tight sm:text-xl">
                Suivre ma commande
              </h1>
            </div>
            <Link
              to="/"
              aria-label="Fermer et retourner à la boutique"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Corps crème */}
          <div className="bg-background px-6 py-8 sm:px-10 sm:py-10">
            <div className="mx-auto max-w-xl text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-wood text-wood-foreground shadow-sm">
                <Search className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-serif text-2xl font-bold text-foreground sm:text-3xl">
                Suivez votre commande
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Saisissez votre numéro de commande et l&apos;adresse e-mail utilisée lors de
                l&apos;achat.
              </p>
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
                    Numéro de commande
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
                    Adresse e-mail
                  </label>
                  <Input
                    id="track-order-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="vous@exemple.com"
                  />
                </div>
              </div>

              <p className="text-xs leading-relaxed text-muted-foreground">
                Il figure dans l&apos;e-mail de confirmation reçu juste après votre achat (il
                commence par « BP »). Vous pouvez coller « Commande BP... » ou « #BP... », nous
                reconnaissons le format.
              </p>

              {isConnected && account && account.attachedOrderNumbers.length > 0 && (
                <div className="rounded-xl border border-border bg-secondary/45 p-3">
                  <p className="text-xs font-semibold text-foreground">
                    Commandes rattachées à votre compte :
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
                        className="rounded-full border border-primary/35 bg-card px-3 py-1 font-mono text-xs font-bold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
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
                  className="rounded-full px-7"
                >
                  Suivre ma commande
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
                <p className="font-semibold">
                  Aucune commande trouvée avec ces informations.
                </p>
                <p className="mt-1 text-xs leading-relaxed">
                  Vérifiez que le numéro de commande (ex. <code>BP-20261204-...</code>) et
                  l&apos;adresse e-mail correspondent exactement à ceux saisis lors de votre
                  validation de panier.
                </p>
              </div>
            )}

            {/* Résultat trouvé */}
            {trackedOrder && (
              <div className="mx-auto mt-8 max-w-2xl space-y-6 rounded-2xl border border-border bg-card p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Commande
                    </p>
                    <p className="font-mono text-lg font-bold text-foreground">
                      {trackedOrder.orderNumber}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Passée le {formatDateTime(trackedOrder.createdAt)}
                    </p>
                  </div>

                  <span
                    className={cn(
                      "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold",
                      ORDER_STATUS_META[trackedOrder.status].badgeClass,
                    )}
                  >
                    {ORDER_STATUS_META[trackedOrder.status].label}
                  </span>
                </div>

                {/* Frise des étapes */}
                {trackedOrder.status === "cancelled" ? (
                  <div className="flex items-center gap-3 rounded-xl border border-destructive/30 bg-red-50 p-4 text-sm text-destructive">
                    <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <p>Cette commande a été annulée. Contactez-nous si besoin d&apos;aide.</p>
                  </div>
                ) : (
                  <ol className="space-y-3">
                    {ORDER_STEPS.map((step, index) => {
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
                                  Lien de paiement Stripe envoyé le{" "}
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
                      Livraison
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
                      Livraison offerte sur palette filmée
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Récapitulatif ({formatPrice(trackedOrder.totalCents)})
                    </p>
                    <ul className="mt-1.5 space-y-1 text-xs text-foreground">
                      {trackedOrder.items.map((item, idx) => (
                        <li key={idx} className="flex justify-between gap-2">
                          <span>
                            {item.quantity}× {item.productName}
                          </span>
                          <span className="font-semibold whitespace-nowrap">
                            {formatPrice(item.subtotalCents)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-lg bg-secondary/50 px-3 py-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>
                      Une question sur votre livraison ? Répondez directement à votre e-mail de
                      confirmation.
                    </span>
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
                        showToast(
                          `Commande ${trackedOrder.orderNumber} rattachée à votre compte (cookie).`,
                        );
                      }}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-card px-3 py-1 font-semibold text-primary border border-primary/30 hover:bg-primary hover:text-primary-foreground transition-colors"
                    >
                      <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Rattacher au compte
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

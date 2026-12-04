import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, Mail, ShieldCheck, Truck } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { Card } from "@/components/ui/Card";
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
  const state = (location.state ?? {}) as ConfirmationState;

  return (
    <SiteLayout>
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <Card className="p-6 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </span>
            <h1 className="mt-4 text-2xl font-bold text-foreground sm:text-3xl">
              Merci pour votre commande{state.customerName ? `, ${state.customerName}` : ""} !
            </h1>
            {state.orderNumber && (
              <p className="mt-2 rounded-full bg-secondary px-4 py-1 text-sm font-semibold text-foreground">
                Numéro de commande : {state.orderNumber}
              </p>
            )}
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Votre demande de livraison a bien été transmise à notre équipe Bois Premium.
              {state.customerEmail
                ? ` Un récapitulatif vient d'être généré pour ${state.customerEmail}.`
                : ""}
            </p>
          </div>

          {(state.totalCents !== undefined || state.deliveryAddress) && (
            <div className="mt-6 space-y-2 rounded-xl border border-border bg-secondary/40 p-4 text-sm">
              {state.totalCents !== undefined && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Montant total TTC (livraison offerte)</span>
                  <span className="font-bold text-foreground">
                    {formatPrice(state.totalCents)}
                  </span>
                </div>
              )}
              {state.deliveryAddress && (
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Adresse de livraison</span>
                  <span className="text-right font-medium text-foreground">
                    {state.deliveryAddress}
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="mt-6 space-y-3 text-sm">
            <h2 className="font-semibold text-foreground">Et maintenant ?</h2>
            <div className="flex items-start gap-3 rounded-lg border border-border p-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <p className="text-muted-foreground">
                Notre équipe vérifie votre commande et vous envoie manuellement votre{" "}
                <strong className="text-foreground">lien de paiement sécurisé Stripe</strong> par email.
              </p>
            </div>
            <div className="flex items-start gap-3 rounded-lg border border-border p-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <p className="text-muted-foreground">
                Dès réception du règlement, votre palette est préparée et filmée.
              </p>
            </div>
            <div className="flex items-start gap-3 rounded-lg border border-border p-3">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <p className="text-muted-foreground">
                Livraison offerte sous 48 h ouvrées avec prise de rendez-vous téléphonique.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to={
                state.orderNumber && state.customerEmail
                  ? `/suivi-commande?order=${encodeURIComponent(state.orderNumber)}&email=${encodeURIComponent(state.customerEmail)}`
                  : "/suivi-commande"
              }
              className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-5 text-sm font-bold text-foreground hover:bg-muted"
            >
              Suivre ma commande
            </Link>
            <Link
              to="/compte"
              className="inline-flex h-11 items-center justify-center rounded-full border border-primary/35 bg-secondary px-5 text-sm font-bold text-wood hover:bg-secondary/80"
            >
              Mon compte / Sauvegarder
            </Link>
            <Link
              to="/"
              className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground btn-glow"
            >
              Retourner à la boutique
            </Link>
          </div>
        </Card>
      </div>
    </SiteLayout>
  );
}

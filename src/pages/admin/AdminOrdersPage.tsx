import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Mail, MapPin, Phone, ShoppingCart } from "lucide-react";
import { AdminLayout } from "@/pages/admin/AdminLayout";
import { Button } from "@/components/ui/Button";
import { Card, Skeleton } from "@/components/ui/Card";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { useToast } from "@/context/ToastContext";
import {
  cn,
  formatDateTime,
  formatPrice,
  ORDER_STATUS_META,
} from "@/lib/utils";
import { fetchOrdersAdmin, updateOrderAdmin } from "@/services/shopService";
import type { Order, OrderStatus } from "@/types";

const ALL_STATUSES: OrderStatus[] = [
  "pending_payment",
  "paid",
  "preparing",
  "delivered",
  "cancelled",
];

export function AdminOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchOrdersAdmin();
      setOrders(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erreur lors du chargement des commandes.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === "all") return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      await updateOrderAdmin(orderId, { status });
      showToast("Statut de commande mis à jour.");
      await loadOrders();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Impossible de changer le statut.",
        "error",
      );
    }
  };

  const handlePrepareStripeEmail = async (order: Order) => {
    const subject = encodeURIComponent(
      `Votre lien de paiement Stripe — Commande ${order.orderNumber} (Bois Premium)`,
    );
    const body = encodeURIComponent(
      `Bonjour ${order.customerName},\n\nMerci pour votre commande ${order.orderNumber} d'un montant total de ${formatPrice(order.totalCents)} (livraison offerte).\n\nVous pouvez régler votre commande en toute sécurité via votre lien Stripe ci-dessous :\n[COLLEZ ICI VOTRE LIEN STRIPE]\n\nDès confirmation du règlement, nous expédions votre palette à l'adresse :\n${order.deliveryAddress}\n${order.deliveryPostalCode} ${order.deliveryCity}\n\nCordialement,\nL'équipe Bois Premium`,
    );

    window.open(`mailto:${order.customerEmail}?subject=${subject}&body=${body}`, "_blank");

    try {
      await updateOrderAdmin(order.id, { markStripeLinkSent: true });
      showToast("Envoi du lien Stripe horodaté sur la commande.");
      await loadOrders();
    } catch {
      // Ignore secondary update failure
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Suivi des commandes clients
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Consultez les coordonnées de livraison et envoyez votre lien de paiement Stripe par email.
            </p>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filtrer les commandes par statut"
            className="h-10 rounded-lg border border-input bg-card px-3 text-sm text-foreground"
          >
            <option value="all">Tous les statuts ({orders.length})</option>
            {ALL_STATUSES.map((st) => (
              <option key={st} value={st}>
                {ORDER_STATUS_META[st].label}
              </option>
            ))}
          </select>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-36 w-full" />
            <Skeleton className="h-36 w-full" />
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={loadOrders} />
        ) : filteredOrders.length === 0 ? (
          <EmptyState
            icon={<ShoppingCart className="h-6 w-6" aria-hidden="true" />}
            title="Aucune commande pour le moment"
            description="Les commandes validées par vos clients depuis la page panier apparaîtront ici."
          />
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const meta = ORDER_STATUS_META[order.status];
              return (
                <Card key={order.id} className="p-5 sm:p-6">
                  <div className="flex flex-col justify-between gap-4 border-b border-border pb-4 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-sm font-bold text-foreground">
                          {order.orderNumber}
                        </span>
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                            meta.badgeClass,
                          )}
                        >
                          {meta.label}
                        </span>
                        {order.stripeLinkSentAt && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            Lien Stripe envoyé le {formatDateTime(order.stripeLinkSentAt)}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Passée le {formatDateTime(order.createdAt)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value as OrderStatus)
                        }
                        aria-label={`Statut de la commande ${order.orderNumber}`}
                        className="h-9 rounded-lg border border-input bg-background px-2.5 text-xs font-medium"
                      >
                        {ALL_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {ORDER_STATUS_META[st].label}
                          </option>
                        ))}
                      </select>

                      <Button
                        type="button"
                        variant="accent"
                        size="sm"
                        onClick={() => handlePrepareStripeEmail(order)}
                      >
                        <Mail className="h-4 w-4" aria-hidden="true" />
                        Envoyer lien Stripe
                      </Button>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-6 md:grid-cols-2">
                    <div className="space-y-1.5 text-sm">
                      <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Client &amp; Livraison
                      </h2>
                      <p className="font-semibold text-foreground">{order.customerName}</p>
                      <p className="text-muted-foreground">{order.customerEmail}</p>
                      <p className="inline-flex items-center gap-1.5 text-muted-foreground">
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        {order.customerPhone}
                      </p>
                      <p className="inline-flex items-start gap-1.5 text-foreground">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                        <span>
                          {order.deliveryAddress}, {order.deliveryPostalCode}{" "}
                          {order.deliveryCity}
                        </span>
                      </p>
                      {order.deliveryNotes && (
                        <p className="mt-1 rounded-lg bg-muted p-2 text-xs text-foreground">
                          Note client : {order.deliveryNotes}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2 text-sm">
                      <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Articles commandés
                      </h2>
                      <ul className="divide-y divide-border rounded-lg border border-border bg-secondary/20">
                        {(order.items ?? []).map((item) => (
                          <li
                            key={item.id}
                            className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                          >
                            <span>
                              <strong>{item.quantity}×</strong> {item.productName}
                            </span>
                            <span className="font-semibold whitespace-nowrap">
                              {formatPrice(item.subtotalCents)}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <div className="flex items-center justify-between pt-1 font-bold text-foreground">
                        <span>Total TTC (livraison offerte)</span>
                        <span className="text-lg">{formatPrice(order.totalCents)}</span>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

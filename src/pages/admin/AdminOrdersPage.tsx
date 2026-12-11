import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Check, Landmark, Mail, MapPin, Phone, Send, ShoppingCart, X } from "lucide-react";
import { AdminLayout } from "@/pages/admin/AdminLayout";
import { Button } from "@/components/ui/Button";
import { Card, Skeleton } from "@/components/ui/Card";
import { FormField, Input } from "@/components/ui/Input";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { useToast } from "@/context/ToastContext";
import {
  cn,
  formatDateTime,
  formatPrice,
  ORDER_STATUS_META,
} from "@/lib/utils";
import {
  fetchOrdersAdmin,
  sendPaymentInstructionsAdmin,
  updateOrderAdmin,
} from "@/services/shopService";
import type { BankPaymentDetails, Order, OrderStatus } from "@/types";

const BANK_STORAGE_KEY = "bois_premium_bank_details_v1";

function loadSavedBankDetails(): Omit<BankPaymentDetails, "paymentReference"> {
  try {
    const raw = localStorage.getItem(BANK_STORAGE_KEY);
    if (!raw) return { accountHolder: "", iban: "", bic: "", bankName: "" };
    const parsed = JSON.parse(raw) as Partial<BankPaymentDetails>;
    return {
      accountHolder: parsed.accountHolder ?? "",
      iban: parsed.iban ?? "",
      bic: parsed.bic ?? "",
      bankName: parsed.bankName ?? "",
    };
  } catch {
    return { accountHolder: "", iban: "", bic: "", bankName: "" };
  }
}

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
  const [paymentModalOrder, setPaymentModalOrder] = useState<Order | null>(null);
  const [bankDetails, setBankDetails] = useState<BankPaymentDetails>(() => ({
    ...loadSavedBankDetails(),
    paymentReference: "",
  }));
  const [bankError, setBankError] = useState<string | null>(null);
  const [isSendingPayment, setIsSendingPayment] = useState(false);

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

  const openPaymentModal = (order: Order) => {
    const saved = loadSavedBankDetails();
    setBankDetails({
      ...saved,
      paymentReference: order.orderNumber,
    });
    setBankError(null);
    setPaymentModalOrder(order);
  };

  const handleSendPaymentEmail = async (e: FormEvent) => {
    e.preventDefault();
    if (!paymentModalOrder) return;

    if (
      !bankDetails.accountHolder.trim() ||
      !bankDetails.iban.trim() ||
      !bankDetails.bic.trim() ||
      !bankDetails.bankName.trim()
    ) {
      setBankError(
        "Veuillez remplir le titulaire du compte, l'IBAN, le BIC / SWIFT et le nom de la banque.",
      );
      return;
    }

    setBankError(null);
    setIsSendingPayment(true);
    try {
      try {
        localStorage.setItem(
          BANK_STORAGE_KEY,
          JSON.stringify({
            accountHolder: bankDetails.accountHolder.trim(),
            iban: bankDetails.iban.trim(),
            bic: bankDetails.bic.trim(),
            bankName: bankDetails.bankName.trim(),
          }),
        );
      } catch {
        // Ignore storage quota errors
      }

      const result = await sendPaymentInstructionsAdmin(paymentModalOrder.id, bankDetails);
      showToast(
        `Informations de paiement envoyées à ${result.recipient || paymentModalOrder.customerEmail}.`,
      );
      setPaymentModalOrder(null);
      await loadOrders();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Impossible d'envoyer l'email de paiement pour le moment.";
      setBankError(msg);
      showToast(msg, "error");
    } finally {
      setIsSendingPayment(false);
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
              Consultez les coordonnées de livraison et envoyez les informations de paiement par email.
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
                            Lien de paiement envoyé le {formatDateTime(order.stripeLinkSentAt)}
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
                        onClick={() => openPaymentModal(order)}
                      >
                        <Mail className="h-4 w-4" aria-hidden="true" />
                        Envoyer lien de paiement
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

      {/* Modale d'envoi du template email bancaire */}
      {paymentModalOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="payment-modal-title"
        >
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-border bg-card px-5 py-4 sm:px-6">
              <div>
                <h2
                  id="payment-modal-title"
                  className="flex items-center gap-2 font-serif text-lg font-bold text-wood sm:text-xl"
                >
                  <Landmark className="h-5 w-5 text-primary" aria-hidden="true" />
                  Envoyer les informations de paiement
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                  Commande <span className="font-mono font-bold">{paymentModalOrder.orderNumber}</span> —{" "}
                  <strong>{paymentModalOrder.customerEmail}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPaymentModalOrder(null)}
                aria-label="Fermer la fenêtre"
                className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSendPaymentEmail} className="grid gap-6 p-5 sm:p-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-5">
                {bankError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-destructive/40 bg-red-50 p-3 text-xs font-medium text-destructive sm:text-sm"
                  >
                    {bankError}
                  </div>
                )}

                <FormField id="accountHolder" label="Titulaire du compte" required>
                  <Input
                    id="accountHolder"
                    value={bankDetails.accountHolder}
                    onChange={(e) =>
                      setBankDetails((prev) => ({ ...prev, accountHolder: e.target.value }))
                    }
                    placeholder="Ex. Bois Premium SAS"
                  />
                </FormField>

                <FormField id="bankName" label="Nom de la banque" required>
                  <Input
                    id="bankName"
                    value={bankDetails.bankName}
                    onChange={(e) =>
                      setBankDetails((prev) => ({ ...prev, bankName: e.target.value }))
                    }
                    placeholder="Ex. Crédit Agricole / Qonto"
                  />
                </FormField>

                <FormField id="iban" label="IBAN" required>
                  <Input
                    id="iban"
                    value={bankDetails.iban}
                    onChange={(e) =>
                      setBankDetails((prev) => ({ ...prev, iban: e.target.value }))
                    }
                    placeholder="FR76 1234 5678 9012 3456 7890 123"
                    className="font-mono text-xs sm:text-sm"
                  />
                </FormField>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField id="bic" label="BIC / SWIFT" required>
                    <Input
                      id="bic"
                      value={bankDetails.bic}
                      onChange={(e) =>
                        setBankDetails((prev) => ({ ...prev, bic: e.target.value }))
                      }
                      placeholder="Ex. AGRIFRPP"
                      className="font-mono text-xs sm:text-sm"
                    />
                  </FormField>

                  <FormField id="paymentReference" label="Référence virement">
                    <Input
                      id="paymentReference"
                      value={bankDetails.paymentReference ?? ""}
                      onChange={(e) =>
                        setBankDetails((prev) => ({ ...prev, paymentReference: e.target.value }))
                      }
                      placeholder={paymentModalOrder.orderNumber}
                      className="font-mono text-xs sm:text-sm"
                    />
                  </FormField>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <Button
                    type="submit"
                    variant="accent"
                    isLoading={isSendingPayment}
                    className="flex-1"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Envoyer au client
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setPaymentModalOrder(null)}
                    disabled={isSendingPayment}
                  >
                    Annuler
                  </Button>
                </div>
              </div>

              {/* Aperçu en direct du template email envoyé au client */}
              <div className="lg:col-span-7">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Aperçu du mail client
                </p>
                <div className="overflow-hidden rounded-2xl border border-border bg-[#f4ede5] p-3 sm:p-4">
                  <div className="overflow-hidden rounded-xl border border-[#e4d8ca] bg-white shadow-sm">
                    <div className="bg-gradient-to-br from-[#231916] to-[#3e291f] px-5 py-4 text-[#fff8f3]">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <img
                            src="/logo-bois-premium.png"
                            alt="Bois Premium"
                            className="h-9 w-9 rounded-lg border border-amber-300/40 object-cover"
                          />
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
                              💳 Informations de paiement
                            </p>
                            <p className="font-serif text-base font-bold text-[#fff8f3]">
                              Bois Premium
                            </p>
                          </div>
                        </div>
                        <span className="rounded-full border border-amber-300/35 bg-white/10 px-2.5 py-1 font-mono text-[11px] font-bold text-amber-200">
                          {paymentModalOrder.orderNumber}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3 p-4 text-xs text-[#2c211c] sm:p-5 sm:text-sm">
                      <p>
                        Bonjour <strong>{paymentModalOrder.customerName}</strong>,
                      </p>
                      <p className="text-[#4e3e36]">
                        Votre commande <strong>{paymentModalOrder.orderNumber}</strong> a bien été vérifiée. Voici nos coordonnées bancaires pour votre règlement :
                      </p>

                      <div className="overflow-hidden rounded-xl border border-[#e5dacd] bg-[#fcfaf7]">
                        <table className="w-full text-left text-xs">
                          <tbody>
                            <tr className="border-b border-[#efe7dc]">
                              <th className="w-2/5 px-3 py-2 font-bold text-[#786458]">
                                Titulaire du compte
                              </th>
                              <td className="px-3 py-2 font-semibold text-[#2b1e18]">
                                {bankDetails.accountHolder || "—"}
                              </td>
                            </tr>
                            <tr className="border-b border-[#efe7dc]">
                              <th className="px-3 py-2 font-bold text-[#786458]">
                                Banque
                              </th>
                              <td className="px-3 py-2 font-semibold text-[#2b1e18]">
                                {bankDetails.bankName || "—"}
                              </td>
                            </tr>
                            <tr className="border-b border-[#efe7dc]">
                              <th className="px-3 py-2 font-bold text-[#786458]">
                                IBAN
                              </th>
                              <td className="px-3 py-2 font-mono font-semibold text-[#2b1e18]">
                                {bankDetails.iban || "—"}
                              </td>
                            </tr>
                            <tr className="border-b border-[#efe7dc]">
                              <th className="px-3 py-2 font-bold text-[#786458]">
                                BIC / SWIFT
                              </th>
                              <td className="px-3 py-2 font-mono font-semibold text-[#2b1e18]">
                                {bankDetails.bic || "—"}
                              </td>
                            </tr>
                            <tr className="border-b border-[#efe7dc]">
                              <th className="px-3 py-2 font-bold text-[#786458]">
                                Montant exact
                              </th>
                              <td className="px-3 py-2 font-extrabold text-primary">
                                {formatPrice(paymentModalOrder.totalCents)}
                              </td>
                            </tr>
                            <tr>
                              <th className="px-3 py-2 font-bold text-[#786458]">
                                Référence
                              </th>
                              <td className="px-3 py-2 font-mono font-semibold text-[#2b1e18]">
                                {bankDetails.paymentReference || paymentModalOrder.orderNumber}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

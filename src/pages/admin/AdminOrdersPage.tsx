import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Check, Eye, Landmark, Mail, MapPin, MessageSquare, Phone, Plus, Send, ShoppingCart, Trash2, X } from "lucide-react";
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
import type { BankCustomField, BankPaymentDetails, Order, OrderLanguage, OrderStatus } from "@/types";

const BANK_STORAGE_KEY = "bois_premium_bank_details_v1";

interface PaymentTemplateMeta {
  lang: OrderLanguage;
  flag: string;
  shortLabel: string;
  fullLabel: string;
  subjectPrefix: string;
  badge: string;
  intro: (customerName: string, orderNumber: string) => string;
  holderLabel: string;
  ibanLabel: string;
  bicLabel: string;
  bankNameLabel: string;
  bankAddressLabel: string;
  amountLabel: string;
  referenceLabel: string;
  deliveryBanner: (reference: string, shippingCents: number) => string;
  proofNote: string;
}

const PAYMENT_TEMPLATES: Record<OrderLanguage, PaymentTemplateMeta> = {
  fr: {
    lang: "fr",
    flag: "🇫🇷",
    shortLabel: "Français",
    fullLabel: "Template Français",
    subjectPrefix: "Informations de paiement — Commande",
    badge: "💳 Informations de paiement",
    intro: (name, num) =>
      `Bonjour ${name}, voici les coordonnées bancaires pour régler votre commande ${num} :`,
    holderLabel: "Titulaire du compte",
    ibanLabel: "IBAN",
    bicLabel: "BIC / SWIFT",
    bankNameLabel: "Nom de la banque",
    bankAddressLabel: "Adresse de la banque",
    amountLabel: "Montant exact à régler",
    referenceLabel: "Référence à indiquer",
    deliveryBanner: (ref, shipCents) =>
      shipCents > 0
        ? `ℹ️ Référence : ${ref} • Livraison sous 3 à 5 jours ouvrés dès réception.`
        : `ℹ️ Référence : ${ref} • Livraison offerte sous 3 à 5 jours ouvrés dès réception.`,
    proofNote:
      "NB : Après avoir effectué le virement, veuillez envoyer la capture d'écran ou la confirmation de la transaction par e-mail à contact@bois-premium.com afin que nous puissions valider votre paiement rapidement.",
  },
  de: {
    lang: "de",
    flag: "🇩🇪",
    shortLabel: "Deutsch",
    fullLabel: "Template Deutsch",
    subjectPrefix: "Zahlungsinformationen — Bestellung",
    badge: "💳 Zahlungsinformationen",
    intro: (name, num) =>
      `Hallo ${name}, hier sind unsere Bankdaten zur Begleichung Ihrer Bestellung ${num}:`,
    holderLabel: "Kontoinhaber",
    ibanLabel: "IBAN",
    bicLabel: "BIC / SWIFT",
    bankNameLabel: "Name der Bank",
    bankAddressLabel: "Adresse der Bank",
    amountLabel: "Exakter Zahlungsbetrag",
    referenceLabel: "Verwendungszweck",
    deliveryBanner: (ref, shipCents) =>
      shipCents > 0
        ? `ℹ️ Verwendungszweck: ${ref} • Lieferung in 3–5 Werktagen nach Zahlungseingang.`
        : `ℹ️ Verwendungszweck: ${ref} • Kostenlose Lieferung in 3–5 Werktagen nach Zahlungseingang.`,
    proofNote:
      "NB: Bitte senden Sie uns nach der Überweisung einen Screenshot oder die Zahlungsbestätigung per E-Mail an contact@bois-premium.com, damit wir Ihren Zahlungseingang schnell bestätigen können.",
  },
  nb: {
    lang: "nb",
    flag: "🇳🇴",
    shortLabel: "Norsk",
    fullLabel: "Template Norsk",
    subjectPrefix: "Betalingsinformasjon — Bestilling",
    badge: "💳 Betalingsinformasjon",
    intro: (name, num) =>
      `Hei ${name}, her er bankopplysningene for å betale bestillingen din ${num}:`,
    holderLabel: "Kontoinnehaver",
    ibanLabel: "IBAN",
    bicLabel: "BIC / SWIFT",
    bankNameLabel: "Banknavn",
    bankAddressLabel: "Bankadresse",
    amountLabel: "Nøyaktig beløp å betale",
    referenceLabel: "Betalingsreferanse",
    deliveryBanner: (ref, shipCents) =>
      shipCents > 0
        ? `ℹ️ Referanse: ${ref} • Levering på 3–5 virkedager etter mottatt betaling.`
        : `ℹ️ Referanse: ${ref} • Gratis levering på 3–5 virkedager etter mottatt betaling.`,
    proofNote:
      "NB: Etter at overføringen er gjennomført, vennligst send skjermbilde eller bekreftelse på transaksjonen på e-post til contact@bois-premium.com slik at vi raskt kan bekrefte betalingen din.",
  },
};

function inferOrderTemplateLanguage(order: Order): OrderLanguage {
  if (order.preferredLanguage === "de" || order.preferredLanguage === "nb" || order.preferredLanguage === "fr") {
    return order.preferredLanguage;
  }
  const code = (order.deliveryCountryCode ?? "").trim().toUpperCase();
  if (code === "DE" || code === "AT") return "de";
  if (code === "NO") return "nb";
  return "fr";
}

function createCustomFieldId(): string {
  return `cf-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function loadSavedBankDetails(): Omit<BankPaymentDetails, "paymentReference"> {
  try {
    const raw = localStorage.getItem(BANK_STORAGE_KEY);
    if (!raw) {
      return {
        accountHolder: "",
        iban: "",
        bic: "",
        bankName: "",
        bankAddress: "",
        customFields: [],
      };
    }
    const parsed = JSON.parse(raw) as Partial<BankPaymentDetails>;
    const savedCustomFields: BankCustomField[] = Array.isArray(parsed.customFields)
      ? (parsed.customFields as unknown[])
          .filter(
            (f): f is Partial<BankCustomField> =>
              Boolean(f && typeof f === "object"),
          )
          .map((f) => ({
            id: typeof f.id === "string" && f.id ? f.id : createCustomFieldId(),
            label: typeof f.label === "string" ? f.label : "",
            value: typeof f.value === "string" ? f.value : "",
          }))
      : [];
    return {
      accountHolder: parsed.accountHolder ?? "",
      iban: parsed.iban ?? "",
      bic: parsed.bic ?? "",
      bankName: parsed.bankName ?? "",
      bankAddress: parsed.bankAddress ?? "",
      customFields: savedCustomFields,
    };
  } catch {
    return {
      accountHolder: "",
      iban: "",
      bic: "",
      bankName: "",
      bankAddress: "",
      customFields: [],
    };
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
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [paymentModalOrder, setPaymentModalOrder] = useState<Order | null>(null);
  const [templateLang, setTemplateLang] = useState<OrderLanguage>("fr");
  const [bankDetails, setBankDetails] = useState<BankPaymentDetails>(() => ({
    ...loadSavedBankDetails(),
    paymentReference: "",
  }));
  const [bankError, setBankError] = useState<string | null>(null);
  const [isSendingPayment, setIsSendingPayment] = useState(false);
  const [showMobilePreview, setShowMobilePreview] = useState(false);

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
    setTemplateLang(inferOrderTemplateLanguage(order));
    setBankError(null);
    setShowMobilePreview(false);
    setPaymentModalOrder(order);
  };

  const closePaymentModal = () => {
    setShowMobilePreview(false);
    setPaymentModalOrder(null);
  };

  const addCustomBankField = () => {
    setBankDetails((prev) => ({
      ...prev,
      customFields: [
        ...(prev.customFields ?? []),
        { id: createCustomFieldId(), label: "", value: "" },
      ],
    }));
  };

  const updateCustomBankField = (
    id: string,
    key: "label" | "value",
    newValue: string,
  ) => {
    setBankDetails((prev) => ({
      ...prev,
      customFields: (prev.customFields ?? []).map((field) =>
        field.id === id ? { ...field, [key]: newValue } : field,
      ),
    }));
  };

  const removeCustomBankField = (id: string) => {
    setBankDetails((prev) => ({
      ...prev,
      customFields: (prev.customFields ?? []).filter((field) => field.id !== id),
    }));
  };

  const handleSendPaymentEmail = async (e: FormEvent) => {
    e.preventDefault();
    if (!paymentModalOrder) return;

    if (
      !bankDetails.accountHolder.trim() ||
      !bankDetails.iban.trim() ||
      !bankDetails.bic.trim()
    ) {
      setBankError(
        "Veuillez remplir le titulaire du compte, l'IBAN et le BIC / SWIFT.",
      );
      return;
    }

    const normalizedCustomFields = (bankDetails.customFields ?? [])
      .map((field) => ({
        id: field.id,
        label: field.label.trim(),
        value: field.value.trim(),
      }))
      .filter((field) => field.label.length > 0 && field.value.length > 0);

    const payloadBankDetails: BankPaymentDetails = {
      accountHolder: bankDetails.accountHolder.trim(),
      iban: bankDetails.iban.trim(),
      bic: bankDetails.bic.trim(),
      bankName: bankDetails.bankName?.trim() ?? "",
      bankAddress: bankDetails.bankAddress?.trim() ?? "",
      paymentReference: bankDetails.paymentReference?.trim() ?? "",
      customFields: normalizedCustomFields,
    };

    setBankError(null);
    setIsSendingPayment(true);
    try {
      try {
        localStorage.setItem(
          BANK_STORAGE_KEY,
          JSON.stringify({
            accountHolder: payloadBankDetails.accountHolder,
            iban: payloadBankDetails.iban,
            bic: payloadBankDetails.bic,
            bankName: payloadBankDetails.bankName,
            bankAddress: payloadBankDetails.bankAddress,
            customFields: (bankDetails.customFields ?? []).filter(
              (f) => f.label.trim().length > 0 || f.value.trim().length > 0,
            ),
          }),
        );
      } catch {
        // Ignore storage quota errors
      }

      const result = await sendPaymentInstructionsAdmin(
        paymentModalOrder.id,
        payloadBankDetails,
        templateLang,
      );
      showToast(
        `Template ${PAYMENT_TEMPLATES[templateLang].shortLabel} envoyé à ${result.recipient || paymentModalOrder.customerEmail}.`,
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

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => navigate("/admin/mail-client")}
              className="h-10 w-full sm:w-auto"
            >
              <MessageSquare className="h-4 w-4 text-primary" aria-hidden="true" />
              Mail personnalisé
            </Button>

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
                <Card key={order.id} className="p-4 sm:p-6">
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
                        <span className="inline-flex items-center rounded-full border border-border bg-secondary px-2 py-0.5 text-[11px] font-bold text-wood">
                          {PAYMENT_TEMPLATES[inferOrderTemplateLanguage(order)].flag}{" "}
                          {inferOrderTemplateLanguage(order).toUpperCase()}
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

                    <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value as OrderStatus)
                        }
                        aria-label={`Statut de la commande ${order.orderNumber}`}
                        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm font-medium sm:h-9 sm:w-auto sm:text-xs"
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
                        className="min-h-10 w-full sm:min-h-9 sm:w-auto"
                      >
                        <Mail className="h-4 w-4" aria-hidden="true" />
                        Envoyer lien de paiement
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          navigate("/admin/mail-client", {
                            state: {
                              orderId: order.id,
                              recipientEmail: order.customerEmail,
                              customerName: order.customerName,
                              orderNumber: order.orderNumber,
                              language: inferOrderTemplateLanguage(order),
                            },
                          })
                        }
                        className="min-h-10 w-full sm:min-h-9 sm:w-auto"
                      >
                        <MessageSquare className="h-4 w-4 text-primary" aria-hidden="true" />
                        Mail personnalisé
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
                        <span>
                          Total TTC (
                          {(order.shippingCents ?? 0) > 0
                            ? `livraison ${formatPrice(order.shippingCents ?? 2000)}`
                            : "livraison offerte"}
                          )
                        </span>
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
      {paymentModalOrder && (() => {
        const tpl = PAYMENT_TEMPLATES[templateLang];
        const trimmedRef = bankDetails.paymentReference?.trim() ?? "";
        const bannerRef = trimmedRef || paymentModalOrder.orderNumber;
        const shipCents = paymentModalOrder.shippingCents ?? 0;

        const previewBankRows: Array<{
          key: string;
          label: string;
          value: string;
          className?: string;
        }> = [];
        if (bankDetails.accountHolder.trim()) {
          previewBankRows.push({
            key: "holder",
            label: tpl.holderLabel,
            value: bankDetails.accountHolder.trim(),
            className: "break-words text-sm font-bold text-[#2b1e18]",
          });
        }
        if (bankDetails.iban.trim()) {
          previewBankRows.push({
            key: "iban",
            label: tpl.ibanLabel,
            value: bankDetails.iban.trim(),
            className: "break-all font-mono text-sm font-bold text-[#2b1e18]",
          });
        }
        if (bankDetails.bic.trim()) {
          previewBankRows.push({
            key: "bic",
            label: tpl.bicLabel,
            value: bankDetails.bic.trim(),
            className: "font-mono text-sm font-bold text-[#2b1e18]",
          });
        }
        if (bankDetails.bankName?.trim()) {
          previewBankRows.push({
            key: "bankName",
            label: tpl.bankNameLabel,
            value: bankDetails.bankName.trim(),
            className: "break-words text-sm font-bold text-[#2b1e18]",
          });
        }
        if (bankDetails.bankAddress?.trim()) {
          previewBankRows.push({
            key: "bankAddress",
            label: tpl.bankAddressLabel,
            value: bankDetails.bankAddress.trim(),
            className: "break-words text-sm font-bold text-[#2b1e18]",
          });
        }
        previewBankRows.push({
          key: "amount",
          label: tpl.amountLabel,
          value: formatPrice(paymentModalOrder.totalCents),
          className: "whitespace-nowrap text-base font-extrabold text-[#9a4d12]",
        });
        if (trimmedRef) {
          previewBankRows.push({
            key: "reference",
            label: tpl.referenceLabel,
            value: trimmedRef,
            className: "font-mono text-sm font-bold text-[#2b1e18]",
          });
        }
        for (const customField of bankDetails.customFields ?? []) {
          if (customField.label.trim() && customField.value.trim()) {
            previewBankRows.push({
              key: customField.id,
              label: customField.label.trim(),
              value: customField.value.trim(),
              className: "break-words text-sm font-bold text-[#2b1e18]",
            });
          }
        }

        const renderEmailPreview = () => (
          <>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Aperçu du mail ({tpl.flag} {tpl.fullLabel})
              </p>
              <span className="max-w-full truncate text-[11px] font-semibold text-primary">
                Objet : {tpl.subjectPrefix} {paymentModalOrder.orderNumber}
              </span>
            </div>
            <div className="overflow-hidden rounded-2xl border border-border bg-[#f4ede5] p-2.5 sm:p-4">
              <div className="overflow-hidden rounded-xl border border-[#e4d8ca] bg-white shadow-sm">
                <div className="border-b border-[#e5dacd] bg-[#faf6f1] px-4 py-4 text-center sm:px-5">
                  <img
                    src="/logo-bois-premium.png"
                    alt="Bois Premium"
                    className="mx-auto mb-2 h-10 w-10 rounded-lg border border-[#d9c7b4] object-cover"
                  />
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#9a4d12]">
                    {tpl.badge}
                  </p>
                  <p className="font-serif text-lg font-bold text-[#2b1e18]">
                    Bois Premium
                  </p>
                  <span className="mt-2 inline-block rounded-full border border-[#d9c7b4] bg-[#f5ede3] px-3 py-0.5 font-mono text-[11px] font-bold text-[#2b1e18]">
                    {paymentModalOrder.orderNumber}
                  </span>
                </div>

                <div className="space-y-3 p-3.5 text-xs text-[#2c211c] sm:p-5 sm:text-sm">
                  <p>{tpl.intro(paymentModalOrder.customerName, paymentModalOrder.orderNumber)}</p>

                  <div className="rounded-lg border border-[#fde68a] bg-[#fffbeb] px-3 py-2 text-xs font-medium text-[#78350f]">
                    {tpl.proofNote}
                  </div>

                  <div className="overflow-hidden rounded-xl border border-[#e5dacd] bg-white">
                    {previewBankRows.map((row, idx) => (
                      <div
                        key={row.key}
                        className={cn(
                          "px-3.5 py-2.5",
                          idx < previewBankRows.length - 1 && "border-b border-[#efe7dc]",
                          idx % 2 === 1 && "bg-[#fcfaf7]",
                        )}
                      >
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#8a4f1b]">
                          {row.label}
                        </p>
                        <p className={cn("mt-0.5", row.className)}>{row.value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-lg border border-[#a7f3d0] bg-[#ecfdf5] px-3 py-2 text-xs text-[#065f46]">
                    {tpl.deliveryBanner(bannerRef, shipCents)}
                  </div>
                </div>
              </div>
            </div>
          </>
        );

        return (
          <>
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs sm:p-4"
              role="dialog"
              aria-modal="true"
              aria-labelledby="payment-modal-title"
            >
              <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl lg:max-w-4xl">
                <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-border bg-card px-4 py-3.5 sm:items-center sm:px-6 sm:py-4">
                  <div className="min-w-0 flex-1">
                    <h2
                      id="payment-modal-title"
                      className="flex items-center gap-2 font-serif text-base font-bold text-wood sm:text-xl"
                    >
                      <Landmark className="h-4 w-4 shrink-0 text-primary sm:h-5 sm:w-5" aria-hidden="true" />
                      <span className="truncate">Envoyer les informations de paiement</span>
                    </h2>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground sm:text-sm">
                      Commande <span className="font-mono font-bold">{paymentModalOrder.orderNumber}</span> —{" "}
                      <strong>{paymentModalOrder.customerEmail}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={closePaymentModal}
                    aria-label="Fermer la fenêtre"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                <form onSubmit={handleSendPaymentEmail} className="grid gap-5 p-4 sm:p-6 lg:grid-cols-12 lg:gap-6">
                  <div className="space-y-4 lg:col-span-5">
                    <div className="rounded-xl border border-border bg-secondary/40 p-3">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground sm:text-xs">
                        Choisir le template de langue (3 modèles)
                      </p>
                      <div
                        role="radiogroup"
                        aria-label="Template de langue de l'email"
                        className="mt-2 grid grid-cols-3 gap-2"
                      >
                        {(["fr", "de", "nb"] as OrderLanguage[]).map((langCode) => {
                          const langTpl = PAYMENT_TEMPLATES[langCode];
                          const active = templateLang === langCode;
                          return (
                            <button
                              key={langCode}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() => setTemplateLang(langCode)}
                              className={cn(
                                "flex flex-col items-center justify-center rounded-lg border px-2 py-2 text-center transition-all",
                                active
                                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                                  : "border-border bg-card text-foreground hover:bg-muted",
                              )}
                            >
                              <span className="text-base leading-none">{langTpl.flag}</span>
                              <span className="mt-1 text-xs font-bold">{langTpl.shortLabel}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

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

                    <FormField
                      id="bankName"
                      label="Nom de la banque (optionnel)"
                      hint="Masqué dans l'e-mail si laissé vide."
                    >
                      <Input
                        id="bankName"
                        value={bankDetails.bankName ?? ""}
                        onChange={(e) =>
                          setBankDetails((prev) => ({ ...prev, bankName: e.target.value }))
                        }
                        placeholder="Ex. UBS Switzerland AG"
                      />
                    </FormField>

                    <FormField
                      id="bankAddress"
                      label="Adresse de la banque (optionnel)"
                      hint="Masquée dans l'e-mail si laissée vide."
                    >
                      <Input
                        id="bankAddress"
                        value={bankDetails.bankAddress ?? ""}
                        onChange={(e) =>
                          setBankDetails((prev) => ({ ...prev, bankAddress: e.target.value }))
                        }
                        placeholder="Ex. Bahnhofstrasse 45, 8001 Zürich"
                      />
                    </FormField>

                    <FormField
                      id="paymentReference"
                      label="Référence virement (optionnel)"
                      hint="Masquée du tableau si laissée vide."
                    >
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

                    {/* Cases personnalisées supplémentaires */}
                    <div className="space-y-2.5 rounded-xl border border-dashed border-border bg-secondary/25 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                          Cases supplémentaires
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={addCustomBankField}
                          className="h-8 px-2.5 text-xs"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          Ajouter une case
                        </Button>
                      </div>

                      {(bankDetails.customFields ?? []).length === 0 ? (
                        <p className="text-[11px] text-muted-foreground">
                          Ajoutez librement d&apos;autres informations (pays, agence, code guichet…). Toute case vide reste masquée dans l&apos;e-mail.
                        </p>
                      ) : (
                        <div className="space-y-2.5">
                          {(bankDetails.customFields ?? []).map((field, idx) => (
                            <div
                              key={field.id}
                              className="space-y-2 rounded-lg border border-border bg-card p-2.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-semibold text-muted-foreground">
                                  Case #{idx + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => removeCustomBankField(field.id)}
                                  aria-label={`Supprimer la case ${idx + 1}`}
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-red-50 hover:text-destructive"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                              <Input
                                value={field.label}
                                onChange={(e) =>
                                  updateCustomBankField(field.id, "label", e.target.value)
                                }
                                placeholder="Titre (ex. Pays de la banque)"
                                aria-label={`Titre de la case ${idx + 1}`}
                                className="h-9 text-xs"
                              />
                              <Input
                                value={field.value}
                                onChange={(e) =>
                                  updateCustomBankField(field.id, "value", e.target.value)
                                }
                                placeholder="Valeur (masquée si vide)"
                                aria-label={`Valeur de la case ${idx + 1}`}
                                className="h-9 text-xs"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Bouton d'aperçu en pop-up sur mobile / tablette */}
                    <div className="pt-1 lg:hidden">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowMobilePreview(true)}
                        className="w-full justify-between border-primary/30 bg-secondary/40 text-wood hover:bg-secondary/70"
                      >
                        <span className="flex items-center gap-2 font-semibold">
                          <Eye className="h-4 w-4 text-primary" aria-hidden="true" />
                          Voir l&apos;aperçu de l&apos;e-mail
                        </span>
                        <span className="rounded-full bg-card px-2 py-0.5 text-[11px] font-bold text-primary shadow-2xs">
                          {tpl.flag} {tpl.shortLabel}
                        </span>
                      </Button>
                    </div>

                    <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:items-center sm:pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={closePaymentModal}
                        disabled={isSendingPayment}
                        className="w-full sm:w-auto"
                      >
                        Annuler
                      </Button>
                      <Button
                        type="submit"
                        variant="accent"
                        isLoading={isSendingPayment}
                        className="w-full sm:flex-1"
                      >
                        <Send className="h-4 w-4" aria-hidden="true" />
                        Envoyer au client
                      </Button>
                    </div>
                  </div>

                  {/* Aperçu en direct du template email envoyé au client (desktop) */}
                  <div className="hidden lg:col-span-7 lg:block">
                    {renderEmailPreview()}
                  </div>
                </form>
              </div>
            </div>

            {/* Pop-up d'aperçu sur mobile / tablette */}
            {showMobilePreview && (
              <div
                className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-3 backdrop-blur-xs sm:p-4 lg:hidden"
                role="dialog"
                aria-modal="true"
                aria-labelledby="mobile-preview-title"
              >
                <div className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
                  <div className="flex items-center justify-between gap-3 border-b border-border bg-card px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setShowMobilePreview(false)}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-wood transition-colors hover:bg-muted"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      Retour
                    </button>
                    <h3
                      id="mobile-preview-title"
                      className="truncate text-sm font-bold text-wood"
                    >
                      Aperçu ({tpl.flag} {tpl.shortLabel})
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowMobilePreview(false)}
                      aria-label="Fermer l'aperçu"
                      className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="overflow-y-auto p-4">
                    {renderEmailPreview()}
                  </div>

                  <div className="border-t border-border bg-card p-3.5">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowMobilePreview(false)}
                      className="w-full"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      Retour pour modifier les informations
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </>
        );
      })()}
    </AdminLayout>
  );
}

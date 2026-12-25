import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useLocation } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Copy,
  Eye,
  Mail,
  MessageSquare,
  Search,
  Send,
  UserCheck,
  X,
} from "lucide-react";
import { AdminLayout } from "@/pages/admin/AdminLayout";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormField, Input, Textarea } from "@/components/ui/Input";
import { useToast } from "@/context/ToastContext";
import { cn } from "@/lib/utils";
import {
  fetchOrdersAdmin,
  sendCustomClientEmailAdmin,
} from "@/services/shopService";
import type { Order, OrderLanguage } from "@/types";

interface CustomEmailTemplateMeta {
  lang: OrderLanguage;
  flag: string;
  shortLabel: string;
  fullLabel: string;
  badge: string;
  defaultSubject: string;
  replyBanner: string;
  ctaLabel: string;
}

const CUSTOM_EMAIL_TEMPLATES: Record<OrderLanguage, CustomEmailTemplateMeta> = {
  fr: {
    lang: "fr",
    flag: "🇫🇷",
    shortLabel: "Français",
    fullLabel: "Template Français",
    badge: "✉️ Message Bois Premium",
    defaultSubject: "Information concernant votre commande — Bois Premium",
    replyBanner:
      "💬 Vous pouvez répondre directement à cet e-mail pour échanger avec notre équipe Bois Premium.",
    ctaLabel: "Répondre par e-mail",
  },
  de: {
    lang: "de",
    flag: "🇩🇪",
    shortLabel: "Allemand",
    fullLabel: "Template Allemand",
    badge: "✉️ Nachricht von Bois Premium",
    defaultSubject: "Information zu Ihrer Bestellung — Bois Premium",
    replyBanner:
      "💬 Sie können direkt auf diese E-Mail antworten, um mit unserem Bois Premium-Team zu sprechen.",
    ctaLabel: "Per E-Mail antworten",
  },
  nb: {
    lang: "nb",
    flag: "🇳🇴",
    shortLabel: "Norvégien",
    fullLabel: "Template Norvégien",
    badge: "✉️ Melding fra Bois Premium",
    defaultSubject: "Informasjon om din bestilling — Bois Premium",
    replyBanner:
      "💬 Du kan svare direkte på denne e-posten for å komme i kontakt med vårt Bois Premium-team.",
    ctaLabel: "Svar på e-post",
  },
};

function inferOrderLanguage(order: Order): OrderLanguage {
  if (
    order.preferredLanguage === "fr" ||
    order.preferredLanguage === "de" ||
    order.preferredLanguage === "nb"
  ) {
    return order.preferredLanguage;
  }
  const code = (order.deliveryCountryCode ?? "").toUpperCase();
  if (code === "DE") return "de";
  if (code === "NO") return "nb";
  return "fr";
}

interface ClientRecipientOption {
  email: string;
  customerName: string;
  orderId: string;
  orderNumber: string;
  language: OrderLanguage;
}

interface LocationPrefillState {
  orderId?: string;
  recipientEmail?: string;
  customerName?: string;
  orderNumber?: string;
  language?: OrderLanguage;
}

export function AdminCustomEmailPage() {
  const { showToast } = useToast();
  const location = useLocation();
  const prefill = (location.state as LocationPrefillState | null) ?? null;

  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoadingClients, setIsLoadingClients] = useState(true);
  const [clientSearch, setClientSearch] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedName, setCopiedName] = useState(false);

  const [recipientEmail, setRecipientEmail] = useState(prefill?.recipientEmail ?? "");
  const [customerName, setCustomerName] = useState(prefill?.customerName ?? "");
  const [orderId, setOrderId] = useState(prefill?.orderId ?? "");
  const [orderNumber, setOrderNumber] = useState(prefill?.orderNumber ?? "");
  const [templateLang, setTemplateLang] = useState<OrderLanguage>(
    prefill?.language ?? "fr",
  );
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [showMobilePreview, setShowMobilePreview] = useState(false);
  const [lastSentInfo, setLastSentInfo] = useState<{
    email: string;
    lang: OrderLanguage;
  } | null>(null);

  const loadClients = useCallback(async () => {
    setIsLoadingClients(true);
    try {
      const data = await fetchOrdersAdmin();
      setOrders(data);
    } catch {
      // Non bloquant : l'admin peut toujours saisir un e-mail manuellement
    } finally {
      setIsLoadingClients(false);
    }
  }, []);

  useEffect(() => {
    loadClients();
  }, [loadClients]);

  const clientOptions = useMemo<ClientRecipientOption[]>(() => {
    const byEmail = new Map<string, ClientRecipientOption>();
    for (const order of orders) {
      const cleanEmail = order.customerEmail.trim().toLowerCase();
      if (!cleanEmail || byEmail.has(cleanEmail)) continue;
      byEmail.set(cleanEmail, {
        email: order.customerEmail.trim(),
        customerName: order.customerName.trim(),
        orderId: order.id,
        orderNumber: order.orderNumber,
        language: inferOrderLanguage(order),
      });
    }
    return Array.from(byEmail.values());
  }, [orders]);

  const filteredClients = useMemo(() => {
    const q = clientSearch.trim().toLowerCase();
    if (!q) return clientOptions;
    return clientOptions.filter(
      (c) =>
        c.email.toLowerCase().includes(q) ||
        c.customerName.toLowerCase().includes(q) ||
        c.orderNumber.toLowerCase().includes(q),
    );
  }, [clientOptions, clientSearch]);

  const handleSelectClient = (client: ClientRecipientOption) => {
    setRecipientEmail(client.email);
    setCustomerName(client.customerName);
    setOrderId(client.orderId);
    setOrderNumber(client.orderNumber);
    setTemplateLang(client.language);
    setFormError(null);
  };

  const handleCopyEmail = async () => {
    const email = recipientEmail.trim();
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      showToast(`E-mail copié : ${email}`);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      showToast("Impossible de copier automatiquement.", "error");
    }
  };

  const handleCopyName = async () => {
    const name = customerName.trim();
    if (!name) return;
    try {
      await navigator.clipboard.writeText(name);
      setCopiedName(true);
      showToast(`Nom copié : ${name}`);
      window.setTimeout(() => setCopiedName(false), 2000);
    } catch {
      showToast("Impossible de copier automatiquement.", "error");
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanEmail = recipientEmail.trim();
    const tpl = CUSTOM_EMAIL_TEMPLATES[templateLang];
    const finalSubject = subject.trim() || tpl.defaultSubject;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError("Veuillez saisir ou sélectionner une adresse e-mail valide.");
      return;
    }

    if (message.trim().length < 2) {
      setFormError("Veuillez rédiger votre message avant d'envoyer.");
      return;
    }

    setIsSending(true);
    try {
      const result = await sendCustomClientEmailAdmin({
        recipientEmail: cleanEmail,
        customerName,
        orderId: orderId || undefined,
        orderNumber: orderNumber || undefined,
        subject: finalSubject,
        message,
        language: templateLang,
      });

      setLastSentInfo({ email: result.recipient, lang: templateLang });
      setMessage("");
      setSubject("");
      setShowMobilePreview(false);
      showToast(`Message envoyé à ${result.recipient} (${tpl.flag} ${tpl.shortLabel}).`);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Échec de l'envoi de l'e-mail.",
      );
    } finally {
      setIsSending(false);
    }
  };

  const tpl = CUSTOM_EMAIL_TEMPLATES[templateLang];
  const previewSubject = subject.trim() || tpl.defaultSubject;
  const previewOrderRef = orderNumber.trim();

  const renderEmailPreview = () => (
    <>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Aperçu du mail ({tpl.flag} {tpl.fullLabel})
        </p>
        <span className="max-w-full truncate text-[11px] font-semibold text-primary">
          Objet : {previewSubject}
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
            <p className="font-serif text-lg font-bold text-[#2b1e18]">Bois Premium</p>
            {previewOrderRef && (
              <span className="mt-2 inline-block rounded-full border border-[#d9c7b4] bg-[#f5ede3] px-3 py-0.5 font-mono text-[11px] font-bold text-[#2b1e18]">
                {previewOrderRef}
              </span>
            )}
          </div>

          <div className="space-y-3 p-3.5 text-xs text-[#2c211c] sm:p-5 sm:text-sm">
            <div className="min-h-[88px] whitespace-pre-wrap break-words rounded-xl border border-[#e5dacd] bg-[#faf6f1] p-3.5 text-xs leading-relaxed text-[#2b1e18] sm:text-sm">
              {message.trim() || (
                <span className="italic text-[#8b735b]">
                  Votre message personnalisé apparaîtra ici...
                </span>
              )}
            </div>

            <div className="rounded-lg border border-[#a7f3d0] bg-[#ecfdf5] px-3 py-2 text-xs text-[#065f46]">
              {tpl.replyBanner}
            </div>

            <div className="pt-2 text-center">
              <span className="inline-block rounded-full bg-[#b45309] px-5 py-2 text-xs font-bold text-white">
                {tpl.ctaLabel}
              </span>
            </div>
          </div>

          <div className="border-t border-[#e5dacd] bg-[#faf6f1] px-4 py-3 text-center text-[11px] text-[#5a4a41]">
            <strong className="text-[#2b1e18]">Bois Premium</strong> ·{" "}
            <span className="font-semibold text-[#9a4d12]">contact@bois-premium.com</span>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <AdminLayout>
      <div className="space-y-5 sm:space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="flex items-center gap-2 font-serif text-xl font-bold text-wood sm:text-2xl">
              <MessageSquare className="h-5 w-5 text-primary sm:h-6 sm:w-6" aria-hidden="true" />
              Envoyer un mail personnalisé
            </h1>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Sélectionnez un client existant ou saisissez librement une adresse e-mail. Les
              réponses des clients arrivent directement sur{" "}
              <strong className="text-foreground">contact@bois-premium.com</strong>.
            </p>
          </div>
        </div>

        {lastSentInfo && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs text-emerald-950 sm:text-sm"
          >
            <span className="flex items-center gap-2 font-medium">
              <Check className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              E-mail envoyé avec succès à <strong>{lastSentInfo.email}</strong> (
              {CUSTOM_EMAIL_TEMPLATES[lastSentInfo.lang].flag}{" "}
              {CUSTOM_EMAIL_TEMPLATES[lastSentInfo.lang].shortLabel}).
            </span>
            <button
              type="button"
              onClick={() => setLastSentInfo(null)}
              className="text-xs font-semibold text-emerald-800 underline"
            >
              Fermer
            </button>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Colonne gauche : sélection client + formulaire */}
          <Card className="p-4 sm:p-6 lg:col-span-5">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Sélecteur rapide des clients existants */}
              <div className="rounded-xl border border-border bg-secondary/35 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground sm:text-xs">
                    <UserCheck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    Clients disponibles ({clientOptions.length})
                  </p>
                </div>

                {isLoadingClients ? (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Chargement des e-mails clients...
                  </p>
                ) : clientOptions.length === 0 ? (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Aucune commande enregistrée. Saisissez directement l&apos;e-mail ci-dessous.
                  </p>
                ) : (
                  <div className="mt-2.5 space-y-2">
                    <div className="relative">
                      <Search
                        className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={clientSearch}
                        onChange={(e) => setClientSearch(e.target.value)}
                        placeholder="Rechercher nom, e-mail ou N° commande..."
                        aria-label="Rechercher un client"
                        className="h-9 w-full rounded-lg border border-input bg-background pl-8 pr-3 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </div>

                    <select
                      aria-label="Sélectionner un client existant"
                      value={
                        clientOptions.find(
                          (c) =>
                            c.email.toLowerCase() === recipientEmail.trim().toLowerCase(),
                        )?.email ?? ""
                      }
                      onChange={(e) => {
                        const selected = clientOptions.find(
                          (c) => c.email === e.target.value,
                        );
                        if (selected) handleSelectClient(selected);
                      }}
                      className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground sm:text-sm"
                    >
                      <option value="">— Choisir un client ou saisir ci-dessous —</option>
                      {filteredClients.map((client) => (
                        <option key={client.email} value={client.email}>
                          {CUSTOM_EMAIL_TEMPLATES[client.language].flag} {client.customerName} —{" "}
                          {client.email} ({client.orderNumber})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Choix de la langue du template */}
              <div className="rounded-xl border border-border bg-secondary/35 p-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground sm:text-xs">
                  Langue du template
                </p>
                <div
                  role="radiogroup"
                  aria-label="Langue du template d'e-mail"
                  className="mt-2 grid grid-cols-3 gap-2"
                >
                  {(["fr", "de", "nb"] as OrderLanguage[]).map((langCode) => {
                    const langMeta = CUSTOM_EMAIL_TEMPLATES[langCode];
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
                        <span className="text-base leading-none">{langMeta.flag}</span>
                        <span className="mt-1 text-xs font-bold">{langMeta.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="rounded-lg border border-destructive/40 bg-red-50 p-3 text-xs font-medium text-destructive sm:text-sm"
                >
                  {formError}
                </div>
              )}

              <FormField id="customRecipientEmail" label="E-mail du client" required>
                <div className="flex gap-2">
                  <Input
                    id="customRecipientEmail"
                    type="email"
                    value={recipientEmail}
                    onChange={(e) => {
                      setRecipientEmail(e.target.value);
                      setOrderId("");
                    }}
                    placeholder="client@exemple.com"
                    required
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCopyEmail}
                    disabled={!recipientEmail.trim()}
                    aria-label="Copier l'adresse e-mail"
                    className="h-11 shrink-0 px-3"
                  >
                    {copiedEmail ? (
                      <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                  </Button>
                </div>
              </FormField>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <FormField id="customCustomerName" label="Nom du client (pour copier)">
                  <div className="flex gap-2">
                    <Input
                      id="customCustomerName"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Ex. Marc Dupont"
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleCopyName}
                      disabled={!customerName.trim()}
                      aria-label="Copier le nom du client"
                      className="h-11 shrink-0 px-3"
                    >
                      {copiedName ? (
                        <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <Copy className="h-4 w-4" aria-hidden="true" />
                      )}
                    </Button>
                  </div>
                </FormField>

                <FormField id="customOrderNumber" label="N° commande (optionnel)">
                  <Input
                    id="customOrderNumber"
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    placeholder="Ex. BP-20261224-..."
                    className="font-mono text-xs sm:text-sm"
                  />
                </FormField>
              </div>

              <FormField id="customSubject" label="Objet du mail">
                <Input
                  id="customSubject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={tpl.defaultSubject}
                />
              </FormField>

              <FormField id="customMessage" label="Votre message" required>
                <Textarea
                  id="customMessage"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Rédigez votre message personnalisé pour le client..."
                  required
                />
              </FormField>

              {/* Bouton aperçu en pop-up sur mobile / tablette */}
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

              <Button
                type="submit"
                variant="accent"
                isLoading={isSending}
                className="w-full"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                Envoyer le message au client
              </Button>

              <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-foreground">
                <Mail className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                Réponse directe configurée vers contact@bois-premium.com
              </p>
            </form>
          </Card>

          {/* Aperçu en direct sur ordinateur */}
          <div className="hidden lg:col-span-7 lg:block">{renderEmailPreview()}</div>
        </div>
      </div>

      {/* Pop-up d'aperçu sur mobile / tablette */}
      {showMobilePreview && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-3 backdrop-blur-xs sm:p-4 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="custom-email-mobile-preview-title"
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
                id="custom-email-mobile-preview-title"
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

            <div className="overflow-y-auto p-4">{renderEmailPreview()}</div>

            <div className="border-t border-border bg-card p-3.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowMobilePreview(false)}
                className="w-full"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Retour pour modifier le message
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

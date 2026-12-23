import { useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { SeoHead } from "@/components/seo/SeoHead";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormField, Input, Textarea } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/StateFeedback";
import { getCartItemKey, useCart } from "@/context/CartContext";
import { useCookieConsent } from "@/context/CookieConsentContext";
import { useCustomerAccount } from "@/context/CustomerAccountContext";
import { useLanguage } from "@/context/LanguageContext";
import { useToast } from "@/context/ToastContext";
import type { SupportedLanguage } from "@/i18n/translations";
import { localizePackagingText, localizeProductDisplay } from "@/i18n/productLocalization";
import {
  trackMetaInitiateCheckout,
  trackMetaPurchaseOnce,
} from "@/lib/metaPixel";
import { formatPrice } from "@/lib/utils";
import { createCustomerOrder } from "@/services/shopService";
import type { OrderCustomerDetails } from "@/types";

type DeliveryCountryCode =
  | "CH"
  | "FR"
  | "BE"
  | "DE"
  | "NO"
  | "LU"
  | "IT"
  | "ES"
  | "NL"
  | "AT"
  | "PT"
  | "GB"
  | "SE"
  | "DK"
  | "CA"
  | "US"
  | "OTHER";

const FREE_DELIVERY_COUNTRIES: ReadonlySet<DeliveryCountryCode> = new Set([
  "CH",
  "FR",
  "BE",
  "DE",
  "NO",
]);

const DELIVERY_COUNTRIES: {
  code: DeliveryCountryCode;
  isFree: boolean;
  labels: Record<SupportedLanguage, string>;
}[] = [
  { code: "CH", isFree: true, labels: { fr: "Suisse", de: "Schweiz", nb: "Sveits" } },
  { code: "FR", isFree: true, labels: { fr: "France", de: "Frankreich", nb: "Frankrike" } },
  { code: "BE", isFree: true, labels: { fr: "Belgique", de: "Belgien", nb: "Belgia" } },
  { code: "DE", isFree: true, labels: { fr: "Allemagne", de: "Deutschland", nb: "Tyskland" } },
  { code: "NO", isFree: true, labels: { fr: "Norvège", de: "Norwegen", nb: "Norge" } },
  { code: "LU", isFree: false, labels: { fr: "Luxembourg", de: "Luxemburg", nb: "Luxembourg" } },
  { code: "IT", isFree: false, labels: { fr: "Italie", de: "Italien", nb: "Italia" } },
  { code: "ES", isFree: false, labels: { fr: "Espagne", de: "Spanien", nb: "Spania" } },
  { code: "NL", isFree: false, labels: { fr: "Pays-Bas", de: "Niederlande", nb: "Nederland" } },
  { code: "AT", isFree: false, labels: { fr: "Autriche", de: "Österreich", nb: "Østerrike" } },
  { code: "PT", isFree: false, labels: { fr: "Portugal", de: "Portugal", nb: "Portugal" } },
  { code: "GB", isFree: false, labels: { fr: "Royaume-Uni", de: "Vereinigtes Königreich", nb: "Storbritannia" } },
  { code: "SE", isFree: false, labels: { fr: "Suède", de: "Schweden", nb: "Sverige" } },
  { code: "DK", isFree: false, labels: { fr: "Danemark", de: "Dänemark", nb: "Danmark" } },
  { code: "CA", isFree: false, labels: { fr: "Canada", de: "Kanada", nb: "Canada" } },
  { code: "US", isFree: false, labels: { fr: "États-Unis", de: "USA", nb: "USA" } },
  { code: "OTHER", isFree: false, labels: { fr: "Autre pays...", de: "Anderes Land...", nb: "Annet land..." } },
];

type FieldErrors = Partial<Record<keyof OrderCustomerDetails, string>>;

function getValidationMessages(lang: SupportedLanguage) {
  if (lang === "de") {
    return {
      customerName: "Bitte geben Sie Ihren vollständigen Namen an.",
      customerEmail: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
      customerPhone: "Bitte geben Sie eine erreichbare Telefonnummer für die Lieferung an.",
      deliveryAddress: "Bitte geben Sie Ihre vollständige Adresse (Straße und Hausnummer) an.",
      deliveryPostalCode: "Bitte geben Sie eine gültige Postleitzahl ein (4–5 Ziffern, z. B. 10115).",
      deliveryCity: "Bitte geben Sie Ihren Ort an.",
      submitSuccess: "Ihre Bestellung wurde erfolgreich übermittelt!",
      submitFallbackError:
        "Wir konnten Ihre Bestellung nicht speichern. Bitte prüfen Sie Ihre Verbindung und versuchen Sie es erneut.",
      removeLabel: "Aus dem Warenkorb entfernen:",
      decreaseLabel: "Menge verringern:",
      increaseLabel: "Menge erhöhen:",
    };
  }
  if (lang === "nb") {
    return {
      customerName: "Vennligst oppgi fullt navn.",
      customerEmail: "Vennligst oppgi en gyldig e-postadresse.",
      customerPhone: "Vennligst oppgi et telefonnummer som kan nås ved levering.",
      deliveryAddress: "Vennligst oppgi fullstendig gateadresse.",
      deliveryPostalCode: "Vennligst oppgi et gyldig postnummer (4–5 siffer, f.eks. 0150).",
      deliveryCity: "Vennligst oppgi by/sted.",
      submitSuccess: "Bestillingen din er registrert!",
      submitFallbackError:
        "Vi kunne ikke lagre bestillingen din. Kontroller tilkoblingen og prøv igjen.",
      removeLabel: "Fjern fra handlekurv:",
      decreaseLabel: "Reduser antall:",
      increaseLabel: "Øk antall:",
    };
  }
  return {
    customerName: "Veuillez indiquer votre nom complet.",
    customerEmail: "Veuillez saisir une adresse email valide.",
    customerPhone:
      "Veuillez indiquer un numéro de téléphone joignable pour la livraison.",
    deliveryAddress: "Veuillez saisir votre adresse complète (numéro et rue).",
    deliveryPostalCode: "Veuillez saisir un code postal valide (ex. 69001 ou 1000).",
    deliveryCity: "Veuillez indiquer votre ville.",
    submitSuccess: "Votre commande a bien été enregistrée !",
    submitFallbackError:
      "Nous n’avons pas pu enregistrer votre commande. Vérifiez votre connexion puis réessayez.",
    removeLabel: "Retirer du panier :",
    decreaseLabel: "Diminuer la quantité de",
    increaseLabel: "Augmenter la quantité de",
  };
}

function validateForm(values: OrderCustomerDetails, lang: SupportedLanguage): FieldErrors {
  const errors: FieldErrors = {};
  const msg = getValidationMessages(lang);

  if (values.customerName.trim().length < 2) {
    errors.customerName = msg.customerName;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.customerEmail.trim())) {
    errors.customerEmail = msg.customerEmail;
  }
  if (values.customerPhone.trim().replace(/\s+/g, "").length < 8) {
    errors.customerPhone = msg.customerPhone;
  }
  if (values.deliveryAddress.trim().length < 5) {
    errors.deliveryAddress = msg.deliveryAddress;
  }
  if (!/^[A-Za-z0-9\s-]{3,10}$/.test(values.deliveryPostalCode.trim())) {
    errors.deliveryPostalCode = msg.deliveryPostalCode;
  }
  if (values.deliveryCity.trim().length < 2) {
    errors.deliveryCity = msg.deliveryCity;
  }

  return errors;
}

export function CartPage() {
  const { items, totalCents, updateQuantity, removeItem, clearCart } = useCart();
  const { isMarketingAllowed } = useCookieConsent();
  const { account, isConnected, attachOrderToAccount } = useCustomerAccount();
  const { language, t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [country, setCountry] = useState<DeliveryCountryCode>("CH");
  const [customCountry, setCustomCountry] = useState("");
  const [formValues, setFormValues] = useState<OrderCustomerDetails>({
    customerName: account?.fullName ?? "",
    customerEmail: account?.email ?? "",
    customerPhone: "",
    deliveryAddress: "",
    deliveryPostalCode: "",
    deliveryCity: "",
    deliveryNotes: "",
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const validationMessages = getValidationMessages(language);
  const hasTrackedCheckoutRef = useRef(false);

  const shippingCents = FREE_DELIVERY_COUNTRIES.has(country) ? 0 : 1900;
  const finalTotalCents = totalCents + shippingCents;

  const triggerInitiateCheckoutOnce = () => {
    if (hasTrackedCheckoutRef.current || items.length === 0) return;
    hasTrackedCheckoutRef.current = true;
    const articles = items.map((item) => ({
      id: item.product.id,
      quantity: item.quantity,
      item_price: Number(
        ((item.unitPriceCentsOverride ?? item.product.priceCents) / 100).toFixed(2),
      ),
    }));
    const numItems = items.reduce((sum, item) => sum + item.quantity, 0);
    trackMetaInitiateCheckout(isMarketingAllowed, {
      articles,
      numItems,
      totalCents,
    });
  };

  const handleFieldChange = (
    field: keyof OrderCustomerDetails,
    value: string,
  ) => {
    triggerInitiateCheckoutOnce();
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const errors = validateForm(formValues, language);
    if (country === "OTHER" && customCountry.trim().length < 2) {
      setSubmitError(
        language === "de"
          ? "Bitte geben Sie Ihr Lieferland an."
          : language === "nb"
            ? "Vennligst oppgi leveringslandet ditt."
            : "Veuillez préciser votre pays de livraison.",
      );
      return;
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const countryLabel =
      country === "OTHER"
        ? customCountry.trim() || "Autre pays"
        : DELIVERY_COUNTRIES.find((c) => c.code === country)?.labels[language] ?? "Suisse";
    const orderPayload: OrderCustomerDetails = {
      ...formValues,
      deliveryCity: `${formValues.deliveryCity.trim()} (${countryLabel})`,
      deliveryCountryCode: country,
      preferredLanguage: language,
    };

    const purchasedArticles = items.map((item) => ({
      id: item.product.id,
      quantity: item.quantity,
      item_price: Number(
        ((item.unitPriceCentsOverride ?? item.product.priceCents) / 100).toFixed(2),
      ),
    }));

    setIsSubmitting(true);
    try {
      const result = await createCustomerOrder(orderPayload, items);
      trackMetaPurchaseOnce(isMarketingAllowed, {
        orderNumber: result.orderNumber,
        totalCents: result.totalCents,
        articles: purchasedArticles,
      });
      if (isConnected) {
        attachOrderToAccount(
          result.orderNumber,
          formValues.customerEmail.trim(),
          formValues.customerName.trim(),
        );
      }
      const confirmationState = {
        orderNumber: result.orderNumber,
        shippingCents: result.shippingCents,
        totalCents: result.totalCents,
        customerName: formValues.customerName.trim(),
        customerEmail: formValues.customerEmail.trim(),
        deliveryAddress: `${formValues.deliveryAddress.trim()}, ${formValues.deliveryPostalCode.trim()} ${orderPayload.deliveryCity}`,
      };
      try {
        sessionStorage.setItem(
          "bois_last_order_confirmation",
          JSON.stringify(confirmationState),
        );
      } catch {
        // Ignore storage quota errors
      }
      navigate("/commande-confirmee", { state: confirmationState });
      clearCart();
      showToast(validationMessages.submitSuccess);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : validationMessages.submitFallbackError;
      setSubmitError(msg);
      showToast(msg, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SiteLayout>
      <SeoHead
        title={`${t.cart.title} — Bois Premium`}
        description={t.cart.shippingSubtitle}
        canonicalPath="/panier"
        noIndex
      />
      <div className="mx-auto w-full max-w-6xl overflow-x-clip px-4 pt-24 pb-12 sm:px-6 sm:pt-28 sm:pb-16">
        <div className="flex flex-col items-center gap-3 border-b border-border/70 pb-5 text-center sm:flex-row sm:items-end sm:justify-between sm:text-left">
          <div>
            <Link
              to="/"
              className="inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-wood sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {t.cart.continueShopping}
            </Link>
            <h1 className="mt-1.5 font-serif text-2xl font-extrabold tracking-tight text-wood sm:text-3xl lg:text-4xl">
              {t.cart.title}
            </h1>
          </div>

          {items.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-end">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-bold text-wood shadow-xs">
                <ShoppingBag className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                {items.reduce((s, i) => s + i.quantity, 0)}{" "}
                {t.cart.selectedItems.toLowerCase()}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-secondary px-3 py-1.5 text-xs font-bold text-primary">
                <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                {shippingCents === 0 ? t.cart.freeValue : `${t.cart.deliveryLabel} : ${formatPrice(shippingCents)}`}
              </span>
            </div>
          )}
        </div>

        {items.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              icon={<ShoppingBag className="h-6 w-6" aria-hidden="true" />}
              title={t.cart.emptyTitle}
              description={t.cart.emptyDesc}
              action={
                <Link
                  to="/"
                  className="btn-glow inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground"
                >
                  {t.cart.discoverCatalog}
                </Link>
              }
            />
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:mt-8 md:grid-cols-12 lg:items-start lg:gap-8">
            {/* Liste des articles */}
            <div className="w-full min-w-0 space-y-3.5 md:col-span-7 lg:col-span-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-bold text-wood sm:text-xl">
                  {t.cart.selectedItems} ({items.reduce((s, i) => s + i.quantity, 0)})
                </h2>
                <span className="text-sm font-extrabold text-wood tabular-nums md:hidden">
                  {formatPrice(finalTotalCents)}
                </span>
              </div>

              <div className="space-y-3">
                {items.map((item) => {
                  const { product, quantity } = item;
                  const itemKey = getCartItemKey(item);
                  const unitPriceCents = item.unitPriceCentsOverride ?? product.priceCents;
                  const localized = localizeProductDisplay(product, language);
                  return (
                    <Card key={itemKey} className="overflow-hidden p-3.5 sm:p-4">
                      <div className="flex items-start gap-3 sm:gap-4">
                        <Link
                          to={`/produit/${product.slug}`}
                          className="shrink-0 overflow-hidden rounded-xl border border-border/70 bg-muted"
                        >
                          <img
                            src={product.imageUrl}
                            alt={localized.name}
                            decoding="async"
                            className="h-18 w-18 object-cover sm:h-22 sm:w-22"
                          />
                        </Link>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <Link
                                to={`/produit/${product.slug}`}
                                className="line-clamp-2 font-serif text-sm leading-snug font-bold text-wood hover:text-primary sm:text-base"
                              >
                                {localized.name}
                              </Link>
                              {item.selectedOptionLabel ? (
                                <span className="mt-1 inline-block rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                                  {localizePackagingText(item.selectedOptionLabel, language)}
                                  {item.weightKg ? ` (${item.weightKg} kg)` : ""}
                                </span>
                              ) : (
                                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                  {localized.logLength}
                                  {localized.volume ? ` • ${localized.volume}` : ""}
                                </p>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => removeItem(itemKey)}
                              aria-label={`${validationMessages.removeLabel} ${localized.name}`}
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/60 pt-2.5">
                            <div className="inline-flex items-center rounded-full border border-border bg-background p-0.5">
                              <button
                                type="button"
                                aria-label={`${validationMessages.decreaseLabel} ${localized.name}`}
                                onClick={() => updateQuantity(itemKey, quantity - 1)}
                                className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-secondary sm:h-9 sm:w-9"
                              >
                                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <span className="min-w-8 text-center text-xs font-bold tabular-nums sm:text-sm">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                aria-label={`${validationMessages.increaseLabel} ${localized.name}`}
                                onClick={() => updateQuantity(itemKey, quantity + 1)}
                                disabled={quantity >= (product.stock || 99)}
                                className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-secondary disabled:opacity-40 sm:h-9 sm:w-9"
                              >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>

                            <div className="text-right">
                              <p className="text-sm font-extrabold text-wood tabular-nums sm:text-base">
                                {formatPrice(unitPriceCents * quantity)}
                              </p>
                              {quantity > 1 && (
                                <p className="text-[11px] text-muted-foreground tabular-nums">
                                  {formatPrice(unitPriceCents)}{" "}
                                  {item.selectedOptionLabel ? t.cart.perOptionUnit : t.cart.perUnit}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>

              {/* Récapitulatif montants (affiché sous les articles sur desktop et mobile, en colonne droite sur tablette) */}
              <Card className="bg-secondary/45 p-4 sm:p-5 md:hidden lg:block">
                <div className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>{t.cart.subtotal}</span>
                    <span className="font-semibold text-foreground tabular-nums">
                      {formatPrice(totalCents)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <Truck className="h-4 w-4 text-primary" aria-hidden="true" />
                      {t.cart.deliveryLabel}
                    </span>
                    <span className={shippingCents === 0 ? "font-bold text-primary" : "font-bold text-foreground tabular-nums"}>
                      {shippingCents === 0 ? t.cart.freeValue : formatPrice(shippingCents)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-border pt-3 text-base font-bold text-wood">
                    <span>{t.cart.totalTtc}</span>
                    <span className="text-xl tabular-nums">{formatPrice(finalTotalCents)}</span>
                  </div>
                </div>
                <a
                  href="#checkout-form"
                  className="btn-glow mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground md:hidden"
                >
                  {t.cart.shippingTitle} ↓
                </a>
              </Card>
            </div>

            {/* Récapitulatif sticky dédié sur tablette (md uniquement) à côté des articles */}
            <div className="hidden md:col-span-5 md:block lg:hidden">
              <Card className="sticky top-28 bg-secondary/45 p-5">
                <h2 className="font-serif text-lg font-bold text-wood">{t.cart.totalTtc}</h2>
                <div className="mt-4 space-y-2.5 text-sm">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>{t.cart.subtotal}</span>
                    <span className="font-semibold text-foreground tabular-nums">
                      {formatPrice(totalCents)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <Truck className="h-4 w-4 text-primary" aria-hidden="true" />
                      {t.cart.deliveryLabel}
                    </span>
                    <span className={shippingCents === 0 ? "font-bold text-primary" : "font-bold text-foreground tabular-nums"}>
                      {shippingCents === 0 ? t.cart.freeValue : formatPrice(shippingCents)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-border pt-3 text-base font-bold text-wood">
                    <span>{t.cart.totalTtc}</span>
                    <span className="text-xl tabular-nums">{formatPrice(finalTotalCents)}</span>
                  </div>
                </div>
                <a
                  href="#checkout-form"
                  className="btn-glow mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground"
                >
                  {t.cart.shippingTitle}
                </a>
              </Card>
            </div>

            {/* Formulaire coordonnées de livraison */}
            <div id="checkout-form" className="w-full min-w-0 md:col-span-12 lg:col-span-6 lg:sticky lg:top-28">
              <Card className="w-full p-4 sm:p-6">
                <div className="text-center sm:text-left">
                  <h2 className="font-serif text-lg font-bold text-wood sm:text-xl">
                    {t.cart.shippingTitle}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {t.cart.shippingSubtitle}
                  </p>
                </div>

                <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-destructive/40 bg-red-50 p-3 text-sm font-medium text-destructive"
                    >
                      {submitError}
                    </div>
                  )}

                  <FormField
                    id="customerName"
                    label={t.cart.fullName}
                    required
                    error={fieldErrors.customerName}
                  >
                    <Input
                      id="customerName"
                      name="customerName"
                      autoComplete="name"
                      value={formValues.customerName}
                      onChange={(e) => handleFieldChange("customerName", e.target.value)}
                      placeholder="Jean Dupont / Max Mustermann"
                    />
                  </FormField>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField
                      id="customerEmail"
                      label={t.cart.email}
                      required
                      hint={t.cart.emailHint}
                      error={fieldErrors.customerEmail}
                    >
                      <Input
                        id="customerEmail"
                        name="customerEmail"
                        type="email"
                        autoComplete="email"
                        value={formValues.customerEmail}
                        onChange={(e) => handleFieldChange("customerEmail", e.target.value)}
                        placeholder="email@exemple.com"
                      />
                    </FormField>

                    <FormField
                      id="customerPhone"
                      label={t.cart.phone}
                      required
                      hint={t.cart.phoneHint}
                      error={fieldErrors.customerPhone}
                    >
                      <Input
                        id="customerPhone"
                        name="customerPhone"
                        type="tel"
                        autoComplete="tel"
                        value={formValues.customerPhone}
                        onChange={(e) => handleFieldChange("customerPhone", e.target.value)}
                        placeholder="+33 6 12 34 56 78"
                      />
                    </FormField>
                  </div>

                  <FormField id="deliveryCountry" label={t.cart.country} required>
                    <select
                      id="deliveryCountry"
                      name="deliveryCountry"
                      value={country}
                      onChange={(e) => {
                        triggerInitiateCheckoutOnce();
                        setCountry(e.target.value as DeliveryCountryCode);
                      }}
                      className="flex h-11 w-full rounded-lg border border-input bg-card px-3 py-2 text-base text-foreground ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
                    >
                      <optgroup
                        label={
                          language === "de"
                            ? "Kostenlose Lieferung"
                            : language === "nb"
                              ? "Gratis levering"
                              : "Livraison gratuite"
                        }
                      >
                        {DELIVERY_COUNTRIES.filter((item) => item.isFree).map((item) => (
                          <option key={item.code} value={item.code}>
                            {item.labels[language]} — {t.cart.freeValue}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup
                        label={
                          language === "de"
                            ? "Weitere Länder (+19,00 CHF Versand)"
                            : language === "nb"
                              ? "Andre destinasjoner (+19,00 CHF frakt)"
                              : "Autres destinations (+19,00 CHF)"
                        }
                      >
                        {DELIVERY_COUNTRIES.filter((item) => !item.isFree).map((item) => (
                          <option key={item.code} value={item.code}>
                            {item.labels[language]} — +19,00 CHF
                          </option>
                        ))}
                      </optgroup>
                    </select>
                  </FormField>

                  {country === "OTHER" && (
                    <FormField
                      id="customCountry"
                      label={
                        language === "de"
                          ? "Land angeben"
                          : language === "nb"
                            ? "Oppgi ditt land"
                            : "Précisez votre pays"
                      }
                      required
                    >
                      <Input
                        id="customCountry"
                        value={customCountry}
                        onChange={(e) => setCustomCountry(e.target.value)}
                        placeholder={
                          language === "de"
                            ? "Z. B. Irland, Polen, Griechenland..."
                            : language === "nb"
                              ? "F.eks. Irland, Polen, Hellas..."
                              : "Ex. Irlande, Pologne, Grèce..."
                        }
                      />
                    </FormField>
                  )}

                  <FormField
                    id="deliveryAddress"
                    label={t.cart.address}
                    required
                    error={fieldErrors.deliveryAddress}
                  >
                    <Input
                      id="deliveryAddress"
                      name="deliveryAddress"
                      autoComplete="street-address"
                      value={formValues.deliveryAddress}
                      onChange={(e) => handleFieldChange("deliveryAddress", e.target.value)}
                      placeholder="12 rue des Chênes"
                    />
                  </FormField>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField
                      id="deliveryPostalCode"
                      label={t.cart.postalCode}
                      required
                      error={fieldErrors.deliveryPostalCode}
                    >
                      <Input
                        id="deliveryPostalCode"
                        name="deliveryPostalCode"
                        autoComplete="postal-code"
                        inputMode="numeric"
                        value={formValues.deliveryPostalCode}
                        onChange={(e) =>
                          handleFieldChange("deliveryPostalCode", e.target.value)
                        }
                        placeholder="69001 / 1000 / 0150"
                      />
                    </FormField>

                    <FormField
                      id="deliveryCity"
                      label={t.cart.city}
                      required
                      error={fieldErrors.deliveryCity}
                    >
                      <Input
                        id="deliveryCity"
                        name="deliveryCity"
                        autoComplete="address-level2"
                        value={formValues.deliveryCity}
                        onChange={(e) => handleFieldChange("deliveryCity", e.target.value)}
                        placeholder="Lyon / Bruxelles / Berlin / Oslo"
                      />
                    </FormField>
                  </div>

                  <FormField
                    id="deliveryNotes"
                    label={t.cart.notes}
                    hint={t.cart.notesHint}
                  >
                    <Textarea
                      id="deliveryNotes"
                      name="deliveryNotes"
                      value={formValues.deliveryNotes}
                      onChange={(e) => handleFieldChange("deliveryNotes", e.target.value)}
                      placeholder={t.cart.notesHint}
                    />
                  </FormField>

                  <Button
                    type="submit"
                    size="lg"
                    isLoading={isSubmitting}
                    className="min-h-12 w-full"
                  >
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                    {t.cart.submitOrder} ({formatPrice(totalCents)})
                  </Button>

                  <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 pt-1 text-[11px] font-semibold text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Truck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      {t.cart.freeValue}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      {t.cart.orderNumberLabel.replace(":", "").trim()}
                    </span>
                  </div>
                </form>
              </Card>
            </div>
          </div>
        )}
      </div>
    </SiteLayout>
  );
}

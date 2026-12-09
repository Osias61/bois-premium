import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Mail,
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
import { useCustomerAccount } from "@/context/CustomerAccountContext";
import { useLanguage } from "@/context/LanguageContext";
import { useToast } from "@/context/ToastContext";
import type { SupportedLanguage } from "@/i18n/translations";
import { localizeProductDisplay } from "@/i18n/productLocalization";
import { formatPrice } from "@/lib/utils";
import { createCustomerOrder } from "@/services/shopService";
import type { OrderCustomerDetails } from "@/types";

type DeliveryCountryCode = "FR" | "BE" | "DE" | "NO";

const DELIVERY_COUNTRIES: {
  code: DeliveryCountryCode;
  labels: Record<SupportedLanguage, string>;
}[] = [
  { code: "FR", labels: { fr: "France", de: "Frankreich", nb: "Frankrike" } },
  { code: "BE", labels: { fr: "Belgique", de: "Belgien", nb: "Belgia" } },
  { code: "DE", labels: { fr: "Allemagne", de: "Deutschland", nb: "Tyskland" } },
  { code: "NO", labels: { fr: "Norvège", de: "Norwegen", nb: "Norge" } },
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
  if (!/^\d{4,6}$/.test(values.deliveryPostalCode.trim())) {
    errors.deliveryPostalCode = msg.deliveryPostalCode;
  }
  if (values.deliveryCity.trim().length < 2) {
    errors.deliveryCity = msg.deliveryCity;
  }

  return errors;
}

export function CartPage() {
  const { items, totalCents, updateQuantity, removeItem, clearCart } = useCart();
  const { account, isConnected, attachOrderToAccount } = useCustomerAccount();
  const { language, t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [country, setCountry] = useState<DeliveryCountryCode>("FR");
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

  const handleFieldChange = (
    field: keyof OrderCustomerDetails,
    value: string,
  ) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const errors = validateForm(formValues, language);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const countryLabel =
      DELIVERY_COUNTRIES.find((c) => c.code === country)?.labels.fr ?? "France";
    const orderPayload: OrderCustomerDetails = {
      ...formValues,
      deliveryCity: `${formValues.deliveryCity.trim()} (${countryLabel})`,
    };

    setIsSubmitting(true);
    try {
      const result = await createCustomerOrder(orderPayload, items);
      if (isConnected) {
        attachOrderToAccount(
          result.orderNumber,
          formValues.customerEmail.trim(),
          formValues.customerName.trim(),
        );
      }
      clearCart();
      showToast(validationMessages.submitSuccess);
      navigate("/commande-confirmee", {
        state: {
          orderNumber: result.orderNumber,
          totalCents: result.totalCents,
          customerName: formValues.customerName.trim(),
          customerEmail: formValues.customerEmail.trim(),
          deliveryAddress: `${formValues.deliveryAddress.trim()}, ${formValues.deliveryPostalCode.trim()} ${orderPayload.deliveryCity}`,
        },
      });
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
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to="/"
              className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {t.cart.continueShopping}
            </Link>
            <h1 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">
              {t.cart.title}
            </h1>
          </div>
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
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground"
                >
                  {t.cart.discoverCatalog}
                </Link>
              }
            />
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Liste des articles */}
            <div className="space-y-4 lg:col-span-6">
              <h2 className="text-lg font-semibold text-foreground">
                {t.cart.selectedItems} ({items.reduce((s, i) => s + i.quantity, 0)})
              </h2>

              <div className="space-y-3">
                {items.map((item) => {
                  const { product, quantity } = item;
                  const itemKey = getCartItemKey(item);
                  const unitPriceCents = item.unitPriceCentsOverride ?? product.priceCents;
                  const localized = localizeProductDisplay(product, language);
                  return (
                    <Card key={itemKey} className="p-4">
                      <div className="flex gap-4">
                        <img
                          src={product.imageUrl}
                          alt={localized.name}
                          decoding="async"
                          className="h-20 w-20 shrink-0 rounded-lg bg-muted object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <Link
                                to={`/produit/${product.slug}`}
                                className="font-semibold text-foreground hover:text-primary"
                              >
                                {localized.name}
                              </Link>
                              {item.selectedOptionLabel ? (
                                <p className="mt-0.5 text-xs font-semibold text-primary">
                                  {item.selectedOptionLabel}
                                  {item.weightKg ? ` (${item.weightKg} kg)` : ""}
                                </p>
                              ) : null}
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(itemKey)}
                              aria-label={`${validationMessages.removeLabel} ${localized.name}`}
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>

                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {product.logLength}{" "}
                            {product.volume ? `• ${product.volume}` : ""}
                          </p>

                          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                            <div className="inline-flex items-center rounded-lg border border-border bg-background">
                              <button
                                type="button"
                                aria-label={`${validationMessages.decreaseLabel} ${localized.name}`}
                                onClick={() => updateQuantity(itemKey, quantity - 1)}
                                className="flex h-11 w-11 items-center justify-center hover:bg-muted"
                              >
                                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <span className="min-w-9 text-center text-sm font-semibold">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                aria-label={`${validationMessages.increaseLabel} ${localized.name}`}
                                onClick={() => updateQuantity(itemKey, quantity + 1)}
                                disabled={quantity >= (product.stock || 99)}
                                className="flex h-11 w-11 items-center justify-center hover:bg-muted disabled:opacity-40"
                              >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>

                            <div className="text-right">
                              <p className="text-base font-bold text-foreground">
                                {formatPrice(unitPriceCents * quantity)}
                              </p>
                              {quantity > 1 && (
                                <p className="text-xs text-muted-foreground">
                                  {formatPrice(unitPriceCents)} {t.cart.perUnit}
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

              {/* Récapitulatif montants */}
              <Card className="bg-secondary/40 p-5">
                <div className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>{t.cart.subtotal}</span>
                    <span className="font-medium text-foreground">
                      {formatPrice(totalCents)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <Truck className="h-4 w-4 text-primary" aria-hidden="true" />
                      {t.cart.deliveryLabel}
                    </span>
                    <span className="font-semibold text-primary">{t.cart.freeValue}</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-border pt-3 text-base font-bold text-foreground">
                    <span>{t.cart.totalTtc}</span>
                    <span className="text-xl">{formatPrice(totalCents)}</span>
                  </div>
                </div>
              </Card>
            </div>

            {/* Formulaire coordonnées de livraison */}
            <div className="lg:col-span-6">
              <Card className="p-5 sm:p-6">
                <h2 className="text-lg font-semibold text-foreground">
                  {t.cart.shippingTitle}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t.cart.shippingSubtitle}
                </p>

                <div className="mt-4 rounded-xl border border-primary/25 bg-primary/5 p-3.5 text-xs leading-relaxed text-foreground">
                  <div className="flex items-start gap-2.5">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <div>
                      <span className="font-semibold">
                        {t.cart.noImmediatePaymentTitle}
                      </span>{" "}
                      {t.cart.noImmediatePaymentDesc}
                    </div>
                  </div>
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

                  <div className="grid gap-4 sm:grid-cols-2">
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
                      onChange={(e) => setCountry(e.target.value as DeliveryCountryCode)}
                      className="flex h-11 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {DELIVERY_COUNTRIES.map((item) => (
                        <option key={item.code} value={item.code}>
                          {item.labels[language]}
                        </option>
                      ))}
                    </select>
                  </FormField>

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

                  <div className="grid gap-4 sm:grid-cols-2">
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
                </form>
              </Card>
            </div>
          </div>
        )}
      </div>
    </SiteLayout>
  );
}

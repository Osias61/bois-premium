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
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormField, Input, Textarea } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/StateFeedback";
import { useCart } from "@/context/CartContext";
import { useCustomerAccount } from "@/context/CustomerAccountContext";
import { useToast } from "@/context/ToastContext";
import { formatPrice } from "@/lib/utils";
import { createCustomerOrder } from "@/services/shopService";
import type { OrderCustomerDetails } from "@/types";

type FieldErrors = Partial<Record<keyof OrderCustomerDetails, string>>;

function validateForm(values: OrderCustomerDetails): FieldErrors {
  const errors: FieldErrors = {};

  if (values.customerName.trim().length < 2) {
    errors.customerName = "Veuillez indiquer votre nom complet.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.customerEmail.trim())) {
    errors.customerEmail = "Veuillez saisir une adresse email valide.";
  }
  if (values.customerPhone.trim().replace(/\s+/g, "").length < 8) {
    errors.customerPhone = "Veuillez indiquer un numéro de téléphone joignable pour la livraison.";
  }
  if (values.deliveryAddress.trim().length < 5) {
    errors.deliveryAddress = "Veuillez saisir votre adresse complète (numéro et rue).";
  }
  if (!/^\d{4,6}$/.test(values.deliveryPostalCode.trim())) {
    errors.deliveryPostalCode = "Veuillez saisir un code postal valide (ex. 69001).";
  }
  if (values.deliveryCity.trim().length < 2) {
    errors.deliveryCity = "Veuillez indiquer votre ville.";
  }

  return errors;
}

export function CartPage() {
  const { items, totalCents, updateQuantity, removeItem, clearCart } = useCart();
  const { account, isConnected, attachOrderToAccount } = useCustomerAccount();
  const { showToast } = useToast();
  const navigate = useNavigate();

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

    const errors = validateForm(formValues);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await createCustomerOrder(formValues, items);
      if (isConnected) {
        attachOrderToAccount(
          result.orderNumber,
          formValues.customerEmail.trim(),
          formValues.customerName.trim(),
        );
      }
      clearCart();
      showToast("Votre commande a bien été enregistrée !");
      navigate("/commande-confirmee", {
        state: {
          orderNumber: result.orderNumber,
          totalCents: result.totalCents,
          customerName: formValues.customerName.trim(),
          customerEmail: formValues.customerEmail.trim(),
          deliveryAddress: `${formValues.deliveryAddress.trim()}, ${formValues.deliveryPostalCode.trim()} ${formValues.deliveryCity.trim()}`,
        },
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Nous n’avons pas pu enregistrer votre commande. Vérifiez votre connexion puis réessayez.";
      setSubmitError(msg);
      showToast(msg, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Continuer mes achats
            </Link>
            <h1 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">
              Votre panier &amp; coordonnées de livraison
            </h1>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              icon={<ShoppingBag className="h-6 w-6" aria-hidden="true" />}
              title="Votre panier est vide"
              description="Ajoutez une palette de bois de chauffage depuis notre catalogue pour passer commande."
              action={
                <Link
                  to="/"
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground"
                >
                  Découvrir le catalogue
                </Link>
              }
            />
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Liste des articles */}
            <div className="space-y-4 lg:col-span-6">
              <h2 className="text-lg font-semibold text-foreground">
                Articles sélectionnés ({items.reduce((s, i) => s + i.quantity, 0)})
              </h2>

              <div className="space-y-3">
                {items.map(({ product, quantity }) => (
                  <Card key={product.id} className="p-4">
                    <div className="flex gap-4">
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="h-20 w-20 shrink-0 rounded-lg object-cover bg-muted"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/produit/${product.slug}`}
                            className="font-semibold text-foreground hover:text-primary"
                          >
                            {product.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(product.id)}
                            aria-label={`Retirer ${product.name} du panier`}
                            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>

                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {product.logLength} {product.volume ? `• ${product.volume}` : ""}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                          <div className="inline-flex items-center rounded-lg border border-border bg-background">
                            <button
                              type="button"
                              aria-label={`Diminuer la quantité de ${product.name}`}
                              onClick={() => updateQuantity(product.id, quantity - 1)}
                              className="flex h-9 w-9 items-center justify-center hover:bg-muted"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span className="min-w-8 text-center text-sm font-semibold">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Augmenter la quantité de ${product.name}`}
                              onClick={() => updateQuantity(product.id, quantity + 1)}
                              disabled={quantity >= (product.stock || 99)}
                              className="flex h-9 w-9 items-center justify-center hover:bg-muted disabled:opacity-40"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <div className="text-right">
                            <p className="text-base font-bold text-foreground">
                              {formatPrice(product.priceCents * quantity)}
                            </p>
                            {quantity > 1 && (
                              <p className="text-xs text-muted-foreground">
                                {formatPrice(product.priceCents)} / unité
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              {/* Récapitulatif montants */}
              <Card className="bg-secondary/40 p-5">
                <div className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Sous-total produits</span>
                    <span className="font-medium text-foreground">
                      {formatPrice(totalCents)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <Truck className="h-4 w-4 text-primary" aria-hidden="true" />
                      Livraison sur palette filmée
                    </span>
                    <span className="font-semibold text-primary">Offerte (0,00 €)</span>
                  </div>
                  <div className="border-t border-border pt-3 flex items-center justify-between text-base font-bold text-foreground">
                    <span>Total TTC</span>
                    <span className="text-xl">{formatPrice(totalCents)}</span>
                  </div>
                </div>
              </Card>
            </div>

            {/* Formulaire coordonnées de livraison */}
            <div className="lg:col-span-6">
              <Card className="p-6">
                <h2 className="text-lg font-semibold text-foreground">
                  Coordonnées de livraison
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Renseignez vos informations pour finaliser la demande de commande.
                </p>

                <div className="mt-4 rounded-xl border border-primary/25 bg-primary/5 p-3.5 text-xs leading-relaxed text-foreground">
                  <div className="flex items-start gap-2.5">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <div>
                      <span className="font-semibold">
                        Pas de paiement immédiat en ligne :
                      </span>{" "}
                      après validation, vous recevez le récapitulatif par email, puis notre équipe
                      vous envoie votre lien de paiement sécurisé Stripe.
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
                    label="Nom et prénom"
                    required
                    error={fieldErrors.customerName}
                  >
                    <Input
                      id="customerName"
                      name="customerName"
                      autoComplete="name"
                      value={formValues.customerName}
                      onChange={(e) => handleFieldChange("customerName", e.target.value)}
                      placeholder="Ex. Jean Dupont"
                    />
                  </FormField>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                      id="customerEmail"
                      label="Adresse email"
                      required
                      hint="Pour le récapitulatif et le lien Stripe"
                      error={fieldErrors.customerEmail}
                    >
                      <Input
                        id="customerEmail"
                        name="customerEmail"
                        type="email"
                        autoComplete="email"
                        value={formValues.customerEmail}
                        onChange={(e) => handleFieldChange("customerEmail", e.target.value)}
                        placeholder="jean.dupont@email.fr"
                      />
                    </FormField>

                    <FormField
                      id="customerPhone"
                      label="Téléphone"
                      required
                      hint="Pour convenir du créneau de livraison"
                      error={fieldErrors.customerPhone}
                    >
                      <Input
                        id="customerPhone"
                        name="customerPhone"
                        type="tel"
                        autoComplete="tel"
                        value={formValues.customerPhone}
                        onChange={(e) => handleFieldChange("customerPhone", e.target.value)}
                        placeholder="06 12 34 56 78"
                      />
                    </FormField>
                  </div>

                  <FormField
                    id="deliveryAddress"
                    label="Adresse de livraison"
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
                      label="Code postal"
                      required
                      error={fieldErrors.deliveryPostalCode}
                    >
                      <Input
                        id="deliveryPostalCode"
                        name="deliveryPostalCode"
                        autoComplete="postal-code"
                        value={formValues.deliveryPostalCode}
                        onChange={(e) =>
                          handleFieldChange("deliveryPostalCode", e.target.value)
                        }
                        placeholder="69001"
                      />
                    </FormField>

                    <FormField
                      id="deliveryCity"
                      label="Ville"
                      required
                      error={fieldErrors.deliveryCity}
                    >
                      <Input
                        id="deliveryCity"
                        name="deliveryCity"
                        autoComplete="address-level2"
                        value={formValues.deliveryCity}
                        onChange={(e) => handleFieldChange("deliveryCity", e.target.value)}
                        placeholder="Lyon"
                      />
                    </FormField>
                  </div>

                  <FormField
                    id="deliveryNotes"
                    label="Instructions d'accès pour le livreur (facultatif)"
                    hint="Ex. largeur du portail, chemin en gravier, code d'entrée..."
                  >
                    <Textarea
                      id="deliveryNotes"
                      name="deliveryNotes"
                      value={formValues.deliveryNotes}
                      onChange={(e) => handleFieldChange("deliveryNotes", e.target.value)}
                      placeholder="Précisez toute information utile pour déposer la palette..."
                    />
                  </FormField>

                  <Button
                    type="submit"
                    size="lg"
                    isLoading={isSubmitting}
                    className="w-full"
                  >
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                    Valider ma commande ({formatPrice(totalCents)})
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

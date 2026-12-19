import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Textarea } from "@/components/ui/Input";
import { resolveProductImageUrl, slugify } from "@/lib/utils";
import type { CompressedWoodRange, Product, ProductInput } from "@/types";

interface ProductFormModalProps {
  product: Product | null;
  onClose: () => void;
  onSave: (input: ProductInput, id?: string) => Promise<void>;
}

export function ProductFormModal({
  product,
  onClose,
  onSave,
}: ProductFormModalProps) {
  const [category, setCategory] = useState(product?.category ?? "Bois de chauffage");
  const isCompressed = category.toLowerCase().includes("compress");
  const [rangeType, setRangeType] = useState<CompressedWoodRange>(
    product?.rangeType ?? "day_premium",
  );
  const [sectionDimension, setSectionDimension] = useState(
    product?.sectionDimension ?? "Diamètre 8,5 cm",
  );
  const [burnDuration, setBurnDuration] = useState(
    product?.burnDuration ?? "1h30 à 2h30",
  );
  const [pci, setPci] = useState(product?.pci ?? "PCI > 4,9 kWh/kg");
  const [name, setName] = useState(product?.name ?? "");
  const [priceEuros, setPriceEuros] = useState(
    product ? String(product.priceCents / 100) : "",
  );
  const [compareEuros, setCompareEuros] = useState(
    product?.compareAtPriceCents ? String(product.compareAtPriceCents / 100) : "",
  );
  const [essence, setEssence] = useState(
    product?.essence ?? "100% feuillus durs : chêne – charme – hêtre – frêne",
  );
  const [logLength, setLogLength] = useState(product?.logLength ?? "33 cm");
  const [volume, setVolume] = useState(product?.volume ?? "2 stères");
  const [moistureLevel, setMoistureLevel] = useState(product?.moistureLevel ?? "≤ 20%");
  const [conditioning, setConditioning] = useState(
    product?.conditioning ?? "Palette filmée",
  );
  const [stock, setStock] = useState(product ? String(product.stock) : "20");
  const [imageUrl, setImageUrl] = useState(
    product?.imageUrl ?? "/products/melange-de-bois-durs-33cm-palette-de-29-steres-1.avif",
  );
  const [shortSummary, setShortSummary] = useState(product?.shortSummary ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [isActive, setIsActive] = useState(product?.isActive ?? true);

  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedPrice = Number.parseFloat(priceEuros.replace(",", "."));
    const parsedCompare = compareEuros
      ? Number.parseFloat(compareEuros.replace(",", "."))
      : null;
    const parsedStock = Number.parseInt(stock, 10);

    if (name.trim().length < 3) {
      setError("Veuillez saisir un nom de produit.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError("Veuillez saisir un prix de vente valide.");
      return;
    }

    const priceCents = Math.round(parsedPrice * 100);
    const compareAtPriceCents =
      parsedCompare !== null && Number.isFinite(parsedCompare) && parsedCompare > 0
        ? Math.round(parsedCompare * 100)
        : null;
    const discountPercent =
      compareAtPriceCents && compareAtPriceCents > priceCents
        ? Math.round(((compareAtPriceCents - priceCents) / compareAtPriceCents) * 100)
        : null;

    const slug = product?.slug ?? slugify(name);

    const payload: ProductInput = {
      name: name.trim(),
      slug,
      category,
      productSource: isCompressed ? "compressed" : "firewood",
      rangeType: isCompressed ? rangeType : null,
      priceCents,
      compareAtPriceCents,
      discountPercent,
      rating: product?.rating ?? 4.8,
      reviewsCount: product?.reviewsCount ?? 0,
      availability:
        Number.isFinite(parsedStock) && parsedStock > 0
          ? "En stock — expédition rapide"
          : "Rupture temporaire",
      essence: essence.trim() || "Feuillus durs",
      logLength: logLength.trim() || "33 cm",
      volume: volume.trim(),
      weightApprox: product?.weightApprox ?? null,
      drying: product?.drying ?? "Séchage contrôlé",
      moistureLevel: moistureLevel.trim() || null,
      pci: pci.trim() || "≥ 3,9 kWh.kg-1",
      ashRate: product?.ashRate ?? "≤ 1,5%",
      quality: product?.quality ?? "Groupe H1 G1",
      logType: product?.logType ?? "Bûche fendue",
      origin: product?.origin ?? "100% bois français",
      conditioning: conditioning.trim() || null,
      usageTiming: product?.usageTiming ?? "Immédiate",
      ignitionBehavior: product?.ignitionBehavior ?? "Allumage rapide et chaleur immédiate",
      combustionPerformance: product?.combustionPerformance ?? null,
      sectionDimension: isCompressed ? sectionDimension.trim() || "Diamètre 8,5 cm" : null,
      burnDuration: isCompressed ? burnDuration.trim() || "1h30 à 2h30" : null,
      storageAdvice: product?.storageAdvice ?? null,
      composition: product?.composition ?? null,
      additives: product?.additives ?? null,
      palletDimensions: product?.palletDimensions ?? null,
      palletCapacity: isCompressed ? volume.trim() || product?.palletCapacity || "80 colis" : null,
      packageWeight: product?.packageWeight ?? null,
      packageDimensions: product?.packageDimensions ?? null,
      packageCapacity: product?.packageCapacity ?? null,
      packageWrapping: product?.packageWrapping ?? null,
      galleryImages: product?.galleryImages,
      shortSummary: shortSummary.trim() || `${name.trim()} — prêt à brûler.`,
      description: description.trim() || shortSummary.trim() || name.trim(),
      imageUrl: resolveProductImageUrl(imageUrl, slug),
      stock: Number.isFinite(parsedStock) ? Math.max(0, parsedStock) : 20,
      isActive,
    };

    setIsSaving(true);
    try {
      await onSave(payload, product?.id);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Impossible d'enregistrer ce produit.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-xl">
        <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
          <h2 id="product-modal-title" className="text-xl font-bold text-foreground">
            {product ? "Modifier le produit" : "Ajouter un nouveau produit"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-destructive/40 bg-red-50 p-3 text-sm font-medium text-destructive"
            >
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="prod-category" label="Catégorie" required>
              <select
                id="prod-category"
                value={category}
                disabled={Boolean(product)}
                onChange={(e) => setCategory(e.target.value)}
                className="flex h-11 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="Bois de chauffage">Bois de chauffage</option>
                <option value="Bois compressé">Bois compressé</option>
              </select>
            </FormField>

            {isCompressed ? (
              <FormField id="prod-range" label="Gamme bois compressé">
                <select
                  id="prod-range"
                  value={rangeType}
                  onChange={(e) => setRangeType(e.target.value as CompressedWoodRange)}
                  className="flex h-11 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="day_premium">Bûches de jour premium</option>
                  <option value="day_comfort">Bûches Confort pas cher</option>
                  <option value="oak_briquette">Briquette 100 % Chêne</option>
                  <option value="night_long_burn">Bûches de nuit longue durée</option>
                </select>
              </FormField>
            ) : null}
          </div>

          <FormField id="prod-name" label="Nom du produit" required>
            <Input
              id="prod-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex. Bois de chauffage 33cm – Palette 2 stères – 100% Hêtre"
            />
          </FormField>

          {isCompressed && (
            <div className="grid gap-4 sm:grid-cols-3">
              <FormField id="prod-section" label="Section / Diamètre">
                <Input
                  id="prod-section"
                  value={sectionDimension}
                  onChange={(e) => setSectionDimension(e.target.value)}
                />
              </FormField>
              <FormField id="prod-burn" label="Temps de combustion">
                <Input
                  id="prod-burn"
                  value={burnDuration}
                  onChange={(e) => setBurnDuration(e.target.value)}
                />
              </FormField>
              <FormField id="prod-pci" label="Pouvoir calorifique (PCI)">
                <Input
                  id="prod-pci"
                  value={pci}
                  onChange={(e) => setPci(e.target.value)}
                />
              </FormField>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <FormField id="prod-price" label="Prix de vente (CHF)" required>
              <Input
                id="prod-price"
                type="number"
                step="0.01"
                min="0"
                value={priceEuros}
                onChange={(e) => setPriceEuros(e.target.value)}
                placeholder="107"
              />
            </FormField>
            <FormField id="prod-compare" label="Prix barré (CHF)">
              <Input
                id="prod-compare"
                type="number"
                step="0.01"
                min="0"
                value={compareEuros}
                onChange={(e) => setCompareEuros(e.target.value)}
                placeholder="148"
              />
            </FormField>
            <FormField id="prod-stock" label="Stock (palettes)" required>
              <Input
                id="prod-stock"
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <FormField id="prod-length" label="Longueur des bûches">
              <Input
                id="prod-length"
                value={logLength}
                onChange={(e) => setLogLength(e.target.value)}
                placeholder="33 cm"
              />
            </FormField>
            <FormField id="prod-volume" label="Volume / Stères">
              <Input
                id="prod-volume"
                value={volume}
                onChange={(e) => setVolume(e.target.value)}
                placeholder="2,9 stères"
              />
            </FormField>
            <FormField id="prod-moisture" label="Taux d'humidité">
              <Input
                id="prod-moisture"
                value={moistureLevel}
                onChange={(e) => setMoistureLevel(e.target.value)}
                placeholder="≤ 20%"
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="prod-essence" label="Essence / Type de bois">
              <Input
                id="prod-essence"
                value={essence}
                onChange={(e) => setEssence(e.target.value)}
              />
            </FormField>
            <FormField id="prod-conditioning" label="Conditionnement">
              <Input
                id="prod-conditioning"
                value={conditioning}
                onChange={(e) => setConditioning(e.target.value)}
              />
            </FormField>
          </div>

          <FormField
            id="prod-image"
            label="Image du produit (chemin local ou URL)"
            hint="Ex. /products/bois-de-chauffage-30cm-palette-3-steres-100-hetre-1.avif"
          >
            <Input
              id="prod-image"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
          </FormField>

          <FormField id="prod-summary" label="Résumé court">
            <Textarea
              id="prod-summary"
              value={shortSummary}
              onChange={(e) => setShortSummary(e.target.value)}
              placeholder="Court descriptif affiché sur la carte catalogue..."
            />
          </FormField>

          <FormField id="prod-desc" label="Description complète">
            <Textarea
              id="prod-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Détails sur le séchage, les essences et la livraison..."
            />
          </FormField>

          <label className="flex items-center gap-2.5 text-sm font-medium text-foreground">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 rounded border-input accent-primary"
            />
            Produit visible sur la boutique publique
          </label>

          <div className="flex justify-end gap-3 border-t border-border pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" isLoading={isSaving}>
              {product ? "Enregistrer les modifications" : "Créer le produit"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

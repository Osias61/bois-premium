import { INITIAL_COMPRESSED_PRODUCTS } from "@/data/initialCompressedProducts";
import { INITIAL_CATALOG_PRODUCTS } from "@/data/initialProducts";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import {
  calculateCustomPackQuote,
  formatPackUnitLabel,
  getEffectiveMinPriceCents,
} from "@/lib/compressedPricing";
import { resolveProductImageUrl } from "@/lib/utils";
import type {
  BankPaymentDetails,
  CartItem,
  CompressedWoodRange,
  ContactIconType,
  ContactInfoInput,
  ContactInfoItem,
  EmailLog,
  Order,
  OrderCustomerDetails,
  OrderItem,
  OrderLanguage,
  OrderStatus,
  PackagingOption,
  Product,
  ProductInput,
  ProductSource,
  TrackedOrder,
} from "@/types";

const LOCAL_PRODUCTS_KEY = "bois_premium_products_v1";
const LOCAL_COMPRESSED_KEY = "bois_premium_compressed_products_v3";
const LOCAL_ORDERS_KEY = "bois_premium_orders_v1";
const LOCAL_EMAILS_KEY = "bois_premium_emails_v1";
const LOCAL_CONTACT_KEY = "bois_premium_contact_info_v1";
const MERCHANT_EMAIL = "contact@bois-premium.com";

let compressedTableMissing = false;

export function isCompressedTableMissingOnSupabase(): boolean {
  return compressedTableMissing;
}

function isMissingRelationError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  const msg = (error.message ?? "").toLowerCase();
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    msg.includes("compressed_wood_products") ||
    msg.includes("does not exist") ||
    msg.includes("could not find the table")
  );
}

interface DbProductRow {
  id: string;
  name: string;
  slug: string;
  category: string;
  price_cents: number;
  compare_at_price_cents: number | null;
  discount_percent: number | null;
  rating: number | null;
  reviews_count: number | null;
  availability: string;
  essence: string;
  log_length: string;
  volume: string;
  weight_approx: string | null;
  drying: string | null;
  moisture_level: string | null;
  pci: string | null;
  ash_rate: string | null;
  quality: string | null;
  log_type: string | null;
  origin: string | null;
  conditioning: string | null;
  usage_timing: string | null;
  ignition_behavior: string | null;
  combustion_performance: string | null;
  short_summary: string;
  description: string;
  image_url: string;
  stock: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface DbCompressedProductRow {
  id: string;
  name: string;
  slug: string;
  category: string;
  range_type: CompressedWoodRange;
  price_cents: number;
  compare_at_price_cents: number | null;
  discount_percent: number | null;
  rating: number | null;
  reviews_count: number | null;
  availability: string;
  essence: string;
  log_length: string;
  section_dimension: string;
  moisture_level: string;
  storage_advice: string | null;
  composition: string;
  additives: string;
  ash_rate: string;
  burn_duration: string;
  pci: string;
  pallet_dimensions: string;
  pallet_capacity: string;
  package_weight: string | null;
  package_dimensions: string | null;
  package_capacity: string | null;
  package_wrapping: string | null;
  conditioning: string;
  origin: string;
  short_summary: string;
  description: string;
  image_url: string;
  gallery_images: string[] | null;
  packaging_options?: PackagingOption[] | null;
  stock: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

function resolveVariedFirewoodRating(
  slug: string,
  rating: number | null,
  reviewsCount: number | null,
): { rating: number | null; reviewsCount: number | null } {
  if (reviewsCount !== 3288) {
    return { rating, reviewsCount };
  }
  const seed = INITIAL_CATALOG_PRODUCTS.find((p) => p.slug === slug);
  if (!seed) {
    return { rating: 4.8, reviewsCount: 147 };
  }
  return { rating: seed.rating, reviewsCount: seed.reviewsCount };
}

function mapDbProduct(row: DbProductRow): Product {
  const varied = resolveVariedFirewoodRating(
    row.slug,
    row.rating !== null ? Number(row.rating) : null,
    row.reviews_count,
  );
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    category: row.category || "Bois de chauffage",
    productSource: "firewood",
    priceCents: row.price_cents,
    compareAtPriceCents: row.compare_at_price_cents,
    discountPercent: row.discount_percent,
    rating: varied.rating,
    reviewsCount: varied.reviewsCount,
    availability: row.availability,
    essence: row.essence,
    logLength: row.log_length,
    volume: row.volume,
    weightApprox: row.weight_approx,
    drying: row.drying,
    moistureLevel: row.moisture_level,
    pci: row.pci,
    ashRate: row.ash_rate,
    quality: row.quality,
    logType: row.log_type,
    origin: row.origin,
    conditioning: row.conditioning,
    usageTiming: row.usage_timing,
    ignitionBehavior: row.ignition_behavior,
    combustionPerformance: row.combustion_performance,
    shortSummary: row.short_summary,
    description: row.description,
    imageUrl: resolveProductImageUrl(row.image_url, row.slug),
    stock: row.stock,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapDbCompressedProduct(row: DbCompressedProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    category: row.category || "Bois compressé",
    productSource: "compressed",
    rangeType: row.range_type,
    priceCents: row.price_cents,
    compareAtPriceCents: row.compare_at_price_cents,
    discountPercent: row.discount_percent,
    rating: row.rating !== null ? Number(row.rating) : null,
    reviewsCount: row.reviews_count,
    availability: row.availability,
    essence: row.essence,
    logLength: row.log_length,
    volume: row.pallet_capacity,
    weightApprox: row.package_weight,
    drying: "Compression à chaud haute densité",
    moistureLevel: row.moisture_level,
    pci: row.pci,
    ashRate: row.ash_rate,
    quality: row.range_type,
    logType: row.section_dimension,
    origin: row.origin,
    conditioning: row.conditioning,
    usageTiming: "Immédiate",
    ignitionBehavior: null,
    combustionPerformance: row.burn_duration,
    sectionDimension: row.section_dimension,
    storageAdvice: row.storage_advice,
    composition: row.composition,
    additives: row.additives,
    burnDuration: row.burn_duration,
    palletDimensions: row.pallet_dimensions,
    palletCapacity: row.pallet_capacity,
    packageWeight: row.package_weight,
    packageDimensions: row.package_dimensions,
    packageCapacity: row.package_capacity,
    packageWrapping: row.package_wrapping,
    galleryImages: Array.isArray(row.gallery_images)
      ? row.gallery_images
      : [row.image_url],
    packagingOptions: Array.isArray(row.packaging_options)
      ? row.packaging_options
      : [],
    shortSummary: row.short_summary,
    description: row.description,
    imageUrl: resolveProductImageUrl(row.image_url, row.slug),
    stock: row.stock,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toDbProductPayload(input: ProductInput) {
  return {
    name: input.name,
    slug: input.slug,
    category: input.category,
    price_cents: input.priceCents,
    compare_at_price_cents: input.compareAtPriceCents,
    discount_percent: input.discountPercent,
    rating: input.rating,
    reviews_count: input.reviewsCount ?? 0,
    availability: input.availability,
    essence: input.essence,
    log_length: input.logLength,
    volume: input.volume,
    weight_approx: input.weightApprox,
    drying: input.drying,
    moisture_level: input.moistureLevel,
    pci: input.pci,
    ash_rate: input.ashRate,
    quality: input.quality,
    log_type: input.logType,
    origin: input.origin,
    conditioning: input.conditioning,
    usage_timing: input.usageTiming,
    ignition_behavior: input.ignitionBehavior,
    combustion_performance: input.combustionPerformance,
    short_summary: input.shortSummary,
    description: input.description,
    image_url: input.imageUrl,
    stock: input.stock,
    is_active: input.isActive,
  };
}

function toDbCompressedProductPayload(input: ProductInput) {
  return {
    name: input.name,
    slug: input.slug,
    category: "Bois compressé",
    range_type: input.rangeType ?? "day_premium",
    price_cents: input.priceCents,
    compare_at_price_cents: input.compareAtPriceCents,
    discount_percent: input.discountPercent,
    rating: input.rating,
    reviews_count: input.reviewsCount ?? 0,
    availability: input.availability,
    essence: input.essence,
    log_length: input.logLength,
    section_dimension: input.sectionDimension ?? input.logType ?? "Diamètre 8,5 cm",
    moisture_level: input.moistureLevel ?? "< 8 %",
    storage_advice: input.storageAdvice ?? "Au sec, dans un local fermé",
    composition: input.composition ?? "Sciure et copeaux non traités",
    additives: input.additives ?? "Zéro additif, 100 % naturel",
    ash_rate: input.ashRate ?? "< 1,5 %",
    burn_duration: input.burnDuration ?? input.combustionPerformance ?? "1h30 à 2h30",
    pci: input.pci ?? "PCI > 4,8 kWh/kg",
    pallet_dimensions: input.palletDimensions ?? "80 cm x 120 cm x 160 cm",
    pallet_capacity: input.palletCapacity ?? (input.volume || "80 colis"),
    package_weight: input.packageWeight ?? input.weightApprox ?? null,
    package_dimensions: input.packageDimensions ?? null,
    package_capacity: input.packageCapacity ?? null,
    package_wrapping: input.packageWrapping ?? null,
    conditioning: input.conditioning ?? "Palette filmée",
    origin: input.origin ?? "France, forêts gérées durablement",
    short_summary: input.shortSummary,
    description: input.description,
    image_url: input.imageUrl,
    gallery_images:
      input.galleryImages && input.galleryImages.length > 0
        ? input.galleryImages
        : [input.imageUrl],
    stock: input.stock,
    is_active: input.isActive,
  };
}

function getLocalProducts(): Product[] {
  const raw = localStorage.getItem(LOCAL_PRODUCTS_KEY);
  if (!raw) {
    localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(INITIAL_CATALOG_PRODUCTS));
    return INITIAL_CATALOG_PRODUCTS.map((p) => ({ ...p, productSource: "firewood" }));
  }
  try {
    const parsed = JSON.parse(raw) as Product[];
    return Array.isArray(parsed)
      ? parsed.map((p) => ({
          ...p,
          imageUrl: resolveProductImageUrl(p.imageUrl, p.slug),
          productSource: "firewood",
        }))
      : INITIAL_CATALOG_PRODUCTS;
  } catch {
    return INITIAL_CATALOG_PRODUCTS;
  }
}

function saveLocalProducts(products: Product[]): void {
  localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(products));
}

function getLocalCompressedProducts(): Product[] {
  const raw = localStorage.getItem(LOCAL_COMPRESSED_KEY);
  if (!raw) {
    localStorage.setItem(
      LOCAL_COMPRESSED_KEY,
      JSON.stringify(INITIAL_COMPRESSED_PRODUCTS),
    );
    return INITIAL_COMPRESSED_PRODUCTS;
  }
  try {
    const parsed = JSON.parse(raw) as Product[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed.map((p) => ({ ...p, productSource: "compressed" }))
      : INITIAL_COMPRESSED_PRODUCTS;
  } catch {
    return INITIAL_COMPRESSED_PRODUCTS;
  }
}

function saveLocalCompressedProducts(products: Product[]): void {
  localStorage.setItem(LOCAL_COMPRESSED_KEY, JSON.stringify(products));
}

function getLocalOrders(): Order[] {
  const raw = localStorage.getItem(LOCAL_ORDERS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as Order[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalOrders(orders: Order[]): void {
  localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(orders));
}

function getLocalEmailLogs(): EmailLog[] {
  const raw = localStorage.getItem(LOCAL_EMAILS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as EmailLog[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalEmailLogs(logs: EmailLog[]): void {
  localStorage.setItem(LOCAL_EMAILS_KEY, JSON.stringify(logs));
}

const CATALOG_CACHE_TTL_MS = 60_000;
let firewoodCache: { data: Product[]; fetchedAt: number } | null = null;
let compressedCache: { data: Product[]; fetchedAt: number } | null = null;
let firewoodInflight: Promise<Product[]> | null = null;
let compressedInflight: Promise<Product[]> | null = null;

export function invalidateCatalogCache(): void {
  firewoodCache = null;
  compressedCache = null;
}

export async function fetchPublicFirewoodProducts(): Promise<Product[]> {
  if (firewoodCache && Date.now() - firewoodCache.fetchedAt < CATALOG_CACHE_TTL_MS) {
    return firewoodCache.data;
  }
  if (firewoodInflight) {
    return firewoodInflight;
  }

  firewoodInflight = (async () => {
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .eq("is_active", true)
          .order("price_cents", { ascending: true });

        if (error) {
          throw new Error("Impossible de charger le catalogue bois de chauffage.");
        }
        const mapped = (data as DbProductRow[]).map(mapDbProduct);
        firewoodCache = { data: mapped, fetchedAt: Date.now() };
        return mapped;
      }

      const local = getLocalProducts()
        .filter((p) => p.isActive)
        .sort((a, b) => a.priceCents - b.priceCents);
      firewoodCache = { data: local, fetchedAt: Date.now() };
      return local;
    } finally {
      firewoodInflight = null;
    }
  })();

  return firewoodInflight;
}

export async function fetchPublicCompressedProducts(): Promise<Product[]> {
  if (compressedCache && Date.now() - compressedCache.fetchedAt < CATALOG_CACHE_TTL_MS) {
    return compressedCache.data;
  }
  if (compressedInflight) {
    return compressedInflight;
  }

  compressedInflight = (async () => {
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase
          .from("compressed_wood_products")
          .select("*")
          .eq("is_active", true)
          .order("price_cents", { ascending: true });

        if (error) {
          if (isMissingRelationError(error)) {
            compressedTableMissing = true;
            const local = getLocalCompressedProducts()
              .filter((p) => p.isActive)
              .sort((a, b) => getEffectiveMinPriceCents(a) - getEffectiveMinPriceCents(b));
            compressedCache = { data: local, fetchedAt: Date.now() };
            return local;
          }
          throw new Error("Impossible de charger le catalogue bois compressé.");
        }
        compressedTableMissing = false;
        const mapped = (data as DbCompressedProductRow[])
          .map(mapDbCompressedProduct)
          .sort((a, b) => getEffectiveMinPriceCents(a) - getEffectiveMinPriceCents(b));
        compressedCache = { data: mapped, fetchedAt: Date.now() };
        return mapped;
      }

      const local = getLocalCompressedProducts()
        .filter((p) => p.isActive)
        .sort((a, b) => getEffectiveMinPriceCents(a) - getEffectiveMinPriceCents(b));
      compressedCache = { data: local, fetchedAt: Date.now() };
      return local;
    } finally {
      compressedInflight = null;
    }
  })();

  return compressedInflight;
}

export async function fetchPublicProducts(): Promise<Product[]> {
  const [firewood, compressed] = await Promise.all([
    fetchPublicFirewoodProducts(),
    fetchPublicCompressedProducts(),
  ]);
  return [...firewood, ...compressed];
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  const cachedMatch =
    firewoodCache?.data.find((p) => p.slug === slug) ??
    compressedCache?.data.find((p) => p.slug === slug);
  if (
    cachedMatch &&
    ((firewoodCache && Date.now() - firewoodCache.fetchedAt < CATALOG_CACHE_TTL_MS) ||
      (compressedCache && Date.now() - compressedCache.fetchedAt < CATALOG_CACHE_TTL_MS))
  ) {
    return cachedMatch;
  }

  if (isSupabaseConfigured && supabase) {
    const [firewoodRes, compressedRes] = await Promise.all([
      supabase
        .from("products")
        .select("*")
        .eq("slug", slug)
        .eq("is_active", true)
        .maybeSingle(),
      supabase
        .from("compressed_wood_products")
        .select("*")
        .eq("slug", slug)
        .eq("is_active", true)
        .maybeSingle(),
    ]);

    if (firewoodRes.error) {
      throw new Error("Impossible de charger la fiche produit.");
    }
    if (firewoodRes.data) {
      return mapDbProduct(firewoodRes.data as DbProductRow);
    }

    if (compressedRes.error) {
      if (isMissingRelationError(compressedRes.error)) {
        compressedTableMissing = true;
        return (
          getLocalCompressedProducts().find((p) => p.slug === slug && p.isActive) ?? null
        );
      }
      throw new Error("Impossible de charger la fiche produit.");
    }
    compressedTableMissing = false;
    return compressedRes.data
      ? mapDbCompressedProduct(compressedRes.data as DbCompressedProductRow)
      : null;
  }

  return (
    getLocalProducts().find((p) => p.slug === slug && p.isActive) ??
    getLocalCompressedProducts().find((p) => p.slug === slug && p.isActive) ??
    null
  );
}

export async function fetchAllProductsAdmin(): Promise<Product[]> {
  if (isSupabaseConfigured && supabase) {
    const [firewoodRes, compressedRes] = await Promise.all([
      supabase.from("products").select("*").order("created_at", { ascending: false }),
      supabase
        .from("compressed_wood_products")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

    if (firewoodRes.error) {
      throw new Error("Impossible de charger les produits administrateur.");
    }

    const firewoodList = (firewoodRes.data as DbProductRow[]).map(mapDbProduct);

    if (compressedRes.error) {
      if (isMissingRelationError(compressedRes.error)) {
        compressedTableMissing = true;
        return [...firewoodList, ...getLocalCompressedProducts()];
      }
      throw new Error("Impossible de charger les produits bois compressé.");
    }

    compressedTableMissing = false;
    const compressedList = (compressedRes.data as DbCompressedProductRow[]).map(
      mapDbCompressedProduct,
    );
    return [...firewoodList, ...compressedList];
  }

  return [...getLocalProducts(), ...getLocalCompressedProducts()];
}

function isCompressedInput(input: ProductInput): boolean {
  return (
    input.productSource === "compressed" ||
    input.category.toLowerCase().includes("compress")
  );
}

export async function saveProductAdmin(input: ProductInput, id?: string): Promise<Product> {
  invalidateCatalogCache();
  const compressed = isCompressedInput(input);

  if (isSupabaseConfigured && supabase) {
    if (compressed) {
      const payload = toDbCompressedProductPayload(input);
      const query = id
        ? supabase
            .from("compressed_wood_products")
            .update(payload)
            .eq("id", id)
            .select("*")
            .single()
        : supabase
            .from("compressed_wood_products")
            .insert(payload)
            .select("*")
            .single();

      const { data, error } = await query;
      if (error) {
        if (isMissingRelationError(error)) {
          compressedTableMissing = true;
          throw new Error(
            "La table Supabase 'compressed_wood_products' n'est pas encore créée. Exécutez supabase/migrations/003_compressed_wood_products.sql dans Supabase SQL Editor.",
          );
        }
        throw new Error(error.message || "Erreur lors de l'enregistrement.");
      }
      return mapDbCompressedProduct(data as DbCompressedProductRow);
    }

    const payload = toDbProductPayload(input);
    const query = id
      ? supabase.from("products").update(payload).eq("id", id).select("*").single()
      : supabase.from("products").insert(payload).select("*").single();

    const { data, error } = await query;
    if (error) {
      throw new Error(error.message || "Erreur lors de l'enregistrement du produit.");
    }
    return mapDbProduct(data as DbProductRow);
  }

  const now = new Date().toISOString();
  if (compressed) {
    const products = getLocalCompressedProducts();
    if (id) {
      const updated = products.map((p) =>
        p.id === id
          ? {
              ...input,
              id,
              productSource: "compressed" as const,
              createdAt: p.createdAt,
              updatedAt: now,
            }
          : p,
      );
      saveLocalCompressedProducts(updated);
      return updated.find((p) => p.id === id)!;
    }
    const created: Product = {
      ...input,
      id: crypto.randomUUID(),
      productSource: "compressed",
      createdAt: now,
      updatedAt: now,
    };
    saveLocalCompressedProducts([created, ...products]);
    return created;
  }

  const products = getLocalProducts();
  if (id) {
    const updated = products.map((p) =>
      p.id === id
        ? { ...input, id, productSource: "firewood" as const, createdAt: p.createdAt, updatedAt: now }
        : p,
    );
    saveLocalProducts(updated);
    return updated.find((p) => p.id === id)!;
  }

  const created: Product = {
    ...input,
    id: crypto.randomUUID(),
    productSource: "firewood",
    createdAt: now,
    updatedAt: now,
  };
  saveLocalProducts([created, ...products]);
  return created;
}

export async function bulkUpsertProductsAdmin(inputs: ProductInput[]): Promise<number> {
  if (inputs.length === 0) return 0;

  const firewoodInputs = inputs.filter((i) => !isCompressedInput(i));
  const compressedInputs = inputs.filter((i) => isCompressedInput(i));

  if (isSupabaseConfigured && supabase) {
    if (firewoodInputs.length > 0) {
      const { error } = await supabase
        .from("products")
        .upsert(firewoodInputs.map(toDbProductPayload), { onConflict: "slug" });
      if (error) {
        throw new Error(error.message || "Erreur lors de l'import bois de chauffage.");
      }
    }
    if (compressedInputs.length > 0) {
      const { error } = await supabase
        .from("compressed_wood_products")
        .upsert(compressedInputs.map(toDbCompressedProductPayload), {
          onConflict: "slug",
        });
      if (error) {
        throw new Error(error.message || "Erreur lors de l'import bois compressé.");
      }
    }
    return inputs.length;
  }

  const now = new Date().toISOString();
  if (firewoodInputs.length > 0) {
    const existing = [...getLocalProducts()];
    for (const input of firewoodInputs) {
      const idx = existing.findIndex((p) => p.slug === input.slug);
      if (idx >= 0) {
        existing[idx] = {
          ...input,
          id: existing[idx].id,
          productSource: "firewood",
          createdAt: existing[idx].createdAt,
          updatedAt: now,
        };
      } else {
        existing.unshift({
          ...input,
          id: crypto.randomUUID(),
          productSource: "firewood",
          createdAt: now,
          updatedAt: now,
        });
      }
    }
    saveLocalProducts(existing);
  }

  if (compressedInputs.length > 0) {
    const existing = [...getLocalCompressedProducts()];
    for (const input of compressedInputs) {
      const idx = existing.findIndex((p) => p.slug === input.slug);
      if (idx >= 0) {
        existing[idx] = {
          ...input,
          id: existing[idx].id,
          productSource: "compressed",
          createdAt: existing[idx].createdAt,
          updatedAt: now,
        };
      } else {
        existing.unshift({
          ...input,
          id: crypto.randomUUID(),
          productSource: "compressed",
          createdAt: now,
          updatedAt: now,
        });
      }
    }
    saveLocalCompressedProducts(existing);
  }

  return inputs.length;
}

export async function seedInitialCatalogAdmin(): Promise<number> {
  const firewoodInputs: ProductInput[] = INITIAL_CATALOG_PRODUCTS.map(
    ({ id: _id, createdAt: _c, updatedAt: _u, ...rest }) => ({
      ...rest,
      productSource: "firewood",
    }),
  );
  const compressedInputs: ProductInput[] = INITIAL_COMPRESSED_PRODUCTS.map(
    ({ id: _id, createdAt: _c, updatedAt: _u, ...rest }) => ({
      ...rest,
      productSource: "compressed",
    }),
  );
  return bulkUpsertProductsAdmin([...firewoodInputs, ...compressedInputs]);
}

export async function deleteProductAdmin(
  id: string,
  source: ProductSource = "firewood",
): Promise<void> {
  invalidateCatalogCache();
  if (isSupabaseConfigured && supabase) {
    const table =
      source === "compressed" ? "compressed_wood_products" : "products";
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) {
      throw new Error("Impossible de supprimer ce produit.");
    }
    return;
  }

  if (source === "compressed") {
    saveLocalCompressedProducts(getLocalCompressedProducts().filter((p) => p.id !== id));
    return;
  }

  saveLocalProducts(getLocalProducts().filter((p) => p.id !== id));
}

export interface CreateOrderResult {
  orderId: string;
  orderNumber: string;
  shippingCents: number;
  totalCents: number;
  preferredLanguage: OrderLanguage;
  status: OrderStatus;
}

const FREE_DELIVERY_COUNTRY_CODES = new Set(["CH", "FR", "BE", "DE", "NO"]);

export async function createCustomerOrder(
  customer: OrderCustomerDetails,
  cartItems: CartItem[],
): Promise<CreateOrderResult> {
  invalidateCatalogCache();
  if (cartItems.length === 0) {
    throw new Error("Votre panier est vide.");
  }

  const countryCode = (customer.deliveryCountryCode || "CH").trim().toUpperCase();
  const preferredLanguage: OrderLanguage =
    customer.preferredLanguage === "de" || customer.preferredLanguage === "nb"
      ? customer.preferredLanguage
      : "fr";

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc("create_order_secure", {
      p_customer_name: customer.customerName,
      p_customer_email: customer.customerEmail,
      p_customer_phone: customer.customerPhone,
      p_delivery_address: customer.deliveryAddress,
      p_delivery_postal_code: customer.deliveryPostalCode,
      p_delivery_city: customer.deliveryCity,
      p_delivery_notes: customer.deliveryNotes,
      p_items: cartItems.map((item) => ({
        product_id: item.product.id,
        quantity: item.quantity,
        conditioning_id: item.selectedOptionId ?? null,
        custom_pack_count: item.customPackCount ?? null,
      })),
      p_delivery_country_code: countryCode,
      p_language: preferredLanguage,
    });

    if (error || !data) {
      throw new Error(
        error?.message || "Nous n'avons pas pu valider votre commande. Réessayez.",
      );
    }

    const result = data as {
      order_id: string;
      order_number: string;
      shipping_cents?: number;
      total_cents: number;
      preferred_language?: OrderLanguage;
      status: OrderStatus;
    };

    // Déclenche l'Edge Function d'envoi automatique (non bloquant pour la confirmation client)
    try {
      await supabase.functions.invoke("send-order-emails", {
        body: {
          orderId: result.order_id,
          language: result.preferred_language ?? preferredLanguage,
        },
      });
    } catch {
      // Les email_logs restent tracés en base en cas d'indisponibilité temporaire
    }

    return {
      orderId: result.order_id,
      orderNumber: result.order_number,
      shippingCents:
        result.shipping_cents ?? (FREE_DELIVERY_COUNTRY_CODES.has(countryCode) ? 0 : 1900),
      totalCents: result.total_cents,
      preferredLanguage: result.preferred_language ?? preferredLanguage,
      status: result.status,
    };
  }

  // Fallback local sécurisé en calculant depuis les tables locales
  const firewoodProducts = getLocalProducts();
  const compressedProducts = getLocalCompressedProducts();
  const now = new Date().toISOString();
  const orderId = crypto.randomUUID();
  const orderNumber = `BP-${now.slice(0, 10).replace(/-/g, "")}-${orderId
    .slice(0, 5)
    .toUpperCase()}`;

  const shippingCents = FREE_DELIVERY_COUNTRY_CODES.has(countryCode) ? 0 : 1900;
  let subtotalCentsTotal = 0;
  const orderItems: OrderItem[] = [];

  for (const item of cartItems) {
    const dbProd =
      firewoodProducts.find((p) => p.id === item.product.id && p.isActive) ??
      compressedProducts.find((p) => p.id === item.product.id && p.isActive);
    if (!dbProd) {
      throw new Error(`Le produit "${item.product.name}" n'est plus disponible.`);
    }
    if (dbProd.stock < item.quantity) {
      throw new Error(`Stock insuffisant pour "${dbProd.name}".`);
    }

    let unitPriceCents = dbProd.priceCents;
    let displayName = dbProd.name;
    const opts = dbProd.packagingOptions ?? [];
    if (item.customPackCount && item.customPackCount > 0 && opts.length > 0) {
      const quote = calculateCustomPackQuote(opts, item.customPackCount);
      if (quote) {
        unitPriceCents = quote.totalCents;
        displayName = `${dbProd.name} — ${quote.packCount} ${formatPackUnitLabel(quote.unitLabel, quote.packCount)} (~${quote.weightKg} kg)`;
      }
    } else if (item.selectedOptionId && opts.length > 0) {
      const matchedOpt = opts.find((o) => o.id === item.selectedOptionId);
      if (matchedOpt) {
        unitPriceCents = matchedOpt.priceCents;
        displayName = `${dbProd.name} — ${matchedOpt.label}`;
      }
    }

    const subtotalCents = unitPriceCents * item.quantity;
    subtotalCentsTotal += subtotalCents;
    orderItems.push({
      id: crypto.randomUUID(),
      orderId,
      productId: dbProd.id,
      productName: displayName,
      unitPriceCents,
      quantity: item.quantity,
      subtotalCents,
    });
  }

  // Décrémentation du stock local sur la bonne catégorie
  saveLocalProducts(
    firewoodProducts.map((p) => {
      const ordered = cartItems.find((c) => c.product.id === p.id);
      return ordered ? { ...p, stock: Math.max(0, p.stock - ordered.quantity), updatedAt: now } : p;
    }),
  );
  saveLocalCompressedProducts(
    compressedProducts.map((p) => {
      const ordered = cartItems.find((c) => c.product.id === p.id);
      return ordered ? { ...p, stock: Math.max(0, p.stock - ordered.quantity), updatedAt: now } : p;
    }),
  );

  const totalCents = subtotalCentsTotal + shippingCents;

  const newOrder: Order = {
    id: orderId,
    orderNumber,
    customerName: customer.customerName.trim(),
    customerEmail: customer.customerEmail.trim(),
    customerPhone: customer.customerPhone.trim(),
    deliveryAddress: customer.deliveryAddress.trim(),
    deliveryPostalCode: customer.deliveryPostalCode.trim(),
    deliveryCity: customer.deliveryCity.trim(),
    deliveryNotes: customer.deliveryNotes.trim() || null,
    shippingCents,
    deliveryCountryCode: countryCode,
    preferredLanguage,
    totalCents,
    status: "pending_payment",
    stripeLinkSentAt: null,
    createdAt: now,
    updatedAt: now,
    items: orderItems,
  };

  saveLocalOrders([newOrder, ...getLocalOrders()]);

  const linesSummary = orderItems
    .map(
      (i) =>
        `- ${i.quantity} x ${i.productName} (${(i.subtotalCents / 100).toFixed(2)} CHF)`,
    )
    .join("\n");

  const shippingLabelFr =
    shippingCents === 0 ? "Offerte (0,00 CHF)" : `${(shippingCents / 100).toFixed(2)} CHF`;
  const shippingLabelDe =
    shippingCents === 0 ? "Kostenlos (0,00 CHF)" : `${(shippingCents / 100).toFixed(2)} CHF`;
  const shippingLabelNb =
    shippingCents === 0 ? "Gratis (0,00 CHF)" : `${(shippingCents / 100).toFixed(2)} CHF`;

  const customerSubject =
    preferredLanguage === "de"
      ? `Bestellbestätigung ${orderNumber} — Bois Premium`
      : preferredLanguage === "nb"
        ? `Ordrebekreftelse ${orderNumber} — Bois Premium`
        : `Confirmation de votre commande ${orderNumber} — Bois Premium`;

  const customerBody =
    preferredLanguage === "de"
      ? `Hallo ${newOrder.customerName},\n\nvielen Dank für Ihre Bestellung bei Bois Premium!\n\nBestellnummer: ${orderNumber}\n\nArtikel:\n${linesSummary}\n\nLieferung: ${shippingLabelDe}\nGesamtbetrag: ${(totalCents / 100).toFixed(2)} CHF\n\nLieferadresse:\n${newOrder.deliveryAddress}\n${newOrder.deliveryPostalCode} ${newOrder.deliveryCity}\nTelefon: ${newOrder.customerPhone}\n\nWir senden Ihnen in Kürze die Zahlungsinformationen per E-Mail.`
      : preferredLanguage === "nb"
        ? `Hei ${newOrder.customerName},\n\ntakk for din bestilling hos Bois Premium!\n\nOrdrenummer: ${orderNumber}\n\nVarer:\n${linesSummary}\n\nLevering: ${shippingLabelNb}\nTotalt: ${(totalCents / 100).toFixed(2)} CHF\n\nLeveringsadresse:\n${newOrder.deliveryAddress}\n${newOrder.deliveryPostalCode} ${newOrder.deliveryCity}\nTelefon: ${newOrder.customerPhone}\n\nVi sender deg betalingsinformasjon på e-post innen kort tid.`
        : `Bonjour ${newOrder.customerName},\n\nMerci pour votre commande chez Bois Premium !\n\nNuméro : ${orderNumber}\n\nArticles :\n${linesSummary}\n\nLivraison : ${shippingLabelFr}\nTotal : ${(totalCents / 100).toFixed(2)} CHF\n\nAdresse de livraison :\n${newOrder.deliveryAddress}\n${newOrder.deliveryPostalCode} ${newOrder.deliveryCity}\nTél : ${newOrder.customerPhone}\n\nNous vous enverrons les informations de paiement par email très prochainement.`;

  const customerLog: EmailLog = {
    id: crypto.randomUUID(),
    orderId,
    recipientEmail: newOrder.customerEmail,
    emailType: "customer_recap",
    subject: customerSubject,
    bodyText: customerBody,
    status: "simulated",
    createdAt: now,
  };

  const adminLog: EmailLog = {
    id: crypto.randomUUID(),
    orderId,
    recipientEmail: MERCHANT_EMAIL,
    emailType: "admin_notification",
    subject: `[Bois Premium] Nouvelle commande ${orderNumber} (${preferredLanguage.toUpperCase()})`,
    bodyText: `Nouvelle commande reçue !\n\nNuméro : ${orderNumber}\nLangue : ${preferredLanguage.toUpperCase()} (${countryCode})\nClient : ${newOrder.customerName} (${newOrder.customerEmail} / ${newOrder.customerPhone})\nAdresse : ${newOrder.deliveryAddress}, ${newOrder.deliveryPostalCode} ${newOrder.deliveryCity}\nNotes : ${newOrder.deliveryNotes ?? "Aucune"}\n\nArticles :\n${linesSummary}\n\nLivraison : ${shippingLabelFr}\nTotal : ${(totalCents / 100).toFixed(2)} CHF`,
    status: "simulated",
    createdAt: now,
  };

  saveLocalEmailLogs([adminLog, customerLog, ...getLocalEmailLogs()]);

  return {
    orderId,
    orderNumber,
    shippingCents,
    totalCents,
    preferredLanguage,
    status: "pending_payment",
  };
}

export async function fetchOrdersAdmin(): Promise<Order[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error("Impossible de charger les commandes.");
    }

    return (data ?? []).map((row) => ({
      id: row.id,
      orderNumber: row.order_number,
      customerName: row.customer_name,
      customerEmail: row.customer_email,
      customerPhone: row.customer_phone,
      deliveryAddress: row.delivery_address,
      deliveryPostalCode: row.delivery_postal_code,
      deliveryCity: row.delivery_city,
      deliveryNotes: row.delivery_notes,
      shippingCents: Number(row.shipping_cents ?? 0),
      deliveryCountryCode: row.delivery_country_code ?? "CH",
      preferredLanguage: (row.preferred_language as OrderLanguage) ?? "fr",
      totalCents: row.total_cents,
      status: row.status as OrderStatus,
      stripeLinkSentAt: row.stripe_link_sent_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      items: (row.order_items ?? []).map(
        (item: {
          id: string;
          order_id: string;
          product_id: string | null;
          product_name: string;
          unit_price_cents: number;
          quantity: number;
          subtotal_cents: number;
        }) => ({
          id: item.id,
          orderId: item.order_id,
          productId: item.product_id,
          productName: item.product_name,
          unitPriceCents: item.unit_price_cents,
          quantity: item.quantity,
          subtotalCents: item.subtotal_cents,
        }),
      ),
    }));
  }

  return getLocalOrders();
}

export async function updateOrderAdmin(
  orderId: string,
  updates: { status?: OrderStatus; markStripeLinkSent?: boolean },
): Promise<void> {
  const now = new Date().toISOString();

  if (isSupabaseConfigured && supabase) {
    const payload: Record<string, unknown> = {};
    if (updates.status) payload.status = updates.status;
    if (updates.markStripeLinkSent) payload.stripe_link_sent_at = now;

    const { error } = await supabase.from("orders").update(payload).eq("id", orderId);
    if (error) {
      throw new Error("Impossible de mettre à jour la commande.");
    }
    return;
  }

  const updated = getLocalOrders().map((order) => {
    if (order.id !== orderId) return order;
    return {
      ...order,
      status: updates.status ?? order.status,
      stripeLinkSentAt: updates.markStripeLinkSent ? now : order.stripeLinkSentAt,
      updatedAt: now,
    };
  });
  saveLocalOrders(updated);
}

async function extractEdgeFunctionError(
  error: unknown,
  fallbackMessage: string,
): Promise<string> {
  if (error && typeof error === "object" && "context" in error) {
    const ctx = (error as { context?: unknown }).context;
    if (ctx instanceof Response) {
      try {
        const body = (await ctx.clone().json()) as { error?: string };
        if (body?.error) return body.error;
      } catch {
        // Ignore JSON parse error
      }
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallbackMessage;
}

export async function sendPaymentInstructionsAdmin(
  orderId: string,
  bankDetails: BankPaymentDetails,
  templateLanguage: OrderLanguage = "fr",
): Promise<{ recipient: string; sentAt: string; language?: OrderLanguage }> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.functions.invoke("send-order-emails", {
      body: {
        type: "payment_instructions",
        orderId,
        bankDetails,
        language: templateLanguage,
      },
    });

    if (error) {
      throw new Error(
        await extractEdgeFunctionError(
          error,
          "Impossible d'envoyer l'email de paiement au client.",
        ),
      );
    }

    const payload = data as {
      error?: string;
      recipient?: string;
      sentAt?: string;
      language?: OrderLanguage;
    } | null;

    if (payload?.error) {
      throw new Error(payload.error);
    }

    return {
      recipient: payload?.recipient ?? "",
      sentAt: payload?.sentAt ?? new Date().toISOString(),
      language: payload?.language ?? templateLanguage,
    };
  }

  // Mode démo local
  await updateOrderAdmin(orderId, { markStripeLinkSent: true });
  return { recipient: "client@exemple.com", sentAt: new Date().toISOString() };
}

export async function sendCustomClientEmailAdmin(params: {
  recipientEmail: string;
  customerName?: string;
  orderId?: string;
  orderNumber?: string;
  subject: string;
  message: string;
  language: OrderLanguage;
}): Promise<{ recipient: string; sentAt: string; language: OrderLanguage }> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.functions.invoke("send-order-emails", {
      body: {
        type: "custom_client_email",
        orderId: params.orderId || undefined,
        recipientEmail: params.recipientEmail.trim(),
        customerName: params.customerName?.trim() || undefined,
        orderNumber: params.orderNumber?.trim() || undefined,
        subject: params.subject.trim(),
        message: params.message.trim(),
        language: params.language,
      },
    });

    if (error) {
      throw new Error(
        await extractEdgeFunctionError(
          error,
          "Impossible d'envoyer l'e-mail personnalisé au client.",
        ),
      );
    }

    const payload = data as {
      error?: string;
      recipient?: string;
      sentAt?: string;
      language?: OrderLanguage;
    } | null;

    if (payload?.error) {
      throw new Error(payload.error);
    }

    return {
      recipient: payload?.recipient ?? params.recipientEmail.trim(),
      sentAt: payload?.sentAt ?? new Date().toISOString(),
      language: payload?.language ?? params.language,
    };
  }

  return {
    recipient: params.recipientEmail.trim(),
    sentAt: new Date().toISOString(),
    language: params.language,
  };
}

export async function fetchEmailLogsAdmin(): Promise<EmailLog[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("email_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      throw new Error("Impossible de charger le journal des emails.");
    }

    return (data ?? []).map((row) => ({
      id: row.id,
      orderId: row.order_id,
      recipientEmail: row.recipient_email,
      emailType: row.email_type,
      subject: row.subject,
      bodyText: row.body_text,
      status: row.status,
      createdAt: row.created_at,
    }));
  }

  return getLocalEmailLogs();
}

export function normalizeOrderNumberInput(raw: string): string {
  return raw
    .trim()
    .replace(/^commande\s+/i, "")
    .replace(/^#/, "")
    .trim()
    .toUpperCase();
}

export async function trackCustomerOrder(
  orderNumber: string,
  email: string,
): Promise<TrackedOrder | null> {
  const cleanNumber = normalizeOrderNumberInput(orderNumber);
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanNumber || !cleanEmail) {
    throw new Error("Veuillez saisir votre numéro de commande et votre adresse e-mail.");
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc("track_order_secure", {
      p_order_number: cleanNumber,
      p_email: cleanEmail,
    });

    if (error) {
      throw new Error(
        "Impossible de consulter le suivi de commande pour le moment. Réessayez dans quelques instants.",
      );
    }

    if (!data) return null;

    const row = data as {
      order_number: string;
      customer_name: string;
      delivery_postal_code: string;
      delivery_city: string;
      shipping_cents?: number;
      preferred_language?: OrderLanguage;
      total_cents: number;
      status: OrderStatus;
      stripe_link_sent_at: string | null;
      created_at: string;
      items: {
        product_name: string;
        quantity: number;
        subtotal_cents: number;
      }[];
    };

    return {
      orderNumber: row.order_number,
      customerName: row.customer_name,
      deliveryPostalCode: row.delivery_postal_code,
      deliveryCity: row.delivery_city,
      shippingCents: Number(row.shipping_cents ?? 0),
      preferredLanguage: row.preferred_language ?? "fr",
      totalCents: row.total_cents,
      status: row.status,
      stripeLinkSentAt: row.stripe_link_sent_at,
      createdAt: row.created_at,
      items: (row.items ?? []).map((item) => ({
        productName: item.product_name,
        quantity: item.quantity,
        subtotalCents: item.subtotal_cents,
      })),
    };
  }

  const found = getLocalOrders().find(
    (o) =>
      o.orderNumber.toUpperCase() === cleanNumber &&
      o.customerEmail.trim().toLowerCase() === cleanEmail,
  );

  if (!found) return null;

  return {
    orderNumber: found.orderNumber,
    customerName: found.customerName,
    deliveryPostalCode: found.deliveryPostalCode,
    deliveryCity: found.deliveryCity,
    shippingCents: found.shippingCents ?? 0,
    preferredLanguage: found.preferredLanguage ?? "fr",
    totalCents: found.totalCents,
    status: found.status,
    stripeLinkSentAt: found.stripeLinkSentAt,
    createdAt: found.createdAt,
    items: (found.items ?? []).map((item) => ({
      productName: item.productName,
      quantity: item.quantity,
      subtotalCents: item.subtotalCents,
    })),
  };
}

// =============================================================================
// Coordonnées de contact (page Contact + administration)
// =============================================================================

const CONTACT_NOW = "2026-12-10T01:00:00.000Z";

export const INITIAL_CONTACT_INFO_ITEMS: ContactInfoItem[] = [
  {
    id: "33333333-3333-4333-8333-333333333301",
    iconType: "phone",
    title: "Téléphone / WhatsApp",
    value: "+33 6 77 71 00 25",
    subtitle: "Lun – Ven : 8h30 – 18h30 • Sam : 9h00 – 13h00",
    href: "https://wa.me/33677710025",
    sortOrder: 1,
    isActive: true,
    createdAt: CONTACT_NOW,
    updatedAt: CONTACT_NOW,
  },
  {
    id: "33333333-3333-4333-8333-333333333302",
    iconType: "email",
    title: "Email commandes & SAV",
    value: "contact@bois-premium.com",
    subtitle: "Réponse moyenne sous 24 h ouvrées",
    href: "mailto:contact@bois-premium.com",
    sortOrder: 2,
    isActive: true,
    createdAt: CONTACT_NOW,
    updatedAt: CONTACT_NOW,
  },
  {
    id: "33333333-3333-4333-8333-333333333303",
    iconType: "address",
    title: "Adresse de la boutique",
    value: "1 Allée des Acacias",
    subtitle: "42155 Saint-Léger-sur-Roanne, France",
    href: null,
    sortOrder: 3,
    isActive: true,
    createdAt: CONTACT_NOW,
    updatedAt: CONTACT_NOW,
  },
  {
    id: "33333333-3333-4333-8333-333333333304",
    iconType: "delivery",
    title: "Zones desservies (Livraison offerte)",
    value: "Suisse, France, Belgique, Allemagne et Norvège",
    subtitle: "Livraison gratuite sur rendez-vous (3 à 5 jours ouvrés).",
    href: null,
    sortOrder: 4,
    isActive: true,
    createdAt: CONTACT_NOW,
    updatedAt: CONTACT_NOW,
  },
  {
    id: "33333333-3333-4333-8333-333333333305",
    iconType: "hours",
    title: "Préparation & expéditions",
    value: "Du lundi au samedi",
    subtitle: "Palettes filmées et protégées contre l'humidité.",
    href: null,
    sortOrder: 5,
    isActive: true,
    createdAt: CONTACT_NOW,
    updatedAt: CONTACT_NOW,
  },
];

interface DbContactInfoRow {
  id: string;
  icon_type: ContactIconType;
  title: string;
  value: string;
  subtitle: string | null;
  href: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

function mapDbContactInfo(row: DbContactInfoRow): ContactInfoItem {
  return {
    id: row.id,
    iconType: row.icon_type,
    title: row.title,
    value: row.value,
    subtitle: row.subtitle,
    href: row.href,
    sortOrder: row.sort_order,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function getLocalContactInfo(): ContactInfoItem[] {
  const raw = localStorage.getItem(LOCAL_CONTACT_KEY);
  if (!raw) {
    localStorage.setItem(LOCAL_CONTACT_KEY, JSON.stringify(INITIAL_CONTACT_INFO_ITEMS));
    return INITIAL_CONTACT_INFO_ITEMS;
  }
  try {
    const parsed = JSON.parse(raw) as ContactInfoItem[];
    return Array.isArray(parsed) ? parsed : INITIAL_CONTACT_INFO_ITEMS;
  } catch {
    return INITIAL_CONTACT_INFO_ITEMS;
  }
}

function saveLocalContactInfo(items: ContactInfoItem[]): void {
  localStorage.setItem(LOCAL_CONTACT_KEY, JSON.stringify(items));
}

let contactCache: { data: ContactInfoItem[]; fetchedAt: number } | null = null;
let contactInflight: Promise<ContactInfoItem[]> | null = null;

export function invalidateContactCache(): void {
  contactCache = null;
}

export async function fetchPublicContactInfo(): Promise<ContactInfoItem[]> {
  if (contactCache && Date.now() - contactCache.fetchedAt < CATALOG_CACHE_TTL_MS) {
    return contactCache.data;
  }
  if (contactInflight) {
    return contactInflight;
  }

  contactInflight = (async () => {
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase
          .from("contact_info_items")
          .select("*")
          .eq("is_active", true)
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: true });

        if (error) {
          if (isMissingRelationError(error)) {
            const local = getLocalContactInfo()
              .filter((c) => c.isActive)
              .sort((a, b) => a.sortOrder - b.sortOrder);
            contactCache = { data: local, fetchedAt: Date.now() };
            return local;
          }
          throw new Error("Impossible de charger les coordonnées.");
        }
        const mapped = (data as DbContactInfoRow[]).map(mapDbContactInfo);
        contactCache = { data: mapped, fetchedAt: Date.now() };
        return mapped;
      }

      const local = getLocalContactInfo()
        .filter((c) => c.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder);
      contactCache = { data: local, fetchedAt: Date.now() };
      return local;
    } finally {
      contactInflight = null;
    }
  })();

  return contactInflight;
}

export async function sendContactMessage(payload: {
  fullName: string;
  email: string;
  phone?: string;
  subject: string;
  orderNumber?: string;
  message: string;
}): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.functions.invoke("send-order-emails", {
      body: {
        type: "contact_message",
        ...payload,
      },
    });

    if (error) {
      throw new Error(
        error.message || "Nous n'avons pas pu envoyer votre message pour le moment.",
      );
    }

    const resp = data as { error?: string } | null;
    if (resp?.error) {
      throw new Error(resp.error);
    }
    return;
  }
}

export async function fetchAllContactInfoAdmin(): Promise<ContactInfoItem[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("contact_info_items")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      if (isMissingRelationError(error)) {
        return [...getLocalContactInfo()].sort((a, b) => a.sortOrder - b.sortOrder);
      }
      throw new Error("Impossible de charger les coordonnées.");
    }
    return (data as DbContactInfoRow[]).map(mapDbContactInfo);
  }

  return [...getLocalContactInfo()].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function saveContactInfoAdmin(
  input: ContactInfoInput,
  id?: string,
): Promise<ContactInfoItem> {
  invalidateContactCache();
  const payload = {
    icon_type: input.iconType,
    title: input.title.trim(),
    value: input.value.trim(),
    subtitle: input.subtitle?.trim() || null,
    href: input.href?.trim() || null,
    sort_order: Number.isFinite(input.sortOrder) ? input.sortOrder : 0,
    is_active: input.isActive,
  };

  if (isSupabaseConfigured && supabase) {
    if (id) {
      const { data, error } = await supabase
        .from("contact_info_items")
        .update(payload)
        .eq("id", id)
        .select("*")
        .single();
      if (error || !data) {
        throw new Error(error?.message || "Impossible de mettre à jour la coordonnée.");
      }
      return mapDbContactInfo(data as DbContactInfoRow);
    }

    const { data, error } = await supabase
      .from("contact_info_items")
      .insert(payload)
      .select("*")
      .single();
    if (error || !data) {
      throw new Error(error?.message || "Impossible d'ajouter la coordonnée.");
    }
    return mapDbContactInfo(data as DbContactInfoRow);
  }

  const now = new Date().toISOString();
  const items = getLocalContactInfo();
  if (id) {
    const updatedItem: ContactInfoItem = {
      id,
      iconType: input.iconType,
      title: payload.title,
      value: payload.value,
      subtitle: payload.subtitle,
      href: payload.href,
      sortOrder: payload.sort_order,
      isActive: payload.is_active,
      createdAt: items.find((i) => i.id === id)?.createdAt ?? now,
      updatedAt: now,
    };
    saveLocalContactInfo(items.map((i) => (i.id === id ? updatedItem : i)));
    return updatedItem;
  }

  const created: ContactInfoItem = {
    id: crypto.randomUUID(),
    iconType: input.iconType,
    title: payload.title,
    value: payload.value,
    subtitle: payload.subtitle,
    href: payload.href,
    sortOrder: payload.sort_order,
    isActive: payload.is_active,
    createdAt: now,
    updatedAt: now,
  };
  saveLocalContactInfo([...items, created]);
  return created;
}

export async function deleteContactInfoAdmin(id: string): Promise<void> {
  invalidateContactCache();
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from("contact_info_items").delete().eq("id", id);
    if (error) {
      throw new Error("Impossible de supprimer cette coordonnée.");
    }
    return;
  }
  saveLocalContactInfo(getLocalContactInfo().filter((i) => i.id !== id));
}

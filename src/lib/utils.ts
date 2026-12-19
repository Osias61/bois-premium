import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { OrderStatus } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(cents: number): string {
  const formatted = new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
  return `${formatted}\u00A0CHF`;
}

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Associe le nom d'image ou l'URL distante du fichier Excel/CSV
 * vers le fichier local `.avif` dans `/products/` s'il correspond.
 */
const LOCAL_AVIF_FILENAMES = new Set([
  "bois-de-chauffage-30cm-palette-17-stere-100-hetre-1.avif",
  "bois-de-chauffage-30cm-palette-3-steres-100-hetre-1.avif",
  "melange-de-bois-durs-1m-palette-de-2-steres-1.avif",
  "melange-de-bois-durs-25cm-palette-de-33-steres-1.avif",
  "melange-de-bois-durs-30cm-palette-de-3-steres-1.avif",
  "melange-de-bois-durs-33cm-palette-de-29-steres-1.avif",
  "melange-de-bois-durs-40cm-palette-de-27-steres-1.avif",
  "melange-de-bois-durs-45cm-palette-de-26-steres-1.avif",
  "melange-de-bois-durs-50cm-palette-de-25-steres-1.avif",
]);

const HD_FIREWOOD_UPGRADE_MAP: Record<string, string> = {
  "/products/melange-de-bois-durs-45cm-palette-de-26-steres-1.avif":
    "/products/hd/melange-bois-durs.jpg",
  "/products/melange-de-bois-durs-50cm-palette-de-25-steres-1.avif":
    "/products/hd/melange-bois-durs.jpg",
  "/products/melange-de-bois-durs-40cm-palette-de-27-steres-1.avif":
    "/products/hd/melange-bois-durs.jpg",
  "/products/melange-de-bois-durs-1m-palette-de-2-steres-1.avif":
    "/products/hd/melange-bois-durs.jpg",
  "/products/melange-de-bois-durs-33cm-palette-de-29-steres-1.avif":
    "/products/hd/melange-bois-durs.jpg",
  "/products/melange-de-bois-durs-25cm-palette-de-33-steres-1.avif":
    "/products/hd/melange-bois-durs.jpg",
  "/products/melange-de-bois-durs-30cm-palette-de-3-steres-1.avif":
    "/products/hd/melange-bois-durs.jpg",
  "/products/bois-de-chauffage-30cm-palette-17-stere-100-hetre-1.avif":
    "/products/hd/hetre-17-steres.jpg",
  "/products/bois-de-chauffage-30cm-palette-3-steres-100-hetre-1.avif":
    "/products/hd/hetre-3-steres.jpg",
};

export function resolveProductImageUrl(rawUrl: string | undefined | null, slugFallback?: string): string {
  const cleaned = (rawUrl ?? "").trim();

  if (cleaned in HD_FIREWOOD_UPGRADE_MAP) {
    return HD_FIREWOOD_UPGRADE_MAP[cleaned];
  }

  if (cleaned.startsWith("/products/")) {
    return cleaned;
  }

  if (cleaned) {
    const filePart = cleaned.split("/").pop()?.split("?")[0] ?? "";
    const avifName = filePart.replace(/\.(jpg|jpeg|png|webp|avif)$/i, ".avif");
    const candidatePath = `/products/${avifName}`;
    if (candidatePath in HD_FIREWOOD_UPGRADE_MAP) {
      return HD_FIREWOOD_UPGRADE_MAP[candidatePath];
    }
    if (LOCAL_AVIF_FILENAMES.has(avifName)) {
      return candidatePath;
    }
    if (cleaned.startsWith("http://") || cleaned.startsWith("https://")) {
      return cleaned;
    }
  }

  if (slugFallback) {
    const candidate = `/products/${slugFallback}-1.avif`;
    if (candidate in HD_FIREWOOD_UPGRADE_MAP) {
      return HD_FIREWOOD_UPGRADE_MAP[candidate];
    }
    if (LOCAL_AVIF_FILENAMES.has(`${slugFallback}-1.avif`)) {
      return candidate;
    }
  }

  return "/products/hd/melange-bois-durs.jpg";
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  pending_payment: {
    label: "En attente de paiement",
    badgeClass: "bg-amber-100 text-amber-900 border-amber-300",
  },
  paid: {
    label: "Payée",
    badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-300",
  },
  preparing: {
    label: "En préparation / livraison",
    badgeClass: "bg-sky-100 text-sky-900 border-sky-300",
  },
  delivered: {
    label: "Livrée",
    badgeClass: "bg-primary/15 text-primary border-primary/30",
  },
  cancelled: {
    label: "Annulée",
    badgeClass: "bg-destructive/15 text-destructive border-destructive/30",
  },
};

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

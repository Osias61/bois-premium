export type GalleryCategory =
  | "Toutes"
  | "Livraison & Transport"
  | "Forêt & Récolte"
  | "Bûches & Qualité"
  | "Cheminée & Stockage";

export interface GalleryPhoto {
  id: number;
  src: string;
  title: string;
  category: Exclude<GalleryCategory, "Toutes">;
}

const RAW_FILENAMES = [
  "01-2-camions-bois-naturel-353x472-1.jpg.webp",
  "02-arrivage-bois-353x472-1.jpg.webp",
  "03-arrivage-bois-chauffage-353x472-1.jpg.webp",
  "04-arrivage-bois-de-cheminee-353x472-1.jpg",
  "05-beau-bois-de-chauffage-353x472-1.jpg",
  "06-beau-bois-de-cheminee-353x472-1.jpg",
  "07-bois-353x472-1.jpg",
  "08-bois-aligne-nuit-353x472-1.jpg",
  "09-bois-buche-chemine-353x472-1.jpg",
  "10-bois-de-qualite-cheminee-353x472-1.jpg",
  "11-bois-entasse-353x472-1.jpg.webp",
  "12-bois-livre-353x472-1.jpg",
  "13-bois-mousse-naturel-353x472-1.jpg",
  "14-bois-range-353x472-1.jpg",
  "15-buche-bois-de-foret-353x472-1.jpg.webp",
  "16-bucheron-moderne-bois-foret-353x472-1.jpg.webp",
  "17-buches-bois-sec-cheminee-353x472-1.jpg",
  "18-buches-coupees-353x472-1.jpg.webp",
  "19-camion-porte-bois-353x472-1.jpg.webp",
  "20-camions-portent-bois-353x472-1.jpg.webp",
  "21-coulisser-le-bois-353x472-1.jpg.webp",
  "22-livraison-bois-sec-353x472-1.jpg",
  "23-livraison-de-bois-353x472-1.jpg",
  "24-livraison-de-buches-353x472-1.jpg",
  "25-livraison-du-beau-bois-de-foret-353x472-1.jpg",
  "26-livraison-du-bois-353x472-1.jpg",
  "27-porter-bois-cheminee-353x472-1.jpg.webp",
  "28-recuperation-de-bois-foret-353x472-1.jpg.webp",
  "29-tas-de-bois-maison-353x472-1.jpg",
  "30-tracter-le-bois-353x472-1.jpg.webp",
  "31-tracteur-bois-foret-353x472-1.jpg.webp",
  "32-tracteur-bois-foret-vert-353x472-1.jpg",
  "33-tracteur-grande-buche-bois-353x472-1.jpg",
  "34-transport-bois-de-foret-353x472-1.jpg",
  "35-travail-bois-neige-353x472-1.jpg.webp",
  "36-bois-coupe-353x472-1.jpg.webp",
  "37-transport-de-buches1000x560.jpg",
  "38-bois-dans-jardin-1000x560-1.jpg",
  "39-tracteur-de-bois-1000x560-1.jpg",
  "40-arrivage-bois-de-chauffage-800.jpg.webp",
  "41-sac-bois-de-foret-800.jpg.webp",
  "42-livraison-bois-800.jpg.webp",
  "43-tas-de-bois-livre-800.jpg.webp",
  "44-buche-bois-de-cheminee-800.jpg.webp",
  "45-bois-coupe-800.jpg.webp",
  "46-bois-brule-cheminee-800.jpg",
  "47-bois-a-bruler-800.jpg.webp",
  "48-bois-de-foret-2-540x540-1.jpg",
  "49-bois-de-foret-540x540-1.jpg",
  "50-bois-alignes-travailleur1000x560.jpg.webp",
  "51-camion-bois-neige1000x560.jpg.webp",
  "52-convoi-exceptionnel-foret1000x560.jpg",
  "53-remorquage-tracteur-bois1000x560.jpg",
  "54-remorque-tracteur-1000x560-1.jpg",
  "55-bois-aligne-foret-1000x560-1.jpg",
];

function classifyPhoto(filename: string): Exclude<GalleryCategory, "Toutes"> {
  const lower = filename.toLowerCase();
  if (
    lower.includes("livraison") ||
    lower.includes("arrivage") ||
    lower.includes("camion") ||
    lower.includes("transport") ||
    lower.includes("convoi") ||
    lower.includes("remorqu") ||
    lower.includes("livre")
  ) {
    return "Livraison & Transport";
  }
  if (
    lower.includes("foret") ||
    lower.includes("tracte") ||
    lower.includes("bucheron") ||
    lower.includes("recuperation") ||
    lower.includes("neige")
  ) {
    return "Forêt & Récolte";
  }
  if (
    lower.includes("chemine") ||
    lower.includes("brule") ||
    lower.includes("maison") ||
    lower.includes("jardin") ||
    lower.includes("range") ||
    lower.includes("entasse") ||
    lower.includes("aligne")
  ) {
    return "Cheminée & Stockage";
  }
  return "Bûches & Qualité";
}

function formatPhotoTitle(filename: string): string {
  const cleaned = filename
    .replace(/^\d+-/, "")
    .replace(/\.(jpg|jpeg|webp|png|avif)+$/gi, "")
    .replace(/-\d+x\d+(-\d+)?/g, "")
    .replace(/\d+x\d+(-\d+)?/g, "")
    .replace(/-(1|2|800)$/g, "")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return "Bois Premium";
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export const GALLERY_PHOTOS: GalleryPhoto[] = RAW_FILENAMES.map((file, idx) => ({
  id: idx + 1,
  src: `/galerie/${file}`,
  title: formatPhotoTitle(file),
  category: classifyPhoto(file),
}));

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  "Toutes",
  "Livraison & Transport",
  "Forêt & Récolte",
  "Bûches & Qualité",
  "Cheminée & Stockage",
];

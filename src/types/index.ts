export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "preparing"
  | "delivered"
  | "cancelled";

export type ProductSource = "firewood" | "compressed";

export type CompressedWoodRange =
  | "day_premium"
  | "day_comfort"
  | "oak_briquette"
  | "night_long_burn";

export interface PackagingOption {
  id: string;
  label: string;
  packCount: number;
  unitLabel: string;
  weightKg: number;
  priceCents: number;
  compareAtPriceCents?: number | null;
  deliveryNote?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  productSource?: ProductSource;
  rangeType?: CompressedWoodRange | null;
  priceCents: number;
  compareAtPriceCents: number | null;
  discountPercent: number | null;
  rating: number | null;
  reviewsCount: number | null;
  availability: string;
  essence: string;
  logLength: string;
  volume: string;
  weightApprox: string | null;
  drying: string | null;
  moistureLevel: string | null;
  pci: string | null;
  ashRate: string | null;
  quality: string | null;
  logType: string | null;
  origin: string | null;
  conditioning: string | null;
  usageTiming: string | null;
  ignitionBehavior: string | null;
  combustionPerformance: string | null;
  sectionDimension?: string | null;
  storageAdvice?: string | null;
  composition?: string | null;
  additives?: string | null;
  burnDuration?: string | null;
  palletDimensions?: string | null;
  palletCapacity?: string | null;
  packageWeight?: string | null;
  packageDimensions?: string | null;
  packageCapacity?: string | null;
  packageWrapping?: string | null;
  galleryImages?: string[];
  packagingOptions?: PackagingOption[];
  shortSummary: string;
  description: string;
  imageUrl: string;
  stock: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ProductInput = Omit<Product, "id" | "createdAt" | "updatedAt">;

export interface CartItem {
  id?: string;
  product: Product;
  quantity: number;
  selectedOptionId?: string | null;
  selectedOptionLabel?: string | null;
  customPackCount?: number | null;
  unitPriceCentsOverride?: number | null;
  weightKg?: number | null;
}

export type OrderLanguage = "fr" | "de" | "nb";

export interface OrderCustomerDetails {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  deliveryPostalCode: string;
  deliveryCity: string;
  deliveryNotes: string;
  deliveryCountryCode?: string;
  preferredLanguage?: OrderLanguage;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string | null;
  productName: string;
  unitPriceCents: number;
  quantity: number;
  subtotalCents: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  deliveryPostalCode: string;
  deliveryCity: string;
  deliveryNotes: string | null;
  shippingCents?: number;
  deliveryCountryCode?: string;
  preferredLanguage?: OrderLanguage;
  totalCents: number;
  status: OrderStatus;
  stripeLinkSentAt: string | null;
  createdAt: string;
  updatedAt: string;
  items?: OrderItem[];
}

export interface EmailLog {
  id: string;
  orderId: string | null;
  recipientEmail: string;
  emailType: "admin_notification" | "customer_recap";
  subject: string;
  bodyText: string;
  status: "simulated" | "sent" | "failed";
  createdAt: string;
}

export interface ExcelImportRowResult {
  rowNumber: number;
  product: ProductInput | null;
  errors: string[];
  rawName: string;
}

export interface TrackedOrder {
  orderNumber: string;
  customerName: string;
  deliveryPostalCode: string;
  deliveryCity: string;
  shippingCents?: number;
  preferredLanguage?: OrderLanguage;
  totalCents: number;
  status: OrderStatus;
  stripeLinkSentAt: string | null;
  createdAt: string;
  items: {
    productName: string;
    quantity: number;
    subtotalCents: number;
  }[];
}

export type ContactIconType =
  | "phone"
  | "email"
  | "address"
  | "delivery"
  | "hours"
  | "other";

export interface ContactInfoItem {
  id: string;
  iconType: ContactIconType;
  title: string;
  value: string;
  subtitle: string | null;
  href: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ContactInfoInput = Omit<ContactInfoItem, "id" | "createdAt" | "updatedAt">;

export interface BankCustomField {
  id: string;
  label: string;
  value: string;
}

export interface BankPaymentDetails {
  accountHolder: string;
  iban: string;
  bic: string;
  bankName?: string;
  bankAddress?: string;
  paymentReference?: string;
  customFields?: BankCustomField[];
}

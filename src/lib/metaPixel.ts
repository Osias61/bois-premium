import { stripLanguagePrefix } from "@/context/LanguageContext";

export const META_PIXEL_ID = "1206297052337454";
const PURCHASED_ORDERS_KEY = "bois_premium_meta_purchased_orders_v1";

type FbqFn = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[];
  push?: unknown;
  loaded?: boolean;
  version?: string;
  disablePushState?: boolean;
};

declare global {
  interface Window {
    fbq?: FbqFn;
    _fbq?: FbqFn;
  }
}

let lastTrackedPageKey: string | null = null;

export function isMetaPixelBlockedPath(pathname: string): boolean {
  const clean = stripLanguagePrefix(pathname || "/");
  return (
    clean === "/suivi-commande" ||
    clean.startsWith("/suivi-commande/") ||
    clean === "/compte" ||
    clean.startsWith("/compte/") ||
    clean === "/admin" ||
    clean.startsWith("/admin/")
  );
}

function toChfNumber(cents: number): number {
  return Number((cents / 100).toFixed(2));
}

function deleteCookieEverywhere(name: string): void {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  const host = window.location.hostname;
  const parts = host.split(".");
  const domains = [host, `.${host}`];
  if (parts.length >= 2) {
    const root = parts.slice(-2).join(".");
    domains.push(root, `.${root}`);
  }
  document.cookie = `${name}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
  for (const domain of domains) {
    document.cookie = `${name}=; Path=/; Domain=${domain}; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
  }
}

export function initMetaPixelOnce(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") return false;
  if (isMetaPixelBlockedPath(window.location.pathname)) return false;

  if (!window.fbq) {
    /* eslint-disable */
    (function (
      f: Window,
      b: Document,
      e: string,
      v: string,
      n?: FbqFn,
      t?: HTMLScriptElement,
      s?: Element | null,
    ) {
      if (f.fbq) return;
      n = f.fbq = function (...args: unknown[]) {
        if (n?.callMethod) {
          n.callMethod(...args);
        } else {
          n?.queue?.push(args);
        }
      } as FbqFn;
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e) as HTMLScriptElement;
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s?.parentNode?.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    /* eslint-enable */

    const fbq = window.fbq as FbqFn | undefined;
    if (fbq) {
      fbq.disablePushState = true;
      fbq("init", META_PIXEL_ID);
    }
  }

  return Boolean(window.fbq);
}

export function revokeMetaPixelConsent(): void {
  if (typeof window !== "undefined" && window.fbq) {
    window.fbq("consent", "revoke");
  }
  deleteCookieEverywhere("_fbp");
  deleteCookieEverywhere("_fbc");
  lastTrackedPageKey = null;
}

export function grantMetaPixelConsentAndTrackCurrentPage(
  allowed: boolean,
  currentPathname: string,
): void {
  if (!allowed || typeof window === "undefined") return;
  if (isMetaPixelBlockedPath(currentPathname)) return;
  if (!initMetaPixelOnce()) return;
  window.fbq?.("consent", "grant");
  trackMetaPageView(allowed, currentPathname);
}

export function trackMetaPageView(allowed: boolean, pathname: string): void {
  if (!allowed || typeof window === "undefined") return;
  if (isMetaPixelBlockedPath(pathname)) return;
  if (!initMetaPixelOnce()) return;

  const pageKey = window.location.pathname;
  if (lastTrackedPageKey === pageKey) return;
  lastTrackedPageKey = pageKey;

  window.fbq?.("track", "PageView");
}

export function trackMetaViewContent(
  allowed: boolean,
  params: {
    id: string;
    name: string;
    category: string;
    priceCents: number;
  },
): void {
  if (!allowed || typeof window === "undefined") return;
  if (isMetaPixelBlockedPath(window.location.pathname)) return;
  if (!initMetaPixelOnce()) return;

  window.fbq?.("track", "ViewContent", {
    content_ids: [params.id],
    content_type: "product",
    content_name: params.name,
    content_category: params.category,
    value: toChfNumber(params.priceCents),
    currency: "CHF",
  });
}

export function trackMetaAddToCart(
  allowed: boolean,
  params: {
    id: string;
    name: string;
    quantity: number;
    unitPriceCents: number;
    conditioning?: string;
  },
): void {
  if (!allowed || typeof window === "undefined") return;
  if (isMetaPixelBlockedPath(window.location.pathname)) return;
  if (!initMetaPixelOnce()) return;

  const itemPrice = toChfNumber(params.unitPriceCents);
  const totalValue = toChfNumber(params.unitPriceCents * params.quantity);

  window.fbq?.("track", "AddToCart", {
    contents: [
      {
        id: params.id,
        quantity: params.quantity,
        item_price: itemPrice,
      },
    ],
    content_type: "product",
    content_name: params.name,
    ...(params.conditioning ? { conditionnement: params.conditioning } : {}),
    value: totalValue,
    currency: "CHF",
  });
}

export function trackMetaInitiateCheckout(
  allowed: boolean,
  params: {
    articles: { id: string; quantity: number; item_price: number }[];
    numItems: number;
    totalCents: number;
  },
): void {
  if (!allowed || typeof window === "undefined") return;
  if (isMetaPixelBlockedPath(window.location.pathname)) return;
  if (!initMetaPixelOnce()) return;

  window.fbq?.("track", "InitiateCheckout", {
    contents: params.articles,
    content_type: "product",
    num_items: params.numItems,
    value: toChfNumber(params.totalCents),
    currency: "CHF",
  });
}

function getPurchasedOrderNumbers(): string[] {
  try {
    const raw = localStorage.getItem(PURCHASED_ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

export function trackMetaPurchaseOnce(
  allowed: boolean,
  params: {
    orderNumber: string;
    totalCents: number;
    articles: { id: string; quantity: number; item_price: number }[];
  },
): void {
  if (!allowed || typeof window === "undefined") return;
  if (isMetaPixelBlockedPath(window.location.pathname)) return;

  const alreadySent = getPurchasedOrderNumbers();
  if (alreadySent.includes(params.orderNumber)) return;

  if (!initMetaPixelOnce()) return;

  window.fbq?.(
    "track",
    "Purchase",
    {
      contents: params.articles,
      content_type: "product",
      order_id: params.orderNumber,
      value: toChfNumber(params.totalCents),
      currency: "CHF",
    },
    { eventID: params.orderNumber },
  );

  try {
    localStorage.setItem(
      PURCHASED_ORDERS_KEY,
      JSON.stringify([...alreadySent.slice(-49), params.orderNumber]),
    );
  } catch {
    // Ignore storage error
  }
}

export function trackMetaContact(allowed: boolean): void {
  if (!allowed || typeof window === "undefined") return;
  if (isMetaPixelBlockedPath(window.location.pathname)) return;
  if (!initMetaPixelOnce()) return;

  window.fbq?.("track", "Contact");
}

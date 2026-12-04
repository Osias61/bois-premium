export interface CustomerCookieAccount {
  email: string;
  fullName: string;
  authProvider: "cookie" | "supabase" | "clerk";
  attachedOrderNumbers: string[];
  updatedAt: string;
}

const COOKIE_NAME = "bois_premium_customer";
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 90; // 90 jours

export function readCustomerCookie(): CustomerCookieAccount | null {
  try {
    const cookies = document.cookie.split(";").map((c) => c.trim());
    const target = cookies.find((c) => c.startsWith(`${COOKIE_NAME}=`));
    if (!target) return null;

    const rawValue = decodeURIComponent(target.slice(COOKIE_NAME.length + 1));
    const parsed = JSON.parse(rawValue) as Partial<CustomerCookieAccount>;
    if (!parsed.email || typeof parsed.email !== "string") return null;

    return {
      email: parsed.email.trim().toLowerCase(),
      fullName: (parsed.fullName ?? "").trim(),
      authProvider:
        parsed.authProvider === "supabase" || parsed.authProvider === "clerk"
          ? parsed.authProvider
          : "cookie",
      attachedOrderNumbers: Array.isArray(parsed.attachedOrderNumbers)
        ? parsed.attachedOrderNumbers.filter((n): n is string => typeof n === "string")
        : [],
      updatedAt: parsed.updatedAt ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function writeCustomerCookie(account: CustomerCookieAccount): void {
  const safePayload: CustomerCookieAccount = {
    email: account.email.trim().toLowerCase(),
    fullName: account.fullName.trim(),
    authProvider: account.authProvider,
    attachedOrderNumbers: Array.from(
      new Set(account.attachedOrderNumbers.map((n) => n.trim().toUpperCase()).filter(Boolean)),
    ).slice(0, 25),
    updatedAt: new Date().toISOString(),
  };

  const encoded = encodeURIComponent(JSON.stringify(safePayload));
  const secureFlag = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${COOKIE_NAME}=${encoded}; Path=/; Max-Age=${COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${secureFlag}`;
}

export function clearCustomerCookie(): void {
  document.cookie = `${COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`;
}

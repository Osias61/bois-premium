import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";

export interface CookiePreferences {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  decidedAt: string;
}

const CONSENT_COOKIE_NAME = "bois_premium_cookie_consent";
const CONSENT_MAX_AGE = 60 * 60 * 24 * 180; // 6 mois

function readConsentCookie(): CookiePreferences | null {
  try {
    const entries = document.cookie.split(";").map((c) => c.trim());
    const match = entries.find((c) => c.startsWith(`${CONSENT_COOKIE_NAME}=`));
    if (!match) return null;

    const raw = decodeURIComponent(match.slice(CONSENT_COOKIE_NAME.length + 1));
    const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
    return {
      essential: true,
      preferences: Boolean(parsed.preferences),
      analytics: Boolean(parsed.analytics),
      decidedAt: parsed.decidedAt ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

function writeConsentCookie(prefs: CookiePreferences): void {
  const encoded = encodeURIComponent(JSON.stringify(prefs));
  const secureFlag = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE_NAME}=${encoded}; Path=/; Max-Age=${CONSENT_MAX_AGE}; SameSite=Lax${secureFlag}`;
}

interface CookieConsentContextValue {
  consent: CookiePreferences | null;
  hasDecided: boolean;
  isSettingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;
  acceptAll: () => void;
  rejectOptional: () => void;
  savePreferences: (preferences: boolean, analytics: boolean) => void;
}

const CookieConsentContext = createContext<CookieConsentContextValue | null>(null);

export function CookieConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsent] = useState<CookiePreferences | null>(() =>
    readConsentCookie(),
  );
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const saveAndClose = useCallback((preferences: boolean, analytics: boolean) => {
    const next: CookiePreferences = {
      essential: true,
      preferences,
      analytics,
      decidedAt: new Date().toISOString(),
    };
    writeConsentCookie(next);
    setConsent(next);
    setIsSettingsOpen(false);
  }, []);

  const acceptAll = useCallback(() => {
    saveAndClose(true, true);
  }, [saveAndClose]);

  const rejectOptional = useCallback(() => {
    saveAndClose(false, false);
  }, [saveAndClose]);

  return (
    <CookieConsentContext.Provider
      value={{
        consent,
        hasDecided: consent !== null,
        isSettingsOpen,
        openSettings: () => setIsSettingsOpen(true),
        closeSettings: () => setIsSettingsOpen(false),
        acceptAll,
        rejectOptional,
        savePreferences: saveAndClose,
      }}
    >
      {children}
    </CookieConsentContext.Provider>
  );
}

export function useCookieConsent() {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) {
    throw new Error(
      "useCookieConsent doit être utilisé dans CookieConsentProvider",
    );
  }
  return ctx;
}

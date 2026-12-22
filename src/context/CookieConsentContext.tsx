import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import {
  grantMetaPixelConsentAndTrackCurrentPage,
  revokeMetaPixelConsent,
} from "@/lib/metaPixel";

export interface CookiePreferences {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  marketing: boolean;
  version: number;
  decidedAt: string;
}

const CONSENT_COOKIE_NAME = "bois_premium_cookie_consent";
const CONSENT_VERSION = 2;
const CONSENT_MAX_AGE = 60 * 60 * 24 * 180; // 6 mois

function readConsentCookie(): CookiePreferences | null {
  try {
    const entries = document.cookie.split(";").map((c) => c.trim());
    const match = entries.find((c) => c.startsWith(`${CONSENT_COOKIE_NAME}=`));
    if (!match) return null;

    const raw = decodeURIComponent(match.slice(CONSENT_COOKIE_NAME.length + 1));
    const parsed = JSON.parse(raw) as Partial<CookiePreferences>;

    // Migration propre des anciens choix v1 :
    // - Si l'utilisateur avait refusé ("Essentiels uniquement"), il reste sans Pixel (v2, marketing: false).
    // - Sinon (ancien "Tout accepter" ou partiel), on réaffiche le bandeau v2.
    if ((parsed.version ?? 1) < CONSENT_VERSION) {
      if (parsed.preferences === false && parsed.analytics === false) {
        const migrated: CookiePreferences = {
          essential: true,
          preferences: false,
          analytics: false,
          marketing: false,
          version: CONSENT_VERSION,
          decidedAt: parsed.decidedAt ?? new Date().toISOString(),
        };
        writeConsentCookie(migrated);
        return migrated;
      }
      return null;
    }

    return {
      essential: true,
      preferences: Boolean(parsed.preferences),
      analytics: Boolean(parsed.analytics),
      marketing: parsed.marketing !== undefined ? Boolean(parsed.marketing) : true,
      version: CONSENT_VERSION,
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
  isMarketingAllowed: boolean;
  isSettingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;
  acceptAll: () => void;
  rejectOptional: () => void;
  savePreferences: (
    preferences: boolean,
    analytics: boolean,
    marketing: boolean,
  ) => void;
}

const CookieConsentContext = createContext<CookieConsentContextValue | null>(null);

export function CookieConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsent] = useState<CookiePreferences | null>(() =>
    readConsentCookie(),
  );
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Actif dès le chargement par défaut (opt-out) sauf si le visiteur a refusé la publicité
  const isMarketingAllowed = consent ? consent.marketing : true;

  const saveAndClose = useCallback(
    (preferences: boolean, analytics: boolean, marketing: boolean) => {
      const next: CookiePreferences = {
        essential: true,
        preferences,
        analytics,
        marketing,
        version: CONSENT_VERSION,
        decidedAt: new Date().toISOString(),
      };
      writeConsentCookie(next);
      setConsent(next);
      setIsSettingsOpen(false);

      if (marketing) {
        grantMetaPixelConsentAndTrackCurrentPage(true, window.location.pathname);
      } else {
        revokeMetaPixelConsent();
      }
    },
    [],
  );

  const acceptAll = useCallback(() => {
    saveAndClose(true, true, true);
  }, [saveAndClose]);

  const rejectOptional = useCallback(() => {
    saveAndClose(false, false, false);
  }, [saveAndClose]);

  return (
    <CookieConsentContext.Provider
      value={{
        consent,
        hasDecided: consent !== null,
        isMarketingAllowed,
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

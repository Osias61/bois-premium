import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  SUPPORTED_LANGUAGES,
  TRANSLATIONS,
  type SupportedLanguage,
  type TranslationDictionary,
} from "@/i18n/translations";

const LANG_STORAGE_KEY = "bois_premium_lang_v1";

export function getLanguageFromPathname(pathname: string): SupportedLanguage | null {
  if (pathname === "/de" || pathname.startsWith("/de/")) return "de";
  if (pathname === "/nb" || pathname.startsWith("/nb/")) return "nb";
  if (pathname === "/fr" || pathname.startsWith("/fr/")) return "fr";
  return null;
}

export function stripLanguagePrefix(pathname: string): string {
  const match = pathname.match(/^\/(?:fr|de|nb)(?=\/|$)(.*)$/);
  if (!match) return pathname || "/";
  const rest = match[1] || "/";
  return rest.startsWith("/") ? rest : `/${rest}`;
}

export function getLocalizedPath(path: string, lang: SupportedLanguage): string {
  const clean = stripLanguagePrefix(path.startsWith("/") ? path : `/${path}`);
  if (clean.startsWith("/admin") || lang === "fr") {
    return clean;
  }
  return clean === "/" ? `/${lang}` : `/${lang}${clean}`;
}

export function getRouteBasename(pathname: string, language: SupportedLanguage): string {
  const clean = stripLanguagePrefix(pathname);
  if (clean.startsWith("/admin")) return "";
  return language === "de" || language === "nb" ? `/${language}` : "";
}

interface LanguageContextValue {
  language: SupportedLanguage;
  routeBasename: string;
  setLanguage: (lang: SupportedLanguage) => void;
  t: TranslationDictionary;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function detectInitialLanguage(): SupportedLanguage {
  try {
    if (typeof window !== "undefined") {
      const urlLang = getLanguageFromPathname(window.location.pathname);
      if (urlLang) {
        localStorage.setItem(LANG_STORAGE_KEY, urlLang);
        return urlLang;
      }
      // On /admin, respect stored preference
      if (window.location.pathname.startsWith("/admin")) {
        const stored = localStorage.getItem(LANG_STORAGE_KEY);
        if (stored === "fr" || stored === "de" || stored === "nb") {
          return stored;
        }
      }
    }
  } catch {
    // Fallback FR
  }
  return "fr";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<SupportedLanguage>(detectInitialLanguage);
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== "undefined" ? window.location.pathname : "/",
  );

  // Normalize explicit /fr prefix in URL to clean root path
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (
      window.location.pathname === "/fr" ||
      window.location.pathname.startsWith("/fr/")
    ) {
      const clean = stripLanguagePrefix(window.location.pathname);
      const target = `${clean}${window.location.search}${window.location.hash}`;
      window.history.replaceState(null, "", target);
      setPathname(clean);
    }
  }, []);

  // Keep language synced on browser back/forward navigation
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handlePopState = () => {
      const nextPath = window.location.pathname;
      setPathname(nextPath);
      if (nextPath.startsWith("/admin")) return;
      const urlLang = getLanguageFromPathname(nextPath);
      const resolvedLang: SupportedLanguage = urlLang ?? "fr";
      setLanguageState(resolvedLang);
      try {
        localStorage.setItem(LANG_STORAGE_KEY, resolvedLang);
      } catch {
        // Ignore storage error
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const setLanguage = useCallback((lang: SupportedLanguage) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage error
    }

    if (typeof window !== "undefined") {
      const currentPath = window.location.pathname;
      if (!stripLanguagePrefix(currentPath).startsWith("/admin")) {
        const nextPath = getLocalizedPath(currentPath, lang);
        const nextFullUrl = `${nextPath}${window.location.search}${window.location.hash}`;
        if (
          nextFullUrl !==
          `${window.location.pathname}${window.location.search}${window.location.hash}`
        ) {
          window.history.pushState(null, "", nextFullUrl);
          setPathname(nextPath);
        }
      }
    }
  }, []);

  useEffect(() => {
    const meta = SUPPORTED_LANGUAGES.find((l) => l.code === language);
    if (meta) {
      document.documentElement.lang = meta.htmlLang;
    }
  }, [language]);

  const routeBasename = getRouteBasename(pathname, language);

  return (
    <LanguageContext.Provider
      value={{
        language,
        routeBasename,
        setLanguage,
        t: TRANSLATIONS[language],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage doit être utilisé dans LanguageProvider");
  }
  return ctx;
}

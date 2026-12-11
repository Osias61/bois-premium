import { useEffect } from "react";
import { getLocalizedPath, useLanguage } from "@/context/LanguageContext";
import { SUPPORTED_LANGUAGES } from "@/i18n/translations";

interface SeoHeadProps {
  title?: string;
  description?: string;
  canonicalPath?: string;
  ogImage?: string;
  ogType?: "website" | "product";
  noIndex?: boolean;
  structuredData?: Record<string, unknown> | Record<string, unknown>[];
}

const SITE_ORIGIN = "https://www.bois-premium.com";

function upsertMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertAlternateLink(hreflang: string, href: string) {
  let el = document.head.querySelector(`link[rel="alternate"][hreflang="${hreflang}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "alternate");
    el.setAttribute("hreflang", hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

export function SeoHead({
  title,
  description,
  canonicalPath = "/",
  ogImage,
  ogType = "website",
  noIndex = false,
  structuredData,
}: SeoHeadProps) {
  const { language, t } = useLanguage();

  useEffect(() => {
    const finalTitle = title ?? t.seo.homeTitle;
    const finalDescription = description ?? t.seo.homeDescription;
    const normalizedPath = canonicalPath.startsWith("/") ? canonicalPath : `/${canonicalPath}`;
    const canonicalUrl = `${SITE_ORIGIN}${getLocalizedPath(normalizedPath, language)}`;
    const frUrl = `${SITE_ORIGIN}${getLocalizedPath(normalizedPath, "fr")}`;
    const deUrl = `${SITE_ORIGIN}${getLocalizedPath(normalizedPath, "de")}`;
    const nbUrl = `${SITE_ORIGIN}${getLocalizedPath(normalizedPath, "nb")}`;
    const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === language);
    const resolvedOgImage = ogImage
      ? ogImage.startsWith("http")
        ? ogImage
        : `${SITE_ORIGIN}${ogImage}`
      : `${SITE_ORIGIN}/hero-bois.jpg`;

    document.documentElement.lang = language === "nb" ? "nb" : language;
    document.title = finalTitle;
    upsertMeta("name", "description", finalDescription);
    upsertMeta("name", "keywords", t.seo.keywords);
    upsertMeta(
      "name",
      "robots",
      noIndex
        ? "noindex, nofollow"
        : "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
    );

    upsertMeta("property", "og:title", finalTitle);
    upsertMeta("property", "og:description", finalDescription);
    upsertMeta("property", "og:url", canonicalUrl);
    upsertMeta("property", "og:site_name", "Bois Premium");
    upsertMeta("property", "og:type", ogType);
    upsertMeta("property", "og:image", resolvedOgImage);
    upsertMeta("property", "og:image:alt", finalTitle);
    if (langMeta) {
      upsertMeta("property", "og:locale", langMeta.ogLocale);
    }

    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", finalTitle);
    upsertMeta("name", "twitter:description", finalDescription);
    upsertMeta("name", "twitter:image", resolvedOgImage);

    let canonicalEl = document.head.querySelector('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement("link");
      canonicalEl.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute("href", canonicalUrl);

    if (!noIndex) {
      upsertAlternateLink("fr", frUrl);
      upsertAlternateLink("de", deUrl);
      upsertAlternateLink("nb", nbUrl);
      upsertAlternateLink("x-default", frUrl);
    }

    const existingJsonLd = document.getElementById("seo-json-ld");
    if (structuredData) {
      const script = existingJsonLd ?? document.createElement("script");
      script.id = "seo-json-ld";
      script.setAttribute("type", "application/ld+json");
      script.textContent = JSON.stringify(structuredData);
      if (!existingJsonLd) {
        document.head.appendChild(script);
      }
    } else if (existingJsonLd) {
      existingJsonLd.remove();
    }
  }, [title, description, canonicalPath, ogImage, ogType, noIndex, structuredData, language, t]);

  return null;
}

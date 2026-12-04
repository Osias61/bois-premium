import { useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { SUPPORTED_LANGUAGES } from "@/i18n/translations";

interface SeoHeadProps {
  title?: string;
  description?: string;
  canonicalPath?: string;
  noIndex?: boolean;
  structuredData?: Record<string, unknown> | Record<string, unknown>[];
}

const SITE_ORIGIN = "https://bois-premium.vercel.app";

function upsertMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function SeoHead({
  title,
  description,
  canonicalPath = "/",
  noIndex = false,
  structuredData,
}: SeoHeadProps) {
  const { language, t } = useLanguage();

  useEffect(() => {
    const finalTitle = title ?? t.seo.homeTitle;
    const finalDescription = description ?? t.seo.homeDescription;
    const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;
    const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === language);

    document.title = finalTitle;
    upsertMeta("name", "description", finalDescription);
    upsertMeta("name", "keywords", t.seo.keywords);
    upsertMeta(
      "name",
      "robots",
      noIndex ? "noindex, nofollow" : "index, follow, max-image-preview:large",
    );

    upsertMeta("property", "og:title", finalTitle);
    upsertMeta("property", "og:description", finalDescription);
    upsertMeta("property", "og:url", canonicalUrl);
    upsertMeta("property", "og:site_name", "Bois Premium");
    upsertMeta("property", "og:type", "website");
    upsertMeta("property", "og:image", `${SITE_ORIGIN}/hero-bois.jpg`);
    if (langMeta) {
      upsertMeta("property", "og:locale", langMeta.ogLocale);
    }

    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", finalTitle);
    upsertMeta("name", "twitter:description", finalDescription);
    upsertMeta("name", "twitter:image", `${SITE_ORIGIN}/hero-bois.jpg`);

    let canonicalEl = document.head.querySelector('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement("link");
      canonicalEl.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute("href", canonicalUrl);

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
  }, [title, description, canonicalPath, noIndex, structuredData, language, t]);

  return null;
}

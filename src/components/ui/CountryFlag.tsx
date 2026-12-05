import type { SupportedLanguage } from "@/i18n/translations";

interface CountryFlagProps {
  code: SupportedLanguage;
  className?: string;
}

export function CountryFlag({ code, className = "h-4 w-5" }: CountryFlagProps) {
  if (code === "fr") {
    return (
      <svg
        viewBox="0 0 24 18"
        aria-hidden="true"
        className={`shrink-0 rounded-[3px] shadow-xs ring-1 ring-black/10 ${className}`}
      >
        <rect width="8" height="18" x="0" y="0" fill="#0055A4" />
        <rect width="8" height="18" x="8" y="0" fill="#FFFFFF" />
        <rect width="8" height="18" x="16" y="0" fill="#EF4135" />
      </svg>
    );
  }

  if (code === "de") {
    return (
      <svg
        viewBox="0 0 24 18"
        aria-hidden="true"
        className={`shrink-0 rounded-[3px] shadow-xs ring-1 ring-black/10 ${className}`}
      >
        <rect width="24" height="6" x="0" y="0" fill="#18181B" />
        <rect width="24" height="6" x="0" y="6" fill="#DD0000" />
        <rect width="24" height="6" x="0" y="12" fill="#FFCE00" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 18"
      aria-hidden="true"
      className={`shrink-0 rounded-[3px] shadow-xs ring-1 ring-black/10 ${className}`}
    >
      <rect width="24" height="18" fill="#BA0C2F" />
      <rect width="4.5" height="18" x="6.5" y="0" fill="#FFFFFF" />
      <rect width="24" height="4.5" x="0" y="6.75" fill="#FFFFFF" />
      <rect width="2.5" height="18" x="7.5" y="0" fill="#00205B" />
      <rect width="24" height="2.5" x="0" y="7.75" fill="#00205B" />
    </svg>
  );
}

import type { SupportedLanguage } from "@/i18n/translations";

interface CountryFlagProps {
  code: SupportedLanguage;
  className?: string;
}

export function CountryFlag({ code, className = "h-4 w-5" }: CountryFlagProps) {
  if (code === "fr") {
    const heightClass = className
      .split(/\s+/)
      .find((cls) => cls.startsWith("h-")) ?? "h-4";
    return (
      <svg
        viewBox="0 0 46 18"
        aria-hidden="true"
        className={`shrink-0 w-auto ${heightClass}`}
      >
        <rect width="18" height="18" x="0" y="0" rx="3" fill="#D52B1E" />
        <rect width="3.6" height="10.8" x="7.2" y="3.6" fill="#FFFFFF" />
        <rect width="10.8" height="3.6" x="3.6" y="7.2" fill="#FFFFFF" />
        <clipPath id="fr-flag-clip">
          <rect width="24" height="18" x="22" y="0" rx="3" />
        </clipPath>
        <g clipPath="url(#fr-flag-clip)">
          <rect width="8" height="18" x="22" y="0" fill="#0055A4" />
          <rect width="8" height="18" x="30" y="0" fill="#FFFFFF" />
          <rect width="8" height="18" x="38" y="0" fill="#EF4135" />
        </g>
        <rect
          width="24"
          height="18"
          x="22"
          y="0"
          rx="3"
          fill="none"
          stroke="rgba(0,0,0,0.1)"
          strokeWidth="0.8"
        />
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

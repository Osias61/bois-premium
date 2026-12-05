import { cn } from "@/lib/utils";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps["size"]>, string> = {
  sm: "h-8 w-8",
  md: "h-10 w-10 sm:h-11 sm:w-11",
  lg: "h-12 w-12",
};

export function BrandLogo({ size = "md", className }: BrandLogoProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl transition-transform duration-200",
        SIZE_CLASSES[size],
        className,
      )}
    >
      <img
        src="/logo-bois-premium.png"
        alt=""
        aria-hidden="true"
        decoding="async"
        className="h-full w-full object-contain drop-shadow-[0_2px_4px_rgba(35,25,22,0.14)]"
      />
    </span>
  );
}

interface ProductBrandWatermarkProps {
  size?: "card" | "detail";
}

export function ProductBrandWatermark({
  size = "card",
}: ProductBrandWatermarkProps) {
  const isDetail = size === "detail";
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none select-none absolute z-10 inline-flex items-center rounded-full border border-white/80 bg-card/90 shadow-[0_4px_14px_rgba(35,25,22,0.16)] backdrop-blur-md",
        isDetail
          ? "right-3.5 bottom-3.5 gap-2 px-3 py-1.5"
          : "right-2.5 bottom-2.5 gap-1.5 px-2 py-1",
      )}
    >
      <img
        src="/logo-bois-premium.png"
        alt=""
        decoding="async"
        className={cn(
          "shrink-0 object-contain",
          isDetail ? "h-5 w-5 sm:h-6 sm:w-6" : "h-4 w-4 sm:h-4.5 sm:w-4.5",
        )}
      />
      <span
        className={cn(
          "font-serif font-bold tracking-tight text-wood",
          isDetail ? "text-xs sm:text-sm" : "text-[10px] sm:text-[11px]",
        )}
      >
        Bois Premium
      </span>
    </span>
  );
}

import { useId } from "react";
import { cn } from "@/lib/utils";

interface TrustStarsProps {
  rating: number;
  size?: "xs" | "sm" | "md";
  className?: string;
}

const SIZE_CLASSES = {
  xs: "h-4 w-4 rounded-[2px]",
  sm: "h-[18px] w-[18px] rounded-[2px]",
  md: "h-6 w-6 rounded-[3px]",
} as const;

const ICON_CLASSES = {
  xs: "h-2.5 w-2.5",
  sm: "h-3 w-3",
  md: "h-4 w-4",
} as const;

export function TrustStars({ rating, size = "sm", className }: TrustStarsProps) {
  const gradPrefix = useId();
  const clamped = Math.max(0, Math.min(5, rating));

  return (
    <span
      className={cn("inline-flex items-center gap-[3px]", className)}
      aria-hidden="true"
    >
      {[0, 1, 2, 3, 4].map((index) => {
        const fillRatio = Math.max(0, Math.min(1, clamped - index));
        const fillPercent = Math.round(fillRatio * 100);
        const gradId = `${gradPrefix}-star-${index}`;

        return (
          <span
            key={index}
            className={cn(
              "relative inline-flex shrink-0 items-center justify-center overflow-hidden",
              SIZE_CLASSES[size],
            )}
            style={{
              background:
                fillPercent >= 100
                  ? "#00b67a"
                  : fillPercent <= 0
                    ? "#dcdce6"
                    : `linear-gradient(90deg, #00b67a ${fillPercent}%, #dcdce6 ${fillPercent}%)`,
            }}
          >
            <svg
              viewBox="0 0 24 24"
              className={cn("fill-white text-white", ICON_CLASSES[size])}
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={gradId} x1="0" x2="1" y1="0" y2="0">
                  <stop offset="100%" stopColor="#ffffff" />
                </linearGradient>
              </defs>
              <path
                fill={`url(#${gradId})`}
                d="M12 2.25l2.82 5.71 6.3.92-4.56 4.44 1.08 6.28L12 16.64l-5.64 2.96 1.08-6.28L2.88 8.88l6.3-.92L12 2.25z"
              />
            </svg>
          </span>
        );
      })}
    </span>
  );
}

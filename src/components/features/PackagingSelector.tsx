import { Calculator, Check, Minus, Plus } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  localizePackagingOption,
  localizePackUnit,
} from "@/i18n/productLocalization";
import { calculateCustomPackQuote } from "@/lib/compressedPricing";
import { cn, formatPrice } from "@/lib/utils";
import type { PackagingOption } from "@/types";

export type PackagingSelection =
  | { mode: "option"; option: PackagingOption }
  | { mode: "custom"; packCount: number };

interface PackagingSelectorProps {
  options: PackagingOption[];
  selection: PackagingSelection;
  onChange: (next: PackagingSelection) => void;
}

const PRESET_COUNTS = [5, 10, 20, 30, 40, 50, 60];

export function PackagingSelector({
  options,
  selection,
  onChange,
}: PackagingSelectorProps) {
  const { language, t } = useLanguage();

  if (options.length === 0) return null;

  const sorted = [...options].sort((a, b) => a.packCount - b.packCount);
  const baseUnitLabel = sorted[0].unitLabel || "pack";
  const pluralUnit = localizePackUnit(baseUnitLabel, 2, language);

  const customPackCount =
    selection.mode === "custom" ? selection.packCount : Math.min(20, sorted[0].packCount);
  const customQuote = calculateCustomPackQuote(sorted, customPackCount);

  return (
    <fieldset className="mt-6 space-y-2.5">
      <legend className="text-xs font-extrabold uppercase tracking-wider text-foreground">
        {t.product.conditioningLegend}
      </legend>

      <div className="space-y-2.5">
        {sorted.map((opt) => {
          const localizedOpt = localizePackagingOption(opt, language);
          const isSelected =
            selection.mode === "option" && selection.option.id === opt.id;
          const unitPriceCents = Math.round(opt.priceCents / Math.max(1, opt.packCount));
          const optUnit = localizePackUnit(opt.unitLabel, opt.packCount, language);

          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChange({ mode: "option", option: opt })}
              className={cn(
                "flex w-full items-start justify-between gap-3 rounded-xl border-2 p-3.5 text-left transition-all sm:p-4",
                isSelected
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border bg-card hover:border-primary/40",
              )}
            >
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-muted-foreground/40 bg-card",
                  )}
                >
                  {isSelected && <span className="h-2 w-2 rounded-full bg-current" />}
                </span>

                <div className="min-w-0">
                  <p
                    className={cn(
                      "text-base font-bold leading-snug",
                      isSelected ? "text-primary" : "text-foreground",
                    )}
                  >
                    {localizedOpt.label}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-foreground/80">
                    {opt.packCount} {optUnit} • {opt.weightKg} kg —{" "}
                    <span className="font-mono font-semibold">
                      {formatPrice(unitPriceCents)} / {localizedOpt.unitLabel}
                    </span>
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-accent">
                    <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {localizedOpt.deliveryNote ?? t.product.freeDelivery}
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <span
                  className={cn(
                    "block font-mono text-lg font-extrabold tabular-nums sm:text-xl",
                    isSelected ? "text-primary" : "text-foreground",
                  )}
                >
                  {formatPrice(opt.priceCents)}
                </span>
                {opt.compareAtPriceCents && opt.compareAtPriceCents > opt.priceCents ? (
                  <span className="block font-mono text-xs text-muted-foreground line-through tabular-nums">
                    {formatPrice(opt.compareAtPriceCents)}
                  </span>
                ) : null}
              </div>
            </button>
          );
        })}

        {/* Option quantité personnalisée au pack / carton */}
        <div
          className={cn(
            "rounded-xl border-2 transition-all",
            selection.mode === "custom"
              ? "border-primary bg-primary/5 shadow-sm"
              : "border-border bg-card hover:border-primary/40",
          )}
        >
          <button
            type="button"
            role="radio"
            aria-checked={selection.mode === "custom"}
            onClick={() =>
              onChange({
                mode: "custom",
                packCount: customPackCount,
              })
            }
            className="flex w-full items-start justify-between gap-3 p-3.5 text-left sm:p-4"
          >
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className={cn(
                  "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                  selection.mode === "custom"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-muted-foreground/40 bg-card",
                )}
              >
                {selection.mode === "custom" && (
                  <span className="h-2 w-2 rounded-full bg-current" />
                )}
              </span>

              <div>
                <p
                  className={cn(
                    "inline-flex items-center gap-1.5 text-base font-bold leading-snug",
                    selection.mode === "custom" ? "text-primary" : "text-foreground",
                  )}
                >
                  <Calculator className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {t.product.customPackTitle} ({pluralUnit})
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {t.product.customPackSubtitle}
                </p>
              </div>
            </div>

            {customQuote && (
              <span
                className={cn(
                  "shrink-0 font-mono text-lg font-extrabold tabular-nums sm:text-xl",
                  selection.mode === "custom" ? "text-primary" : "text-foreground",
                )}
              >
                {formatPrice(customQuote.totalCents)}
              </span>
            )}
          </button>

          {selection.mode === "custom" && customQuote && (
            <div className="border-t border-primary/20 px-3.5 pt-3 pb-4 sm:px-4">
              <div className="flex flex-wrap items-center gap-3">
                <label
                  htmlFor="custom-pack-input"
                  className="text-xs font-bold uppercase tracking-wide text-foreground"
                >
                  {t.product.customPackCountLabel} ({pluralUnit}) :
                </label>

                <div className="inline-flex items-center rounded-lg border border-input bg-card">
                  <button
                    type="button"
                    aria-label="-"
                    onClick={() =>
                      onChange({
                        mode: "custom",
                        packCount: Math.max(1, customQuote.packCount - 1),
                      })
                    }
                    disabled={customQuote.packCount <= 1}
                    className="flex h-10 w-10 items-center justify-center rounded-l-lg text-foreground hover:bg-muted disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <input
                    id="custom-pack-input"
                    type="number"
                    min={1}
                    max={500}
                    value={customQuote.packCount}
                    onChange={(e) => {
                      const val = Number.parseInt(e.target.value, 10);
                      onChange({
                        mode: "custom",
                        packCount: Number.isFinite(val) ? Math.max(1, Math.min(500, val)) : 1,
                      });
                    }}
                    className="h-10 w-16 border-x border-input bg-transparent text-center font-mono text-sm font-bold text-foreground focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="+"
                    onClick={() =>
                      onChange({
                        mode: "custom",
                        packCount: Math.min(500, customQuote.packCount + 1),
                      })
                    }
                    disabled={customQuote.packCount >= 500}
                    className="flex h-10 w-10 items-center justify-center rounded-r-lg text-foreground hover:bg-muted disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {PRESET_COUNTS.map((preset) => {
                  const activePreset = customQuote.packCount === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onChange({ mode: "custom", packCount: preset })}
                      className={cn(
                        "rounded-full border px-2.5 py-1 font-mono text-xs font-bold transition-colors",
                        activePreset
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-foreground hover:border-primary/50",
                      )}
                    >
                      {preset} {localizePackUnit(baseUnitLabel, preset, language)}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 rounded-lg border border-primary/20 bg-card/80 p-3 text-xs leading-relaxed text-foreground">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <strong>
                      {customQuote.packCount}{" "}
                      {localizePackUnit(customQuote.unitLabel, customQuote.packCount, language)}
                    </strong>{" "}
                    (~{customQuote.weightKg} kg) — {t.product.customPackBaseLabel} :{" "}
                    <span className="font-semibold">
                      {localizePackagingOption(customQuote.referenceTier, language).label} (
                      {formatPrice(customQuote.referenceTier.priceCents)})
                    </span>
                  </span>
                  <span className="font-mono font-bold text-primary">
                    {formatPrice(customQuote.totalCents)} {t.product.ttcLabel}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {t.product.customPackUnitRate} :{" "}
                  <span className="font-mono font-semibold text-foreground">
                    {formatPrice(customQuote.unitPriceCents)} /{" "}
                    {localizePackUnit(customQuote.unitLabel, 1, language)}
                  </span>
                  {customQuote.cappedToTier
                    ? ` • ${t.product.customPackCappedNote} (${localizePackagingOption(customQuote.cappedToTier, language).label})`
                    : ""}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </fieldset>
  );
}

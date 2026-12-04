// src/components/ui/logo.tsx
"use client";

import { useLocale } from "@/components/i18n/LocaleProvider";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  showText?: boolean;
  tone?: "default" | "inverse";
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
};

export function LogoEmblem({
  size = "md",
  className,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizeClasses = {
    sm: "h-8 w-8",
    md: "h-10 w-10 md:h-11 md:w-11",
    lg: "h-14 w-14",
  }[size];

  return (
    <div
      className={cn(
        "group relative flex shrink-0 items-center justify-center rounded-xl bg-[#163300] ring-1 ring-white/25 transition-transform duration-300 ease-out group-hover:scale-105",
        sizeClasses,
        className
      )}
    >
      {/* F€ brand mark — matches the favicon and social profiles */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 h-full w-full transition-transform duration-300 ease-out group-hover:scale-105"
        aria-hidden="true"
      >
        <text
          x="32"
          y="33"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#FFFFFF"
          fontSize="46"
          fontWeight="700"
          letterSpacing="-1.5"
          className="font-display"
        >
          F€
        </text>
      </svg>
    </div>
  );
}

export default function Logo({
  className,
  showText = true,
  tone = "default",
  size = "md",
  showTagline = true,
}: LogoProps) {
  const isInverse = tone === "inverse";

  // Gracefully handle locale (falls back safely if context is absent)
  let isEnglish = false;
  try {
    const { locale } = useLocale();
    isEnglish = locale === "en";
  } catch {
    isEnglish = false;
  }

  const tagline = isEnglish ? "Banks · Europe · IBAN" : "Bancos · Europa · IBAN";

  return (
    <div className={cn("group inline-flex items-center gap-3.5 select-none", className)}>
      <LogoEmblem size={size} />

      {showText ? (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1">
            <span
              className={cn(
                "font-display text-xl md:text-2xl font-black tracking-tight transition-colors",
                isInverse ? "text-secondary-foreground" : "text-foreground"
              )}
            >
              Finanzas
            </span>
            <span className="relative inline-flex items-center justify-center rounded-md bg-primary px-1.5 py-0.5 text-xs font-black tracking-wider text-primary-foreground shadow-sm">
              EU
            </span>
          </div>

          {showTagline ? (
            <p
              className={cn(
                "mt-1 whitespace-nowrap text-[9px] md:text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors",
                isInverse ? "text-primary-light/90" : "text-muted-foreground"
              )}
            >
              {tagline}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

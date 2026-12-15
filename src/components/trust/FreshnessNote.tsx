// src/components/trust/FreshnessNote.tsx
// Visible freshness: shows when the data on a page was last checked
// against official sources, with a link to the methodology. The date is
// always passed in from the data file that owns it (single source of
// truth) — never hard-code a date here or at the call site.

import Link from "next/link";
import { ShieldCheck } from "lucide-react";

import type { Locale } from "@/lib/i18n";
import { withLocale } from "@/lib/i18n";
import { formatIsoYmdToLocaleDate } from "@/lib/seo";

export default function FreshnessNote({
  locale,
  dateIso,
  label,
  className = "",
}: {
  locale: Locale;
  /** ISO date (YYYY-MM-DD) from the owning data file; omit if unverified. */
  dateIso?: string;
  /** What was checked, e.g. "Tipos de ahorro" / "Savings rates". */
  label: string;
  className?: string;
}) {
  const formatted = dateIso
    ? formatIsoYmdToLocaleDate(dateIso, locale === "en" ? "en-GB" : "es-ES")
    : undefined;

  const text = formatted
    ? locale === "en"
      ? `${label} checked against official sources on ${formatted}.`
      : `${label}: comprobado en fuentes oficiales el ${formatted}.`
    : locale === "en"
      ? `${label}: not yet verified against official sources — treat as unconfirmed.`
      : `${label}: aún sin verificar en fuentes oficiales; trátalo como sin confirmar.`;

  return (
    <p
      className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-relaxed text-muted-foreground ${className}`}
    >
      <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden />
      <span>{text}</span>
      <Link
        href={withLocale("/metodologia", locale)}
        className="font-semibold text-primary underline-offset-4 hover:underline"
      >
        {locale === "en" ? "How we verify" : "Cómo verificamos"}
      </Link>
    </p>
  );
}

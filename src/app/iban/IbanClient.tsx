"use client";

// src/app/iban/IbanClient.tsx
// IBAN validator (ES + EN). Validation is 100% client-side via
// src/lib/ibanValidate.ts; country data from src/lib/ibanCountries.ts
// (single source of truth, same as the per-country pages and the embed
// widget). IBANs are never sent, logged or stored: no localStorage
// history, and the share link carries only the country, never the IBAN.

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Check,
  ClipboardPaste,
  Copy,
  Globe,
  Link2,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import Container from "@/components/layout/Container";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { publishedBanks } from "@/lib/banks";
import { getBankBic } from "@/lib/bankBic";
import { identifyBankSlug } from "@/lib/ibanBankCodes";
import {
  formatIban,
  getIbanCountry,
  type IbanCountryData,
} from "@/lib/ibanCountries";
import { validateIban, type IbanValidation } from "@/lib/ibanValidate";
import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const EXAMPLE_COUNTRIES = ["ES", "NL", "DE", "GB", "FR", "MA"];

type Copy = Record<string, string>;

const COPY: Record<Locale, Copy> = {
  es: {
    badge: "Validador IBAN · ISO 13616",
    titleA: "Comprueba un",
    titleB: "IBAN",
    description:
      "Pega un IBAN y te decimos al instante si es válido, de qué país y banco es, y cómo se divide. Si falla, te decimos exactamente por qué.",
    privacy:
      "Validación 100% en tu navegador: el IBAN no se envía, no se guarda y no se registra en ningún servidor.",
    single: "Individual",
    bulk: "Masivo",
    paste: "Pegar",
    clear: "Limpiar",
    example: "Ejemplo",
    bulkPlaceholder: "Pega un IBAN por línea…",
    valid: "IBAN válido",
    invalid: "IBAN no válido",
    sepaYes: "Zona SEPA",
    sepaRecent: "SEPA reciente: confirma con tu banco",
    sepaNo: "Fuera de SEPA (pago internacional)",
    length: "Longitud",
    chars: "caracteres",
    currency: "Moneda",
    issuingBank: "Banco emisor",
    bankNotIdentified: "No identificado por su código",
    viewFicha: "Ver ficha",
    viewBic: "Ver BIC/SWIFT",
    bicVerified: "BIC verificado",
    structure: "Estructura de este IBAN",
    country: "País",
    checkDigits: "Dígitos de control",
    copyFormatted: "Copiar IBAN formateado",
    shareCountry: "Copiar enlace (solo país)",
    shareNote:
      "El enlace compartido lleva solo el país, nunca tu IBAN completo, por privacidad.",
    copied: "Copiado",
    countryPage: "Guía IBAN de",
    reasonSymbols:
      "Contiene caracteres no válidos. Un IBAN solo lleva letras y números (los espacios dan igual).",
    reasonPrefix:
      "No empieza como un IBAN: debe empezar con 2 letras de país y 2 dígitos de control (por ejemplo ES21…).",
    reasonUnknownCountry:
      "El código de país no está en los 52 países que cubre nuestro validador. Comprueba las dos primeras letras.",
    reasonLength: "Longitud incorrecta para este país.",
    reasonLengthDetail: "Un IBAN de {country} tiene {expected} caracteres y este tiene {actual}.",
    reasonCheck:
      "Los dígitos de control no cuadran (módulo 97): hay un error al copiar algún número o letra.",
    progress: "{actual} de {expected} caracteres",
    recent: "Recientes (solo en esta pestaña)",
    educationTitle: "¿Necesitas abrir una cuenta?",
    educationDesc:
      "Nuestro asistente te dice qué bancos te aceptan según tu residencia y tus documentos, con requisitos verificados en webs oficiales.",
    educationCta: "¿Qué banco me acepta?",
    bulkValid: "válidos",
    bulkOf: "de",
  },
  en: {
    badge: "IBAN validator · ISO 13616",
    titleA: "Check an",
    titleB: "IBAN",
    description:
      "Paste an IBAN and we instantly tell you whether it is valid, which country and bank it belongs to, and how it breaks down. If it fails, we tell you exactly why.",
    privacy:
      "100% validated in your browser: the IBAN is never sent, stored or logged on any server.",
    single: "Single",
    bulk: "Bulk",
    paste: "Paste",
    clear: "Clear",
    example: "Example",
    bulkPlaceholder: "Paste one IBAN per line…",
    valid: "Valid IBAN",
    invalid: "Invalid IBAN",
    sepaYes: "SEPA area",
    sepaRecent: "Recently joined SEPA: confirm with your bank",
    sepaNo: "Outside SEPA (international payment)",
    length: "Length",
    chars: "characters",
    currency: "Currency",
    issuingBank: "Issuing bank",
    bankNotIdentified: "Not identified from its code",
    viewFicha: "View profile",
    viewBic: "View BIC/SWIFT",
    bicVerified: "Verified BIC",
    structure: "Structure of this IBAN",
    country: "Country",
    checkDigits: "Check digits",
    copyFormatted: "Copy formatted IBAN",
    shareCountry: "Copy link (country only)",
    shareNote:
      "The shared link carries only the country, never your full IBAN, for privacy.",
    copied: "Copied",
    countryPage: "IBAN guide for",
    reasonSymbols:
      "It contains invalid characters. An IBAN only has letters and numbers (spaces are fine).",
    reasonPrefix:
      "It does not start like an IBAN: it must begin with a 2-letter country code and 2 check digits (for example ES21…).",
    reasonUnknownCountry:
      "The country code is not among the 52 countries our validator covers. Check the first two letters.",
    reasonLength: "Wrong length for this country.",
    reasonLengthDetail: "An IBAN from {country} has {expected} characters and this one has {actual}.",
    reasonCheck:
      "The check digits do not match (mod-97): a number or letter was copied wrong.",
    progress: "{actual} of {expected} characters",
    recent: "Recent (this tab only)",
    educationTitle: "Need to open an account?",
    educationDesc:
      "Our assistant tells you which banks will accept you based on your residence and documents, with requirements verified on official websites.",
    educationCta: "Which bank will accept me?",
    bulkValid: "valid",
    bulkOf: "of",
  },
};

function countryName(country: IbanCountryData, locale: Locale): string {
  return locale === "en" ? country.nameEn : country.nameEs;
}

function maskIban(clean: string): string {
  if (clean.length <= 8) return formatIban(clean);
  return `${clean.slice(0, 4)} •••• •••• ${clean.slice(-4)}`;
}

export default function IbanClient() {
  const { locale } = useLocale();
  const es = locale === "es";
  const copy = COPY[locale];
  const [rawInput, setRawInput] = useState("");
  const [bulkInput, setBulkInput] = useState("");
  const [isBulkMode, setIsBulkMode] = useState(false);
  const [exampleCountry, setExampleCountry] = useState("ES");
  const [recent, setRecent] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const clean = useMemo(
    () => rawInput.replace(/[\s-]/g, "").toUpperCase(),
    [rawInput],
  );
  const displayInput = useMemo(() => formatIban(clean), [clean]);
  const result: IbanValidation = useMemo(
    () => validateIban(rawInput),
    [rawInput],
  );

  // Prefill country from share link (?pais=es / ?country=es) — country
  // only, never a full IBAN.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = (params.get("pais") ?? params.get("country") ?? "")
      .toUpperCase()
      .slice(0, 2);
    if (code && getIbanCountry(code)) setExampleCountry(code);
  }, []);

  useEffect(() => {
    if (result.status !== "valid") return;
    setRecent((prev) =>
      prev.includes(result.clean)
        ? prev
        : [result.clean, ...prev].slice(0, 6),
    );
  }, [result]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(copy.copied);
    } catch {
      showToast(copy.copied);
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setRawInput(text);
    } catch {
      inputRef.current?.focus();
    }
  };

  const detectedCountry =
    result.status !== "empty" && "country" in result
      ? result.country
      : undefined;

  const bankSlug =
    result.status === "valid"
      ? identifyBankSlug(
          result.clean,
          result.country.segments.map((s) => s.value.length),
        )
      : undefined;
  const bank = bankSlug
    ? publishedBanks.find((b) => b.slug === bankSlug)
    : undefined;
  const bankBic = bankSlug ? getBankBic(bankSlug) : undefined;

  const bulkResults = useMemo(
    () =>
      bulkInput
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => ({ line, res: validateIban(line) })),
    [bulkInput],
  );
  const bulkValidCount = bulkResults.filter(
    (r) => r.res.status === "valid",
  ).length;

  const reasonText = (): string | null => {
    if (result.status !== "invalid") return null;
    switch (result.reason) {
      case "symbols":
        return copy.reasonSymbols;
      case "prefix":
        return copy.reasonPrefix;
      case "unknown-country":
        return copy.reasonUnknownCountry;
      case "length":
        return result.country
          ? `${copy.reasonLength} ${copy.reasonLengthDetail
              .replace("{country}", countryName(result.country, locale))
              .replace("{expected}", String(result.country.length))
              .replace("{actual}", String(result.clean.length))}`
          : copy.reasonLength;
      case "check-digits":
        return copy.reasonCheck;
      default:
        return null;
    }
  };

  const breakdown =
    result.status === "valid"
      ? (() => {
          const parts: Array<{ label: string; value: string }> = [
            {
              label: copy.country,
              value: `${result.clean.slice(0, 2)} · ${countryName(result.country, locale)}`,
            },
            { label: copy.checkDigits, value: result.clean.slice(2, 4) },
          ];
          let offset = 4;
          for (const segment of result.country.segments) {
            const value = result.clean.slice(
              offset,
              offset + segment.value.length,
            );
            parts.push({
              label: es ? segment.es : segment.en,
              value,
            });
            offset += segment.value.length;
          }
          return parts;
        })()
      : [];

  const sepaLabel = (country: IbanCountryData) =>
    country.sepa === "yes"
      ? copy.sepaYes
      : country.sepa === "recent"
        ? copy.sepaRecent
        : copy.sepaNo;

  return (
    <div className="bg-background pb-20 text-foreground">
      <Container className="max-w-5xl py-12">
        <header className="mx-auto mb-10 max-w-3xl space-y-5 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-foreground">
            <ShieldCheck className="h-4 w-4" />
            {copy.badge}
          </div>
          <h1 className="text-balance text-4xl font-black tracking-tight md:text-6xl">
            {copy.titleA}{" "}
            <span className="inline-block bg-accent px-3 py-2 text-accent-foreground">
              {copy.titleB}
            </span>
          </h1>
          <p className="text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            {copy.description}
          </p>
          <p className="mx-auto inline-flex max-w-xl items-start gap-2 text-left text-sm font-medium text-primary">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            {copy.privacy}
          </p>
        </header>

        <div className="mb-8 flex justify-center">
          <div className="inline-flex items-center gap-1 rounded-2xl border border-border bg-card p-1 shadow-soft">
            <button
              type="button"
              onClick={() => setIsBulkMode(false)}
              className={cn(
                "rounded-xl px-6 py-2 text-sm font-semibold transition-colors",
                !isBulkMode
                  ? "bg-secondary text-secondary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {copy.single}
            </button>
            <button
              type="button"
              onClick={() => setIsBulkMode(true)}
              className={cn(
                "rounded-xl px-6 py-2 text-sm font-semibold transition-colors",
                isBulkMode
                  ? "bg-secondary text-secondary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {copy.bulk}
            </button>
          </div>
        </div>

        {!isBulkMode ? (
          <section className="rounded-2xl bg-secondary p-5 text-secondary-foreground shadow-soft">
            <div className="flex items-center gap-3 rounded-xl border border-secondary-foreground/15 bg-secondary-foreground/5 px-5 py-4">
              <Search className="h-6 w-6 shrink-0 text-primary-light" />
              <input
                ref={inputRef}
                value={displayInput}
                onChange={(e) => setRawInput(e.target.value)}
                placeholder="ES21 0000 0000 0000…"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                aria-label="IBAN"
                className="min-w-0 flex-1 bg-transparent font-mono text-xl tracking-wide outline-none placeholder:text-secondary-foreground/40 md:text-3xl"
              />
              {rawInput ? (
                <button
                  type="button"
                  onClick={() => setRawInput("")}
                  className="shrink-0 rounded-xl border border-secondary-foreground/15 bg-secondary-foreground/5 p-2 transition-colors hover:bg-secondary-foreground/10"
                  aria-label={copy.clear}
                >
                  <X className="h-5 w-5" />
                </button>
              ) : null}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handlePaste}
                className="inline-flex items-center gap-2 rounded-full border border-secondary-foreground/20 px-4 py-2 text-sm font-semibold transition-colors hover:bg-secondary-foreground/10"
              >
                <ClipboardPaste className="h-4 w-4" />
                {copy.paste}
              </button>
              <span className="ml-1 text-xs font-semibold uppercase tracking-[0.18em] text-secondary-foreground/60">
                {copy.example}
              </span>
              {EXAMPLE_COUNTRIES.map((code) => {
                const country = getIbanCountry(code);
                if (!country) return null;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setExampleCountry(code);
                      setRawInput(country.example);
                    }}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-sm font-semibold transition-colors",
                      exampleCountry === code
                        ? "bg-accent text-accent-foreground"
                        : "border border-secondary-foreground/20 hover:bg-secondary-foreground/10",
                    )}
                  >
                    {code}
                  </button>
                );
              })}
              {detectedCountry ? (
                <span className="ml-auto text-sm font-medium text-secondary-foreground/80">
                  {copy.progress
                    .replace("{actual}", String(clean.length))
                    .replace("{expected}", String(detectedCountry.length))}
                </span>
              ) : null}
            </div>
          </section>
        ) : (
          <section>
            <Textarea
              value={bulkInput}
              onChange={(e) => setBulkInput(e.target.value)}
              placeholder={copy.bulkPlaceholder}
              className="min-h-[16rem] rounded-2xl border border-border bg-card p-6 font-mono text-base shadow-soft md:text-lg"
            />
            {bulkResults.length > 0 ? (
              <p className="mt-4 text-sm font-semibold text-primary">
                {bulkValidCount} {copy.bulkValid} {copy.bulkOf}{" "}
                {bulkResults.length}
              </p>
            ) : null}
            <div className="mt-3 space-y-3">
              {bulkResults.map(({ line, res }: { line: string; res: IbanValidation }) => (
                <div
                  key={line}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft"
                >
                  <span className="min-w-0 break-all font-mono text-sm">
                    {formatIban(line.replace(/[\s-]/g, "").toUpperCase())}
                  </span>
                  {res.status === "valid" ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-black uppercase tracking-[0.14em] text-accent-foreground">
                      <Check className="h-3.5 w-3.5" />
                      {countryName(res.country, locale)}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive px-3 py-1 text-xs font-black uppercase tracking-[0.14em] text-destructive-foreground">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {copy.invalid}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        <AnimatePresence mode="wait">
          {!isBulkMode && result.status === "invalid" ? (
            <motion.div
              key="iban-invalid"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="mt-8 flex items-start gap-3 rounded-2xl border border-destructive/40 bg-destructive/10 p-6 text-destructive"
              role="alert"
            >
              <AlertCircle className="mt-0.5 h-6 w-6 shrink-0" />
              <div>
                <p className="font-black">{copy.invalid}</p>
                <p className="mt-1 text-sm leading-relaxed">{reasonText()}</p>
                {detectedCountry ? (
                  <p className="mt-2 text-sm">
                    {countryName(detectedCountry, locale)} · {copy.length}:{" "}
                    {detectedCountry.length} {copy.chars} ·{" "}
                    {sepaLabel(detectedCountry)}
                  </p>
                ) : null}
              </div>
            </motion.div>
          ) : null}

          {!isBulkMode && result.status === "valid" ? (
            <motion.article
              key="iban-valid"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="mt-8 overflow-hidden rounded-2xl border border-border bg-card shadow-soft"
            >
              <div className="flex flex-col gap-5 border-b-2 border-border p-6 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6 md:p-8">
                <div
                  aria-hidden
                  className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-secondary font-mono text-2xl font-black tracking-widest text-accent"
                >
                  {result.country.code}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-balance text-3xl font-black tracking-tight">
                    {countryName(result.country, locale)}
                  </h2>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-primary">
                    <span className="inline-flex items-center gap-1.5">
                      <Globe className="h-4 w-4" />
                      {sepaLabel(result.country)}
                    </span>
                    <span>
                      {copy.length}: {result.country.length} {copy.chars}
                    </span>
                    <span>
                      {copy.currency}: {result.country.currency}
                    </span>
                  </p>
                </div>
                <div className="flex w-fit items-center gap-2 rounded-2xl bg-accent px-5 py-3 text-accent-foreground">
                  <Check className="h-6 w-6" />
                  <span className="text-sm font-black uppercase tracking-[0.14em]">
                    {copy.valid}
                  </span>
                </div>
              </div>

              <div className="p-6 md:p-8">
                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                      {copy.issuingBank}
                    </p>
                    <p className="mt-1.5 text-2xl font-black tracking-tight">
                      {bank ? bank.name : copy.bankNotIdentified}
                    </p>
                    {bank && bankBic?.bic ? (
                      <p className="mt-1 font-mono text-base font-semibold text-primary">
                        {bankBic.bic}
                        <span className="ml-2 font-sans text-xs font-medium text-muted-foreground">
                          {copy.bicVerified}
                        </span>
                      </p>
                    ) : null}
                    {bank ? (
                      <p className="mt-3 flex flex-wrap gap-4 text-sm font-semibold">
                        <Link
                          href={
                            es
                              ? `/bancos/${bank.slug}`
                              : `/en/bancos/${bank.slug}`
                          }
                          className="text-primary underline-offset-4 hover:underline"
                        >
                          {copy.viewFicha}
                        </Link>
                        <Link
                          href={es ? `/bic/${bank.slug}` : `/en/bic/${bank.slug}`}
                          className="text-primary underline-offset-4 hover:underline"
                        >
                          {copy.viewBic}
                        </Link>
                      </p>
                    ) : null}
                  </div>
                  <div className="md:text-right">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                      IBAN
                    </p>
                    <p className="mt-1.5 break-all font-mono text-lg font-bold">
                      {result.formatted}
                    </p>
                    <Link
                      href={
                        es
                          ? `/iban/${result.country.code.toLowerCase()}`
                          : `/en/iban/${result.country.code.toLowerCase()}`
                      }
                      className="mt-2 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline"
                    >
                      {copy.countryPage}{" "}
                      {countryName(result.country, locale)} →
                    </Link>
                  </div>
                </div>

                <h3 className="mt-8 text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                  {copy.structure}
                </h3>
                <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3">
                  {breakdown.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-2xl border border-border bg-muted p-4"
                    >
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                        {item.label}
                      </p>
                      <p className="mt-1.5 break-all font-mono text-base font-black">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Button
                    type="button"
                    onClick={() => handleCopy(result.formatted)}
                    className="gap-2"
                  >
                    <Copy className="h-5 w-5" />
                    {copy.copyFormatted}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      handleCopy(
                        `${window.location.origin}${es ? "/iban" : "/en/iban"}?${es ? "pais" : "country"}=${result.country.code.toLowerCase()}`,
                      )
                    }
                    className="gap-2"
                  >
                    <Link2 className="h-5 w-5" />
                    {copy.shareCountry}
                  </Button>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  {copy.shareNote}
                </p>
              </div>
            </motion.article>
          ) : null}
        </AnimatePresence>

        {!isBulkMode && recent.length > 0 ? (
          <section className="mt-8">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
              {copy.recent}
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {recent.map((iban) => (
                <button
                  key={iban}
                  type="button"
                  onClick={() => setRawInput(iban)}
                  className="rounded-full border border-border bg-card px-4 py-2 font-mono text-xs font-semibold transition-colors hover:border-primary"
                >
                  {maskIban(iban)}
                </button>
              ))}
            </div>
          </section>
        ) : null}

        <section className="relative mt-12 overflow-hidden rounded-2xl bg-secondary p-8 text-secondary-foreground">
          <Sparkles className="pointer-events-none absolute -bottom-6 -right-6 h-32 w-32 opacity-15" />
          <h2 className="text-balance text-2xl font-black text-accent">
            {copy.educationTitle}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-secondary-foreground/85">
            {copy.educationDesc}
          </p>
          <div className="mt-5">
            <Button asChild size="sm">
              <Link
                href={
                  es
                    ? "/herramientas/que-banco-me-acepta"
                    : "/en/herramientas/which-bank-will-accept-me"
                }
              >
                {copy.educationCta}
              </Link>
            </Button>
          </div>
        </section>
      </Container>

      {/* Sticky result bar on mobile */}
      {!isBulkMode && result.status !== "empty" ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-4 py-3 backdrop-blur md:hidden">
          <div className="flex items-center justify-between gap-3">
            <span
              className={cn(
                "inline-flex items-center gap-2 text-sm font-black",
                result.status === "valid"
                  ? "text-primary"
                  : "text-destructive",
              )}
            >
              {result.status === "valid" ? (
                <Check className="h-5 w-5" />
              ) : (
                <AlertCircle className="h-5 w-5" />
              )}
              {result.status === "valid" ? copy.valid : copy.invalid}
              {detectedCountry
                ? ` · ${countryName(detectedCountry, locale)}`
                : ""}
            </span>
            {result.status === "valid" ? (
              <button
                type="button"
                onClick={() => handleCopy(result.formatted)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground"
              >
                <Copy className="h-4 w-4" />
                {copy.copied === "Copiado" ? "Copiar" : "Copy"}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      <AnimatePresence>
        {toast ? (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            className="fixed bottom-20 right-4 z-50 flex items-center gap-3 rounded-2xl bg-secondary px-5 py-3.5 text-secondary-foreground shadow-soft md:bottom-8 md:right-8"
          >
            <Check className="h-5 w-5 text-accent" />
            <span className="text-sm font-semibold">{toast}</span>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

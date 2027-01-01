"use client";

// src/components/iban/IbanEmbedWidget.tsx
// Embeddable IBAN checker served at /embed/iban (ES) and /en/embed/iban
// (EN) for third-party iframes. White-hat by design: validation runs
// 100% in the visitor's browser (nothing is sent anywhere), no cookies,
// no analytics, and a visible credit link back to FinanzasEU.
// Colours are inline (deep green #163300 + white) so the widget looks
// identical whatever theme the root layout resolved.

import { useMemo, useState } from "react";

import { validateIban } from "@/lib/ibanValidate";

const GREEN = "#163300";
const GREEN_SOFT = "#eef4e6";
const INK = "#1a2b12";
const MUTED = "#5a6b52";
const LINE = "#d9e2cf";
const RED = "#9c2b1b";
const RED_SOFT = "#fbeae6";
const ACCENT = "#f8c44c";

const COPY = {
  es: {
    title: "Comprobador de IBAN",
    subtitle:
      "Valida país, longitud y dígito de control (mod-97) al instante, sin enviar el IBAN a ningún servidor.",
    label: "IBAN",
    placeholder: "ES00 0000 0000 0000 0000 0000",
    valid: "IBAN válido",
    country: "País",
    sepa: "Zona SEPA",
    sepaYes: "Sí",
    sepaNo: "No",
    sepaRecent: "Sí, incorporación reciente",
    formatted: "Formato",
    disclaimer:
      "Un formato válido no garantiza que la cuenta exista o esté activa.",
    credit: "Comprobador IBAN de FinanzasEU",
    creditHref: "https://finanzaseu.com/iban",
    errors: {
      symbols: "El IBAN solo puede contener letras y números, sin símbolos.",
      prefix:
        "Un IBAN empieza por el código de país (2 letras) y 2 dígitos de control, por ejemplo ES91…",
      "unknown-country":
        "Ese código de país no está en los 52 países que cubre nuestro validador. Revisa las dos primeras letras.",
      length: (name: string, expected: number, actual: number) =>
        `Un IBAN de ${name} tiene ${expected} caracteres y este tiene ${actual}.`,
      "check-digits":
        "El dígito de control no cuadra: hay algún carácter mal copiado.",
    },
  },
  en: {
    title: "IBAN checker",
    subtitle:
      "Validate country, length and check digits (mod-97) instantly, without sending the IBAN to any server.",
    label: "IBAN",
    placeholder: "GB00 0000 0000 0000 0000 00",
    valid: "Valid IBAN",
    country: "Country",
    sepa: "SEPA area",
    sepaYes: "Yes",
    sepaNo: "No",
    sepaRecent: "Yes, recently joined",
    formatted: "Format",
    disclaimer:
      "A valid format does not guarantee the account exists or is active.",
    credit: "IBAN checker by FinanzasEU",
    creditHref: "https://finanzaseu.com/en/iban",
    errors: {
      symbols: "An IBAN can only contain letters and numbers, no symbols.",
      prefix:
        "An IBAN starts with the country code (2 letters) and 2 check digits, for example GB29…",
      "unknown-country":
        "That country code is not among the 52 countries our validator covers. Check the first two letters.",
      length: (name: string, expected: number, actual: number) =>
        `A ${name} IBAN has ${expected} characters and this one has ${actual}.`,
      "check-digits":
        "The check digits do not match: some character has been copied incorrectly.",
    },
  },
} as const;

export default function IbanEmbedWidget({ locale }: { locale: "es" | "en" }) {
  const copy = COPY[locale];
  const [raw, setRaw] = useState("");
  const result = useMemo(() => validateIban(raw), [raw]);

  const countryName = (code: string, nameEs: string, nameEn: string) =>
    locale === "es" ? nameEs : nameEn || code;

  let errorMessage: string | null = null;
  if (result.status === "invalid") {
    if (result.reason === "length" && result.country) {
      errorMessage = copy.errors.length(
        countryName(
          result.country.code,
          result.country.nameEs,
          result.country.nameEn,
        ),
        result.country.length,
        result.clean.length,
      );
    } else if (result.reason === "symbols") {
      errorMessage = copy.errors.symbols;
    } else if (result.reason === "prefix") {
      errorMessage = copy.errors.prefix;
    } else if (result.reason === "unknown-country") {
      errorMessage = copy.errors["unknown-country"];
    } else if (result.reason === "check-digits") {
      errorMessage = copy.errors["check-digits"];
    }
  }

  return (
    <div
      lang={locale}
      style={{
        fontFamily:
          "var(--font-display), 'Space Grotesk', system-ui, -apple-system, 'Segoe UI', sans-serif",
        background: "#ffffff",
        color: INK,
        border: `1px solid ${LINE}`,
        borderRadius: 16,
        boxSizing: "border-box",
        maxWidth: 600,
        margin: "0 auto",
        padding: "20px 20px 14px",
        width: "100%",
      }}
    >
      <div
        style={{
          alignItems: "baseline",
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
          justifyContent: "space-between",
        }}
      >
        <h1
          style={{
            color: GREEN,
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: "-0.02em",
            lineHeight: 1.15,
            margin: 0,
          }}
        >
          {copy.title}
        </h1>
        <span
          aria-hidden="true"
          style={{
            background: ACCENT,
            borderRadius: 999,
            display: "inline-block",
            height: 6,
            width: 44,
          }}
        />
      </div>
      <p
        style={{
          color: MUTED,
          fontSize: 13.5,
          lineHeight: 1.5,
          margin: "8px 0 0",
        }}
      >
        {copy.subtitle}
      </p>

      <label
        htmlFor={`iban-embed-${locale}`}
        style={{
          color: GREEN,
          display: "block",
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: "0.14em",
          margin: "16px 0 6px",
          textTransform: "uppercase",
        }}
      >
        {copy.label}
      </label>
      <input
        id={`iban-embed-${locale}`}
        type="text"
        inputMode="text"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        value={raw}
        onChange={(event) => setRaw(event.target.value)}
        placeholder={copy.placeholder}
        aria-invalid={result.status === "invalid"}
        style={{
          background: "#ffffff",
          border: `1.5px solid ${
            result.status === "valid"
              ? GREEN
              : result.status === "invalid"
                ? RED
                : LINE
          }`,
          borderRadius: 12,
          boxSizing: "border-box",
          color: INK,
          fontFamily:
            "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
          fontSize: 16,
          letterSpacing: "0.04em",
          outline: "none",
          padding: "12px 14px",
          width: "100%",
        }}
      />

      <div aria-live="polite">
        {result.status === "valid" ? (
          <div
            role="status"
            style={{
              background: GREEN_SOFT,
              borderRadius: 12,
              marginTop: 14,
              padding: "12px 14px",
            }}
          >
            <p
              style={{
                color: GREEN,
                fontSize: 15,
                fontWeight: 700,
                margin: 0,
              }}
            >
              ✓ {copy.valid}
            </p>
            <dl
              style={{
                display: "grid",
                fontSize: 13.5,
                gap: "4px 12px",
                gridTemplateColumns: "auto 1fr",
                lineHeight: 1.45,
                margin: "8px 0 0",
              }}
            >
              <dt style={{ color: MUTED }}>{copy.country}</dt>
              <dd style={{ fontWeight: 600, margin: 0 }}>
                {countryName(
                  result.country.code,
                  result.country.nameEs,
                  result.country.nameEn,
                )}{" "}
                ({result.country.code})
              </dd>
              <dt style={{ color: MUTED }}>{copy.sepa}</dt>
              <dd style={{ fontWeight: 600, margin: 0 }}>
                {result.country.sepa === "yes"
                  ? copy.sepaYes
                  : result.country.sepa === "recent"
                    ? copy.sepaRecent
                    : copy.sepaNo}
              </dd>
              <dt style={{ color: MUTED }}>{copy.formatted}</dt>
              <dd
                style={{
                  fontFamily:
                    "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
                  fontSize: 13,
                  margin: 0,
                  overflowWrap: "anywhere",
                }}
              >
                {result.formatted}
              </dd>
            </dl>
            <p
              style={{
                color: MUTED,
                fontSize: 12,
                lineHeight: 1.45,
                margin: "8px 0 0",
              }}
            >
              {copy.disclaimer}
            </p>
          </div>
        ) : null}

        {errorMessage ? (
          <p
            role="status"
            style={{
              background: RED_SOFT,
              borderRadius: 12,
              color: RED,
              fontSize: 13.5,
              fontWeight: 600,
              lineHeight: 1.5,
              margin: "14px 0 0",
              padding: "12px 14px",
            }}
          >
            {errorMessage}
          </p>
        ) : null}
      </div>

      <p
        style={{
          borderTop: `1px solid ${LINE}`,
          fontSize: 12.5,
          margin: "16px 0 0",
          paddingTop: 10,
          textAlign: "right",
        }}
      >
        <a
          href={copy.creditHref}
          target="_top"
          rel="noopener"
          style={{
            color: GREEN,
            fontWeight: 600,
            textDecoration: "underline",
            textUnderlineOffset: 3,
          }}
        >
          {copy.credit}
        </a>
      </p>
    </div>
  );
}

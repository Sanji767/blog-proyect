// src/lib/ibanValidate.ts
// Shared IBAN validation (ISO 13616): country prefix, length and the
// mod-97 checksum, entirely client-side. Country data comes from
// src/lib/ibanCountries.ts (the 51 per-country pages) — single source
// of truth, no duplicate country table. Used by the embeddable widget
// (/embed/iban) and the per-country mini checker.

import {
  formatIban,
  getIbanCountry,
  type IbanCountryData,
} from "@/lib/ibanCountries";

export function mod97(value: string): number {
  let remainder = 0;
  for (const ch of value) {
    const digits =
      ch >= "0" && ch <= "9" ? ch : String(ch.charCodeAt(0) - 55);
    for (const d of digits) {
      remainder = (remainder * 10 + (d.charCodeAt(0) - 48)) % 97;
    }
  }
  return remainder;
}

export type IbanInvalidReason =
  | "symbols"
  | "prefix"
  | "unknown-country"
  | "length"
  | "check-digits";

export type IbanValidation =
  | { status: "empty" }
  | {
      status: "invalid";
      reason: IbanInvalidReason;
      clean: string;
      country?: IbanCountryData;
    }
  | {
      status: "valid";
      clean: string;
      formatted: string;
      country: IbanCountryData;
    };

export function validateIban(raw: string): IbanValidation {
  const clean = raw.replace(/[\s-]/g, "").toUpperCase();
  if (!clean) return { status: "empty" };
  if (!/^[A-Z0-9]+$/.test(clean)) {
    return { status: "invalid", reason: "symbols", clean };
  }
  if (!/^[A-Z]{2}[0-9]{2}/.test(clean)) {
    return { status: "invalid", reason: "prefix", clean };
  }
  const country = getIbanCountry(clean.slice(0, 2));
  if (!country) {
    return { status: "invalid", reason: "unknown-country", clean };
  }
  if (clean.length !== country.length) {
    return { status: "invalid", reason: "length", clean, country };
  }
  if (mod97(clean.slice(4) + clean.slice(0, 4)) !== 1) {
    return { status: "invalid", reason: "check-digits", clean, country };
  }
  return { status: "valid", clean, formatted: formatIban(clean), country };
}

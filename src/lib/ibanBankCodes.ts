// src/lib/ibanBankCodes.ts
// Bank identification from the bank-code segment of an IBAN, mapped to
// our 41 published banks (slug). Only well-established national bank
// codes are listed; anything not listed is shown as "not identified"
// rather than guessed. The BIC shown next to an identified bank always
// comes from src/lib/bankBic.ts (verified on official sources), never
// from this file. Segment lengths come from src/lib/ibanCountries.ts.
//
// Key: "<country>:<bank code as it appears in the BBAN>".

export const IBAN_BANK_CODES: Record<string, string> = {
  // España — código de entidad (4 dígitos)
  "ES:2100": "caixabank",
  "ES:0049": "santander",
  "ES:0182": "bbva",
  "ES:0081": "sabadell",
  "ES:0128": "bankinter",
  "ES:2080": "abanca",
  "ES:3058": "cajamar",
  "ES:0061": "banca-march",
  "ES:1465": "ing",
  "ES:0152": "openbank",
  "ES:0011": "revolut",
  "ES:0239": "evo",
  "ES:2048": "unicaja",
  "ES:0019": "deutsche-bank",
  // Países Bajos — código de banco (4 letras)
  "NL:ABNA": "abn-amro",
  "NL:INGB": "ing",
  "NL:RABO": "rabobank",
  "NL:BUNQ": "bunq",
  "NL:TRIO": "triodos",
  // Reino Unido e Irlanda — identificador de banco (4 letras)
  "GB:REVO": "revolut",
  "IE:REVO": "revolut",
  // Lituania — código de banco (5 dígitos)
  "LT:32500": "revolut",
  // Alemania — BLZ (8 dígitos)
  "DE:10011001": "n26",
  "DE:12030000": "dkb",
  // Francia — código de banco (5 dígitos)
  "FR:30004": "bnp-paribas",
  "FR:30003": "societe-generale",
  // Italia — ABI (5 dígitos, tras el CIN)
  "IT:03069": "intesa-sanpaolo",
  "IT:02008": "unicredit",
  // Portugal — código de banco (4 dígitos)
  "PT:0035": "cgd",
  "PT:0033": "millennium-bcp",
  // Austria — BLZ (5 dígitos)
  "AT:20111": "erste-bank",
  "AT:32000": "raiffeisen",
  // Dinamarca — número de registro (4 dígitos)
  "DK:3001": "danske-bank",
};

/**
 * Identify the bank from a clean (no spaces, uppercase) IBAN using the
 * country's segment layout. The bank code is the first BBAN segment,
 * except Italy/San Marino where the first segment is the CIN check
 * letter and the ABI bank code follows it.
 */
export function identifyBankSlug(
  clean: string,
  segmentLengths: number[],
): string | undefined {
  const country = clean.slice(0, 2);
  const bban = clean.slice(4);
  let offset = 0;
  let codeIndex = 0;
  if (country === "IT" || country === "SM") {
    offset = segmentLengths[0] ?? 1;
    codeIndex = 1;
  }
  const codeLength = segmentLengths[codeIndex];
  if (!codeLength) return undefined;
  const code = bban.slice(offset, offset + codeLength);
  if (code.length !== codeLength) return undefined;
  return IBAN_BANK_CODES[`${country}:${code}`];
}

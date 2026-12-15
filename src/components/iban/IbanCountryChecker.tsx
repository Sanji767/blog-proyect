"use client";

// src/components/iban/IbanCountryChecker.tsx
// Mini validator embedded on each IBAN-per-country page: checks country
// prefix, length and the ISO 13616 mod-97 checksum, entirely client-side.

import { useMemo, useState } from "react";

type Props = {
  code: string;
  length: number;
  countryName: string;
  locale: "es" | "en";
};

function mod97(value: string): number {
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

export default function IbanCountryChecker({
  code,
  length,
  countryName,
  locale,
}: Props) {
  const [raw, setRaw] = useState("");
  const es = locale === "es";

  const result = useMemo(() => {
    const clean = raw.replace(/[\s-]/g, "").toUpperCase();
    if (!clean) return null;
    if (!/^[A-Z0-9]+$/.test(clean)) {
      return {
        ok: false,
        message: es
          ? "El IBAN solo puede contener letras y números, sin símbolos."
          : "An IBAN can only contain letters and numbers, no symbols.",
      };
    }
    if (!clean.startsWith(code)) {
      return {
        ok: false,
        message: es
          ? `Este IBAN no empieza por ${code}, así que no es un IBAN de ${countryName}.`
          : `This IBAN does not start with ${code}, so it is not a ${countryName} IBAN.`,
      };
    }
    if (clean.length !== length) {
      return {
        ok: false,
        message: es
          ? `Un IBAN de ${countryName} tiene ${length} caracteres y este tiene ${clean.length}.`
          : `A ${countryName} IBAN has ${length} characters and this one has ${clean.length}.`,
      };
    }
    const valid = mod97(clean.slice(4) + clean.slice(0, 4)) === 1;
    return valid
      ? {
          ok: true,
          message: es
            ? `Formato correcto: es un IBAN de ${countryName} válido según el control mod-97. Eso no garantiza que la cuenta exista o esté activa.`
            : `Correct format: this is a valid ${countryName} IBAN under the mod-97 check. That does not guarantee the account exists or is active.`,
        }
      : {
          ok: false,
          message: es
            ? "El dígito de control no cuadra: hay algún carácter mal copiado."
            : "The check digits do not match: some character has been copied incorrectly.",
        };
  }, [raw, code, length, countryName, es]);

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-soft md:p-8">
      <label
        htmlFor={`iban-checker-${code}`}
        className="text-base font-bold tracking-tight text-foreground"
      >
        {es
          ? `Comprueba un IBAN de ${countryName}`
          : `Check a ${countryName} IBAN`}
      </label>
      <p className="mt-1 text-sm text-muted-foreground">
        {es
          ? "Pégalo aquí: validamos país, longitud y dígito de control al instante, sin enviarlo a ningún servidor."
          : "Paste it here: we validate country, length and check digits instantly, without sending it to any server."}
      </p>
      <input
        id={`iban-checker-${code}`}
        type="text"
        inputMode="text"
        autoComplete="off"
        spellCheck={false}
        value={raw}
        onChange={(event) => setRaw(event.target.value)}
        placeholder={`${code}00 0000 0000 0000`}
        className="mt-4 w-full rounded-xl border border-border bg-background px-4 py-3 font-mono text-base tracking-wide text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary"
      />
      {result ? (
        <p
          role="status"
          className={
            result.ok
              ? "mt-4 rounded-xl bg-primary/10 px-4 py-3 text-sm font-medium leading-relaxed text-foreground"
              : "mt-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium leading-relaxed text-foreground"
          }
        >
          {result.message}
        </p>
      ) : null}
    </div>
  );
}

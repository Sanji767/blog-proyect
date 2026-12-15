// src/components/iban/IbanCountryLinks.tsx
// Country index shown under the main IBAN validator, linking to the
// per-country pages (/iban/es, /en/iban/nl, ...).

import Link from "next/link";

import Container from "@/components/layout/Container";
import { IBAN_COUNTRIES } from "@/lib/ibanCountries";

export default function IbanCountryLinks({ locale }: { locale: "es" | "en" }) {
  const es = locale === "es";
  return (
    <Container className="mt-16">
      <h2 className="text-2xl font-black tracking-tight text-foreground md:text-3xl">
        {es ? "IBAN por país" : "IBAN by country"}
      </h2>
      <p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">
        {es
          ? "Cada país tiene su longitud y su estructura. Entra en el tuyo para ver el formato paso a paso, un ejemplo válido, qué bancos emiten ese IBAN y un comprobador específico."
          : "Every country has its own length and structure. Open yours for the format step by step, a valid example, which banks issue that IBAN and a dedicated checker."}
      </p>
      <ul className="mt-6 flex flex-wrap gap-2">
        {IBAN_COUNTRIES.map((country) => {
          const slug = country.code.toLowerCase();
          return (
            <li key={country.code}>
              <Link
                href={es ? `/iban/${slug}` : `/en/iban/${slug}`}
                className="inline-block rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary"
              >
                {es ? country.nameEs : country.nameEn} ({country.code})
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-8 max-w-3xl leading-relaxed text-muted-foreground">
        {es ? (
          <>
            ¿Tienes una web o un blog?{" "}
            <Link
              href="/herramientas/widget-iban"
              className="font-semibold text-foreground underline-offset-4 hover:underline"
            >
              Incrusta este comprobador de IBAN gratis
            </Link>{" "}
            con un iframe, sin cookies ni rastreo para tus visitantes.
          </>
        ) : (
          <>
            Run a website or blog?{" "}
            <Link
              href="/en/herramientas/iban-widget"
              className="font-semibold text-foreground underline-offset-4 hover:underline"
            >
              Embed this IBAN checker for free
            </Link>{" "}
            with an iframe, no cookies or tracking for your visitors.
          </>
        )}
      </p>
    </Container>
  );
}

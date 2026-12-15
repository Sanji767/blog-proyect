// src/components/iban/IbanCountryPage.tsx
// Shared server-rendered body for /iban/[pais] (ES) and /en/iban/[country]
// (EN). Fully static: country data from src/lib/ibanCountries.ts, bank
// data from src/lib/banks.ts (ibanPrefixes, verified in repo).

import Link from "next/link";

import Container from "@/components/layout/Container";
import IbanCountryChecker from "@/components/iban/IbanCountryChecker";
import { getIbanPrefixes, publishedBanks } from "@/lib/banks";
import {
  IBAN_COUNTRIES,
  formatIban,
  type IbanCountryData,
} from "@/lib/ibanCountries";
import { SITE_LOGO_URL, SITE_NAME, SITE_URL, toJsonLd } from "@/lib/seo";

type Props = {
  country: IbanCountryData;
  locale: "es" | "en";
};

export function ibanCountryTitle(country: IbanCountryData, locale: "es" | "en") {
  return locale === "es"
    ? `IBAN de ${country.nameEs} (${country.code}): formato de ${country.length} caracteres, ejemplo y validador`
    : `${country.nameEn} IBAN (${country.code}): ${country.length}-character format, example and checker`;
}

export function ibanCountryDescription(
  country: IbanCountryData,
  locale: "es" | "en",
) {
  return locale === "es"
    ? `Cómo es un IBAN de ${country.nameEs}: ${country.length} caracteres, estructura paso a paso, ejemplo válido, qué bancos lo emiten y validador gratuito al instante.`
    : `What a ${country.nameEn} IBAN looks like: ${country.length} characters, structure step by step, a valid example, which banks issue it and a free instant checker.`;
}

function sepaLabel(country: IbanCountryData, locale: "es" | "en") {
  if (country.sepa === "yes") return locale === "es" ? "Sí, zona SEPA" : "Yes, SEPA area";
  if (country.sepa === "recent")
    return locale === "es" ? "Incorporación reciente" : "Recently joined";
  return locale === "es" ? "No, fuera de SEPA" : "No, outside SEPA";
}

export default function IbanCountryPage({ country, locale }: Props) {
  const es = locale === "es";
  const name = es ? country.nameEs : country.nameEn;
  const slug = country.code.toLowerCase();
  const pageUrl = es
    ? `${SITE_URL}/iban/${slug}`
    : `${SITE_URL}/en/iban/${slug}`;
  const validatorPath = es ? "/iban" : "/en/iban";
  const assistantPath = es
    ? "/herramientas/que-banco-me-acepta"
    : "/en/herramientas/which-bank-will-accept-me";
  const comparisonPath = es ? "/bancos" : "/en/bancos";

  const issuingBanks = publishedBanks.filter((bank) =>
    getIbanPrefixes(bank).includes(country.code),
  );

  const bankNames = issuingBanks.map((bank) => bank.name).join(", ");

  const faq = es
    ? [
        {
          q: `¿Cuántos caracteres tiene un IBAN de ${name}?`,
          a: `Un IBAN de ${name} tiene ${country.length} caracteres: empieza por ${country.code}, sigue con dos dígitos de control y después el número de cuenta nacional (BBAN) de ${country.length - 4} caracteres.`,
        },
        {
          q: `¿Cómo sé si un IBAN de ${name} es válido?`,
          a: `Comprueba que empieza por ${country.code}, que tiene ${country.length} caracteres y que supera el control matemático mod-97 de la norma ISO 13616. Puedes hacerlo al instante con el comprobador de esta página o con nuestro validador completo. Un formato válido no garantiza que la cuenta exista o esté activa.`,
        },
        {
          q: `¿Puedo recibir transferencias SEPA en un IBAN de ${name}?`,
          a:
            country.sepa === "yes"
              ? `Sí. ${name} forma parte de la zona SEPA, así que una transferencia en euros desde cualquier banco SEPA llega como pago doméstico, normalmente sin comisión o con la misma que una nacional.`
              : country.sepa === "recent"
                ? `${name} se ha incorporado recientemente a los esquemas SEPA (2024-2025), pero la disponibilidad real depende de cada banco. Antes de enviar, confirma con la entidad receptora que acepta transferencias SEPA en euros.`
                : `No. ${name} está fuera de la zona SEPA, así que las transferencias desde Europa son pagos internacionales (SWIFT), con posible comisión, cambio de divisa y plazo de varios días.`,
        },
        {
          q: `¿Qué bancos dan un IBAN de ${name}?`,
          a:
            issuingBanks.length > 0
              ? `De los ${publishedBanks.length} bancos que seguimos, emiten IBAN ${country.code}: ${bankNames}. Puedes ver comisiones y requisitos en la ficha de cada uno.`
              : `Ninguno de los ${publishedBanks.length} bancos que seguimos emite hoy IBAN ${country.code}. Si necesitas una cuenta europea, nuestro asistente filtra qué bancos te aceptan según tu situación.`,
        },
        {
          q: "¿Es seguro compartir mi IBAN?",
          a: "Sí, el IBAN está pensado para compartirse: sirve para recibir dinero y domiciliar recibos autorizados, pero nadie puede retirar fondos solo con tu IBAN. Aun así, desconfía de quien te pida el IBAN junto con claves, códigos SMS o datos de tarjeta: eso sí es una estafa.",
        },
      ]
    : [
        {
          q: `How many characters does a ${name} IBAN have?`,
          a: `A ${name} IBAN has ${country.length} characters: it starts with ${country.code}, followed by two check digits and then the ${country.length - 4}-character national account number (BBAN).`,
        },
        {
          q: `How do I know if a ${name} IBAN is valid?`,
          a: `Check that it starts with ${country.code}, has ${country.length} characters and passes the ISO 13616 mod-97 mathematical check. You can do it instantly with the checker on this page or our full validator. A valid format does not guarantee the account exists or is active.`,
        },
        {
          q: `Can I receive SEPA transfers to a ${name} IBAN?`,
          a:
            country.sepa === "yes"
              ? `Yes. ${name} is part of the SEPA area, so a euro transfer from any SEPA bank arrives like a domestic payment, usually free or at the domestic price.`
              : country.sepa === "recent"
                ? `${name} has recently joined the SEPA schemes (2024-2025), but real availability depends on each bank. Before sending, confirm with the receiving bank that it accepts SEPA euro transfers.`
                : `No. ${name} is outside the SEPA area, so transfers from Europe are international (SWIFT) payments, with possible fees, currency conversion and a delay of several days.`,
        },
        {
          q: `Which banks give a ${name} IBAN?`,
          a:
            issuingBanks.length > 0
              ? `Of the ${publishedBanks.length} banks we track, these issue ${country.code} IBANs: ${bankNames}. You can see fees and requirements on each bank's page.`
              : `None of the ${publishedBanks.length} banks we track currently issues ${country.code} IBANs. If you need a European account, our assistant filters which banks accept you based on your situation.`,
        },
        {
          q: "Is it safe to share my IBAN?",
          a: "Yes, the IBAN is meant to be shared: it lets you receive money and set up authorised direct debits, but nobody can withdraw funds with your IBAN alone. Still, beware anyone asking for your IBAN together with passwords, SMS codes or card details: that is a scam.",
        },
      ];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: es ? "Inicio" : "Home",
        item: es ? SITE_URL : `${SITE_URL}/en`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: es ? "Validador IBAN" : "IBAN validator",
        item: `${SITE_URL}${validatorPath}`,
      },
      { "@type": "ListItem", position: 3, name: `IBAN ${country.code}`, item: pageUrl },
    ],
  };

  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${pageUrl}#app`,
    name: es ? `Validador IBAN de ${name}` : `${name} IBAN checker`,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    url: pageUrl,
    description: ibanCountryDescription(country, locale),
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: SITE_LOGO_URL },
    },
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  const facts = [
    {
      label: es ? "Longitud" : "Length",
      value: es ? `${country.length} caracteres` : `${country.length} characters`,
    },
    { label: "SEPA", value: sepaLabel(country, locale) },
    { label: es ? "Moneda" : "Currency", value: country.currency },
    {
      label: es ? "Ejemplo válido" : "Valid example",
      value: formatIban(country.example),
    },
  ];

  return (
    <section className="py-16 md:py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(appJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(faqJsonLd) }}
      />

      <Container className="space-y-14">
        <header className="space-y-6">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-text">
            <Link href={validatorPath} className="underline-offset-4 hover:underline">
              {es ? "Validador IBAN" : "IBAN validator"}
            </Link>{" "}
            <span className="text-muted-foreground/70">/</span> {name} ({country.code})
          </p>

          <h1 className="text-balance text-4xl font-black leading-[1.05] tracking-tight md:text-6xl">
            {es ? "IBAN de " : ""}
            <span className="inline-block bg-accent px-3 py-2 text-accent-foreground">
              {name}
            </span>
            {es ? "" : " IBAN"}
            <span className="mt-3 block text-2xl font-bold tracking-tight text-muted-foreground md:text-3xl">
              {es
                ? `Formato de ${country.length} caracteres, ejemplo y cómo comprobarlo`
                : `${country.length}-character format, example and how to check it`}
            </span>
          </h1>

          <p className="max-w-3xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            {es ? country.noteEs : country.noteEn}
          </p>

          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {facts.map((fact) => (
              <div
                key={fact.label}
                className="rounded-2xl border border-border bg-card p-5 shadow-soft"
              >
                <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  {fact.label}
                </dt>
                <dd className="mt-2 break-words font-mono text-base font-bold tracking-tight text-foreground">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </header>

        <IbanCountryChecker
          code={country.code}
          length={country.length}
          countryName={name}
          locale={locale}
        />

        <section>
          <h2 className="text-2xl font-black tracking-tight text-foreground md:text-3xl">
            {es
              ? `Estructura del IBAN de ${name}, paso a paso`
              : `Structure of a ${name} IBAN, step by step`}
          </h2>
          <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">
            {es
              ? `Todo IBAN sigue la norma ISO 13616: código de país (${country.code}), dos dígitos de control y el número de cuenta nacional. En ${name} ese número nacional se divide así, usando como ejemplo el IBAN ficticio ${formatIban(country.example)}:`
              : `Every IBAN follows ISO 13616: country code (${country.code}), two check digits and the national account number. In ${name} that national number breaks down like this, using the fictional example ${formatIban(country.example)}:`}
          </p>

          <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-card p-6 shadow-soft">
            <div className="flex min-w-max flex-wrap items-stretch gap-2 font-mono text-sm md:text-base">
              <span className="rounded-lg bg-secondary px-3 py-2 font-bold text-secondary-foreground">
                {country.example.slice(0, 4)}
              </span>
              {country.segments.map((segment) => (
                <span
                  key={segment.value + segment.es}
                  className="rounded-lg bg-primary/10 px-3 py-2 font-bold tracking-wide text-foreground"
                >
                  {segment.value}
                </span>
              ))}
            </div>
            <table className="mt-6 w-full min-w-[320px] text-left text-sm">
              <tbody>
                <tr className="border-b border-border">
                  <td className="py-3 pr-4 font-mono font-bold text-foreground">
                    {country.example.slice(0, 4)}
                  </td>
                  <td className="py-3 text-muted-foreground">
                    {es
                      ? `País (${country.code}) y dígitos de control mod-97`
                      : `Country (${country.code}) and mod-97 check digits`}
                  </td>
                </tr>
                {country.segments.map((segment) => (
                  <tr key={segment.value + segment.en} className="border-b border-border last:border-0">
                    <td className="py-3 pr-4 font-mono font-bold text-foreground">
                      {segment.value}
                    </td>
                    <td className="py-3 text-muted-foreground">
                      {es ? segment.es : segment.en} ({segment.value.length}{" "}
                      {es ? "caracteres" : "characters"})
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-black tracking-tight text-foreground md:text-3xl">
            {es
              ? `Qué bancos emiten IBAN de ${name}`
              : `Which banks issue a ${name} IBAN`}
          </h2>
          {issuingBanks.length > 0 ? (
            <>
              <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">
                {es
                  ? `De los ${publishedBanks.length} bancos que seguimos en FinanzasEU, estos dan IBAN ${country.code} a sus clientes. Entra en cada ficha para ver comisiones, requisitos y si aceptan tu situación:`
                  : `Of the ${publishedBanks.length} banks we track at FinanzasEU, these give customers a ${country.code} IBAN. Open each bank's page for fees, requirements and whether they accept your situation:`}
              </p>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {issuingBanks.map((bank) => (
                  <li key={bank.slug}>
                    <Link
                      href={es ? `/bancos/${bank.slug}` : `/en/bancos/${bank.slug}`}
                      className="block rounded-2xl border border-border bg-card p-5 shadow-soft transition-colors hover:border-primary"
                    >
                      <span className="font-bold tracking-tight text-foreground">
                        {bank.name}
                      </span>
                      <span className="mt-1 block text-sm text-muted-foreground">
                        IBAN {country.code} ·{" "}
                        {es ? "ver ficha, comisiones y requisitos" : "see fees and requirements"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">
              {es
                ? `Ninguno de los ${publishedBanks.length} bancos que seguimos emite hoy IBAN ${country.code}. Si necesitas una cuenta europea, nuestro asistente filtra qué bancos te aceptan según tu residencia y tus documentos, y en la comparativa puedes ver el IBAN que da cada banco.`
                : `None of the ${publishedBanks.length} banks we track currently issues ${country.code} IBANs. If you need a European account, our assistant filters which banks accept you based on your residence and documents, and the comparison shows the IBAN each bank gives.`}
            </p>
          )}
          <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
            <Link href={assistantPath} className="text-primary-text underline-offset-4 hover:underline">
              {es ? "¿Qué banco me acepta?" : "Which bank will accept me?"}
            </Link>
            <Link href={comparisonPath} className="text-primary-text underline-offset-4 hover:underline">
              {es ? "Comparativa de bancos" : "Bank comparison"}
            </Link>
            <Link href={validatorPath} className="text-primary-text underline-offset-4 hover:underline">
              {es ? "Validador IBAN completo" : "Full IBAN validator"}
            </Link>
          </p>
        </section>

        <section className="prose prose-lg max-w-none">
          <h2>
            {es
              ? "Errores frecuentes y derechos que te protegen"
              : "Common mistakes and the rights that protect you"}
          </h2>
          {country.sepa === "yes" ? (
            <p>
              {es ? (
                <>
                  El error más común es copiar el IBAN con espacios de más, recortar ceros
                  a la izquierda o confundir la letra O con el cero. Y el problema más
                  serio es la discriminación de IBAN: dentro de la zona SEPA, ninguna
                  empresa puede exigirte un IBAN de su país para cobrarte recibos o pagarte
                  la nómina (artículo 9 del Reglamento SEPA). Si te rechazan un IBAN{" "}
                  {country.code} válido, pide la negativa por escrito y reclama; lo
                  explicamos en{" "}
                  <Link href="/blog/discriminacion-iban-derechos-consumidor-2026">
                    discriminación de IBAN: tus derechos como consumidor
                  </Link>
                  .
                </>
              ) : (
                <>
                  The most common mistake is copying the IBAN with extra spaces, trimming
                  leading zeros or confusing the letter O with zero. The more serious
                  problem is IBAN discrimination: inside the SEPA area, no company may
                  demand an IBAN from its own country to collect direct debits or pay your
                  salary (Article 9 of the SEPA Regulation). If a valid {country.code}{" "}
                  IBAN is rejected, ask for the refusal in writing and complain.
                </>
              )}
            </p>
          ) : country.sepa === "recent" ? (
            <p>
              {es
                ? `${name} se ha incorporado recientemente a los esquemas SEPA, pero no todos los bancos han activado aún los pagos en euros. Antes de enviar dinero, confirma con el banco receptor que acepta transferencias SEPA y en qué moneda quedará el ingreso; si no, el envío puede viajar como pago internacional con comisión y cambio de divisa.`
                : `${name} has recently joined the SEPA schemes, but not every bank has switched on euro payments yet. Before sending money, confirm with the receiving bank that it accepts SEPA transfers and in which currency the money will land; otherwise the payment may travel as an international transfer with fees and currency conversion.`}
            </p>
          ) : (
            <p>
              {es
                ? `Como ${name} está fuera de SEPA, un IBAN ${country.code} correcto no basta: el banco emisor pedirá normalmente el código BIC/SWIFT del banco receptor y aplicará comisión y cambio de divisa a ${country.currency}. Revisa el coste total antes de enviar y guarda el justificante con la referencia del pago.`
                : `Because ${name} is outside SEPA, a correct ${country.code} IBAN is not enough: the sending bank will usually also ask for the receiving bank's BIC/SWIFT code and apply fees and currency conversion into ${country.currency}. Check the total cost before sending and keep the receipt with the payment reference.`}
            </p>
          )}
          <p>
            {es
              ? "Recuerda que un IBAN con formato válido solo demuestra que el número está bien construido. No confirma que la cuenta exista, que esté activa ni que pertenezca a la persona que dice ser su titular: para pagos importantes, confirma los datos por un canal distinto al que te los envió."
              : "Remember that a valid-format IBAN only proves the number is well built. It does not confirm the account exists, is active, or belongs to the person claiming to own it: for important payments, confirm the details through a different channel than the one that sent them."}
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black tracking-tight text-foreground md:text-3xl">
            {es ? "Preguntas frecuentes" : "Frequently asked questions"}
          </h2>
          <div className="mt-6 space-y-4">
            {faq.map((item) => (
              <details
                key={item.q}
                className="rounded-2xl border border-border bg-card p-6 shadow-soft"
              >
                <summary className="cursor-pointer text-base font-bold tracking-tight text-foreground">
                  {item.q}
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-black tracking-tight text-foreground md:text-3xl">
            {es ? "IBAN por país" : "IBAN by country"}
          </h2>
          <ul className="mt-6 flex flex-wrap gap-2">
            {IBAN_COUNTRIES.map((other) => {
              const otherSlug = other.code.toLowerCase();
              const isCurrent = other.code === country.code;
              return (
                <li key={other.code}>
                  <Link
                    href={es ? `/iban/${otherSlug}` : `/en/iban/${otherSlug}`}
                    aria-current={isCurrent ? "page" : undefined}
                    className={
                      isCurrent
                        ? "inline-block rounded-full bg-secondary px-4 py-2 text-sm font-bold text-secondary-foreground"
                        : "inline-block rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary"
                    }
                  >
                    {es ? other.nameEs : other.nameEn} ({other.code})
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </Container>
    </section>
  );
}

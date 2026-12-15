"use client";

// src/components/iban/IbanWidgetLanding.tsx
// Landing for the free embeddable IBAN checker: live preview, size
// options and the copy-paste snippet (with honest visible attribution).

import Link from "next/link";
import { useMemo, useState } from "react";

import Container from "@/components/layout/Container";
import {
  embedUrl,
  WIDGET_FAQ,
  WIDGET_SIZES,
  widgetSnippet,
  type WidgetLocale,
} from "@/components/iban/ibanWidgetContent";

const COPY = {
  es: {
    eyebrow: "Herramientas · Widget gratuito",
    h1a: "Incrusta un comprobador de IBAN",
    h1accent: "gratis",
    h1b: "en tu web",
    intro:
      "Un widget elegante y ligero para que tus lectores validen un IBAN sin salir de tu página: país, longitud oficial y dígito de control mod-97 de 51 países, con resultado SEPA al instante. Sin registro, sin claves de API y sin scripts: solo un iframe.",
    previewTitle: "Vista previa en vivo",
    previewNote: "Pruébalo: escribe un IBAN y valida al instante.",
    snippetTitle: "Código para copiar y pegar",
    sizeLabel: "Tamaño",
    copy: "Copiar código",
    copied: "Copiado ✓",
    snippetNote:
      "El código incluye una línea de crédito visible («Comprobador IBAN de FinanzasEU»): es la única condición de uso. En WordPress pégalo en un bloque «HTML personalizado».",
    promisesTitle: "Sin rastreo, de verdad",
    promises: [
      {
        title: "Sin cookies ni analítica",
        text: "La ruta del widget no carga Google Analytics ni pone cookies, ni siquiera si el visitante ya aceptó cookies en FinanzasEU.",
      },
      {
        title: "El IBAN nunca sale del navegador",
        text: "La validación es 100% local (mod-97 en el cliente). Ningún IBAN se envía ni se guarda en ningún servidor.",
      },
      {
        title: "Ligero y adaptable",
        text: "Se adapta a anchos de 320 a 600 px, en español o inglés, con carga diferida (lazy) para no frenar tu página.",
      },
    ],
    stepsTitle: "Cómo instalarlo en 1 minuto",
    steps: [
      "Elige el tamaño y copia el código de arriba.",
      "Pégalo en el HTML de tu artículo o página donde quieras el comprobador.",
      "Publica. El widget se actualiza solo si mejoramos la validación o los datos de países.",
    ],
    faqTitle: "Preguntas frecuentes",
    moreTitle: "Sigue explorando",
    links: [
      { href: "/iban", label: "Validador IBAN completo (bulk, entidad y QR)" },
      {
        href: "/herramientas/que-banco-me-acepta",
        label: "¿Qué banco me acepta? Asistente gratuito",
      },
      { href: "/metodologia", label: "Nuestra metodología y fuentes" },
      { href: "/herramientas", label: "Todas las herramientas" },
    ],
    iframeTitle: "Comprobador de IBAN",
  },
  en: {
    eyebrow: "Tools · Free widget",
    h1a: "Embed an IBAN checker",
    h1accent: "free",
    h1b: "on your website",
    intro:
      "An elegant, lightweight widget so your readers can validate an IBAN without leaving your page: country, official length and mod-97 check digits for 51 countries, with an instant SEPA result. No sign-up, no API keys and no scripts: just an iframe.",
    previewTitle: "Live preview",
    previewNote: "Try it: type an IBAN and it validates instantly.",
    snippetTitle: "Copy-paste code",
    sizeLabel: "Size",
    copy: "Copy code",
    copied: "Copied ✓",
    snippetNote:
      "The code includes a visible credit line (“IBAN checker by FinanzasEU”): that is the only condition of use. In WordPress, paste it into a “Custom HTML” block.",
    promisesTitle: "No tracking, honestly",
    promises: [
      {
        title: "No cookies, no analytics",
        text: "The widget route loads no Google Analytics and sets no cookies, even if the visitor previously accepted cookies on FinanzasEU.",
      },
      {
        title: "The IBAN never leaves the browser",
        text: "Validation is 100% local (client-side mod-97). No IBAN is sent to or stored on any server.",
      },
      {
        title: "Lightweight and responsive",
        text: "Adapts to widths from 320 to 600 px, in English or Spanish, lazy-loaded so it never slows your page down.",
      },
    ],
    stepsTitle: "Install it in 1 minute",
    steps: [
      "Choose a size and copy the code above.",
      "Paste it into the HTML of your article or page where you want the checker.",
      "Publish. The widget updates itself if we improve validation or country data.",
    ],
    faqTitle: "Frequently asked questions",
    moreTitle: "Keep exploring",
    links: [
      { href: "/en/iban", label: "Full IBAN validator (bulk, bank lookup and QR)" },
      {
        href: "/en/herramientas/which-bank-will-accept-me",
        label: "Which bank will accept me? Free assistant",
      },
      { href: "/en/metodologia", label: "Our methodology and sources" },
      { href: "/en/herramientas", label: "All tools" },
    ],
    iframeTitle: "IBAN checker",
  },
} as const;

export default function IbanWidgetLanding({
  locale,
}: {
  locale: WidgetLocale;
}) {
  const copy = COPY[locale];
  const sizes = WIDGET_SIZES[locale];
  const [sizeId, setSizeId] = useState(sizes[0].id);
  const [copied, setCopied] = useState(false);
  const size = sizes.find((s) => s.id === sizeId) ?? sizes[0];
  const snippet = useMemo(() => widgetSnippet(locale, size), [locale, size]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Container className="space-y-14">
      <header className="space-y-6">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-text">
          {copy.eyebrow}
        </p>
        <h1 className="max-w-4xl text-balance text-4xl font-black leading-[1.05] tracking-tight md:text-6xl">
          {copy.h1a}{" "}
          <span className="inline-block bg-accent px-3 py-2 text-accent-foreground">
            {copy.h1accent}
          </span>{" "}
          {copy.h1b}
        </h1>
        <p className="max-w-3xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
          {copy.intro}
        </p>
      </header>

      <section className="grid items-start gap-8 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <h2 className="text-xl font-black tracking-tight">
            {copy.previewTitle}
          </h2>
          <p className="text-sm text-muted-foreground">{copy.previewNote}</p>
          <div className="rounded-2xl border border-border bg-card p-3 shadow-soft">
            <iframe
              src={embedUrl(locale)}
              title={copy.iframeTitle}
              width="100%"
              height={440}
              loading="lazy"
              style={{ border: 0, width: "100%", display: "block" }}
            />
          </div>
        </div>

        <div className="min-w-0 space-y-4">
          <h2 className="text-xl font-black tracking-tight">
            {copy.snippetTitle}
          </h2>
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label={copy.sizeLabel}
          >
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              {copy.sizeLabel}
            </span>
            {sizes.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSizeId(s.id)}
                aria-pressed={s.id === sizeId}
                className={
                  s.id === sizeId
                    ? "rounded-full bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground"
                    : "rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-secondary/50"
                }
              >
                {s.label}
              </button>
            ))}
          </div>
          <pre className="max-w-full overflow-x-auto rounded-2xl bg-secondary p-5 text-[13px] leading-relaxed text-secondary-foreground shadow-soft">
            <code>{snippet}</code>
          </pre>
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-full bg-accent px-6 py-3 text-sm font-bold text-accent-foreground transition-opacity hover:opacity-90"
          >
            {copied ? copy.copied : copy.copy}
          </button>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
            {copy.snippetNote}
          </p>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-black tracking-tight md:text-3xl">
          {copy.promisesTitle}
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {copy.promises.map((promise) => (
            <article
              key={promise.title}
              className="rounded-2xl border border-border bg-card p-6 shadow-soft"
            >
              <h3 className="text-lg font-bold tracking-tight text-primary-text">
                {promise.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {promise.text}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-black tracking-tight md:text-3xl">
          {copy.stepsTitle}
        </h2>
        <ol className="max-w-3xl list-decimal space-y-2 pl-6 text-base leading-relaxed text-muted-foreground">
          {copy.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-black tracking-tight md:text-3xl">
          {copy.faqTitle}
        </h2>
        <div className="max-w-3xl divide-y divide-border/60 border-y border-border/60">
          {WIDGET_FAQ[locale].map((item) => (
            <details key={item.q} className="group py-4">
              <summary className="cursor-pointer text-base font-bold tracking-tight text-foreground">
                {item.q}
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-black tracking-tight md:text-3xl">
          {copy.moreTitle}
        </h2>
        <ul className="max-w-3xl space-y-2">
          {copy.links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="text-base font-medium text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
              >
                {link.label} →
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </Container>
  );
}

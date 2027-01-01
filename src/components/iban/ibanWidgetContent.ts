// src/components/iban/ibanWidgetContent.ts
// Copy, FAQ and embed-snippet builder for the IBAN widget landing pages
// (/herramientas/widget-iban, /en/herramientas/iban-widget). Shared by
// the page (metadata + FAQ schema) and the client landing component so
// visible text and structured data never drift apart.

export type WidgetLocale = "es" | "en";

export interface WidgetSize {
  id: string;
  label: string;
  width: string;
  height: number;
}

export const WIDGET_SIZES: Record<WidgetLocale, WidgetSize[]> = {
  es: [
    { id: "responsive", label: "Adaptable (100%)", width: "100%", height: 440 },
    { id: "wide", label: "Ancho · 600 px", width: "600", height: 420 },
    { id: "compact", label: "Compacto · 320 px", width: "320", height: 480 },
  ],
  en: [
    { id: "responsive", label: "Responsive (100%)", width: "100%", height: 440 },
    { id: "wide", label: "Wide · 600 px", width: "600", height: 420 },
    { id: "compact", label: "Compact · 320 px", width: "320", height: 480 },
  ],
};

export function embedUrl(locale: WidgetLocale): string {
  return locale === "es"
    ? "https://finanzaseu.com/embed/iban"
    : "https://finanzaseu.com/en/embed/iban";
}

export function widgetSnippet(locale: WidgetLocale, size: WidgetSize): string {
  const credit =
    locale === "es"
      ? `<p style="font:13px system-ui,sans-serif;text-align:right;margin:4px 0 0"><a href="https://finanzaseu.com/iban">Comprobador IBAN de FinanzasEU</a></p>`
      : `<p style="font:13px system-ui,sans-serif;text-align:right;margin:4px 0 0"><a href="https://finanzaseu.com/en/iban">IBAN checker by FinanzasEU</a></p>`;
  const title =
    locale === "es" ? "Comprobador de IBAN" : "IBAN checker";
  const maxWidth = size.width === "100%" ? "600px" : `${size.width}px`;
  return [
    `<div style="max-width:${maxWidth}">`,
    `  <iframe src="${embedUrl(locale)}" title="${title}" width="${size.width}" height="${size.height}" loading="lazy" style="border:0;width:100%"></iframe>`,
    `  ${credit}`,
    `</div>`,
  ].join("\n");
}

export const WIDGET_FAQ: Record<
  WidgetLocale,
  Array<{ q: string; a: string }>
> = {
  es: [
    {
      q: "¿El widget es realmente gratuito?",
      a: "Sí. Puedes incrustarlo en tu web o blog sin coste y sin registrarte. Solo pedimos mantener visible la línea de crédito «Comprobador IBAN de FinanzasEU» que incluye el código.",
    },
    {
      q: "¿El widget pone cookies o rastrea a mis visitantes?",
      a: "No. La ruta del widget no carga analítica ni pone cookies: la validación se hace entera en el navegador del visitante y el IBAN nunca se envía a ningún servidor. No necesitas añadirlo a tu banner de consentimiento por nuestra parte.",
    },
    {
      q: "¿Qué comprueba exactamente?",
      a: "El código de país (los 52 países que cubrimos), la longitud oficial de ese país y el dígito de control matemático mod-97 de la norma ISO 13616. Si es válido muestra el país, si pertenece a la zona SEPA y el IBAN formateado. Un formato válido no garantiza que la cuenta exista o esté activa.",
    },
    {
      q: "¿Puedo cambiar el tamaño o el idioma?",
      a: "Sí: elige entre adaptable (100% hasta 600 px), 600 px o compacto de 320 px, y usa la versión en español o en inglés. El widget se adapta a anchos de 320 a 600 px.",
    },
    {
      q: "¿Necesito conocimientos técnicos para instalarlo?",
      a: "No. Copia el código de esta página y pégalo en el HTML de tu artículo o página (en WordPress, un bloque «HTML personalizado»). No hay scripts ni claves de API.",
    },
  ],
  en: [
    {
      q: "Is the widget really free?",
      a: "Yes. You can embed it on your website or blog at no cost and with no sign-up. We only ask you to keep the visible “IBAN checker by FinanzasEU” credit line included in the code.",
    },
    {
      q: "Does the widget set cookies or track my visitors?",
      a: "No. The widget route loads no analytics and sets no cookies: validation happens entirely in the visitor's browser and the IBAN is never sent to any server. You do not need to add it to your consent banner on our account.",
    },
    {
      q: "What exactly does it check?",
      a: "The country code (52 countries covered), that country's official length and the ISO 13616 mod-97 check digits. If valid, it shows the country, whether it belongs to the SEPA area and the formatted IBAN. A valid format does not guarantee the account exists or is active.",
    },
    {
      q: "Can I change the size or language?",
      a: "Yes: choose responsive (100% up to 600 px), 600 px or compact 320 px, and use the English or Spanish version. The widget adapts to widths from 320 to 600 px.",
    },
    {
      q: "Do I need technical skills to install it?",
      a: "No. Copy the code from this page and paste it into your article or page HTML (in WordPress, a “Custom HTML” block). There are no scripts and no API keys.",
    },
  ],
};

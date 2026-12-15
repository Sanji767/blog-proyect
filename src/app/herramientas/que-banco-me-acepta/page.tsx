import type { Metadata } from "next";
import Link from "next/link";

import Container from "@/components/layout/Container";
import BankAcceptanceAssistant from "@/components/tools/BankAcceptanceAssistant";
import { PUBLISHED_BANK_COUNT } from "@/lib/banks";
import { SITE_LOGO_URL, SITE_NAME, SITE_URL, toJsonLd } from "@/lib/seo";

const TITLE = "¿Qué banco me acepta? Cuenta sin NIE, sin móvil español o sin empadronamiento";
const DESCRIPTION =
  "Responde 7 preguntas sobre tu situación (residencia, documento, móvil, domicilio) y descubre qué bancos de los que seguimos te aceptan, con requisitos comprobados en sus webs oficiales.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/herramientas/que-banco-me-acepta",
    languages: {
      es: "/herramientas/que-banco-me-acepta",
      en: "/en/herramientas/which-bank-will-accept-me",
    },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/herramientas/que-banco-me-acepta`,
    type: "website",
    locale: "es_ES",
  },
};

const FAQ = [
  {
    q: "¿Puedo abrir una cuenta bancaria en España sin NIE?",
    a: "Depende del banco, y la respuesta oficial es más estricta de lo que suele contarse: la mayoría de neobancos exige NIE o TIE para completar el alta en España, así que el pasaporte solo no basta. La vía confirmada en webs oficiales es la oficina de algunos bancos tradicionales o sus cuentas de no residente. Este asistente marca qué bancos confirman cada vía y cuáles lo dejan sin confirmar.",
  },
  {
    q: "¿Necesito un número de móvil español para abrir una cuenta?",
    a: "No siempre. Varias entidades online aceptan un móvil de otro país para la verificación; otras exigen un +34 para enviar los códigos de seguridad. Si todavía no tienes línea española, filtra con la opción «sin móvil español» y verás qué bancos no lo exigen según su información oficial.",
  },
  {
    q: "¿Me pueden pedir el empadronamiento para abrir una cuenta?",
    a: "Algunos bancos piden acreditar el domicilio (empadronamiento, factura de suministros o contrato de alquiler), sobre todo en el alta presencial. Otros verifican la identidad solo con el documento y un selfie. Cuando la web oficial no lo aclara, lo mostramos como «sin confirmar» en lugar de darlo por hecho.",
  },
  {
    q: "¿Tengo derecho a una cuenta bancaria básica en la UE?",
    a: "La normativa europea de cuentas de pago reconoce el derecho de los residentes legales en la UE a una cuenta de pago básica, con servicios esenciales como ingresos, retiradas y pagos. El banco puede pedir la documentación de identidad que exija la normativa de prevención del blanqueo, así que el documento sigue siendo la pieza clave.",
  },
  {
    q: "¿Puede abrir una cuenta un menor de 16 o 17 años?",
    a: "Sí, con un padre, madre o tutor legal. La mayoría de bancos españoles tienen cuenta joven para menores y algunos neobancos también; el tutor suele tener que ser cliente del banco y aportar su documento, el del menor y el Libro de Familia o certificado de nacimiento. Casi todas exigen que el menor resida en España o que el tutor tenga cuenta en el país de residencia, así que un menor que vive fuera de Europa con solo pasaporte tiene muy pocas opciones reales. Filtra con la opción de 16-17 años y verás las cuentas jóvenes verificadas con sus condiciones.",
  },
  {
    q: "Vivo en otro país de la UE, ¿qué bancos me aceptan?",
    a: "Los bancos paneuropeos te abren una cuenta local en tu país de residencia, con tu documento y tu móvil locales: el NIE y el móvil español no intervienen. Otra vía es la cuenta española de no residente de algunos bancos tradicionales, donde sí pueden pedirte pasaporte, prueba de domicilio y en algunos casos móvil español. El asistente distingue ambas vías.",
  },
  {
    q: "¿Por qué algunos bancos aparecen como «sin confirmar»?",
    a: "Porque solo publicamos como confirmado lo que la web oficial del banco afirma. Si la entidad no aclara un requisito, preferimos decirlo y enlazarte a su ficha y a su web oficial antes que inventar una respuesta que te haga perder tiempo en un alta rechazada.",
  },
];

export default function QueBancoMeAceptaPage() {
  const pageUrl = `${SITE_URL}/herramientas/que-banco-me-acepta`;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Herramientas", item: `${SITE_URL}/herramientas` },
      { "@type": "ListItem", position: 3, name: "¿Qué banco me acepta?", item: pageUrl },
    ],
  };

  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${pageUrl}#app`,
    name: "¿Qué banco me acepta?",
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    url: pageUrl,
    description: DESCRIPTION,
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
    mainEntity: FAQ.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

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
            <Link href="/herramientas" className="underline-offset-4 hover:underline">
              Herramientas
            </Link>{" "}
            <span className="text-muted-foreground/70">/</span> Asistente
          </p>

          <h1 className="text-balance text-4xl font-black leading-[1.05] tracking-tight md:text-6xl">
            ¿Qué banco{" "}
            <span className="inline-block bg-accent px-3 py-2 text-accent-foreground">
              me acepta
            </span>
            ?
          </h1>

          <p className="max-w-3xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            Acabas de llegar a España y todavía no tienes NIE, ni móvil español, ni
            empadronamiento. O vives fuera y quieres una cuenta europea. Cuéntanos tu
            situación y filtramos los {PUBLISHED_BANK_COUNT} bancos que seguimos con los
            requisitos que cada uno publica en su web oficial: sin humo y sin prometer lo
            que el banco no confirma.
          </p>

          <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            {[
              { href: "/", label: "Inicio" },
              { href: "/herramientas", label: "Herramientas" },
              { href: "/herramientas/que-banco-me-acepta", label: "¿Qué banco me acepta?" },
            ].map((item, idx, arr) => (
              <span key={item.href} className="inline-flex items-center gap-x-4">
                <Link
                  href={item.href}
                  className="text-foreground/90 underline-offset-4 transition-colors hover:text-foreground hover:underline"
                >
                  {item.label}
                </Link>
                {idx < arr.length - 1 ? (
                  <span className="text-muted-foreground/70">/</span>
                ) : null}
              </span>
            ))}
          </nav>
        </header>

        <BankAcceptanceAssistant />

        <section className="prose prose-lg max-w-none">
          <h2>Para quién es este asistente</h2>
          <p>
            Para quien llega a España y se encuentra con la misma pared: el banco pide NIE,
            el NIE pide cita, la cita pide meses. Mientras tanto necesitas cobrar, pagar el
            alquiler y domiciliar recibos. También para estudiantes internacionales,
            trabajadores remotos que se mudan a Europa y no residentes que quieren una
            cuenta con IBAN europeo sin vivir aquí.
          </p>
          <p>
            La diferencia entre bancos es real. Unos abren solo con pasaporte y un selfie;
            otros exigen DNI o NIE, móvil español y acreditar el domicilio antes de darte
            un número de cuenta. Como cada entidad publica sus requisitos a su manera, hemos
            comprobado la información oficial banco a banco y la mostramos tal cual: lo
            confirmado como confirmado, y lo que la web oficial no aclara, como sin
            confirmar.
          </p>
          <h2>Qué mirar antes de abrir la cuenta</h2>
          <ul>
            <li>
              El IBAN que te dan: un IBAN español facilita nóminas y recibos en España; si
              te dan uno de otro país europeo, tienes derechos frente a la{" "}
              <Link href="/blog/discriminacion-iban-derechos-consumidor-2026">
                discriminación de IBAN
              </Link>
              , pero en la práctica un IBAN ES evita fricción.
            </li>
            <li>
              Las comisiones y condiciones de la cuenta gratuita: en la{" "}
              <Link href="/bancos">comparativa de bancos</Link> puedes filtrar por IBAN,
              comisiones y soporte en español antes de decidir.
            </li>
            <li>
              Si ya tienes cuenta y quieres moverte, lee{" "}
              <Link href="/blog/como-cambiar-banco-espana-2026">
                cómo cambiar de banco en España
              </Link>{" "}
              y comprueba cualquier IBAN que te den con nuestro{" "}
              <Link href="/iban">validador de IBAN</Link>.
            </li>
            <li>
              Si la cuenta es para un menor, compara las{" "}
              <Link href="/blog/cuentas-bancarias-adolescentes-2026">
                cuentas bancarias para adolescentes
              </Link>{" "}
              y ten en cuenta que la abre un padre, madre o tutor legal.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-black tracking-tight text-foreground md:text-3xl">
            Preguntas frecuentes
          </h2>
          <div className="mt-6 space-y-4">
            {FAQ.map((item) => (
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
      </Container>
    </section>
  );
}

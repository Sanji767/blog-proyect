// Shared server layout for /bancos (ES) and /en/bancos (EN).
// All figures are computed from the bank data files at build time;
// the checked date comes from bankAcceptance.ts — never hard-coded.
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";

import Container from "@/components/layout/Container";
import { ACCEPTANCE_CHECKED_AT } from "@/lib/bankAcceptance";
import { formatIsoYmdToEnDate, formatIsoYmdToEsDate } from "@/lib/seo";
import BankComparison from "./BankComparison";
import {
  getBankComparisonItems,
  type BankComparisonItem,
} from "./bankComparisonData";

type Locale = "es" | "en";

const COPY = {
  es: {
    eyebrow: "Comparador de bancos en Europa",
    h1: (n: number) => `Compara ${n} bancos europeos con datos verificados`,
    sub: "Neobancos y bancos tradicionales que permiten abrir cuenta online, muchos aptos para no residentes, nómadas digitales y freelancers. Sin rankings pagados: el orden es editorial y los criterios están a la vista.",
    checked: (date: string) => `Requisitos comprobados el ${date}`,
    methodology: "Metodología",
    corrections: "Correcciones",
    stats: {
      banks: "bancos publicados",
      free: "con cuota 0 € confirmada",
      spanishIban: "con IBAN español",
      spanishSupport: "con soporte en español",
    },
    assistantTitle: "¿No sabes qué banco te acepta?",
    assistantText:
      "Responde 7 preguntas sobre tu residencia, documento y edad, y te decimos qué bancos encajan con tu situación según sus requisitos oficiales.",
    assistantCta: "Probar el asistente",
    useCasesTitle: "Según lo que buscas",
    useCasesNote:
      "Selecciones por criterio explícito sobre nuestra base de datos, en orden editorial. No es un ranking de «mejores»: es el filtro aplicado, a la vista.",
    useCases: [
      {
        title: "Multidivisa para viajar o cobrar fuera",
        criterion: "Cuentas marcadas multidivisa en nuestros datos",
      },
      {
        title: "IBAN español y soporte en español",
        criterion: "Ambas condiciones cumplidas a la vez",
      },
      {
        title: "Cuota 0 € confirmada con IBAN español",
        criterion: "Cuota 0 € explícita en un plan con nombre + IBAN ES",
      },
    ],
    toolsTitle: "Herramientas relacionadas",
    tools: [
      { label: "Validador IBAN por país", href: "/iban" },
      { label: "Códigos BIC/SWIFT por banco", href: "/bic" },
      { label: "¿Qué banco me acepta?", href: "/herramientas/que-banco-me-acepta" },
      { label: "Metodología y fuentes", href: "/metodologia" },
    ],
    faqTitle: "Preguntas frecuentes",
    faqs: [
      {
        q: "¿Cómo ordenáis los bancos?",
        a: "Por selección editorial: primero los bancos digitales con apertura online más sencilla para residentes en Europa y después el resto, agrupados. Ningún banco paga por aparecer ni por su posición; hoy no tenemos enlaces de afiliado en esta página. Puedes reordenar por nombre o por cuota 0 € confirmada con el selector de orden.",
      },
      {
        q: "¿Qué significa «cuota 0 € confirmada»?",
        a: "Que en nuestros datos consta un plan con nombre y cuota mensual de 0 € (por ejemplo, plan Estándar o Free). Cuando la cuota depende de condiciones que no hemos verificado banco a banco, lo decimos tal cual en la tarjeta en vez de prometer un 0 € genérico.",
      },
      {
        q: "¿Puedo abrir cuenta sin NIE o sin residir en España?",
        a: "Depende del banco y de tu documento. Nuestro asistente «¿Qué banco me acepta?» filtra los bancos por residencia, documento, móvil, domicilio y edad usando los requisitos publicados en las webs oficiales, y separa lo confirmado de lo no confirmado.",
      },
      {
        q: "¿Cada cuánto se revisan los datos?",
        a: "Los requisitos de apertura se comprobaron en las webs oficiales en la fecha indicada arriba, hay una auditoría de contenido cada domingo y una auditoría completa de datos el día 1 de cada mes. Las correcciones se publican con fecha en nuestra página de correcciones.",
      },
    ],
    disclaimer:
      "Comisiones, IBAN y requisitos verificados en las webs oficiales de cada banco. La información puede cambiar: revisa siempre los detalles en la web oficial antes de abrir tu cuenta.",
  },
  en: {
    eyebrow: "European bank comparison",
    h1: (n: number) => `Compare ${n} European banks with verified data`,
    sub: "Neobanks and traditional banks that let you open an account online, many suitable for non-residents, digital nomads and freelancers. No paid rankings: the order is editorial and the criteria are in plain sight.",
    checked: (date: string) => `Requirements checked on ${date}`,
    methodology: "Methodology",
    corrections: "Corrections",
    stats: {
      banks: "published banks",
      free: "with a confirmed €0 fee",
      spanishIban: "with a Spanish IBAN",
      spanishSupport: "with Spanish support",
    },
    assistantTitle: "Not sure which bank will accept you?",
    assistantText:
      "Answer 7 questions about your residence, document and age, and we will show which banks fit your situation based on their official requirements.",
    assistantCta: "Try the assistant",
    useCasesTitle: "By what you need",
    useCasesNote:
      "Selections by explicit criterion over our database, in editorial order. This is not a “best banks” ranking: it is the filter applied, in plain sight.",
    useCases: [
      {
        title: "Multi-currency for travel or getting paid abroad",
        criterion: "Accounts tagged multi-currency in our data",
      },
      {
        title: "Spanish IBAN and Spanish support",
        criterion: "Both conditions met at once",
      },
      {
        title: "Confirmed €0 fee with a Spanish IBAN",
        criterion: "Explicit €0 fee on a named plan + ES IBAN",
      },
    ],
    toolsTitle: "Related tools",
    tools: [
      { label: "IBAN validator by country", href: "/en/iban" },
      { label: "BIC/SWIFT codes by bank", href: "/en/bic" },
      {
        label: "Which bank will accept me?",
        href: "/en/herramientas/which-bank-will-accept-me",
      },
      { label: "Methodology and sources", href: "/en/metodologia" },
    ],
    faqTitle: "Frequently asked questions",
    faqs: [
      {
        q: "How do you order the banks?",
        a: "By editorial selection: digital banks with the simplest online opening for European residents first, then the rest, grouped. No bank pays to appear or for its position; we currently have no affiliate links on this page. You can re-sort by name or by confirmed €0 fee with the sort selector.",
      },
      {
        q: "What does “confirmed €0 fee” mean?",
        a: "That our data records a named plan with a €0 monthly fee (for example a Standard or Free plan). When the fee depends on conditions we have not verified bank by bank, the card says so instead of promising a generic €0.",
      },
      {
        q: "Can I open an account without a NIE or without living in Spain?",
        a: "It depends on the bank and your document. Our “Which bank will accept me?” assistant filters banks by residence, document, mobile, address and age using the requirements published on official bank websites, and separates confirmed from unconfirmed.",
      },
      {
        q: "How often is the data reviewed?",
        a: "Opening requirements were checked on official bank websites on the date shown above; there is a content audit every Sunday and a full data audit on the 1st of each month. Corrections are published with dates on our corrections page.",
      },
    ],
    disclaimer:
      "Fees, IBAN details and requirements verified on each bank’s official website. Information can change: always check the official website before opening an account.",
  },
} as const;

export default function BankComparisonPage({ locale }: { locale: Locale }) {
  const copy = COPY[locale];
  const banks = getBankComparisonItems(locale);
  const checkedDate =
    (locale === "es"
      ? formatIsoYmdToEsDate(ACCEPTANCE_CHECKED_AT)
      : formatIsoYmdToEnDate(ACCEPTANCE_CHECKED_AT)) ?? ACCEPTANCE_CHECKED_AT;

  const stats = [
    { value: banks.length, label: copy.stats.banks },
    { value: banks.filter((b) => b.freeConfirmed).length, label: copy.stats.free },
    { value: banks.filter((b) => b.spanishIban).length, label: copy.stats.spanishIban },
    {
      value: banks.filter((b) => b.spanishSupport).length,
      label: copy.stats.spanishSupport,
    },
  ];

  const useCaseBanks: BankComparisonItem[][] = [
    banks.filter((b) => b.multiCurrency).slice(0, 3),
    banks.filter((b) => b.spanishIban && b.spanishSupport).slice(0, 3),
    banks.filter((b) => b.freeConfirmed && b.spanishIban).slice(0, 3),
  ];

  const prefix = locale === "en" ? "/en" : "";
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: copy.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <section className="py-8 md:py-14">
      <Container className="space-y-8">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />

        <header className="max-w-3xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-text">
            {copy.eyebrow}
          </p>
          <h1 className="text-balance font-display text-3xl font-bold tracking-tight text-foreground md:text-5xl">
            {copy.h1(banks.length)}
          </h1>
          <p className="text-pretty text-sm leading-relaxed text-muted-foreground md:text-base">
            {copy.sub}
          </p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-primary-text" />
            <span>
              {copy.checked(checkedDate)} ·{" "}
              <Link
                href={`${prefix}/metodologia`}
                className="font-medium text-primary-text underline underline-offset-2"
              >
                {copy.methodology}
              </Link>{" "}
              ·{" "}
              <Link
                href={`${prefix}/correcciones`}
                className="font-medium text-primary-text underline underline-offset-2"
              >
                {copy.corrections}
              </Link>
            </span>
          </p>
          <dl className="flex flex-wrap gap-x-6 gap-y-2 border-y border-border py-3">
            {stats.map((stat) => (
              <div key={stat.label} className="flex items-baseline gap-1.5">
                <dd className="font-display text-xl font-bold text-foreground">
                  {stat.value}
                </dd>
                <dt className="text-xs text-muted-foreground">{stat.label}</dt>
              </div>
            ))}
          </dl>
        </header>

        <BankComparison banks={banks} locale={locale} />

        <section className="rounded-2xl bg-primary p-6 text-primary-foreground md:p-8">
          <h2 className="font-display text-xl font-bold tracking-tight md:text-2xl">
            {copy.assistantTitle}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed opacity-90">
            {copy.assistantText}
          </p>
          <Link
            href={
              locale === "en"
                ? "/en/herramientas/which-bank-will-accept-me"
                : "/herramientas/que-banco-me-acepta"
            }
            className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-[#163300] hover:opacity-90"
          >
            {copy.assistantCta}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold tracking-tight text-foreground md:text-2xl">
            {copy.useCasesTitle}
          </h2>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
            {copy.useCasesNote}
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {copy.useCases.map((useCase, i) => (
              <div
                key={useCase.title}
                className="rounded-2xl border border-border bg-card p-5"
              >
                <h3 className="text-sm font-bold text-foreground">
                  {useCase.title}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {useCase.criterion}
                </p>
                <ul className="mt-3 space-y-2">
                  {useCaseBanks[i].map((bank) => (
                    <li key={bank.slug}>
                      <Link
                        href={`${prefix}/bancos/${bank.slug}`}
                        className="flex items-center justify-between gap-2 text-sm font-medium text-foreground hover:text-primary-text"
                      >
                        <span>{bank.name}</span>
                        <span className="text-xs text-muted-foreground">
                          IBAN {bank.ibanPrefixes.join(" · ")}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold tracking-tight text-foreground md:text-2xl">
            {copy.toolsTitle}
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {copy.tools.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:border-primary-accent"
              >
                {tool.label}
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
              </Link>
            ))}
          </div>
        </section>

        <section className="max-w-3xl">
          <h2 className="font-display text-xl font-bold tracking-tight text-foreground md:text-2xl">
            {copy.faqTitle}
          </h2>
          <div className="mt-4 divide-y divide-border border-y border-border">
            {copy.faqs.map((faq) => (
              <details key={faq.q} className="group py-4">
                <summary className="cursor-pointer list-none text-sm font-semibold text-foreground">
                  {faq.q}
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        <p className="max-w-3xl text-xs leading-relaxed text-muted-foreground">
          {copy.disclaimer}
        </p>
      </Container>
    </section>
  );
}

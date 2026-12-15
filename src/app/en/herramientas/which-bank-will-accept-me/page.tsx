import type { Metadata } from "next";
import Link from "next/link";

import Container from "@/components/layout/Container";
import BankAcceptanceAssistant from "@/components/tools/BankAcceptanceAssistant";
import { PUBLISHED_BANK_COUNT } from "@/lib/banks";
import { SITE_LOGO_URL, SITE_NAME, SITE_URL, toJsonLd } from "@/lib/seo";

const TITLE = "Which bank will accept me? Account without NIE, Spanish mobile or proof of address";
const DESCRIPTION =
  "Answer 7 questions about your situation (residence, documents, mobile, address) and see which of the banks we track will accept you, with requirements checked on their official sites.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/en/herramientas/which-bank-will-accept-me",
    languages: {
      es: "/herramientas/que-banco-me-acepta",
      en: "/en/herramientas/which-bank-will-accept-me",
    },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/en/herramientas/which-bank-will-accept-me`,
    type: "website",
    locale: "en_US",
  },
};

const FAQ = [
  {
    q: "Can I open a bank account in Spain without a NIE?",
    a: "It depends on the bank. Some neobanks let you open with just a passport while your NIE is being processed; most traditional banks require a DNI or NIE for online opening, though some allow passport-only opening in a branch. This assistant marks which banks confirm passport-without-NIE opening on their official site and which leave it unconfirmed.",
  },
  {
    q: "Do I need a Spanish mobile number to open an account?",
    a: "Not always. Several online banks accept a foreign mobile for verification; others require a +34 number to send security codes. If you do not have a Spanish line yet, filter with the 'no Spanish mobile' option to see which banks do not require one according to their official information.",
  },
  {
    q: "Can a bank ask for empadronamiento to open an account?",
    a: "Some banks ask for proof of address (empadronamiento, a utility bill or a rental contract), especially for in-branch opening. Others verify identity with just your document and a selfie. When the official site does not say, we show it as 'unconfirmed' rather than assuming.",
  },
  {
    q: "Do I have a right to a basic bank account in the EU?",
    a: "EU payment-account rules recognise the right of legal residents in the EU to a basic payment account with essential services such as deposits, withdrawals and payments. The bank can still ask for the identity documents required by anti-money-laundering rules, so your document remains the key piece.",
  },
  {
    q: "Why do some banks show as 'unconfirmed'?",
    a: "Because we only publish as confirmed what the bank's official site actually states. If a bank does not clarify a requirement, we would rather say so and link you to its profile and official site than invent an answer that sends you into a rejected application.",
  },
];

export default function WhichBankWillAcceptMePage() {
  const pageUrl = `${SITE_URL}/en/herramientas/which-bank-will-accept-me`;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/en` },
      { "@type": "ListItem", position: 2, name: "Tools", item: `${SITE_URL}/en/herramientas` },
      { "@type": "ListItem", position: 3, name: "Which bank will accept me?", item: pageUrl },
    ],
  };

  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${pageUrl}#app`,
    name: "Which bank will accept me?",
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
            <Link href="/en/herramientas" className="underline-offset-4 hover:underline">
              Tools
            </Link>{" "}
            <span className="text-muted-foreground/70">/</span> Assistant
          </p>

          <h1 className="text-balance text-4xl font-black leading-[1.05] tracking-tight md:text-6xl">
            Which bank{" "}
            <span className="inline-block bg-accent px-3 py-2 text-accent-foreground">
              will accept me
            </span>
            ?
          </h1>

          <p className="max-w-3xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            You have just arrived in Spain and have no NIE yet, no Spanish mobile and no
            empadronamiento. Or you live abroad and want a European account. Tell us your
            situation and we filter the {PUBLISHED_BANK_COUNT} banks we track using the
            requirements each one publishes on its official site: no hype, and nothing
            promised that the bank does not confirm.
          </p>

          <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            {[
              { href: "/en", label: "Home" },
              { href: "/en/herramientas", label: "Tools" },
              { href: "/en/bancos", label: "Banks" },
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
          <h2>Who this assistant is for</h2>
          <p>
            Anyone who arrives in Spain and hits the same wall: the bank asks for a NIE, the
            NIE needs an appointment, and the appointment takes months. Meanwhile you need
            to get paid, pay rent and set up direct debits. It is also for international
            students, remote workers moving to Europe and non-residents who want an account
            with a European IBAN without living here.
          </p>
          <p>
            The difference between banks is real. Some open with just a passport and a
            selfie; others require a DNI or NIE, a Spanish mobile and proof of address
            before they give you an account number. Because every bank publishes its
            requirements differently, we checked the official information bank by bank and
            show it as it is: confirmed as confirmed, and whatever the official site does
            not clarify as unconfirmed.
          </p>
          <h2>What to check before you open the account</h2>
          <ul>
            <li>
              The IBAN you are given: a Spanish IBAN makes salary payments and direct
              debits in Spain easier. A foreign EU IBAN is legally protected against IBAN
              discrimination, but in practice a Spanish IBAN avoids friction. Our guide to
              the{" "}
              <Link href="/en/blog/best-bank-accounts-expats-europe-2026">
                best bank accounts for expats in Europe
              </Link>{" "}
              explains which banks issue local IBANs where.
            </li>
            <li>
              Fees and conditions of the free account: in our{" "}
              <Link href="/en/bancos">bank comparison</Link> you can filter by IBAN, fees
              and Spanish-language support before deciding.
            </li>
            <li>
              Moving to Spain with a salary or savings? Start with our guide to the{" "}
              <Link href="/en/blog/best-bank-accounts-spain-2026">
                best bank accounts in Spain
              </Link>{" "}
              and validate any IBAN you are given with our{" "}
              <Link href="/en/iban">IBAN validator</Link>.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-black tracking-tight text-foreground md:text-3xl">
            Frequently asked questions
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

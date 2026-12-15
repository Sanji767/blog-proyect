// src/components/iban/IbanGuideContent.tsx
// Explanatory content + visible FAQ under the IBAN validator (ES + EN).
// The FAQ entries are exported so the pages' FAQPage JSON-LD uses the
// exact same text that visitors read.

import Link from "next/link";

import Container from "@/components/layout/Container";

export const IBAN_CHECKED_DATE = "2026-12-15";

export const IBAN_FAQ: Record<
  "es" | "en",
  Array<{ q: string; a: string }>
> = {
  es: [
    {
      q: "¿Qué es un IBAN y para qué sirve?",
      a: "El IBAN (International Bank Account Number, norma ISO 13616) identifica una cuenta bancaria de forma única en más de 80 países. Empieza con el código del país, dos dígitos de control y el número de cuenta nacional. Sirve para que una transferencia llegue a la cuenta correcta sin errores de transcripción: los dígitos de control detectan casi cualquier fallo al copiarlo.",
    },
    {
      q: "¿Es seguro compartir mi IBAN?",
      a: "Compartir tu IBAN para recibir dinero es normal y seguro: con el IBAN solo se puede ingresar dinero en tu cuenta, no retirar. Nunca compartas en cambio tu PIN, tus claves de banca online ni códigos que te lleguen por SMS. En esta página, además, la validación ocurre solo en tu navegador: el IBAN que pegas no se envía a ningún servidor.",
    },
    {
      q: "¿Qué significa que un IBAN sea SEPA?",
      a: "Que la cuenta está en la zona SEPA (la UE más Reino Unido, Suiza, Noruega y otros países) y puede recibir transferencias en euros con las mismas condiciones que una nacional, normalmente sin comisión y en segundos con el pago instantáneo. Fuera de SEPA, la transferencia es internacional (SWIFT) y suele tener comisión y cambio de divisa.",
    },
    {
      q: "¿Pueden rechazar mi IBAN por ser de otro país europeo?",
      a: "No. El artículo 9 del Reglamento SEPA (UE) n.º 260/2012 prohíbe la discriminación de IBAN: una empresa o administración de la zona SEPA no puede exigirte un IBAN de su país para pagarte la nómina o domiciliar un recibo. Si te lo rechazan, puedes reclamar ante la empresa y, si no cede, ante el Banco de España o la autoridad de consumo.",
    },
    {
      q: "¿Cuándo necesito también el código BIC/SWIFT?",
      a: "Dentro de SEPA, para transferencias en euros basta el IBAN. El BIC identifica al banco y se pide sobre todo en pagos internacionales fuera de SEPA o en otras divisas. En nuestras páginas BIC de cada banco tienes el código verificado en la web oficial de la entidad.",
    },
    {
      q: "¿Un IBAN válido garantiza que la cuenta existe?",
      a: "No. Este comprobador verifica el formato: país, longitud y dígitos de control (módulo 97). Un IBAN puede ser formalmente válido y no corresponder a ninguna cuenta abierta. Para pagos importantes, confirma siempre el IBAN con el destinatario por un canal distinto al del mensaje que te lo pidió.",
    },
    {
      q: "¿Puedo validar varios IBAN a la vez?",
      a: "Sí. Activa el modo masivo y pega un IBAN por línea: te decimos cuáles son válidos y de qué país es cada uno, también sin enviar nada a ningún servidor.",
    },
  ],
  en: [
    {
      q: "What is an IBAN and what is it for?",
      a: "The IBAN (International Bank Account Number, ISO 13616) uniquely identifies a bank account in more than 80 countries. It starts with the country code, two check digits and the national account number. It makes sure a transfer reaches the right account without transcription errors: the check digits catch almost any copying mistake.",
    },
    {
      q: "Is it safe to share my IBAN?",
      a: "Sharing your IBAN to receive money is normal and safe: with an IBAN someone can only pay money into your account, not take it out. Never share your PIN, online banking passwords or codes sent to you by SMS. On this page, validation also happens only in your browser: the IBAN you paste is never sent to any server.",
    },
    {
      q: "What does it mean for an IBAN to be SEPA?",
      a: "The account is in the SEPA area (the EU plus the UK, Switzerland, Norway and other countries) and can receive euro transfers on the same terms as a domestic one, usually free and within seconds with instant payments. Outside SEPA, the transfer is international (SWIFT) and usually carries fees and currency conversion.",
    },
    {
      q: "Can my IBAN be rejected for being from another European country?",
      a: "No. Article 9 of the SEPA Regulation (EU) No 260/2012 bans IBAN discrimination: a company or public body in the SEPA area cannot demand an IBAN from its own country to pay your salary or collect a direct debit. If yours is rejected, you can complain to the company and, if it does not budge, to your national central bank or consumer authority.",
    },
    {
      q: "When do I also need the BIC/SWIFT code?",
      a: "Within SEPA, the IBAN alone is enough for euro transfers. The BIC identifies the bank and is mainly requested for international payments outside SEPA or in other currencies. Our BIC page for each bank shows the code verified on the bank's official website.",
    },
    {
      q: "Does a valid IBAN guarantee the account exists?",
      a: "No. This checker verifies the format: country, length and check digits (mod-97). An IBAN can be formally valid yet not correspond to any open account. For important payments, always confirm the IBAN with the recipient through a different channel than the message that asked for it.",
    },
    {
      q: "Can I validate several IBANs at once?",
      a: "Yes. Switch to bulk mode and paste one IBAN per line: we tell you which are valid and which country each belongs to, again without sending anything to a server.",
    },
  ],
};

export default function IbanGuideContent({ locale }: { locale: "es" | "en" }) {
  const es = locale === "es";
  const faq = IBAN_FAQ[locale];
  return (
    <Container className="mt-16 max-w-5xl">
      <div className="max-w-3xl space-y-5 leading-relaxed text-muted-foreground">
        <h2 className="text-2xl font-black tracking-tight text-foreground md:text-3xl">
          {es
            ? "Cómo funciona este comprobador de IBAN"
            : "How this IBAN checker works"}
        </h2>
        <p>
          {es
            ? "Al pegar un IBAN comprobamos tres cosas al instante y en tu propio navegador: que el código de país existe, que la longitud es la oficial de ese país según el registro ISO 13616 y que los dígitos de control cuadran con el algoritmo módulo 97. Si algo falla, te decimos el motivo exacto en vez de un genérico «no válido». Cuando el código de banco del IBAN coincide con una de las entidades que comparamos, te mostramos el banco, su BIC verificado y enlaces a su ficha."
            : "When you paste an IBAN we check three things instantly, in your own browser: that the country code exists, that the length matches that country's official length in the ISO 13616 registry, and that the check digits satisfy the mod-97 algorithm. If something fails, we give you the exact reason instead of a generic “invalid”. When the IBAN's bank code matches one of the banks we compare, we show the bank, its verified BIC and links to its profile."}
        </p>
        <p>
          {es ? (
            <>
              ¿Dudas con el formato de un país concreto? Entra en su guía en
              la lista de abajo. Si lo que necesitas es el código del banco,
              consulta nuestro{" "}
              <Link
                href="/bic"
                className="font-semibold text-foreground underline-offset-4 hover:underline"
              >
                buscador BIC/SWIFT
              </Link>
              ; si buscas cuenta nueva, el{" "}
              <Link
                href="/herramientas/que-banco-me-acepta"
                className="font-semibold text-foreground underline-offset-4 hover:underline"
              >
                asistente «¿Qué banco me acepta?»
              </Link>{" "}
              y la{" "}
              <Link
                href="/bancos"
                className="font-semibold text-foreground underline-offset-4 hover:underline"
              >
                comparativa de bancos
              </Link>{" "}
              te ayudan a decidir. Cómo verificamos los datos está en nuestra{" "}
              <Link
                href="/metodologia"
                className="font-semibold text-foreground underline-offset-4 hover:underline"
              >
                metodología
              </Link>
              .
            </>
          ) : (
            <>
              Unsure about a specific country's format? Open its guide in the
              list below. If you need the bank's code, see our{" "}
              <Link
                href="/en/bic"
                className="font-semibold text-foreground underline-offset-4 hover:underline"
              >
                BIC/SWIFT finder
              </Link>
              ; if you are looking for a new account, the{" "}
              <Link
                href="/en/herramientas/which-bank-will-accept-me"
                className="font-semibold text-foreground underline-offset-4 hover:underline"
              >
                “Which bank will accept me?” assistant
              </Link>{" "}
              and the{" "}
              <Link
                href="/en/bancos"
                className="font-semibold text-foreground underline-offset-4 hover:underline"
              >
                bank comparison
              </Link>{" "}
              help you decide. How we verify data is explained in our{" "}
              <Link
                href="/en/metodologia"
                className="font-semibold text-foreground underline-offset-4 hover:underline"
              >
                methodology
              </Link>
              .
            </>
          )}
        </p>
        <p className="text-sm">
          {es
            ? `Datos de países y longitudes comprobados el ${IBAN_CHECKED_DATE} contra el registro ISO 13616.`
            : `Country and length data checked on ${IBAN_CHECKED_DATE} against the ISO 13616 registry.`}
        </p>
      </div>

      <h2 className="mt-14 text-2xl font-black tracking-tight text-foreground md:text-3xl">
        {es ? "Preguntas frecuentes" : "Frequently asked questions"}
      </h2>
      <div className="mt-6 max-w-3xl space-y-3">
        {faq.map((item) => (
          <details
            key={item.q}
            className="group rounded-2xl border border-border bg-card p-5 shadow-soft"
          >
            <summary className="cursor-pointer list-none font-semibold text-foreground">
              {item.q}
            </summary>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              {item.a}
            </p>
          </details>
        ))}
      </div>
    </Container>
  );
}

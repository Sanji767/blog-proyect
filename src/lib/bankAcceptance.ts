// src/lib/bankAcceptance.ts
// Structured account-opening acceptance data for the "¿Qué banco me
// acepta?" / "Which bank will accept me?" assistant.
//
// HONESTY RULE: every field below was checked against the bank's own
// official help/terms/opening pages on `checkedAt` (2026-12-15 research
// round). "unknown" means the official source does not state it — the
// tool shows it as unconfirmed rather than guessing. Banks with no entry
// here have no verified acceptance data yet and are shown separately as
// unconfirmed. `passportOnly` means a non-EU passport holder resident in
// Spain without a NIE/TIE yet. `residence.world` = lives outside Europe
// (usually only in the bank's supported-country list; see notes).

export type Tri = "yes" | "no" | "unknown";

export interface BankAcceptance {
  slug: string;
  /** Who can open, by where the applicant lives. */
  residence: {
    /** Lives in Spain. */
    es: Tri;
    /** Lives in another EU/EEA country. */
    eu: Tri;
    /** Lives in the United Kingdom. */
    uk: Tri;
    /** Lives outside Europe. */
    world: Tri;
  };
  /** Identity documents accepted to open. */
  id: {
    dni: Tri;
    nie: Tri;
    /** Non-EU passport holder resident in Spain without a NIE yet. */
    passportOnly: Tri;
  };
  spanishMobileRequired: Tri;
  proofOfAddressRequired: Tri;
  /** Minimum age to open; null = not confirmed. */
  minAge: number | null;
  noteEs?: string;
  noteEn?: string;
  sources: string[];
  checkedAt: string;
}

export const ACCEPTANCE_CHECKED_AT = "2026-12-15";

const CHECKED = "2026-12-15";

export const BANK_ACCEPTANCE: Record<string, BankAcceptance> = {
  revolut: {
    slug: "revolut",
    residence: { es: "yes", eu: "yes", uk: "yes", world: "yes" },
    id: { dni: "unknown", nie: "unknown", passportOnly: "unknown" },
    spanishMobileRequired: "unknown",
    proofOfAddressRequired: "unknown",
    minAge: 18,
    noteEs:
      "Abre a residentes legales de los países admitidos (EEE, Reino Unido, EE. UU. y otros). Su ayuda oficial pide documento oficial y selfie, pero no publica la lista exacta para España; puede pedir acreditar domicilio si tu nacionalidad no coincide con tu país de residencia.",
    noteEn:
      "Opens for legal residents of supported countries (EEA, UK, US and others). Its official help asks for government ID and a selfie but does not publish the exact document list for Spain; it may ask for proof of address if your nationality differs from your residence country.",
    sources: [
      "https://help.revolut.com/en-GB/help/profile-and-plan/profile-plan/verifying-identity/what-countries-are-supported/",
      "https://help.revolut.com/es-ES/help/profile-and-plan/profile-plan/verifying-identity/how-do-i-verify-my-identity",
    ],
    checkedAt: CHECKED,
  },
  n26: {
    slug: "n26",
    residence: { es: "yes", eu: "yes", uk: "no", world: "no" },
    id: { dni: "yes", nie: "yes", passportOnly: "no" },
    spanishMobileRequired: "unknown",
    proofOfAddressRequired: "unknown",
    minAge: 18,
    noteEs:
      "Para la cuenta española exige residencia fiscal en España y número de identificación fiscal español: DNI o NIE. Sin NIE todavía no puedes completar el alta en España.",
    noteEn:
      "The Spanish account requires tax residence in Spain and a Spanish tax ID: DNI or NIE. Without a NIE yet you cannot complete sign-up in Spain.",
    sources: [
      "https://support.n26.com/en-es/account-and-personal-details/opening-an-account/can-i-open-an-n26-account-in-my-country",
      "https://support.n26.com/es-es/cuenta-e-informacion-personal/informacion-de-impuestos/donde-encontrar-su-identificacion-fiscal",
    ],
    checkedAt: CHECKED,
  },
  wise: {
    slug: "wise",
    residence: { es: "yes", eu: "yes", uk: "yes", world: "yes" },
    id: { dni: "yes", nie: "yes", passportOnly: "no" },
    spanishMobileRequired: "unknown",
    proofOfAddressRequired: "unknown",
    minAge: 18,
    noteEs:
      "Con dirección en España: ciudadanos españoles solo con DNI; ciudadanos EEE con pasaporte o documento nacional; ciudadanos no EEE necesitan pasaporte y tarjeta de residencia (TIE). El pasaporte solo no basta sin NIE/TIE.",
    noteEn:
      "With a Spanish address: Spanish citizens only with DNI; EEA citizens with passport or national ID; non-EEA citizens need a passport plus residence card (TIE). A passport alone is not enough without NIE/TIE.",
    sources: [
      "https://wise.com/help/articles/2949801/how-does-wise-verify-my-identity",
      "https://wise.com/help/articles/3xConsbhr7buWkQuqDEQ5V/how-do-i-verify-my-country-of-residence",
    ],
    checkedAt: CHECKED,
  },
  bunq: {
    slug: "bunq",
    residence: { es: "yes", eu: "yes", uk: "no", world: "no" },
    id: { dni: "yes", nie: "yes", passportOnly: "no" },
    spanishMobileRequired: "unknown",
    proofOfAddressRequired: "unknown",
    minAge: null,
    noteEs:
      "En España exige el NIF/NIE español antes de abrir la cuenta, sin periodo de gracia. Menores pueden abrir con un tutor que tenga bunq. Nuevas cuentas en Reino Unido pausadas.",
    noteEn:
      "In Spain it requires the Spanish tax ID/NIE before the account opens, with no grace period. Minors can open with a guardian who has bunq. New UK accounts are paused.",
    sources: [
      "https://help.bunq.com/articles/who-can-open-a-bunq-personal-account",
      "https://help.bunq.com/articles/sign-up-requirements-for-bunq-spain",
    ],
    checkedAt: CHECKED,
  },
  "trade-republic": {
    slug: "trade-republic",
    residence: { es: "yes", eu: "unknown", uk: "unknown", world: "unknown" },
    id: { dni: "unknown", nie: "unknown", passportOnly: "unknown" },
    spanishMobileRequired: "unknown",
    proofOfAddressRequired: "unknown",
    minAge: 18,
    noteEs:
      "Opera en España con IBAN español; para la oferta española pide el número de identificación fiscal (NIF). Su ayuda oficial no publica la lista exacta de documentos de alta.",
    noteEn:
      "Operates in Spain with a Spanish IBAN; the Spanish offering requires a tax ID number (NIF). Its official help does not publish the exact sign-up document list.",
    sources: ["https://assets.traderepublic.com/assets/files/CA_ES-en-es.pdf"],
    checkedAt: CHECKED,
  },
  "trading-212": {
    slug: "trading-212",
    residence: { es: "yes", eu: "yes", uk: "unknown", world: "unknown" },
    id: { dni: "unknown", nie: "unknown", passportOnly: "no" },
    spanishMobileRequired: "unknown",
    proofOfAddressRequired: "unknown",
    minAge: null,
    noteEs:
      "Acepta pasaporte como documento, pero el alta exige declarar la residencia fiscal e introducir el NIF español: sin identificación fiscal española no se completa el registro.",
    noteEn:
      "Accepts a passport as ID, but sign-up requires declaring tax residence and entering the Spanish tax ID (NIF): without a Spanish tax ID registration cannot be completed.",
    sources: [
      "https://helpcentre.trading212.com/hc/en-us/articles/35746373810205-Confirming-your-identity-and-tax-details-during-account-setup",
      "https://helpcentre.trading212.com/hc/en-us/articles/19180493657245-How-do-I-verify-my-identity",
    ],
    checkedAt: CHECKED,
  },
  klarna: {
    slug: "klarna",
    residence: { es: "yes", eu: "no", uk: "no", world: "no" },
    id: { dni: "yes", nie: "yes", passportOnly: "no" },
    spanishMobileRequired: "no",
    proofOfAddressRequired: "unknown",
    minAge: 18,
    noteEs:
      "La cuenta española exige residencia fiscal en España y DNI o NIE válido. El móvil puede ser de la UE o Reino Unido, no necesariamente +34.",
    noteEn:
      "The Spanish account requires tax residence in Spain and a valid DNI or NIE. The mobile can be from the EU or UK, not necessarily +34.",
    sources: [
      "https://www.klarna.com/es/cuenta-bancaria/",
      "https://cdn.klarna.com/1.0/shared/content/legal/terms/es-ES/Klarna-balance-pre-contractual-info",
    ],
    checkedAt: CHECKED,
  },
  plum: {
    slug: "plum",
    residence: { es: "unknown", eu: "unknown", uk: "unknown", world: "unknown" },
    id: { dni: "unknown", nie: "unknown", passportOnly: "unknown" },
    spanishMobileRequired: "unknown",
    proofOfAddressRequired: "unknown",
    minAge: 18,
    noteEs:
      "Plum no es un banco: se conecta a una cuenta corriente que ya tengas. Su documentación oficial no aclara los requisitos de alta para residentes en España.",
    noteEn:
      "Plum is not a bank: it links to a current account you already hold. Its official documentation does not clarify sign-up requirements for residents in Spain.",
    sources: ["https://help.withplum.com/en/articles/12699433-stocks-availability"],
    checkedAt: CHECKED,
  },
  santander: {
    slug: "santander",
    residence: { es: "yes", eu: "yes", uk: "yes", world: "yes" },
    id: { dni: "yes", nie: "yes", passportOnly: "no" },
    spanishMobileRequired: "unknown",
    proofOfAddressRequired: "unknown",
    minAge: 18,
    noteEs:
      "Residente extranjero en España: identificación con NIE (ciudadanos UE: certificado de registro UE + pasaporte). El alta solo con pasaporte es la ruta de no residente, online desde países concretos o en oficina.",
    noteEn:
      "Foreign resident in Spain: identification with NIE (EU citizens: EU registration certificate + passport). Passport-only opening is the non-resident route, online from listed countries or in a branch.",
    sources: [
      "https://www.bancosantander.es/extranjeros",
      "https://www.bancosantander.es/particulares/cuentas-bancarias/cuenta-online-con-pasaporte",
    ],
    checkedAt: CHECKED,
  },
  bbva: {
    slug: "bbva",
    residence: { es: "yes", eu: "yes", uk: "yes", world: "yes" },
    id: { dni: "yes", nie: "yes", passportOnly: "yes" },
    spanishMobileRequired: "yes",
    proofOfAddressRequired: "unknown",
    minAge: 18,
    noteEs:
      "Con solo pasaporte el alta se hace entera en oficina, seas residente o no. Para firmar por SMS pide móvil español.",
    noteEn:
      "With passport only, opening is done entirely in a branch, resident or not. SMS signing requires a Spanish mobile.",
    sources: [
      "https://www.bbva.es/finanzas-vistazo/ef/finanzas-personales/como-puede-un-extranjero-abrir-una-cuenta-bancaria-en-espana.html",
      "https://www.bbva.es/personas/productos/cuentas/cuenta-online-sin-comisiones-us.html",
    ],
    checkedAt: CHECKED,
  },
  caixabank: {
    slug: "caixabank",
    residence: { es: "yes", eu: "yes", uk: "yes", world: "unknown" },
    id: { dni: "yes", nie: "yes", passportOnly: "no" },
    spanishMobileRequired: "unknown",
    proofOfAddressRequired: "no",
    minAge: 18,
    noteEs:
      "Alta online de extranjero residente: solo NIE, un móvil que reciba mensajes y cámara. No residentes: cuenta HolaBank online con pasaporte según país, con certificados de no residencia y empadronamiento según su FAQ general.",
    noteEn:
      "Online opening for a foreign resident: just NIE, a mobile that can receive messages and a camera. Non-residents: HolaBank online with passport depending on country, with non-residence and empadronamiento certificates per its general FAQ.",
    sources: [
      "https://www.caixabank.es/particular/cuentas/cuenta-extranjeros.html",
      "https://www.caixabank.es/particular/cuentas/informacion-cuenta-corriente.html",
    ],
    checkedAt: CHECKED,
  },
  openbank: {
    slug: "openbank",
    residence: { es: "yes", eu: "no", uk: "no", world: "no" },
    id: { dni: "yes", nie: "yes", passportOnly: "no" },
    spanishMobileRequired: "yes",
    proofOfAddressRequired: "unknown",
    minAge: 18,
    noteEs:
      "Solo residentes fiscales en España. Ciudadanos no UE necesitan TIE; el pasaporte solo no basta. Exige móvil español (+34) para firmar.",
    noteEn:
      "Spanish tax residents only. Non-EU citizens need a TIE; passport alone is not enough. Requires a Spanish mobile (+34) to sign.",
    sources: [
      "https://www.openbank.es/abrir-cuenta-corriente-open",
      "https://www.openbank.es/open-to-learn/abrir-cuenta-bancaria-con-pasaporte",
    ],
    checkedAt: CHECKED,
  },
  ing: {
    slug: "ing",
    residence: { es: "yes", eu: "no", uk: "no", world: "no" },
    id: { dni: "yes", nie: "yes", passportOnly: "no" },
    spanishMobileRequired: "unknown",
    proofOfAddressRequired: "unknown",
    minAge: 18,
    noteEs:
      "Solo residentes en España. Ciudadanos UE: pasaporte + certificado de registro UE (el papel de asignación de NIE no es válido). Ciudadanos no UE: tarjeta de residencia en vigor.",
    noteEn:
      "Residents in Spain only. EU citizens: passport + EU registration certificate (the NIE assignment paper is not valid). Non-EU citizens: valid residence card.",
    sources: [
      "https://www.ing.es/landings/cuentas-ing/caracteristicas",
      "https://www.ing.es/ennaranja/finanzas-personales/cuentas-y-tarjetas/requisitos-abrir-cuenta-bancaria-espana",
    ],
    checkedAt: CHECKED,
  },
  sabadell: {
    slug: "sabadell",
    residence: { es: "yes", eu: "yes", uk: "yes", world: "yes" },
    id: { dni: "yes", nie: "yes", passportOnly: "yes" },
    spanishMobileRequired: "unknown",
    proofOfAddressRequired: "unknown",
    minAge: 18,
    noteEs:
      "Sin NIE: Key Account con cita presencial en oficina, pasaporte, identificación fiscal de tu país y prueba de domicilio; mantenimiento de 40 €/trimestre tras la promoción inicial. La Cuenta Online es para residentes fiscales con DNI o TIE.",
    noteEn:
      "Without a NIE: Key Account with an in-person branch appointment, passport, home-country tax ID and proof of domicile; €40/quarter maintenance after the initial promotion. The online account is for tax residents with DNI or TIE.",
    sources: [
      "https://www.bancsabadell.com/bsnacional/es/particulares/cuentas-bancarias/key-account/",
      "https://www.bancsabadell.com/bsnacional/es/cuenta-online-sabadell/",
    ],
    checkedAt: CHECKED,
  },
  bankinter: {
    slug: "bankinter",
    residence: { es: "yes", eu: "yes", uk: "yes", world: "yes" },
    id: { dni: "yes", nie: "yes", passportOnly: "yes" },
    spanishMobileRequired: "yes",
    proofOfAddressRequired: "unknown",
    minAge: 18,
    noteEs:
      "El alta online autoservicio pide DNI y móvil español (+34). Con NIE o pasaporte extranjero el alta es por teléfono (900 816 833) u oficina. Cuenta de no residentes: 120 €/año de mantenimiento.",
    noteEn:
      "Self-serve online opening requires DNI and a Spanish mobile (+34). With NIE or a foreign passport, opening is by phone (900 816 833) or in a branch. Non-resident account: €120/year maintenance.",
    sources: [
      "https://www.bankinter.com/banca/cuentas-tarjetas/cuentas/decisiones-financieras-cuentas-bancarias/como-abrir-cuenta-bancaria-online",
      "https://www.bankinter.com/banca/cuentas-tarjetas/cuentas/abrir-cuenta-online-remunerada-sin-comisiones",
    ],
    checkedAt: CHECKED,
  },
  abanca: {
    slug: "abanca",
    residence: { es: "yes", eu: "yes", uk: "unknown", world: "unknown" },
    id: { dni: "yes", nie: "yes", passportOnly: "no" },
    spanishMobileRequired: "yes",
    proofOfAddressRequired: "unknown",
    minAge: 18,
    noteEs:
      "Cuenta online para residentes fiscales en España con DNI o NIE con foto y móvil español operativo; también pide acreditar actividad o ingresos. No residentes: ruta con gestor y más documentación.",
    noteEn:
      "Online account for Spanish tax residents with photo DNI or NIE and a working Spanish mobile; it also asks for proof of work activity or income. Non-residents: manager-led route with more documents.",
    sources: [
      "https://www.abanca.com/es/ayuda/cuales-son-los-requisitos-para-abrir-la-cuenta-remunerada-de-abanca/",
      "https://www.abanca.com/es/ayuda/que-necesito-para-abrir-una-cuenta-en-abanca-si-no-resido-en-espana/",
    ],
    checkedAt: CHECKED,
  },
  unicaja: {
    slug: "unicaja",
    residence: { es: "yes", eu: "unknown", uk: "unknown", world: "unknown" },
    id: { dni: "yes", nie: "yes", passportOnly: "no" },
    spanishMobileRequired: "yes",
    proofOfAddressRequired: "no",
    minAge: 18,
    noteEs:
      "Cuenta Online: mayor de edad, vivir en España, solo DNI o NIE y móvil español. Sin NIF/NIE/TIE te derivan a una oficina.",
    noteEn:
      "Online account: of legal age, living in Spain, just DNI or NIE and a Spanish mobile. Without NIF/NIE/TIE you are directed to a branch.",
    sources: ["https://www.unicajabanco.es/es/cuenta-online"],
    checkedAt: CHECKED,
  },
  cajamar: {
    slug: "cajamar",
    residence: { es: "unknown", eu: "unknown", uk: "unknown", world: "unknown" },
    id: { dni: "yes", nie: "yes", passportOnly: "unknown" },
    spanishMobileRequired: "unknown",
    proofOfAddressRequired: "unknown",
    minAge: 18,
    noteEs:
      "Su FAQ de cuenta online pide documentación DNI/NIE y mayoría de edad, sin detallar residencia ni móvil. La cuenta de pago básica (en oficina) admite DNI, pasaporte o NIE para residentes legales en la UE.",
    noteEn:
      "Its online-account FAQ asks for DNI/NIE documentation and legal age, without detailing residence or mobile rules. The basic payment account (in branch) accepts DNI, passport or NIE for legal EU residents.",
    sources: [
      "https://www.cajamar.es/es/comun/faqs/cuentas/cuenta-online-para-nuevos-clientes/",
      "https://www.cajamar.es/es/particulares/productos-y-servicios/cuentas/cuenta-de-pago-basica/",
    ],
    checkedAt: CHECKED,
  },
  "banca-march": {
    slug: "banca-march",
    residence: { es: "yes", eu: "yes", uk: "unknown", world: "unknown" },
    id: { dni: "yes", nie: "yes", passportOnly: "no" },
    spanishMobileRequired: "unknown",
    proofOfAddressRequired: "unknown",
    minAge: 18,
    noteEs:
      "La vía online (Avantio) es para residentes en España con DNI/NIE en vigor y exige al menos 10.000 € en productos de ahorro o inversión para sus condiciones.",
    noteEn:
      "The online route (Avantio) is for residents in Spain with a valid DNI/NIE and requires at least €10,000 in savings or investment products for its conditions.",
    sources: [
      "https://avantio.bancamarch.es/es/te-ayudamos/preguntas-frecuentes/",
      "https://www.bancamarch.es/es/personas/su-dia-a-dia/cuentas/",
    ],
    checkedAt: CHECKED,
  },
  myinvestor: {
    slug: "myinvestor",
    residence: { es: "yes", eu: "unknown", uk: "unknown", world: "no" },
    id: { dni: "yes", nie: "yes", passportOnly: "no" },
    spanishMobileRequired: "no",
    proofOfAddressRequired: "unknown",
    minAge: null,
    noteEs:
      "Extranjeros: deben residir en España. Ciudadanos UE se registran con pasaporte y luego se les pide el NIE; ciudadanos no UE necesitan TIE con foto. No exige número de teléfono español.",
    noteEn:
      "Foreigners must reside in Spain. EU citizens register with a passport and are later asked for the NIE; non-EU citizens need a photo TIE. No Spanish phone number required.",
    sources: ["https://myinvestor.es/ayuda/preguntas-frecuentes/cuentas/"],
    checkedAt: CHECKED,
  },
  triodos: {
    slug: "triodos",
    residence: { es: "unknown", eu: "unknown", uk: "unknown", world: "unknown" },
    id: { dni: "unknown", nie: "unknown", passportOnly: "unknown" },
    spanishMobileRequired: "unknown",
    proofOfAddressRequired: "unknown",
    minAge: null,
    noteEs:
      "Permite hacerse cliente online, pero sus páginas oficiales no detallan los requisitos de alta de la cuenta corriente estándar.",
    noteEn:
      "You can become a client online, but its official pages do not detail the standard current account's opening requirements.",
    sources: [
      "https://www.triodos.es/es/how-to/unirte-a-triodos-bank-es-muy-sencillo",
    ],
    checkedAt: CHECKED,
  },
  freedom24: {
    slug: "freedom24",
    residence: { es: "unknown", eu: "unknown", uk: "unknown", world: "unknown" },
    id: { dni: "unknown", nie: "unknown", passportOnly: "unknown" },
    spanishMobileRequired: "unknown",
    proofOfAddressRequired: "unknown",
    minAge: null,
    noteEs:
      "Es una cuenta de inversión (bróker regulado en Chipre), no una cuenta corriente bancaria española. Su web oficial no publica la lista de documentos de alta.",
    noteEn:
      "It is an investment account (Cyprus-regulated broker), not a Spanish bank current account. Its official site does not publish the sign-up document list.",
    sources: ["https://freedom24.com"],
    checkedAt: CHECKED,
  },
  qonto: {
    slug: "qonto",
    residence: { es: "yes", eu: "unknown", uk: "unknown", world: "unknown" },
    id: { dni: "yes", nie: "yes", passportOnly: "unknown" },
    spanishMobileRequired: "unknown",
    proofOfAddressRequired: "unknown",
    minAge: 18,
    noteEs:
      "Solo autónomos y empresas: actividad registrada, domicilio fiscal en España y DNI o NIE en vigor del titular o representante legal.",
    noteEn:
      "Freelancers and businesses only: registered activity, Spanish tax address and a valid DNI or NIE of the holder or legal representative.",
    sources: [
      "https://qonto.com/es/cuenta-de-empresa/autonomos",
      "https://qonto.com/es/open-an-account",
    ],
    checkedAt: CHECKED,
  },
  sumup: {
    slug: "sumup",
    residence: { es: "yes", eu: "unknown", uk: "unknown", world: "unknown" },
    id: { dni: "unknown", nie: "unknown", passportOnly: "yes" },
    spanishMobileRequired: "unknown",
    proofOfAddressRequired: "unknown",
    minAge: 18,
    noteEs:
      "Cuenta de empresa/autónomos. Su FAQ española acepta pasaporte, carné de conducir o documento nacional de identidad; puede pedir una factura o extracto para verificar la dirección.",
    noteEn:
      "Business/freelancer account. Its Spanish FAQ accepts a passport, driving licence or national identity card; it may ask for a utility bill or bank statement to verify your address.",
    sources: [
      "https://help.sumup.com/es-ES/articles/52RRD589xIGPf1D014iqCA",
      "https://www.sumup.com/es-es/terminos-y-condiciones/",
    ],
    checkedAt: CHECKED,
  },
};

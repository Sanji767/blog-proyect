// src/lib/bankAcceptance.ts
// Structured account-opening acceptance data for the "¿Qué banco me
// acepta?" / "Which bank will accept me?" assistant, plus the pure
// evaluation logic the component renders. Single source of truth: the
// component holds no acceptance data of its own, and the combination
// sweep imports evaluateAcceptance() directly, so what is tested is
// exactly what ships.
//
// HONESTY RULE: every field below was checked against the bank's own
// official help/terms/opening pages on `checkedAt` (2026-12-15 research
// rounds). "unknown" means the official source does not state it — the
// tool shows it as unconfirmed rather than guessing. Banks with no entry
// here have no verified acceptance data yet and are shown separately as
// unconfirmed. `passportOnly` means a non-EU passport holder resident in
// Spain without a NIE/TIE yet. `residence.world` = lives outside Europe
// (usually only in the bank's supported-country list; see notes).
//
// SEMANTICS (fixed 2026-12-15 after live testing): `residence` says who
// can open an account, but the route differs. Banks with `localAccount`
// open a local account in the applicant's country of residence (local ID,
// local mobile — Spanish document/mobile fields do not apply there).
// Banks without it are described through their Spanish account: for
// non-residents that is the Spanish non-resident route, where the
// document and Spanish-mobile fields do apply.

export type Tri = "yes" | "no" | "unknown";

export interface ResidenceMap {
  /** Lives in Spain. */
  es: Tri;
  /** Lives in another EU/EEA country. */
  eu: Tri;
  /** Lives in the United Kingdom. */
  uk: Tri;
  /** Lives outside Europe. */
  world: Tri;
}

export interface IdMap {
  dni: Tri;
  nie: Tri;
  /** Non-EU passport holder resident in Spain without a NIE yet. */
  passportOnly: Tri;
}

/** Verified youth/minor account (16-17 profiles must never dead-end). */
export interface YouthAccount {
  /** Product name exactly as the bank calls it. */
  productName: string;
  /** Absent when the official page does not state an exact minimum. */
  minAge?: number;
  maxAge?: number;
  guardianRequired: Tri;
  /** Guardian must also hold an account at the same bank. */
  guardianMustBeCustomer?: Tri;
  residence: ResidenceMap;
  /** Only when the official source states it; absent = unconfirmed. */
  id?: IdMap;
  spanishMobileRequired?: Tri;
  proofOfAddressRequired?: Tri;
  noteEs?: string;
  noteEn?: string;
  sources: string[];
}

export interface BankAcceptance {
  slug: string;
  /** Who can open, by where the applicant lives. */
  residence: ResidenceMap;
  /**
   * Opens a local account for residents of that area (local ID and local
   * mobile). Absent = only the Spanish account route is described.
   */
  localAccount?: ResidenceMap;
  /** Identity documents accepted to open the Spanish account. */
  id: IdMap;
  spanishMobileRequired: Tri;
  proofOfAddressRequired: Tri;
  /** Minimum age for the standard account; null = not confirmed. */
  minAge: number | null;
  /** Only business/freelancer accounts. */
  businessOnly?: boolean;
  youth?: YouthAccount;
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
    localAccount: { es: "yes", eu: "yes", uk: "yes", world: "yes" },
    id: { dni: "unknown", nie: "unknown", passportOnly: "unknown" },
    spanishMobileRequired: "unknown",
    proofOfAddressRequired: "unknown",
    minAge: 18,
    youth: {
      productName: "Kids & Teens",
      minAge: 6,
      maxAge: 17,
      guardianRequired: "yes",
      guardianMustBeCustomer: "yes",
      residence: { es: "yes", eu: "yes", uk: "yes", world: "unknown" },
      noteEs:
        "Kids & Teens de 6 a 17 años: la abre el padre, madre o tutor legal, que debe tener cuenta en Revolut. Desde los 14 años el adolescente puede crearla con aprobación del tutor. Su página oficial no detalla el documento del menor.",
      noteEn:
        "Kids & Teens for ages 6-17: opened by a parent or legal guardian, who must hold a Revolut account. From age 14 the teenager can create it with guardian approval. Its official page does not detail the minor's ID document.",
      sources: [
        "https://www.revolut.com/es-ES/revolut-kids-and-teens-parent-and-guardians/",
      ],
    },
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
    localAccount: { es: "yes", eu: "yes", uk: "no", world: "no" },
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
    localAccount: { es: "yes", eu: "yes", uk: "yes", world: "yes" },
    id: { dni: "yes", nie: "yes", passportOnly: "no" },
    spanishMobileRequired: "unknown",
    proofOfAddressRequired: "unknown",
    minAge: 18,
    youth: {
      productName: "Young Explorer",
      minAge: 6,
      maxAge: 17,
      guardianRequired: "yes",
      guardianMustBeCustomer: "yes",
      residence: { es: "no", eu: "no", uk: "yes", world: "unknown" },
      noteEs:
        "Young Explorer de 6 a 17 años es una tarjeta controlada por el padre o tutor con cuenta Wise, pero sus condiciones oficiales lo limitan a Reino Unido y Suiza: no está disponible para residentes en España.",
      noteEn:
        "Young Explorer for ages 6-17 is a card controlled by a parent or guardian with a Wise account, but its official terms limit it to the United Kingdom and Switzerland: it is not available to residents in Spain.",
      sources: ["https://wise.com/gb/legal/young-explorer-terms-of-use"],
    },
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
    localAccount: { es: "yes", eu: "yes", uk: "no", world: "no" },
    id: { dni: "yes", nie: "yes", passportOnly: "no" },
    spanishMobileRequired: "unknown",
    proofOfAddressRequired: "unknown",
    minAge: null,
    youth: {
      productName: "cuenta infantil bunq",
      maxAge: 17,
      guardianRequired: "yes",
      guardianMustBeCustomer: "yes",
      residence: { es: "yes", eu: "yes", uk: "no", world: "no" },
      noteEs:
        "Cuenta para menores sin edad mínima en los países admitidos del EEE, España incluida: el padre o tutor debe tener bunq Core, Pro o Elite y aprobar el alta. De 7 a 17 años incluye cuenta de pago y de ahorro; en España bunq pide documento de identidad válido del menor sea cual sea su edad, y su número de identificación fiscal en 90 días.",
      noteEn:
        "Child account with no minimum age across bunq's supported EEA countries, Spain included: the parent or guardian must hold bunq Core, Pro or Elite and approve sign-up. Ages 7-17 get a payment and a savings account; in Spain bunq requires a valid ID document for the minor at any age, plus their tax ID number within 90 days.",
      sources: [
        "https://help.bunq.com/articles/how-do-i-open-an-account-for-my-child",
        "https://help.bunq.com/articles/who-can-open-a-bunq-personal-account",
      ],
    },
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
    youth: {
      productName: "Junior Account",
      maxAge: 17,
      guardianRequired: "yes",
      guardianMustBeCustomer: "yes",
      residence: { es: "yes", eu: "unknown", uk: "unknown", world: "unknown" },
      noteEs:
        "Cuenta Junior para menores gestionada por los padres o tutores, que deben tener su propia cuenta en Trade Republic y dar su consentimiento. Es ahorro e inversión a nombre del menor, no una cuenta de gasto para adolescentes; verifica la identidad del menor con certificado de nacimiento o documento oficial según la edad.",
      noteEn:
        "Junior account for minors managed by parents or guardians, who must hold their own Trade Republic account and consent. It is savings and investing in the minor's name, not a teen spending account; the minor's identity is verified with a birth certificate or official ID depending on age.",
      sources: ["https://traderepublic.com/es-es/child-savings-account"],
    },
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
    residence: { es: "yes", eu: "yes", uk: "yes", world: "yes" },
    localAccount: { es: "yes", eu: "yes", uk: "yes", world: "yes" },
    id: { dni: "yes", nie: "yes", passportOnly: "no" },
    spanishMobileRequired: "no",
    proofOfAddressRequired: "unknown",
    minAge: 18,
    noteEs:
      "La cuenta española exige residencia fiscal en España y DNI o NIE válido; el móvil puede ser de la UE o Reino Unido, no necesariamente +34. Fuera de España, la cuenta de saldo Klarna está disponible en países concretos de la UE, Reino Unido y EE. UU. según su web oficial.",
    noteEn:
      "The Spanish account requires tax residence in Spain and a valid DNI or NIE; the mobile can be from the EU or UK, not necessarily +34. Outside Spain, the Klarna balance account is available in listed EU countries, the UK and the US per its official site.",
    sources: [
      "https://www.klarna.com/international/press/klarna-launches-flexible-debit-card-and-digital-wallet-in-uk",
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
    youth: {
      productName: "Cuenta Joven",
      minAge: 0,
      maxAge: 17,
      guardianRequired: "yes",
      guardianMustBeCustomer: "yes",
      residence: { es: "yes", eu: "unknown", uk: "unknown", world: "unknown" },
      id: { dni: "yes", nie: "yes", passportOnly: "yes" },
      noteEs:
        "Cuenta Joven de 0 a 17 años: la abre el padre o la madre, ya cliente de Santander, desde la app o en oficina. Para el menor pide DNI, TIE o pasaporte y Libro de Familia o certificado de nacimiento; app, Bizum y tarjeta prepago desde los 12 años.",
      noteEn:
        "Cuenta Joven for ages 0-17: opened by a parent who is already a Santander customer, in the app or a branch. For the minor it asks for DNI, TIE or passport plus Libro de Familia or birth certificate; app, Bizum and prepaid card from age 12.",
      sources: [
        "https://www.bancosantander.es/particulares/cuentas-bancarias/cuenta-menores",
      ],
    },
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
    youth: {
      productName: "Cuenta Online para Menores",
      minAge: 0,
      maxAge: 17,
      guardianRequired: "yes",
      guardianMustBeCustomer: "unknown",
      residence: { es: "yes", eu: "unknown", uk: "unknown", world: "unknown" },
      id: { dni: "yes", nie: "yes", passportOnly: "unknown" },
      noteEs:
        "Cuenta Online para Menores de 0 a 17 años, abierta y supervisada por el representante legal. Pide DNI o TIE del menor y del representante, más Libro de Familia o certificado de nacimiento; tarjeta, app y Bizum de 12 a 17 años. Sus páginas oficiales se contradicen sobre si el representante debe abrir también su cuenta: confírmalo en el alta.",
      noteEn:
        "Cuenta Online para Menores for ages 0-17, opened and supervised by the legal representative. It asks for DNI or TIE for minor and representative, plus Libro de Familia or birth certificate; card, app and Bizum at 12-17. Its official pages contradict each other on whether the representative must also open their own account: confirm during sign-up.",
      sources: [
        "https://www.bbva.es/general/landings/captacion/cuenta-menores.html",
        "https://www.bbva.es/general/landings/captacion/cuenta-menores-cf.html",
      ],
    },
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
    youth: {
      productName: "imaginTeens",
      minAge: 12,
      maxAge: 17,
      guardianRequired: "yes",
      guardianMustBeCustomer: "yes",
      residence: { es: "yes", eu: "unknown", uk: "unknown", world: "unknown" },
      id: { dni: "yes", nie: "unknown", passportOnly: "unknown" },
      noteEs:
        "Cuenta imaginTeens de 12 a 17 años (CaixaBank): la abre el representante legal, cliente de CaixaBank, online o en oficina. Su web pide el DNI del menor —obligatorio desde los 14 años— y Libro de Familia o certificado de nacimiento; no menciona NIE ni pasaporte para menores extranjeros.",
      noteEn:
        "imaginTeens account for ages 12-17 (CaixaBank): opened by the legal representative, a CaixaBank customer, online or in branch. Its site asks for the minor's DNI — mandatory from age 14 — plus Libro de Familia or birth certificate; it does not mention NIE or passport for foreign minors.",
      sources: ["https://www.imagin.com/cuentas/cuenta-para-menores"],
    },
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
    youth: {
      productName: "Cuenta de Ahorro Open Young",
      maxAge: 17,
      guardianRequired: "yes",
      guardianMustBeCustomer: "yes",
      residence: { es: "yes", eu: "unknown", uk: "unknown", world: "unknown" },
      id: { dni: "yes", nie: "yes", passportOnly: "unknown" },
      noteEs:
        "Cuenta de Ahorro Open Young para menores, asociada a la cuenta del representante legal en Openbank. Es solo de ahorro, sin medios de pago asociados. Para el menor pide DNI o TIE (menores UE: pasaporte o documento nacional más certificado de registro UE) y Libro de Familia o certificado de nacimiento.",
      noteEn:
        "Cuenta de Ahorro Open Young for minors, linked to the legal representative's Openbank account. Savings only, with no payment means attached. For the minor it asks for DNI or TIE (EU minors: passport or national ID plus EU registration certificate) and Libro de Familia or birth certificate.",
      sources: ["https://www.openbank.es/cuenta-ahorro-open-young/"],
    },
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
    youth: {
      productName: "Cuenta START",
      minAge: 10,
      maxAge: 17,
      guardianRequired: "yes",
      guardianMustBeCustomer: "yes",
      residence: { es: "yes", eu: "no", uk: "no", world: "no" },
      id: { dni: "yes", nie: "yes", passportOnly: "unknown" },
      noteEs:
        "Cuenta START de 10 a 17 años, 100 % online, contratada por el representante legal residente en España con cuenta en ING. Pide DNI del menor y del representante (alternativa: TIE, o certificado de registro UE más pasaporte) y Libro de Familia o certificado de nacimiento; el menor necesita su propio móvil para operar.",
      noteEn:
        "Cuenta START for ages 10-17, 100% online, contracted by the legal representative resident in Spain with an ING account. It asks for DNI of minor and representative (alternative: TIE, or EU registration certificate plus passport) and Libro de Familia or birth certificate; the minor needs their own mobile to operate.",
      sources: [
        "https://www.ing.es/preguntas-frecuentes/cuenta-start",
        "https://www.ing.es/cuenta-mini",
      ],
    },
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
    youth: {
      productName: "Cuenta Sabadell Primera",
      minAge: 0,
      maxAge: 17,
      guardianRequired: "yes",
      guardianMustBeCustomer: "yes",
      residence: { es: "yes", eu: "unknown", uk: "unknown", world: "unknown" },
      id: { dni: "yes", nie: "unknown", passportOnly: "unknown" },
      noteEs:
        "Cuenta Sabadell Primera de 0 a 17 años: la abre el representante legal, cliente de Sabadell, en oficina o con formulario web. Es una cuenta de ahorro: no admite pagos a terceros ni domiciliaciones. Su web pide DNI en vigor y no menciona NIE ni pasaporte para menores extranjeros.",
      noteEn:
        "Cuenta Sabadell Primera for ages 0-17: opened by the legal representative, a Sabadell customer, in branch or via web form. It is a savings account: no third-party payments or direct debits. Its site asks for a valid DNI and does not mention NIE or passport for foreign minors.",
      sources: [
        "https://www.bancsabadell.com/bsnacional/es/particulares/cuentas-bancarias/cuenta-sabadell-primera/",
      ],
    },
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
    youth: {
      productName: "Cuenta Mini",
      minAge: 0,
      maxAge: 17,
      guardianRequired: "yes",
      guardianMustBeCustomer: "yes",
      residence: { es: "yes", eu: "no", uk: "no", world: "no" },
      id: { dni: "yes", nie: "yes", passportOnly: "unknown" },
      noteEs:
        "Cuenta Mini de 0 a 17 años para menores residentes en España, abierta por padres o tutores clientes de Bankinter. Menor extranjero residente: NIE y certificado de nacimiento; Bizum desde los 14 años y acceso del menor a la app solo consultivo.",
      noteEn:
        "Cuenta Mini for ages 0-17 for minors resident in Spain, opened by parents or guardians who are Bankinter customers. Foreign resident minor: NIE and birth certificate; Bizum from age 14 and the minor's app access is view-only.",
      sources: [
        "https://www.bankinter.com/banca/cuentas-tarjetas/cuentas/cuenta-infantil",
      ],
    },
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
    youth: {
      productName: "cuenta en oficina con tutor (nivel Joven)",
      minAge: 16,
      maxAge: 17,
      guardianRequired: "yes",
      guardianMustBeCustomer: "unknown",
      residence: { es: "yes", eu: "unknown", uk: "unknown", world: "unknown" },
      id: { dni: "yes", nie: "unknown", passportOnly: "unknown" },
      noteEs:
        "Su cuenta infantil Netclub llega hasta los 15 años; con 16-17 años la vía oficial es abrir cuenta y tarjeta en oficina acompañado del padre, madre o tutor legal, dentro del nivel Joven (16-29) del Programa Servicios ABANCA. Pide DNI del menor y del representante; no menciona NIE ni pasaporte.",
      noteEn:
        "Its Netclub child account runs to age 15; at 16-17 the official route is opening an account and card in branch accompanied by a parent or legal guardian, under the Joven level (16-29) of the Programa Servicios ABANCA. It asks for DNI of minor and representative; NIE and passport are not mentioned.",
      sources: [
        "https://www.abanca.com/es/cuentas-bancarias/cuentas-bancarias-tarjetas-menores-edad/",
        "https://www.abanca.com/es/cuentas-bancarias/cuenta-bancaria-infantil-netclub/",
      ],
    },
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
    minAge: null,
    noteEs:
      "Cuenta Online: mayor de edad, vivir en España, solo DNI o NIE y móvil español. Sin NIF/NIE/TIE te derivan a una oficina. Su web actual no lista cuenta para menores, aunque documentos oficiales anteriores contemplaban una Cuenta Menores: confírmalo en oficina.",
    noteEn:
      "Online account: of legal age, living in Spain, just DNI or NIE and a Spanish mobile. Without NIF/NIE/TIE you are directed to a branch. Its current site lists no minor account, though earlier official documents contemplated a Cuenta Menores: confirm in branch.",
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
    youth: {
      productName: "Cuenta Menores",
      maxAge: 17,
      guardianRequired: "yes",
      guardianMustBeCustomer: "unknown",
      residence: { es: "yes", eu: "unknown", uk: "unknown", world: "unknown" },
      id: { dni: "yes", nie: "unknown", passportOnly: "unknown" },
      noteEs:
        "Cuenta Menores de ahorro hasta los 18 años, gestionada por el padre, madre o representante legal; al cumplir la mayoría de edad pasa a Cuenta Joven. Alta por Banca Electrónica si el tutor ya es cliente, o en oficina. Pide identificación oficial del menor y Libro de Familia o certificado literal de nacimiento; no menciona NIE ni pasaporte.",
      noteEn:
        "Cuenta Menores savings account until age 18, managed by a parent or legal representative; at majority it becomes a Cuenta Joven. Opened via online banking if the guardian is already a customer, or in branch. It asks for the minor's official ID plus Libro de Familia or literal birth certificate; NIE and passport are not mentioned.",
      sources: [
        "https://www.cajamar.es/es/particulares/productos-y-servicios/cuentas/cuenta-menores/",
      ],
    },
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
    youth: {
      productName: "Cuenta MyInvestor Junior",
      maxAge: 17,
      guardianRequired: "yes",
      guardianMustBeCustomer: "no",
      residence: { es: "yes", eu: "unknown", uk: "unknown", world: "unknown" },
      id: { dni: "yes", nie: "unknown", passportOnly: "unknown" },
      noteEs:
        "Cuenta MyInvestor Junior para menores: la abre y opera el representante legal, que no necesita ser cliente de MyInvestor. Pide DNI o NIF del menor y Libro de Familia o documento del Registro Civil. El menor no puede operar ni tener tarjetas hasta los 18 años: es ahorro e inversión, no cuenta de gasto.",
      noteEn:
        "Cuenta MyInvestor Junior for minors: opened and operated by the legal representative, who does not need to be a MyInvestor customer. It asks for the minor's DNI or NIF plus Libro de Familia or civil-registry document. The minor cannot operate it or hold cards until 18: it is savings and investing, not a spending account.",
      sources: ["https://myinvestor.es/ayuda/preguntas-frecuentes/cuentas/"],
    },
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
    minAge: 18,
    noteEs:
      "Es una cuenta de inversión (bróker regulado en Chipre), no una cuenta corriente bancaria española. Su web oficial no publica la lista de documentos de alta.",
    noteEn:
      "It is an investment account (Cyprus-regulated broker), not a Spanish bank current account. Its official site does not publish the sign-up document list.",
    sources: [
      "https://freedom24.com/download/documents/1188/General_Terms_of_Business_01072026",
    ],
    checkedAt: CHECKED,
  },
  qonto: {
    slug: "qonto",
    businessOnly: true,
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
    businessOnly: true,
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

// ---------------------------------------------------------------------------
// Evaluation logic (pure; the component only maps keys to localised copy).
// ---------------------------------------------------------------------------

export type Residence = "es" | "eu" | "uk" | "world";
export type Doc = "dni" | "nie" | "passport";
export type YesNo = "yes" | "no";
export type Age = "adult" | "minor";
export type IbanNeed = "es" | "any";
export type AccountType = "personal" | "business";

export interface AcceptanceAnswers {
  residence: Residence;
  doc: Doc;
  mobile: YesNo;
  address: YesNo;
  age: Age;
  iban: IbanNeed;
  type: AccountType;
}

export interface AcceptanceReason {
  key: string;
  productName?: string;
  minAge?: number;
}

export interface AcceptanceVerdict {
  status: "match" | "possible" | "out" | "nodata";
  chips: AcceptanceReason[];
  unknowns: AcceptanceReason[];
  blockers: AcceptanceReason[];
  /** Which note the card should show. */
  noteKind: "adult" | "youth";
}

function docValue(id: IdMap, doc: Doc): Tri {
  return doc === "dni" ? id.dni : doc === "nie" ? id.nie : id.passportOnly;
}

function checkDoc(
  id: IdMap,
  doc: Doc,
  chips: AcceptanceReason[],
  unknowns: AcceptanceReason[],
  blockers: AcceptanceReason[],
) {
  const value = docValue(id, doc);
  if (value === "no") {
    blockers.push({
      key:
        doc === "dni"
          ? "docDni"
          : doc === "nie"
            ? "docNie"
            : "docPassport",
    });
  } else if (value === "unknown") {
    unknowns.push({ key: "doc" });
  } else if (doc === "passport") {
    chips.push({ key: "passportOnly" });
  }
}

function checkSpanishMobile(
  required: Tri,
  chips: AcceptanceReason[],
  unknowns: AcceptanceReason[],
  blockers: AcceptanceReason[],
) {
  if (required === "yes") blockers.push({ key: "mobile" });
  else if (required === "unknown") unknowns.push({ key: "mobile" });
  else chips.push({ key: "noSpanishMobile" });
}

function checkProofOfAddress(
  required: Tri,
  chips: AcceptanceReason[],
  unknowns: AcceptanceReason[],
  blockers: AcceptanceReason[],
) {
  if (required === "yes") blockers.push({ key: "address" });
  else if (required === "unknown") unknowns.push({ key: "address" });
  else chips.push({ key: "noProofAddress" });
}

export function evaluateAcceptance(
  slug: string,
  hasSpanishIban: boolean,
  a: AcceptanceAnswers,
): AcceptanceVerdict {
  const acc = BANK_ACCEPTANCE[slug];
  const chips: AcceptanceReason[] = [];
  const unknowns: AcceptanceReason[] = [];
  const blockers: AcceptanceReason[] = [];

  if (a.type === "personal" && acc?.businessOnly) {
    blockers.push({ key: "type" });
  }
  if (a.iban === "es" && !hasSpanishIban) {
    blockers.push({ key: "iban" });
  }
  if (hasSpanishIban) chips.push({ key: "spanishIban" });

  if (!acc) {
    return {
      status: blockers.length ? "out" : "nodata",
      chips,
      unknowns,
      blockers,
      noteKind: "adult",
    };
  }

  // A local account in the country of residence: local ID and local
  // mobile apply, so the Spanish document/mobile fields must not block
  // or demote (the flaw Mohamed found live on 2026-12-15).
  const localOpening =
    a.residence !== "es" && acc.localAccount?.[a.residence] === "yes";

  const residence = acc.residence[a.residence];
  if (residence === "no") blockers.push({ key: "residence" });
  else if (residence === "unknown") unknowns.push({ key: "residence" });
  else if (a.residence !== "es") {
    chips.push({
      key: localOpening
        ? a.residence === "world"
          ? "localAccountWorld"
          : "localAccount"
        : "nonResident",
    });
  }

  let noteKind: "adult" | "youth" = "adult";

  if (a.age === "minor") {
    if (a.type === "business") {
      // Business/freelancer accounts require legal age; youth accounts
      // are personal. Genuinely impossible combination, explained in UI.
      blockers.push({ key: "minorBusiness" });
    } else if (acc.youth) {
      const youth = acc.youth;
      noteKind = "youth";
      if (youth.residence[a.residence] === "no") {
        blockers.push({ key: "youthResidence" });
      } else {
        // The youth account's own residence rule governs: a confirmed
        // youth residence overrides the adult account's unknown/no.
        if (youth.residence[a.residence] === "yes") {
          for (let i = unknowns.length - 1; i >= 0; i--) {
            if (unknowns[i].key === "residence") unknowns.splice(i, 1);
          }
          for (let i = blockers.length - 1; i >= 0; i--) {
            if (blockers[i].key === "residence") blockers.splice(i, 1);
          }
        }
        if (
          youth.residence[a.residence] === "unknown" &&
          !unknowns.some((u) => u.key === "residence")
        ) {
          unknowns.push({ key: "residence" });
        }
        chips.push({
          key: "youthAccount",
          productName: youth.productName,
          minAge: youth.minAge,
        });
        if (youth.guardianRequired === "yes") {
          chips.push({
            key:
              youth.guardianMustBeCustomer === "yes"
                ? "guardianCustomer"
                : "guardian",
          });
        } else if (youth.guardianRequired === "unknown") {
          unknowns.push({ key: "guardian" });
        }
        // Document/mobile/address for the youth account: evaluate what
        // the official source states; where it is silent, only flag an
        // unknown when the applicant actually lacks the item.
        if (youth.id) {
          if (!localOpening) checkDoc(youth.id, a.doc, chips, unknowns, blockers);
        } else if (a.doc === "passport" && !localOpening) {
          unknowns.push({ key: "doc" });
        }
        if (a.mobile === "no" && !localOpening) {
          if (youth.spanishMobileRequired) {
            checkSpanishMobile(
              youth.spanishMobileRequired,
              chips,
              unknowns,
              blockers,
            );
          } else {
            unknowns.push({ key: "mobile" });
          }
        }
        if (a.address === "no" && a.residence === "es") {
          if (youth.proofOfAddressRequired) {
            checkProofOfAddress(
              youth.proofOfAddressRequired,
              chips,
              unknowns,
              blockers,
            );
          } else {
            unknowns.push({ key: "address" });
          }
        }
      }
    } else if (acc.minAge !== null && acc.minAge > 17) {
      blockers.push({ key: "age18" });
    } else {
      unknowns.push({ key: "age" });
      if (!localOpening) checkDoc(acc.id, a.doc, chips, unknowns, blockers);
      if (a.mobile === "no" && !localOpening) {
        checkSpanishMobile(acc.spanishMobileRequired, chips, unknowns, blockers);
      }
      if (a.address === "no" && a.residence === "es") {
        checkProofOfAddress(acc.proofOfAddressRequired, chips, unknowns, blockers);
      }
    }
  } else {
    if (!localOpening) checkDoc(acc.id, a.doc, chips, unknowns, blockers);
    if (a.mobile === "no" && !localOpening) {
      checkSpanishMobile(acc.spanishMobileRequired, chips, unknowns, blockers);
    }
    if (a.address === "no" && a.residence === "es") {
      checkProofOfAddress(acc.proofOfAddressRequired, chips, unknowns, blockers);
    }
  }

  return {
    status: blockers.length ? "out" : unknowns.length ? "possible" : "match",
    chips,
    unknowns,
    blockers,
    noteKind,
  };
}

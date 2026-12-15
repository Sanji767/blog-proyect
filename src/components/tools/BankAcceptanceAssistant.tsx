"use client";

// "¿Qué banco me acepta?" / "Which bank will accept me?" assistant.
// Filters the published banks by the visitor's real situation using the
// verified acceptance data and pure evaluation logic in
// src/lib/bankAcceptance.ts (single source of truth — this component
// only maps reason keys to localised copy). Anything the official
// sources do not state stays "unknown" and the bank lands in the
// "possible, unconfirmed" group instead of being promised as a match.
// The headline never shows a bare zero: with no confirmed match it
// surfaces the possible count, and with neither it explains why.

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Copy,
  HelpCircle,
  Info,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocale } from "@/components/i18n/LocaleProvider";
import {
  formatIbanPrefixes,
  getIbanPrefixes,
  publishedBanks,
  type Bank,
} from "@/lib/banks";
import {
  ACCEPTANCE_CHECKED_AT,
  BANK_ACCEPTANCE,
  evaluateAcceptance,
  type AcceptanceAnswers,
  type AcceptanceReason,
  type Age,
  type AccountType,
  type Doc,
  type IbanNeed,
  type Residence,
  type YesNo,
} from "@/lib/bankAcceptance";
import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useUrlSync } from "@/components/tools/toolShared";

type Answers = AcceptanceAnswers;

const DEFAULTS: Answers = {
  residence: "es",
  doc: "nie",
  mobile: "yes",
  address: "yes",
  age: "adult",
  iban: "any",
  type: "personal",
};

type Verdict = {
  bank: Bank;
  status: "match" | "possible" | "out" | "nodata";
  chips: AcceptanceReason[];
  unknowns: AcceptanceReason[];
  blockers: AcceptanceReason[];
  note?: string;
};

type ReasonCopy = Record<
  string,
  string | ((reason: AcceptanceReason) => string)
>;

function reasonText(copy: ReasonCopy, reason: AcceptanceReason): string {
  const entry = copy[reason.key];
  if (!entry) return reason.key;
  return typeof entry === "function" ? entry(reason) : entry;
}

const COPY: Record<
  Locale,
  {
    questions: {
      residence: string;
      doc: string;
      mobile: string;
      address: string;
      age: string;
      iban: string;
      type: string;
    };
    options: Record<string, Record<string, string>>;
    matchTitle: (n: number) => string;
    possibleHeadline: (n: number) => string;
    emptyTitle: string;
    guidance: Record<string, string>;
    hints: Record<string, string>;
    possibleTitle: (n: number) => string;
    possibleIntro: string;
    nodataTitle: (n: number) => string;
    nodataIntro: string;
    outTitle: (n: number) => string;
    viewProfile: string;
    officialSite: string;
    copyLink: string;
    copied: string;
    reset: string;
    disclaimer: (date: string) => string;
    chips: ReasonCopy;
    unknowns: ReasonCopy;
    blockers: ReasonCopy;
    ibanLabel: string;
    businessOnly: string;
  }
> = {
  es: {
    questions: {
      residence: "¿Dónde vives?",
      doc: "¿Qué documento tienes?",
      mobile: "¿Tienes un número de móvil español (+34)?",
      address: "¿Puedes acreditar tu domicilio en España (empadronamiento o factura)?",
      age: "¿Cuántos años tienes?",
      iban: "¿Necesitas un IBAN español?",
      type: "¿La cuenta es para ti o para tu actividad?",
    },
    options: {
      residence: {
        es: "España",
        eu: "Otro país de la UE",
        uk: "Reino Unido",
        world: "Fuera de Europa",
      },
      doc: {
        dni: "DNI",
        nie: "NIE",
        passport: "Solo pasaporte (sin NIE todavía)",
      },
      mobile: { yes: "Sí", no: "No" },
      address: { yes: "Sí", no: "Todavía no" },
      age: { adult: "18 o más", minor: "16-17" },
      iban: { es: "Sí, IBAN español", any: "Me da igual" },
      type: { personal: "Personal", business: "Autónomo / empresa" },
    },
    matchTitle: (n) =>
      n === 1 ? "1 banco encaja con tu situación" : `${n} bancos encajan con tu situación`,
    possibleHeadline: (n) =>
      n === 1
        ? "1 banco podría aceptarte, con algún requisito sin confirmar"
        : `${n} bancos podrían aceptarte, con algún requisito sin confirmar`,
    emptyTitle: "Ningún banco confirmado encaja con esa combinación",
    guidance: {
      minorBusiness:
        "Las cuentas de autónomo o empresa exigen mayoría de edad, y las cuentas jóvenes son personales. Cambia el tipo de cuenta a personal para ver las opciones para 16-17 años con un tutor.",
      minor:
        "Con 16-17 años la vía real son las cuentas jóvenes con un padre, madre o tutor legal. Revisa los bancos sin datos verificados y la guía de cuentas para adolescentes enlazada abajo.",
      passport:
        "Con solo pasaporte y sin NIE, la vía confirmada en webs oficiales es la oficina de algunos bancos tradicionales. Los neobancos suelen exigir NIE o TIE para completar el alta en España.",
      generic:
        "Prueba a cambiar alguna respuesta: residencia, documento o necesidad de IBAN español son los filtros que más bancos descartan.",
    },
    hints: {
      docNonEs:
        "Si abres en tu país de residencia, usarás tu documento local; el DNI/NIE solo importa para una cuenta española.",
      mobileNonEs:
        "Solo importa si abres una cuenta española como no residente; los bancos que abren en tu país usan tu móvil local.",
    },
    possibleTitle: (n) => `Posibles, con algún requisito sin confirmar (${n})`,
    possibleIntro:
      "Estos bancos podrían aceptarte, pero su web oficial no confirma alguno de tus requisitos. Compruébalo antes de empezar el alta.",
    nodataTitle: (n) => `Sin datos de aceptación verificados (${n})`,
    nodataIntro:
      "Todavía no hemos verificado los requisitos de alta de estos bancos en su fuente oficial, así que no los filtramos ni los prometemos.",
    outTitle: (n) => `Quedan fuera con tu situación (${n})`,
    viewProfile: "Ver ficha",
    officialSite: "Web oficial",
    copyLink: "Copiar enlace con mis respuestas",
    copied: "Enlace copiado",
    reset: "Reiniciar",
    disclaimer: (date) =>
      `Requisitos comprobados en las webs oficiales el ${date}. Los bancos cambian sus condiciones y la decisión final de apertura es siempre suya: confirma los requisitos en la web oficial antes de abrir la cuenta.`,
    chips: {
      passportOnly: "Acepta pasaporte sin NIE",
      noSpanishMobile: "No exige móvil español",
      noProofAddress: "No exige acreditar domicilio",
      spanishIban: "IBAN español",
      nonResident: "Abre a no residentes (cuenta española)",
      localAccount: "Abre en tu país de residencia, con documento y móvil locales",
      localAccountWorld:
        "Abre en tu país si está entre los admitidos, con documento y móvil locales",
      youthAccount: (r) =>
        r.minAge !== undefined
          ? `Cuenta joven: ${r.productName ?? ""} (desde los ${r.minAge} años)`.trim()
          : `Cuenta joven: ${r.productName ?? ""}`.trim(),
      guardian: "La abre un padre, madre o tutor legal",
      guardianCustomer: "La abre un padre, madre o tutor legal que sea cliente",
    },
    unknowns: {
      residence: "Residencia sin confirmar",
      doc: "Documento sin confirmar",
      mobile: "Móvil español sin confirmar",
      address: "Domicilio sin confirmar",
      age: "Edad mínima sin confirmar",
      guardian: "Requisito de tutor sin confirmar",
    },
    blockers: {
      residence: "No abre esta cuenta a residentes de tu país",
      docDni: "No acepta DNI para este alta",
      docNie: "No acepta NIE para este alta",
      docPassport: "Exige DNI o NIE (pasaporte solo no basta)",
      mobile: "Exige móvil español",
      address: "Exige acreditar domicilio",
      age18: "Cuentas desde los 18 años, sin cuenta joven verificada",
      youthResidence: "Su cuenta joven no cubre tu país de residencia",
      minorBusiness: "Cuenta de empresa solo desde los 18 años",
      iban: "No emite IBAN español",
      type: "Solo cuentas de empresa",
    },
    ibanLabel: "IBAN",
    businessOnly: "Solo empresa/autónomos",
  },
  en: {
    questions: {
      residence: "Where do you live?",
      doc: "Which document do you hold?",
      mobile: "Do you have a Spanish mobile number (+34)?",
      address: "Can you prove your address in Spain (empadronamiento or a utility bill)?",
      age: "How old are you?",
      iban: "Do you need a Spanish IBAN?",
      type: "Is the account for you or for your business?",
    },
    options: {
      residence: {
        es: "Spain",
        eu: "Another EU country",
        uk: "United Kingdom",
        world: "Outside Europe",
      },
      doc: {
        dni: "DNI (Spanish ID)",
        nie: "NIE (foreigner ID)",
        passport: "Passport only (no NIE yet)",
      },
      mobile: { yes: "Yes", no: "No" },
      address: { yes: "Yes", no: "Not yet" },
      age: { adult: "18 or over", minor: "16-17" },
      iban: { es: "Yes, Spanish IBAN", any: "Don't mind" },
      type: { personal: "Personal", business: "Freelancer / business" },
    },
    matchTitle: (n) =>
      n === 1 ? "1 bank fits your situation" : `${n} banks fit your situation`,
    possibleHeadline: (n) =>
      n === 1
        ? "1 bank might accept you, with an unconfirmed requirement"
        : `${n} banks might accept you, with an unconfirmed requirement`,
    emptyTitle: "No confirmed bank fits that combination",
    guidance: {
      minorBusiness:
        "Freelancer and business accounts require legal age, and youth accounts are personal. Switch the account type to personal to see the options for 16-17 year olds with a guardian.",
      minor:
        "At 16-17 the real route is a youth account opened by a parent or legal guardian. Check the banks without verified data and the teen accounts guide linked below.",
      passport:
        "With passport only and no NIE, the route confirmed on official sites is a branch of some traditional banks. Neobanks usually require a NIE or TIE to complete sign-up in Spain.",
      generic:
        "Try changing an answer: residence, document and needing a Spanish IBAN are the filters that rule out the most banks.",
    },
    hints: {
      docNonEs:
        "If you open in your country of residence you will use your local ID; DNI/NIE only matters for a Spanish account.",
      mobileNonEs:
        "Only matters if you open a Spanish account as a non-resident; banks that open in your country use your local mobile.",
    },
    possibleTitle: (n) => `Possible, with an unconfirmed requirement (${n})`,
    possibleIntro:
      "These banks might accept you, but their official site does not confirm one of your requirements. Check before you start the application.",
    nodataTitle: (n) => `No verified acceptance data yet (${n})`,
    nodataIntro:
      "We have not verified these banks' opening requirements at their official source yet, so we neither filter nor promise them.",
    outTitle: (n) => `Ruled out for your situation (${n})`,
    viewProfile: "View profile",
    officialSite: "Official site",
    copyLink: "Copy link with my answers",
    copied: "Link copied",
    reset: "Reset",
    disclaimer: (date) =>
      `Requirements checked on the banks' official sites on ${date}. Banks change their conditions and the final decision to open an account is always theirs: confirm the requirements on the official site before applying.`,
    chips: {
      passportOnly: "Accepts passport without NIE",
      noSpanishMobile: "No Spanish mobile needed",
      noProofAddress: "No proof of address needed",
      spanishIban: "Spanish IBAN",
      nonResident: "Opens for non-residents (Spanish account)",
      localAccount: "Opens in your country of residence, with local ID and mobile",
      localAccountWorld:
        "Opens in your country if it is supported, with local ID and mobile",
      youthAccount: (r) =>
        r.minAge !== undefined
          ? `Youth account: ${r.productName ?? ""} (from age ${r.minAge})`.trim()
          : `Youth account: ${r.productName ?? ""}`.trim(),
      guardian: "Opened by a parent or legal guardian",
      guardianCustomer: "Opened by a parent or legal guardian who is a customer",
    },
    unknowns: {
      residence: "Residence unconfirmed",
      doc: "Document unconfirmed",
      mobile: "Spanish mobile unconfirmed",
      address: "Proof of address unconfirmed",
      age: "Minimum age unconfirmed",
      guardian: "Guardian requirement unconfirmed",
    },
    blockers: {
      residence: "Does not open this account for residents of your country",
      docDni: "Does not accept DNI for this account",
      docNie: "Does not accept NIE for this account",
      docPassport: "Requires DNI or NIE (passport alone is not enough)",
      mobile: "Requires a Spanish mobile",
      address: "Requires proof of address",
      age18: "Accounts from age 18, no verified youth account",
      youthResidence: "Its youth account does not cover your country of residence",
      minorBusiness: "Business account from age 18 only",
      iban: "Does not issue a Spanish IBAN",
      type: "Business accounts only",
    },
    ibanLabel: "IBAN",
    businessOnly: "Business/freelancer only",
  },
};

function QuestionGroup<T extends string>({
  label,
  hint,
  value,
  options,
  onChange,
}: {
  label: string;
  hint?: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-bold tracking-tight text-foreground">
        {label}
      </legend>
      {hint ? (
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          {hint}
        </p>
      ) : null}
      <div className="mt-2.5 flex flex-wrap gap-2">
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={cn(
                "rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:border-primary/60 hover:text-primary-text dark:hover:text-primary-light",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function BankCard({
  verdict,
  locale,
  copy,
  tone,
}: {
  verdict: Verdict;
  locale: Locale;
  copy: (typeof COPY)[Locale];
  tone: "match" | "possible";
}) {
  const { bank } = verdict;
  const prefixes = formatIbanPrefixes(bank);
  const profileHref = locale === "en" ? `/en/bancos/${bank.slug}` : `/bancos/${bank.slug}`;

  return (
    <Card className="flex flex-col p-6">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-black tracking-tight text-foreground">
          {bank.name}
        </h3>
        {prefixes ? (
          <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs font-bold text-muted-foreground">
            {copy.ibanLabel} {prefixes}
          </span>
        ) : null}
      </div>

      {BANK_ACCEPTANCE[bank.slug]?.businessOnly ? (
        <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {copy.businessOnly}
        </p>
      ) : null}

      {verdict.chips.length ? (
        <ul className="mt-3 space-y-1.5">
          {verdict.chips.map((chip) => (
            <li
              key={chip.key}
              className="flex items-center gap-2 text-sm font-semibold text-primary-text dark:text-primary-light"
            >
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              {reasonText(copy.chips, chip)}
            </li>
          ))}
        </ul>
      ) : null}

      {tone === "possible" && verdict.unknowns.length ? (
        <ul className="mt-3 space-y-1.5">
          {verdict.unknowns.map((unknown) => (
            <li
              key={unknown.key}
              className="flex items-center gap-2 text-sm font-medium text-muted-foreground"
            >
              <HelpCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              {reasonText(copy.unknowns, unknown)}
            </li>
          ))}
        </ul>
      ) : null}

      {verdict.note ? (
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {verdict.note}
        </p>
      ) : null}

      <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-5">
        <Link
          href={profileHref}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-primary-text underline-offset-4 hover:underline dark:text-primary-light"
        >
          {copy.viewProfile}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <a
          href={bank.website}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          {copy.officialSite}
        </a>
      </div>
    </Card>
  );
}

export default function BankAcceptanceAssistant() {
  const { locale } = useLocale();
  const copy = COPY[locale];
  const [answers, setAnswers] = useState<Answers>(DEFAULTS);
  const [toast, setToast] = useState<string | null>(null);

  // Read shared answers from the URL once on mount.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const pick = <T extends string>(key: string, allowed: T[]): T | undefined => {
      const value = params.get(key) as T | null;
      return value && allowed.includes(value) ? value : undefined;
    };
    setAnswers((prev) => ({
      residence: pick<Residence>("r", ["es", "eu", "uk", "world"]) ?? prev.residence,
      doc: pick<Doc>("doc", ["dni", "nie", "passport"]) ?? prev.doc,
      mobile: pick<YesNo>("mob", ["yes", "no"]) ?? prev.mobile,
      address: pick<YesNo>("addr", ["yes", "no"]) ?? prev.address,
      age: pick<Age>("age", ["adult", "minor"]) ?? prev.age,
      iban: pick<IbanNeed>("iban", ["es", "any"]) ?? prev.iban,
      type: pick<AccountType>("type", ["personal", "business"]) ?? prev.type,
    }));
  }, []);

  useUrlSync({
    r: answers.residence === DEFAULTS.residence ? "" : answers.residence,
    doc: answers.doc === DEFAULTS.doc ? "" : answers.doc,
    mob: answers.mobile === DEFAULTS.mobile ? "" : answers.mobile,
    addr: answers.address === DEFAULTS.address ? "" : answers.address,
    age: answers.age === DEFAULTS.age ? "" : answers.age,
    iban: answers.iban === DEFAULTS.iban ? "" : answers.iban,
    type: answers.type === DEFAULTS.type ? "" : answers.type,
  });

  const verdicts = useMemo(() => {
    const all: Verdict[] = publishedBanks.map((bank) => {
      const acc = BANK_ACCEPTANCE[bank.slug];
      const verdict = evaluateAcceptance(
        bank.slug,
        getIbanPrefixes(bank).includes("ES"),
        answers,
      );
      const note =
        verdict.noteKind === "youth"
          ? locale === "en"
            ? (acc?.youth?.noteEn ?? acc?.noteEn)
            : (acc?.youth?.noteEs ?? acc?.noteEs)
          : locale === "en"
            ? acc?.noteEn
            : acc?.noteEs;
      return { bank, ...verdict, note };
    });
    const byName = (x: Verdict, y: Verdict) => x.bank.name.localeCompare(y.bank.name);
    const spanishFirst = (x: Verdict, y: Verdict) => {
      const xs = getIbanPrefixes(x.bank).includes("ES") ? 0 : 1;
      const ys = getIbanPrefixes(y.bank).includes("ES") ? 0 : 1;
      return xs - ys || byName(x, y);
    };
    return {
      matches: all.filter((v) => v.status === "match").sort(spanishFirst),
      possible: all.filter((v) => v.status === "possible").sort(spanishFirst),
      nodata: all.filter((v) => v.status === "nodata").sort(byName),
      out: all.filter((v) => v.status === "out").sort(byName),
    };
  }, [answers, locale]);

  const set = <K extends keyof Answers>(key: K, value: Answers[K]) =>
    setAnswers((prev) => ({ ...prev, [key]: value }));

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setToast(copy.copied);
      window.setTimeout(() => setToast(null), 2500);
    } catch {
      setToast(null);
    }
  };

  const checkedDate = new Date(`${ACCEPTANCE_CHECKED_AT}T00:00:00Z`).toLocaleDateString(
    locale === "en" ? "en-GB" : "es-ES",
    { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" },
  );

  const group = <T extends string>(
    key: string,
    options: T[],
  ): { value: T; label: string }[] =>
    options.map((value) => ({
      value,
      label: copy.options[key][value as string],
    }));

  return (
    <div className="space-y-10">
      <Card className="p-6 md:p-8">
        <div className="grid gap-7 md:grid-cols-2">
          <QuestionGroup
            label={copy.questions.residence}
            value={answers.residence}
            options={group<Residence>("residence", ["es", "eu", "uk", "world"])}
            onChange={(value) => set("residence", value)}
          />
          <QuestionGroup
            label={copy.questions.doc}
            hint={answers.residence !== "es" ? copy.hints.docNonEs : undefined}
            value={answers.doc}
            options={group<Doc>("doc", ["dni", "nie", "passport"])}
            onChange={(value) => set("doc", value)}
          />
          <QuestionGroup
            label={copy.questions.mobile}
            hint={
              answers.residence !== "es" ? copy.hints.mobileNonEs : undefined
            }
            value={answers.mobile}
            options={group<YesNo>("mobile", ["yes", "no"])}
            onChange={(value) => set("mobile", value)}
          />
          <QuestionGroup
            label={copy.questions.address}
            value={answers.address}
            options={group<YesNo>("address", ["yes", "no"])}
            onChange={(value) => set("address", value)}
          />
          <QuestionGroup
            label={copy.questions.age}
            value={answers.age}
            options={group<Age>("age", ["adult", "minor"])}
            onChange={(value) => set("age", value)}
          />
          <QuestionGroup
            label={copy.questions.iban}
            value={answers.iban}
            options={group<IbanNeed>("iban", ["es", "any"])}
            onChange={(value) => set("iban", value)}
          />
          <QuestionGroup
            label={copy.questions.type}
            value={answers.type}
            options={group<AccountType>("type", ["personal", "business"])}
            onChange={(value) => set("type", value)}
          />
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-border pt-6">
          <Button type="button" onClick={copyLink} className="gap-2 rounded-full">
            <Copy className="h-4 w-4" aria-hidden="true" />
            {copy.copyLink}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setAnswers(DEFAULTS)}
            className="gap-2 rounded-full"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {copy.reset}
          </Button>
          {toast ? (
            <span className="text-sm font-semibold text-primary-text dark:text-primary-light">
              {toast}
            </span>
          ) : null}
        </div>
      </Card>

      <section aria-live="polite">
        <h2 className="flex items-center gap-2.5 text-2xl font-black tracking-tight text-foreground md:text-3xl">
          <ShieldCheck
            className="h-7 w-7 shrink-0 text-primary-text dark:text-primary-light"
            aria-hidden="true"
          />
          {verdicts.matches.length
            ? copy.matchTitle(verdicts.matches.length)
            : verdicts.possible.length
              ? copy.possibleHeadline(verdicts.possible.length)
              : copy.emptyTitle}
        </h2>
        {!verdicts.matches.length && verdicts.possible.length ? (
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            {copy.possibleIntro}
          </p>
        ) : null}
        {!verdicts.matches.length && !verdicts.possible.length ? (
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground">
            {answers.age === "minor" && answers.type === "business"
              ? copy.guidance.minorBusiness
              : answers.age === "minor"
                ? copy.guidance.minor
                : answers.doc === "passport"
                  ? copy.guidance.passport
                  : copy.guidance.generic}
          </p>
        ) : null}
        {verdicts.matches.length ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {verdicts.matches.map((verdict) => (
              <BankCard
                key={verdict.bank.slug}
                verdict={verdict}
                locale={locale}
                copy={copy}
                tone="match"
              />
            ))}
          </div>
        ) : null}
        {!verdicts.matches.length && verdicts.possible.length ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {verdicts.possible.map((verdict) => (
              <BankCard
                key={verdict.bank.slug}
                verdict={verdict}
                locale={locale}
                copy={copy}
                tone="possible"
              />
            ))}
          </div>
        ) : null}
      </section>

      {verdicts.matches.length && verdicts.possible.length ? (
        <section>
          <h2 className="text-xl font-black tracking-tight text-foreground md:text-2xl">
            {copy.possibleTitle(verdicts.possible.length)}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            {copy.possibleIntro}
          </p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {verdicts.possible.map((verdict) => (
              <BankCard
                key={verdict.bank.slug}
                verdict={verdict}
                locale={locale}
                copy={copy}
                tone="possible"
              />
            ))}
          </div>
        </section>
      ) : null}

      {verdicts.nodata.length ? (
        <details className="group rounded-2xl border border-border bg-card p-6 shadow-soft">
          <summary className="cursor-pointer text-base font-black tracking-tight text-foreground">
            {copy.nodataTitle(verdicts.nodata.length)}
          </summary>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            {copy.nodataIntro}
          </p>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
            {verdicts.nodata.map((verdict) => (
              <li key={verdict.bank.slug}>
                <Link
                  href={
                    locale === "en"
                      ? `/en/bancos/${verdict.bank.slug}`
                      : `/bancos/${verdict.bank.slug}`
                  }
                  className="text-sm font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  {verdict.bank.name}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      ) : null}

      {verdicts.out.length ? (
        <details className="group rounded-2xl border border-border bg-card p-6 shadow-soft">
          <summary className="cursor-pointer text-base font-black tracking-tight text-foreground">
            {copy.outTitle(verdicts.out.length)}
          </summary>
          <ul className="mt-4 space-y-2">
            {verdicts.out.map((verdict) => (
              <li
                key={verdict.bank.slug}
                className="flex flex-wrap items-baseline gap-x-3 text-sm"
              >
                <Link
                  href={
                    locale === "en"
                      ? `/en/bancos/${verdict.bank.slug}`
                      : `/bancos/${verdict.bank.slug}`
                  }
                  className="font-bold text-foreground underline-offset-4 hover:underline"
                >
                  {verdict.bank.name}
                </Link>
                <span className="text-muted-foreground">
                  {verdict.blockers
                    .map((blocker) => reasonText(copy.blockers, blocker))
                    .join(" · ")}
                </span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}

      <p className="flex max-w-3xl items-start gap-2 text-xs leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        {copy.disclaimer(checkedDate)}
      </p>
    </div>
  );
}

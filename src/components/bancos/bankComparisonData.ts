// Server-side view models for the /bancos comparison (ES + EN).
// Single source of truth: src/lib/banks.ts (+ EN overlay in banks-en.ts).
// Only published banks are listed — drafts never render here.
import { getIbanPrefixes, publishedBanks } from "@/lib/banks";
import { getBankEn } from "@/lib/banks-en";

export interface BankComparisonItem {
  slug: string;
  name: string;
  tagline: string;
  country: string;
  ibanPrefixes: string[];
  category: string;
  tags: string[];
  logo: string;
  monthlyFee: string;
  cardType: string;
  spanishSupport: boolean;
  website: string;
  priority: number;
  /** Monthly fee explicitly stated as €0/free for a named plan in our data
   *  (excludes the generic "Desde 0 € (según condiciones)" placeholder). */
  freeConfirmed: boolean;
  multiCurrency: boolean;
  spanishIban: boolean;
}

const GENERIC_FEE = "Desde 0 € (según condiciones)";

export function getBankComparisonItems(
  locale: "es" | "en",
): BankComparisonItem[] {
  return publishedBanks
    .map((bankEs) => {
      const bank = locale === "en" ? getBankEn(bankEs) : bankEs;
      const ibanPrefixes = getIbanPrefixes(bankEs);
      return {
        slug: bankEs.slug,
        name: bankEs.name,
        tagline: bank.tagline,
        country: bank.country,
        ibanPrefixes,
        category: bankEs.category,
        tags: bankEs.tags,
        logo: typeof bankEs.logo === "string" ? bankEs.logo : bankEs.logo.src,
        monthlyFee: bank.fees.monthly,
        cardType: bank.cardType,
        spanishSupport: bankEs.support.spanishSupport,
        website: bankEs.website,
        priority:
          typeof bankEs._priority === "number" ? bankEs._priority : 999,
        freeConfirmed:
          bankEs.fees.monthly !== GENERIC_FEE &&
          /0\s*€|gratis/i.test(bankEs.fees.monthly),
        multiCurrency: bankEs.tags.includes("multidivisa"),
        spanishIban: ibanPrefixes.includes("ES"),
      };
    })
    .sort((a, b) => a.priority - b.priority || a.name.localeCompare(b.name));
}

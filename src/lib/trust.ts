// src/lib/trust.ts
// Single source of truth for the trust layer: public corrections log.
// Every entry is a real correction that was applied to the live site,
// with the date it was fixed. New corrections are added here (newest
// first) and appear automatically on /correcciones and /en/correcciones.
// Freshness dates themselves live in their data files (savingsRates.ts,
// bankAcceptance.ts) — this file never duplicates them.

import type { Locale } from "@/lib/i18n";

export interface CorrectionEntry {
  /** ISO date the correction went live. */
  date: string;
  title: Record<Locale, string>;
  detail: Record<Locale, string>;
}

export const CORRECTIONS: CorrectionEntry[] = [
  {
    date: "2026-12-15",
    title: { es: "Asistente «¿Qué banco me acepta?»: cuentas jóvenes y residencia", en: "“Which bank will accept me?” assistant: youth accounts and residence" },
    detail: {
      es: "Un menor residente fuera de Europa veía cuentas jóvenes de bancos españoles como «posibles», cuando esos productos exigen residencia en España del menor y de su tutor. Corregidos los datos de residencia de las cuentas jóvenes verificadas banco a banco en fuentes oficiales; también se corrigieron los límites por país de Wise, Revolut y Trade Republic.",
      en: "A minor living outside Europe was shown Spanish banks' youth accounts as “possible”, when those products require Spanish residence for both the minor and their guardian. Youth-account residence data was corrected bank by bank against official sources; Wise, Revolut and Trade Republic country limits were corrected too.",
    },
  },
  {
    date: "2026-12-15",
    title: { es: "Asistente «¿Qué banco me acepta?»: dos perfiles daban cero", en: "“Which bank will accept me?” assistant: two profiles returned zero" },
    detail: {
      es: "Residir en otro país de la UE con NIE y sin móvil español daba cero bancos confirmados, y tener 16-17 años también. La lógica ahora refleja cómo abren cuenta los bancos paneuropeos en el país de residencia, e incluye cuentas jóvenes verificadas en webs oficiales de 14 bancos. Se probaron las 384 combinaciones de respuestas: ningún perfil real queda sin respuesta.",
      en: "Living in another EU country with a NIE and no Spanish mobile returned zero confirmed banks, and so did being 16-17. The logic now reflects how pan-European banks open local accounts in the residence country, and includes youth accounts verified on 14 banks' official sites. All 384 answer combinations were tested: no realistic profile is left without an answer.",
    },
  },
  {
    date: "2026-12-15",
    title: { es: "Fichas de banco: 37 cuadros de foto vacíos", en: "Bank profiles: 37 empty photo boxes" },
    detail: {
      es: "Solo 4 de los 41 bancos tenían foto en su ficha; los demás mostraban un cuadro vacío que parecía un error. Ahora muestran un panel con el logo y el nombre del banco. Revisadas las 41 fichas.",
      en: "Only 4 of the 41 banks had a photo on their profile page; the rest showed an empty box that looked broken. They now show a panel with the bank's logo and name. All 41 profiles were reviewed.",
    },
  },
  {
    date: "2026-12-13",
    title: { es: "Auditoría dominical: tipos corregidos en 38 archivos", en: "Sunday audit: rates corrected across 38 files" },
    detail: {
      es: "Verificados en fuentes oficiales y corregidos en todo el sitio: bunq 3,01% → 3,11%, Monzo menores de 16 años 2,75% → 2,80% AER, Chase 4,5% → 4,75% AER. También se marcaron como finalizadas las ofertas caducadas y se resolvieron contradicciones internas entre artículos.",
      en: "Verified against official sources and corrected site-wide: bunq 3.01% → 3.11%, Monzo Under 16s 2.75% → 2.80% AER, Chase 4.5% → 4.75% AER. Expired offers were marked as ended and contradictions between articles were resolved.",
    },
  },
  {
    date: "2026-12-06",
    title: { es: "Auditoría dominical: Trading 212 y tipo del BCE", en: "Sunday audit: Trading 212 and the ECB rate" },
    detail: {
      es: "Tipo EUR de Trading 212 actualizado a 2,80% en el ranking, las fichas y los artículos; retirada una cifra en libras que no se pudo verificar. Fecha de entrada en vigor del tipo del BCE corregida al 16 de septiembre de 2026 según el comunicado oficial.",
      en: "Trading 212 EUR rate updated to 2.80% in the ranking, profiles and articles; an unverifiable GBP figure was removed. The ECB rate effective date was corrected to 16 September 2026 per the official statement.",
    },
  },
  {
    date: "2026-12-05",
    title: { es: "Retiradas las valoraciones estructuradas de las fichas", en: "Structured ratings removed from bank profiles" },
    detail: {
      es: "Las fichas incluían datos estructurados de valoración (estrellas) que no cumplían las normas de Google y podían inducir a error. Se retiraron: no mostramos ninguna valoración que no podamos respaldar.",
      en: "Bank profiles carried structured rating data (stars) that did not meet Google's guidelines and could mislead. It was removed: we show no rating we cannot back up.",
    },
  },
];

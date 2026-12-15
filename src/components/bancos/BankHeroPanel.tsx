import Image, { type StaticImageData } from "next/image";

/**
 * Branded hero panel for bank fichas without a hero photo.
 * Replaces the old empty grey placeholder (37 of 41 fichas) with a
 * deep-green FinanzasEU panel: bank logo on a white card for contrast
 * (logos are square app-icon style with their own background), bank
 * name in Space Grotesk, optional country/IBAN line. Single source
 * for the ES and EN ficha pages.
 */
export default function BankHeroPanel({
  name,
  logo,
  subtitle,
}: {
  name: string;
  logo: string | StaticImageData;
  subtitle?: string;
}) {
  return (
    <div className="relative mb-4 flex h-40 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#163300_0%,#1d4500_55%,#2e7d32_135%)] px-6 text-center">
      {/* Soft light accents, purely decorative */}
      <div
        aria-hidden="true"
        className="absolute -right-10 -top-14 h-40 w-40 rounded-full bg-white/10 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-16 -left-8 h-36 w-36 rounded-full bg-[#a5d6a7]/20 blur-2xl"
      />
      <div className="relative rounded-[1.15rem] bg-white p-1.5 shadow-lg ring-1 ring-white/50">
        <div className="relative h-14 w-14 overflow-hidden rounded-xl">
          <Image
            src={logo}
            alt={name}
            fill
            className="object-contain"
            sizes="56px"
          />
        </div>
      </div>
      <div className="relative">
        <p className="font-display text-xl font-bold leading-tight tracking-tight text-white">
          {name}
        </p>
        {subtitle ? (
          <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70">
            {subtitle}
          </p>
        ) : null}
      </div>
    </div>
  );
}

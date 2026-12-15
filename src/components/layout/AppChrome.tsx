"use client";

import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CookieBanner from "@/components/CookieBanner";
import LanguagePrompt from "@/components/LanguagePrompt";
import StickyPromo from "@/components/layout/StickyPromo";
import { LocaleProvider } from "@/components/i18n/LocaleProvider";

export default function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isStudio = pathname?.startsWith("/studio");
  // Embed routes (/embed/iban, /en/embed/iban) render inside third-party
  // iframes: no header, footer, cookie banner or prompts — just the widget.
  const isEmbed =
    pathname?.startsWith("/embed/") || pathname?.startsWith("/en/embed/");

  if (isStudio || isEmbed) {
    return <main className="min-h-screen">{children}</main>;
  }

  return (
    <MotionConfig reducedMotion="user">
      <LocaleProvider>
        <Header />
        <main className="pt-20 md:pt-24">{children}</main>
        <Footer />
        <StickyPromo />
        <CookieBanner />
        <LanguagePrompt />
      </LocaleProvider>
    </MotionConfig>
  );
}

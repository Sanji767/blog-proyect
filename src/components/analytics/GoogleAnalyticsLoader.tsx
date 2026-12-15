"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { GoogleAnalytics } from "@next/third-parties/google";
import AnalyticsClickTracker from "@/components/analytics/AnalyticsClickTracker";
import {
  COOKIE_ANALYTICS_CONSENT_KEY,
  COOKIE_CONSENT_EVENT,
  readAnalyticsConsent,
} from "@/lib/cookieConsent";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export default function GoogleAnalyticsLoader({ gaId }: { gaId: string }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [enabled, setEnabled] = useState(false);
  const didInitRef = useRef(false);

  // Embed routes never load analytics, even with prior consent on this
  // domain: the widget promise is no tracking, no cookies.
  const isEmbed =
    pathname?.startsWith("/embed/") || pathname?.startsWith("/en/embed/");

  useEffect(() => {
    if (isEmbed) {
      setEnabled(false);
      return;
    }
    const sync = () => {
      // Opt-in (GDPR/ePrivacy): GA4 solo se activa tras consentimiento
      // explícito (true). En la primera visita el consentimiento es null y
      // GA NO carga ni fija cookies.
      const consentEnabled = readAnalyticsConsent() === true;
      (window as Record<string, unknown>)[`ga-disable-${gaId}`] = !consentEnabled;
      setEnabled(consentEnabled);
    };

    sync();
    window.addEventListener(COOKIE_ANALYTICS_CONSENT_KEY, sync);
    window.addEventListener(COOKIE_CONSENT_EVENT, sync);
    return () => {
      window.removeEventListener(COOKIE_ANALYTICS_CONSENT_KEY, sync);
      window.removeEventListener(COOKIE_CONSENT_EVENT, sync);
    };
  }, [gaId, isEmbed]);

  const pagePath = useMemo(() => {
    const query = searchParams?.toString();
    return query ? `${pathname}?${query}` : pathname;
  }, [pathname, searchParams]);

  useEffect(() => {
    if (!enabled) didInitRef.current = false;
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    if (!didInitRef.current) {
      didInitRef.current = true;
      return;
    }
    if (typeof window.gtag !== "function") return;

    window.gtag("config", gaId, {
      page_path: pagePath,
    });
  }, [enabled, gaId, pagePath]);

  if (isEmbed || !enabled) return null;
  return (
    <>
      <GoogleAnalytics gaId={gaId} />
      <AnalyticsClickTracker />
    </>
  );
}

"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Locale } from "@/lib/i18n";

export default function CopyBicButton({
  bic,
  locale,
}: {
  bic: string;
  locale: Locale;
}) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(bic);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };
  return (
    <Button type="button" size="sm" onClick={copy} className="gap-2">
      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      {copied
        ? locale === "en"
          ? "Copied"
          : "Copiado"
        : locale === "en"
          ? "Copy BIC"
          : "Copiar BIC"}
    </Button>
  );
}

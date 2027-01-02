"use client";

import { useLanguage } from "@/components/i18n/language-provider";

export function TranslatedText({ k }: { k: string }) {
  const { t } = useLanguage();
  return <>{t(k)}</>;
}

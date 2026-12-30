"use client";

import { useState } from "react";
import { locales, useLanguage, type Locale } from "@/components/i18n/language-provider";

const labels: Record<Locale, string> = {
  ar: "العربية",
  en: "English",
  fr: "Français",
  de: "Deutsch",
  es: "Español",
};

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <div className="vexora-language-switcher">
      <button
        type="button"
        className="vexora-language-trigger"
        aria-label={t("language")}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span aria-hidden="true">◎</span>
        {labels[locale]}
        <span aria-hidden="true">⌄</span>
      </button>
      {open && (
        <div className="vexora-language-menu" role="menu" aria-label={t("chooseLanguage")}>
          {locales.map((item) => (
            <button
              type="button"
              role="menuitemradio"
              aria-checked={locale === item}
              key={item}
              onClick={() => { setLocale(item); setOpen(false); }}
            >
              {labels[item]}
              {locale === item ? <span aria-hidden="true">✓</span> : null}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

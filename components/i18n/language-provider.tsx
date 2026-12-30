"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export const locales = ["ar", "en", "fr", "de", "es"] as const;
export type Locale = (typeof locales)[number];

const STORAGE_KEY = "vexora-locale";
const messages: Record<Locale, Record<string, string>> = {
  ar: { language: "اللغة", chooseLanguage: "اختر اللغة", arabic: "العربية", english: "الإنجليزية", french: "الفرنسية", german: "الألمانية", spanish: "الإسبانية" },
  en: { language: "Language", chooseLanguage: "Choose language", arabic: "Arabic", english: "English", french: "French", german: "German", spanish: "Spanish" },
  fr: { language: "Langue", chooseLanguage: "Choisir la langue", arabic: "Arabe", english: "Anglais", french: "Français", german: "Allemand", spanish: "Espagnol" },
  de: { language: "Sprache", chooseLanguage: "Sprache wählen", arabic: "Arabisch", english: "Englisch", french: "Französisch", german: "Deutsch", spanish: "Spanisch" },
  es: { language: "Idioma", chooseLanguage: "Elegir idioma", arabic: "Árabe", english: "Inglés", french: "Francés", german: "Alemán", spanish: "Español" },
};

type LanguageContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const browser = navigator.language.slice(0, 2);
    const initial = locales.find((item) => item === stored) ?? locales.find((item) => item === browser) ?? "en";
    setLocaleState(initial);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    document.documentElement.dataset.locale = locale;
    window.localStorage.setItem(STORAGE_KEY, locale);
  }, [locale]);

  const setLocale = useCallback((next: Locale) => setLocaleState(next), []);
  const t = useCallback((key: string) => messages[locale][key] ?? messages.en[key] ?? key, [locale]);
  const value = useMemo(() => ({ locale, setLocale, t }), [locale, setLocale, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used inside LanguageProvider");
  return context;
}

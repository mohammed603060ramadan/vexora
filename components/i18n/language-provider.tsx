"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export const locales = ["ar", "en", "fr", "de", "es"] as const;
export type Locale = (typeof locales)[number];

const STORAGE_KEY = "vexora-locale";
const messages: Record<Locale, Record<string, string>> = {
  "ar": {
    "language": "اللغة",
    "chooseLanguage": "اختر اللغة",
    "arabic": "العربية",
    "english": "الإنجليزية",
    "french": "الفرنسية",
    "german": "الألمانية",
    "spanish": "الإسبانية",
    "overview": "نظرة عامة",
    "analytics": "التحليلات",
    "projects": "المشروعات",
    "portfolio": "معرض الأعمال",
    "clients": "العملاء",
    "inquiries": "استفسارات العملاء",
    "team": "الفريق والأدوار",
    "managers": "المديرون",
    "services": "الخدمات",
    "pages": "صفحات الموقع",
    "news": "أخبار التقنية",
    "events": "الفعاليات",
    "academy": "الأكاديمية",
    "enrollments": "تسجيلات الدورات",
    "registrations": "تسجيلات الطلاب",
    "tasks": "المهام",
    "messages": "الرسائل",
    "users": "المستخدمون",
    "settings": "الإعدادات"
  },
  "en": {
    "language": "Language",
    "chooseLanguage": "Choose language",
    "arabic": "Arabic",
    "english": "English",
    "french": "French",
    "german": "German",
    "spanish": "Spanish",
    "overview": "Overview",
    "analytics": "Analytics",
    "projects": "Projects",
    "portfolio": "Portfolio Studio",
    "clients": "Clients",
    "inquiries": "Client Inquiries",
    "team": "Team & Roles",
    "managers": "Managers",
    "services": "Services",
    "pages": "Website Pages",
    "news": "Technology News",
    "events": "Events",
    "academy": "Academy",
    "enrollments": "Course Enrollments",
    "registrations": "Student Registrations",
    "tasks": "Tasks",
    "messages": "Messages",
    "users": "Users",
    "settings": "Settings"
  },
  "fr": {
    "language": "Langue",
    "chooseLanguage": "Choisir la langue",
    "arabic": "Arabe",
    "english": "Anglais",
    "french": "Français",
    "german": "Allemand",
    "spanish": "Espagnol",
    "overview": "Vue d’ensemble",
    "analytics": "Analyses",
    "projects": "Projets",
    "portfolio": "Portfolio",
    "clients": "Clients",
    "inquiries": "Demandes clients",
    "team": "Équipe et rôles",
    "managers": "Responsables",
    "services": "Services",
    "pages": "Pages du site",
    "news": "Actualités tech",
    "events": "Événements",
    "academy": "Académie",
    "enrollments": "Inscriptions aux cours",
    "registrations": "Inscriptions des étudiants",
    "tasks": "Tâches",
    "messages": "Messages",
    "users": "Utilisateurs",
    "settings": "Paramètres"
  },
  "de": {
    "language": "Sprache",
    "chooseLanguage": "Sprache wählen",
    "arabic": "Arabisch",
    "english": "Englisch",
    "french": "Französisch",
    "german": "Deutsch",
    "spanish": "Spanisch",
    "overview": "Übersicht",
    "analytics": "Analysen",
    "projects": "Projekte",
    "portfolio": "Portfolio",
    "clients": "Kunden",
    "inquiries": "Kundenanfragen",
    "team": "Team und Rollen",
    "managers": "Manager",
    "services": "Dienste",
    "pages": "Website-Seiten",
    "news": "Technologie-News",
    "events": "Veranstaltungen",
    "academy": "Akademie",
    "enrollments": "Kursanmeldungen",
    "registrations": "Studentenanmeldungen",
    "tasks": "Aufgaben",
    "messages": "Nachrichten",
    "users": "Benutzer",
    "settings": "Einstellungen"
  },
  "es": {
    "language": "Idioma",
    "chooseLanguage": "Elegir idioma",
    "arabic": "Árabe",
    "english": "Inglés",
    "french": "Francés",
    "german": "Alemán",
    "spanish": "Español",
    "overview": "Resumen",
    "analytics": "Analítica",
    "projects": "Proyectos",
    "portfolio": "Portafolio",
    "clients": "Clientes",
    "inquiries": "Consultas de clientes",
    "team": "Equipo y roles",
    "managers": "Responsables",
    "services": "Servicios",
    "pages": "Páginas del sitio",
    "news": "Noticias tecnológicas",
    "events": "Eventos",
    "academy": "Academia",
    "enrollments": "Inscripciones a cursos",
    "registrations": "Registros de estudiantes",
    "tasks": "Tareas",
    "messages": "Mensajes",
    "users": "Usuarios",
    "settings": "Configuración"
  }
};

type LanguageContextValue = { locale: Locale; setLocale: (locale: Locale) => void; t: (key: string) => string };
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

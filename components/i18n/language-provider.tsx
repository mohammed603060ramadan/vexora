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
    "settings": "Configuración",
  ar: { checkingAccount: "جارٍ التحقق من حسابك...", accountSecurity: "أمان الحساب", changePasswordHelp: "غيّر كلمة المرور للمساعدة في الحفاظ على أمان حسابك.", signedInAs: "تم تسجيل الدخول باسم", newPassword: "كلمة المرور الجديدة", atLeast8: "8 أحرف على الأقل", confirmNewPassword: "تأكيد كلمة المرور الجديدة", enterPasswordAgain: "أدخل كلمة المرور الجديدة مرة أخرى", updating: "جارٍ التحديث...", updatePassword: "تحديث كلمة المرور", studentPortal: "بوابة الطالب", clientPortal: "بوابة العميل", home: "الرئيسية", passwordMin: "يجب أن تتكون كلمة المرور الجديدة من 8 أحرف على الأقل.", passwordMismatch: "كلمتا المرور غير متطابقتين.", passwordChanged: "تم تغيير كلمة المرور بنجاح.", passwordUpdateFailed: "تعذر تحديث كلمة المرور. حاول مرة أخرى.", courseDirectory: "دليل الدورات", browseFreeCourses: "تصفح جميع الدورات المجانية المنشورة، وشاهد معاينة المحتوى، وابدأ التعلم مباشرة.", searchCourses: "ابحث عن الدورات أو المهارات أو التصنيفات...", courseCategories: "تصنيفات الدورات", loadingCourses: "جارٍ تحميل الدورات المنشورة...", noCourses: "لم يتم العثور على دورات منشورة", tryFilters: "جرّب تصنيفًا أو كلمة بحث أخرى. يمكن للمسؤولين إضافة الدورات ونشرها من صفحة إدارة الأكاديمية.", clearFilters: "مسح عوامل التصفية", hours: "ساعات", free: "مجاني", viewEnroll: "عرض الدورة والتسجيل مجانًا", courseDetailsSoon: "سيتم الإعلان عن تفاصيل الدورة قريبًا.", freeLessons: "دروس الدورات المنشورة مجانية للاستكشاف. سجّل الدخول لحفظ تسجيلك وتقدمك.", guidedPath: "هل تبحث عن مسار تعلّم بإرشاد؟", returnAcademy: "ارجع إلى الأكاديمية لاستكشاف مسارات التعلم ومعلومات التسجيل.", exploreAcademy: "استكشف الأكاديمية", all: "الكل" },
  en: { checkingAccount: "Checking your account...", accountSecurity: "Account security", changePasswordHelp: "Change your password to help keep your account secure.", signedInAs: "Signed in as", newPassword: "New password", atLeast8: "At least 8 characters", confirmNewPassword: "Confirm new password", enterPasswordAgain: "Enter the new password again", updating: "Updating...", updatePassword: "Update password", studentPortal: "Student portal", clientPortal: "Client portal", home: "Home", passwordMin: "The new password must contain at least 8 characters.", passwordMismatch: "The passwords do not match.", passwordChanged: "Your password has been changed successfully.", passwordUpdateFailed: "Unable to update your password. Please try again.", courseDirectory: "Course Directory", browseFreeCourses: "Browse all free published courses, preview the course media, and start learning directly.", searchCourses: "Search courses, skills or categories...", courseCategories: "Course categories", loadingCourses: "Loading published courses...", noCourses: "No published courses found", tryFilters: "Try another category or search term. Administrators can add courses and publish them from the Academy Management page.", clearFilters: "Clear filters", hours: "hours", free: "Free", viewEnroll: "View course & enroll free", courseDetailsSoon: "Course details will be announced soon.", freeLessons: "Published course lessons are free to explore. Sign in to save your enrollment and progress.", guidedPath: "Looking for a guided learning path?", returnAcademy: "Return to the Academy to explore learning formats and registration information.", exploreAcademy: "Explore Academy", all: "All" },
  fr: { checkingAccount: "Vérification de votre compte...", accountSecurity: "Sécurité du compte", changePasswordHelp: "Modifiez votre mot de passe pour protéger votre compte.", signedInAs: "Connecté en tant que", newPassword: "Nouveau mot de passe", atLeast8: "8 caractères minimum", confirmNewPassword: "Confirmer le nouveau mot de passe", enterPasswordAgain: "Saisissez à nouveau le mot de passe", updating: "Mise à jour...", updatePassword: "Mettre à jour le mot de passe", studentPortal: "Espace étudiant", clientPortal: "Espace client", home: "Accueil", passwordMin: "Le nouveau mot de passe doit contenir au moins 8 caractères.", passwordMismatch: "Les mots de passe ne correspondent pas.", passwordChanged: "Votre mot de passe a été modifié avec succès.", passwordUpdateFailed: "Impossible de mettre à jour le mot de passe. Réessayez.", courseDirectory: "Catalogue des cours", browseFreeCourses: "Parcourez les cours gratuits publiés, prévisualisez leur contenu et commencez à apprendre.", searchCourses: "Rechercher des cours, compétences ou catégories...", courseCategories: "Catégories de cours", loadingCourses: "Chargement des cours publiés...", noCourses: "Aucun cours publié trouvé", tryFilters: "Essayez une autre catégorie ou recherche. Les administrateurs peuvent publier des cours depuis la gestion de l’académie.", clearFilters: "Effacer les filtres", hours: "heures", free: "Gratuit", viewEnroll: "Voir le cours et s’inscrire gratuitement", courseDetailsSoon: "Les détails du cours seront annoncés prochainement.", freeLessons: "Les leçons publiées sont gratuites. Connectez-vous pour enregistrer votre inscription et votre progression.", guidedPath: "Vous cherchez un parcours guidé ?", returnAcademy: "Retournez à l’académie pour découvrir les parcours et les modalités d’inscription.", exploreAcademy: "Explorer l’académie", all: "Tout" },
  de: { checkingAccount: "Konto wird überprüft...", accountSecurity: "Kontosicherheit", changePasswordHelp: "Ändern Sie Ihr Passwort, um Ihr Konto zu schützen.", signedInAs: "Angemeldet als", newPassword: "Neues Passwort", atLeast8: "Mindestens 8 Zeichen", confirmNewPassword: "Neues Passwort bestätigen", enterPasswordAgain: "Neues Passwort erneut eingeben", updating: "Wird aktualisiert...", updatePassword: "Passwort aktualisieren", studentPortal: "Studentenportal", clientPortal: "Kundenportal", home: "Startseite", passwordMin: "Das neue Passwort muss mindestens 8 Zeichen enthalten.", passwordMismatch: "Die Passwörter stimmen nicht überein.", passwordChanged: "Ihr Passwort wurde erfolgreich geändert.", passwordUpdateFailed: "Das Passwort konnte nicht aktualisiert werden. Bitte versuchen Sie es erneut.", courseDirectory: "Kursverzeichnis", browseFreeCourses: "Durchsuchen Sie alle veröffentlichten kostenlosen Kurse, sehen Sie Vorschauen an und lernen Sie direkt los.", searchCourses: "Kurse, Fähigkeiten oder Kategorien suchen...", courseCategories: "Kurskategorien", loadingCourses: "Veröffentlichte Kurse werden geladen...", noCourses: "Keine veröffentlichten Kurse gefunden", tryFilters: "Versuchen Sie eine andere Kategorie oder Suche. Administratoren können Kurse in der Akademieverwaltung veröffentlichen.", clearFilters: "Filter löschen", hours: "Stunden", free: "Kostenlos", viewEnroll: "Kurs ansehen und kostenlos anmelden", courseDetailsSoon: "Kursdetails werden in Kürze bekannt gegeben.", freeLessons: "Veröffentlichte Kurslektionen sind kostenlos. Melden Sie sich an, um Ihre Anmeldung und Fortschritte zu speichern.", guidedPath: "Suchen Sie einen betreuten Lernpfad?", returnAcademy: "Kehren Sie zur Akademie zurück, um Lernformate und Anmeldeinformationen zu entdecken.", exploreAcademy: "Akademie entdecken", all: "Alle" },
  es: { checkingAccount: "Comprobando tu cuenta...", accountSecurity: "Seguridad de la cuenta", changePasswordHelp: "Cambia tu contraseña para mantener tu cuenta segura.", signedInAs: "Sesión iniciada como", newPassword: "Nueva contraseña", atLeast8: "Al menos 8 caracteres", confirmNewPassword: "Confirmar nueva contraseña", enterPasswordAgain: "Introduce de nuevo la contraseña", updating: "Actualizando...", updatePassword: "Actualizar contraseña", studentPortal: "Portal del estudiante", clientPortal: "Portal del cliente", home: "Inicio", passwordMin: "La nueva contraseña debe contener al menos 8 caracteres.", passwordMismatch: "Las contraseñas no coinciden.", passwordChanged: "Tu contraseña se ha cambiado correctamente.", passwordUpdateFailed: "No se pudo actualizar la contraseña. Inténtalo de nuevo.", courseDirectory: "Catálogo de cursos", browseFreeCourses: "Explora todos los cursos gratuitos publicados, previsualiza el contenido y empieza a aprender.", searchCourses: "Buscar cursos, habilidades o categorías...", courseCategories: "Categorías de cursos", loadingCourses: "Cargando cursos publicados...", noCourses: "No se encontraron cursos publicados", tryFilters: "Prueba otra categoría o búsqueda. Los administradores pueden publicar cursos desde la gestión de la academia.", clearFilters: "Borrar filtros", hours: "horas", free: "Gratis", viewEnroll: "Ver curso e inscribirse gratis", courseDetailsSoon: "Los detalles del curso se anunciarán pronto.", freeLessons: "Las lecciones publicadas son gratuitas. Inicia sesión para guardar tu inscripción y progreso.", guidedPath: "¿Buscas una ruta de aprendizaje guiada?", returnAcademy: "Vuelve a la academia para explorar formatos de aprendizaje e información de registro.", exploreAcademy: "Explorar academia", all: "Todos" }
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

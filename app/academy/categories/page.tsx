"use client";

import Link from "next/link";
import { useLanguage } from "@/components/i18n/language-provider";

const categories = [
  { name: "Cybersecurity", nameKey: "adminCourseCategoryCybersecurity", subtitleKey: "academyTrackSecurityDesc", icon: "⌘", color: "from-cyan-400/20 to-blue-600/5" },
  { name: "Software Development", nameKey: "adminCourseCategorySoftware", subtitleKey: "academyTrackSoftwareDesc", icon: "</>", color: "from-blue-400/20 to-indigo-600/5" },
  { name: "Networks & Infrastructure", nameKey: "adminCourseCategoryNetworks", subtitleKey: "academyTrackNetworksDesc", icon: "⌁", color: "from-violet-400/20 to-blue-600/5" },
  { name: "Data Analytics", nameKey: "adminCourseCategoryAnalytics", subtitleKey: "academyTrackAnalyticsDesc", icon: "▥", color: "from-sky-400/20 to-cyan-600/5" },
  { name: "Digital Marketing", nameKey: "adminCourseCategoryMarketing", subtitleKey: "academyTrackMarketingDesc", icon: "↗", color: "from-indigo-400/20 to-purple-600/5" },
];

export default function AcademyCategoriesPage() {
  const { t, dir } = useLanguage();
  return (
    <main dir={dir} className="min-h-screen bg-[#070a10] px-5 py-12 text-white sm:px-8 lg:py-16">
      <div className="mx-auto max-w-7xl">
        <Link href="/academy" className="text-sm text-blue-300 transition hover:text-white">← {t("academyCategoriesBack")}</Link>
        <header className="mt-8 max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-blue-300">VEXORA / {t("academyCategoriesPaths")}</p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl">{t("academyCategoriesChoose")}</h1>
          <p className="mt-5 text-base leading-8 text-slate-400">{t("academyCategoriesIntro")}</p>
        </header>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category, index) => (
            <Link key={category.name} href={`/academy/courses?category=${encodeURIComponent(category.name)}`} className="group rounded-2xl border border-white/10 bg-white/[0.025] p-6 transition hover:-translate-y-1 hover:border-blue-300/35 hover:bg-white/[0.04]">
              <div className={`flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-300/20 bg-gradient-to-br ${category.color} font-mono text-2xl font-bold text-blue-200 transition group-hover:scale-105`} aria-hidden="true">{category.icon}</div>
              <p className="mt-7 text-xs font-semibold tracking-[0.22em] text-slate-500">TRACK 0{index + 1}</p>
              <h2 className="mt-2 text-xl font-bold">{t(category.nameKey)}</h2>
              <p className="mt-3 min-h-12 text-sm leading-6 text-slate-400">{t(category.subtitleKey)}</p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-300 group-hover:text-white">{t("academyCategoriesExplore")} <span aria-hidden="true">↗</span></span>
            </Link>
          ))}
        </div>
        <div className="mt-10 rounded-2xl border border-blue-300/15 bg-blue-400/[0.04] p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
          <div><h2 className="font-semibold">{t("academyCategoriesBrowseAll")}</h2><p className="mt-2 text-sm leading-6 text-slate-400">{t("academyCategoriesBrowseDesc")}</p></div>
          <Link href="/academy/courses" className="mt-4 inline-flex rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold transition hover:bg-blue-400 sm:mt-0">{t("academyCategoriesOpenDirectory")}</Link>
        </div>
      </div>
    </main>
  );
}

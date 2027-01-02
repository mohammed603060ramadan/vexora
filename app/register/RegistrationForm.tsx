"use client";

import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "@/components/i18n/language-provider";

type FormKind = "client" | "student";
type FormState = {
  fullName: string; email: string; phone: string; company: string; service: string;
  budget: string; message: string; country: string; educationLevel: string;
  track: string; experience: string; motivation: string; website: string;
};
const initialForm: FormState = {
  fullName: "", email: "", phone: "", company: "", service: "", budget: "",
  message: "", country: "", educationLevel: "", track: "", experience: "",
  motivation: "", website: "",
};
const fieldClass = "mt-2 w-full rounded-xl border border-white/10 bg-[#080d16] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/10";

export default function RegistrationForm({ kind }: { kind: FormKind }) {
  const { t } = useLanguage();
  const isStudent = kind === "student";
  const [form, setForm] = useState<FormState>(initialForm);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setSuccess(false);
    const endpoint = isStudent ? "/api/student-registration" : "/api/contact";
    const payload = isStudent ? {
      full_name: form.fullName, email: form.email, phone: form.phone,
      country: form.country, education_level: form.educationLevel, track: form.track,
      experience: form.experience, motivation: form.motivation, website: form.website,
    } : {
      name: form.fullName, email: form.email, phone: form.phone, company: form.company,
      service: form.service,
      subject: form.budget ? t("budgetLabel") + ": " + form.budget : "Website client inquiry",
      message: form.message, website: form.website,
    };
    try {
      const response = await fetch(endpoint, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) { setError(result.error || "We could not submit the form. Please try again."); return; }
      setForm(initialForm); setSuccess(true);
    } catch {
      setError("A network error occurred. Please check your connection and try again.");
    } finally { setBusy(false); }
  }
  return (
    <main className="min-h-screen bg-[#060a11] px-4 py-12 text-white sm:px-6">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-blue-300 transition hover:text-white"><span aria-hidden="true">←</span> {t("registrationBackHome")}</Link>
        <header className={"mt-8 rounded-3xl border p-6 sm:p-9 " + (isStudent ? "border-cyan-400/15 bg-gradient-to-br from-[#10283a] via-[#0c1421] to-[#090e17]" : "border-blue-400/15 bg-gradient-to-br from-[#12213a] via-[#0c1421] to-[#090e17]")}>
          <p className={"text-xs font-semibold uppercase tracking-[0.22em] " + (isStudent ? "text-cyan-300" : "text-blue-300")}>{isStudent ? "VEXORA Academy / Registration" : "VEXORA / Business"}</p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">{isStudent ? "Start your learning journey" : "Tell us about your project"}<span className={isStudent ? "text-cyan-300" : "text-blue-400"}>.</span></h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">{isStudent ? "Tell us about yourself and the technology track you want to explore. Your registration will be saved for the Academy team to review." : "Share your contact details and what you want to achieve. Your inquiry will be saved for the VEXORA team to review."}</p>
        </header>
        {success && <div role="status" className="mt-5 rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.07] p-4 text-sm leading-6 text-emerald-200">{isStudent ? t("regReceived") : t("inquiryReceived")}</div>}
        {error && <div role="alert" className="mt-5 rounded-2xl border border-rose-400/25 bg-rose-400/[0.07] p-4 text-sm leading-6 text-rose-200">{error}</div>}
        <form onSubmit={submit} className="mt-6 space-y-5 rounded-3xl border border-white/[0.08] bg-[#0b1019] p-5 sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm text-slate-300">{t("nameLabel")}
              <input className={fieldClass} autoComplete="name" maxLength={100} required value={form.fullName} onChange={(e) => update("fullName", e.target.value)} placeholder={t("registrationFullNamePlaceholder")} />
            </label>
            <label className="block text-sm text-slate-300">{t("emailLabel")}
              <input className={fieldClass} type="email" autoComplete="email" maxLength={254} required value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@example.com" />
            </label>
            <label className="block text-sm text-slate-300">{t("phoneLabel")}
              <input className={fieldClass} type="tel" autoComplete="tel" maxLength={40} value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+20 ..." />
            </label>
            {isStudent ? (
              <label className="block text-sm text-slate-300">{t("countryLabel")}
                <input className={fieldClass} autoComplete="country-name" maxLength={100} value={form.country} onChange={(e) => update("country", e.target.value)} placeholder={t("registrationCountryPlaceholder")} />
              </label>
            ) : (
              <label className="block text-sm text-slate-300">{t("companyLabel")}
                <input className={fieldClass} autoComplete="organization" maxLength={150} value={form.company} onChange={(e) => update("company", e.target.value)} placeholder={t("registrationCompanyOptional")} />
              </label>
            )}
          </div>
          {isStudent ? (
            <>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block text-sm text-slate-300">{t("educationLabel")}
                  <select className={fieldClass} value={form.educationLevel} onChange={(e) => update("educationLevel", e.target.value)}>
                    <option value="">{t("selectOptional")}</option><option value="Secondary school">{t("registrationSecondarySchool")}</option><option>{t("university")}</option><option>{t("graduate")}</option><option>{t("working")}</option><option value="Other">{t("registrationOther")}</option>
                  </select>
                </label>
                <label className="block text-sm text-slate-300">{t("trackLabel")}
                  <select className={fieldClass} required value={form.track} onChange={(e) => update("track", e.target.value)}>
                    <option value="">{t("chooseTrack")}</option><option value="Software Development">{t("serviceSoftwareDevelopment")}</option><option value="Cybersecurity">{t("serviceCybersecurity")}</option><option value="Networks & Infrastructure">{t("serviceNetworks")}</option><option value="Data Analytics">{t("serviceDataAnalytics")}</option><option value="Digital Marketing">{t("serviceDigitalMarketing")}</option><option value="General Technology">{t("registrationGeneralTechnology")}</option>
                  </select>
                </label>
              </div>
              <label className="block text-sm text-slate-300">{t("experienceLabel")}
                <textarea className={fieldClass} rows={3} maxLength={2000} value={form.experience} onChange={(e) => update("experience", e.target.value)} placeholder={t("experienceHint")} />
              </label>
              <label className="block text-sm text-slate-300">{t("motivationLabel")}
                <textarea className={fieldClass} rows={4} maxLength={3000} value={form.motivation} onChange={(e) => update("motivation", e.target.value)} placeholder={t("motivationHint")} />
              </label>
            </>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block text-sm text-slate-300">{t("serviceLabel")}
                  <select className={fieldClass} value={form.service} onChange={(e) => update("service", e.target.value)}>
                    <option value="">{t("chooseService")}</option><option value="Software Development">{t("serviceSoftwareDevelopment")}</option><option value="Cybersecurity">{t("serviceCybersecurity")}</option><option value="Networks & Infrastructure">{t("serviceNetworks")}</option><option value="Data Analytics">{t("serviceDataAnalytics")}</option><option value="Digital Marketing">{t("serviceDigitalMarketing")}</option><option value="Other / Not sure yet">{t("registrationOtherNotSure")}</option>
                  </select>
                </label>
                <label className="block text-sm text-slate-300">{t("budgetLabel")}
                  <select className={fieldClass} value={form.budget} onChange={(e) => update("budget", e.target.value)}>
                    <option value="">{t("discuss")}</option><option value="Under $500">{t("registrationUnder500")}</option><option value="$500–$2,000">{t("registration500to2000")}</option><option value="$2,000–$5,000">{t("registration2000to5000")}</option><option value="$5,000+">{t("registration5000plus")}</option>
                  </select>
                </label>
              </div>
              <label className="block text-sm text-slate-300">{t("projectDetails")}
                <textarea className={fieldClass} rows={6} minLength={10} maxLength={5000} required value={form.message} onChange={(e) => update("message", e.target.value)} placeholder={t("projectHint")} />
              </label>
            </>
          )}
          <div className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
            <label>{t("leaveEmpty")}<input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => update("website", e.target.value)} /></label>
          </div>
          <button type="submit" disabled={busy} className={"inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 " + (isStudent ? "bg-cyan-500 text-slate-950 hover:bg-cyan-300" : "bg-blue-500 text-white hover:bg-blue-400")}>{busy ? t("submitting") : isStudent ? t("submitStudent") : t("sendInquiry")}</button>
          <p className="text-xs leading-5 text-slate-500">{isStudent ? t("studentNotice") : t("clientNotice")}</p>
        </form>
      </div>
    </main>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/components/i18n/language-provider";

type Enrollment = {
  id: string;
  student_id: string;
  course_id: string;
  status: "pending" | "active" | "completed" | "cancelled";
  progress_percent: number;
  enrolled_at: string;
};
type Course = { id: string; title: string; slug: string };
type Profile = { id: string; full_name: string | null };

const statusClass: Record<Enrollment["status"], string> = {
  pending: "border-amber-400/20 bg-amber-400/10 text-amber-200",
  active: "border-emerald-400/20 bg-emerald-400/10 text-emerald-200",
  completed: "border-sky-400/20 bg-sky-400/10 text-sky-200",
  cancelled: "border-rose-400/20 bg-rose-400/10 text-rose-200",
};

export default function AdminCourseEnrollmentsPage() {
  const { t, locale } = useLanguage();
  const [items, setItems] = useState<Enrollment[]>([]);
  const [courses, setCourses] = useState<Record<string, Course>>({});
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/enrollments", {
        method: "GET",
        cache: "no-store",
        credentials: "same-origin",
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(typeof payload.error === "string" ? payload.error : t("enrollmentLoadError"));
      }

      setItems(Array.isArray(payload.enrollments) ? payload.enrollments : []);
      setCourses(payload.courses && typeof payload.courses === "object" ? payload.courses : {});
      setProfiles(payload.profiles && typeof payload.profiles === "object" ? payload.profiles : {});
      setError("");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t("enrollmentLoadError"));
      setItems([]);
      setCourses({});
      setProfiles({});
    } finally {
      setLoading(false);
    }
  }, [t]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError("");
    void load();
  }, [load]);

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return items.filter((item) => {
      const course = courses[item.course_id];
      const profile = profiles[item.student_id];
      const matchesText = !term || [course?.title, course?.slug, profile?.full_name, item.student_id].some((value) => value?.toLowerCase().includes(term));
      return matchesText && (filter === "all" || item.status === filter);
    });
  }, [items, courses, profiles, search, filter]);

  const counts = useMemo(() => ({
    total: items.length,
    active: items.filter((item) => item.status === "active").length,
    completed: items.filter((item) => item.status === "completed").length,
    pending: items.filter((item) => item.status === "pending").length,
  }), [items]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="rounded-3xl border border-cyan-400/15 bg-gradient-to-br from-[#10283a] via-[#0c1421] to-[#090e17] p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">VEXORA / {t("academy")}</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">{t("courseEnrollments")}<span className="text-cyan-300">.</span></h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-400">{t("enrollmentIntro")}</p>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Object.entries({ [t("totalEnrollments")]: counts.total, [t("enrollmentActive")]: counts.active, [t("enrollmentCompleted")]: counts.completed, [t("pendingLegacy")]: counts.pending }).map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-white/10 bg-black/20 p-4"><p className="text-xs text-slate-400">{label}</p><p className="mt-2 text-2xl font-bold text-white">{value}</p></div>
          ))}
        </div>
      </header>
      {error && <div role="alert" className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-4 text-sm text-amber-100">{error}</div>}
      <section className="rounded-2xl border border-white/[0.08] bg-[#0c111b] p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("searchEnrollments")} aria-label={t("searchEnrollments")} className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#080d16] px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50" />
          <select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label={t("filterEnrollmentStatus")} className="rounded-xl border border-white/10 bg-[#080d16] px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50">
            <option value="all">{t("enrollmentAllStatuses")}</option><option value="active">{t("enrollmentActive")}</option><option value="completed">{t("enrollmentCompleted")}</option><option value="pending">{t("enrollmentPending")}</option><option value="cancelled">{t("enrollmentCancelled")}</option>
          </select>
          <button type="button" onClick={refresh} disabled={loading} className="rounded-xl border border-cyan-400/20 px-5 py-3 text-sm font-semibold text-cyan-100 hover:bg-cyan-400/10 disabled:opacity-50">{loading ? t("enrollmentRefreshing") : t("enrollmentRefresh")}</button>
        </div>
        {loading ? <p className="py-14 text-center text-sm text-slate-400">{t("loadingEnrollments")}</p> : filtered.length === 0 ? (
          <div className="py-14 text-center"><p className="font-semibold text-white">{t("noEnrollments")}</p><p className="mt-2 text-sm text-slate-400">{t("newFreeEnrollments")}</p></div>
        ) : (
          <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-3 py-3">{t("enrollmentStudent")}</th><th className="px-3 py-3">{t("enrollmentCourse")}</th><th className="px-3 py-3">{t("enrollmentStatus")}</th><th className="px-3 py-3">{t("progress")}</th><th className="px-3 py-3">{t("enrolled")}</th></tr></thead>
            <tbody>{filtered.map((item) => <tr key={item.id} className="border-t border-white/[0.07]">
              <td className="px-3 py-4"><p className="font-semibold text-white">{profiles[item.student_id]?.full_name || t("enrollmentStudent")}</p><p className="mt-1 text-[10px] text-slate-500">{item.student_id}</p></td>
              <td className="px-3 py-4"><p className="font-medium text-slate-200">{courses[item.course_id]?.title || t("enrollmentCourse")}</p><p className="mt-1 text-xs text-slate-500">{courses[item.course_id]?.slug || item.course_id}</p></td>
              <td className="px-3 py-4"><span className={"rounded-full border px-3 py-1 text-xs font-semibold capitalize " + statusClass[item.status]}>{t(`status_${item.status}`)}</span></td>
              <td className="px-3 py-4"><span className="tabular-nums text-slate-300">{Math.max(0, Math.min(100, Number(item.progress_percent) || 0))}%</span></td>
              <td className="px-3 py-4 text-slate-400">{new Date(item.enrolled_at).toLocaleString("en-GB")}</td>
            </tr>)}</tbody>
          </table></div>
        )}
      </section>
    </div>
  );
}

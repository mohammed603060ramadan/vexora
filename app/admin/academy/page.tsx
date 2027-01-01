/* eslint-disable react-hooks/set-state-in-effect */

"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useLanguage } from "@/components/i18n/language-provider";
import { supabase } from "@/lib/supabase/browser";

type Course = {
  category: string;
  id: string;
  title: string;
  slug: string;
  description: string | null;
  cover_image_url: string | null;
  promo_video_url: string | null;
  difficulty: "beginner" | "intermediate" | "advanced" | null;
  course_type: "online" | "in_person" | "hybrid" | null;
  estimated_hours: number | null;
  status: "draft" | "published" | "archived";
  created_at: string;
  updated_at: string;
};

type CourseForm = {
  category: "Cybersecurity" | "Software Development" | "Networks & Infrastructure" | "Data Analytics" | "Digital Marketing";
  title: string;
  slug: string;
  description: string;
  cover_image_url: string;
  promo_video_url: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  course_type: "online" | "in_person" | "hybrid";
  estimated_hours: string;
  status: "draft" | "published" | "archived";
};

const initialForm: CourseForm = {
  category: "Cybersecurity",
  title: "",
  slug: "",
  description: "",
  cover_image_url: "",
  promo_video_url: "",
  difficulty: "beginner",
  course_type: "online",
  estimated_hours: "",
  status: "draft",
};

const statusStyles: Record<string, string> = {
  draft: "border-amber-400/20 bg-amber-400/10 text-amber-300",
  published: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
  archived: "border-gray-400/20 bg-gray-400/10 text-gray-400",
};

const fieldClass =
  "w-full rounded-xl border border-white/10 bg-[#0b111b] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-blue-400";

function createSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function AcademyPage() {
  const { t, dir, locale } = useLanguage();
  const categoryKeys: Record<string, string> = {
    "Cybersecurity": "adminCourseCategoryCybersecurity",
    "Software Development": "adminCourseCategorySoftware",
    "Networks & Infrastructure": "adminCourseCategoryNetworks",
    "Data Analytics": "adminCourseCategoryAnalytics",
    "Digital Marketing": "adminCourseCategoryMarketing",
  };
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CourseForm>(initialForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadCourses = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      let { data, error: queryError } = await supabase
        .from("courses")
        .select(
          "id, title, slug, description, category, difficulty, course_type, estimated_hours, status, created_at, updated_at, cover_image_url, promo_video_url"
        )
        .order("created_at", { ascending: false });
      if (queryError && /cover_image_url|promo_video_url|column .* does not exist|schema cache/i.test(queryError.message)) {
        const fallback = await supabase.from("courses")
          .select("id, title, slug, description, category, difficulty, course_type, estimated_hours, status, created_at, updated_at")
          .order("created_at", { ascending: false });
        data = (fallback.data ?? []).map((row) => ({ ...row, cover_image_url: null, promo_video_url: null }));
        queryError = fallback.error;
      }

      if (queryError) {
        setError(queryError.message);
        setCourses([]);
      } else {
        setCourses((data ?? []) as Course[]);
      }
    } catch {
      setError(t("adminCourseLoadUnexpected"));
      setCourses([]);
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void loadCourses();
  }, [loadCourses]);

  function updateForm<K extends keyof CourseForm>(
    field: K,
    value: CourseForm[K]
  ) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError("");
    setSuccessMessage("");
  }

  async function handleCreateCourse(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setFormError("");
    setSuccessMessage("");

    const title = form.title.trim();

    if (!title) {
      setFormError(t("adminCourseTitleRequired"));
      return;
    }

    const slug =
      form.slug.trim().length > 0
        ? createSlug(form.slug)
        : createSlug(title) || `course-${Date.now()}`;

    if (!slug) {
      setFormError(
        t("adminCourseSlugInvalid")
      );
      return;
    }

    const coverImageUrl = form.cover_image_url.trim();
    const promoVideoUrl = form.promo_video_url.trim();
    if (coverImageUrl && !/^https?:\/\//i.test(coverImageUrl)) {
      setFormError(t("adminCourseCoverUrlInvalid"));
      return;
    }
    if (promoVideoUrl && !/^https?:\/\//i.test(promoVideoUrl)) {
      setFormError(t("adminCourseVideoUrlInvalid"));
      return;
    }

    const hours =
      form.estimated_hours.trim() === ""
        ? null
        : Number(form.estimated_hours);

    if (
      hours !== null &&
      (!Number.isInteger(hours) || hours < 1)
    ) {
      setFormError(t("adminCourseHoursInvalid"));
      return;
    }

    setSaving(true);

    try {
      const { error: insertError } = await supabase.from("courses").insert({
        category: form.category,
        title,
        slug,
        description: form.description.trim() || null,
        cover_image_url: coverImageUrl || null,
        promo_video_url: promoVideoUrl || null,
        difficulty: form.difficulty,
        course_type: form.course_type,
        estimated_hours: hours,
        status: form.status,
      });

      if (insertError) {
        if (insertError.code === "23505") {
          setFormError(
            t("adminCourseSlugExists")
          );
        } else if (
          insertError.code === "42501" ||
          insertError.message.toLowerCase().includes("row-level security")
        ) {
          setFormError(
            t("adminCoursePermissionDenied")
          );
        } else {
          setFormError(`${t("adminCourseSaveFailed")}: ${insertError.message}`);
        }
        return;
      }

      setForm(initialForm);
      setShowForm(false);
      setSuccessMessage(t("adminCourseCreated"));

      await loadCourses();
    } catch {
      setFormError(t("adminCourseSaveUnexpected"));
    } finally {
      setSaving(false);
    }
  }

  const normalizedSearch = search.trim().toLowerCase();

  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      course.title.toLowerCase().includes(normalizedSearch) ||
      course.slug.toLowerCase().includes(normalizedSearch) ||
      (course.description ?? "").toLowerCase().includes(normalizedSearch);

    const matchesStatus =
      statusFilter === "all" || course.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const publishedCount = courses.filter(
    (course) => course.status === "published"
  ).length;

  const draftCount = courses.filter(
    (course) => course.status === "draft"
  ).length;

  const archivedCount = courses.filter(
    (course) => course.status === "archived"
  ).length;

  return (
    <div dir={dir} className="mx-auto max-w-7xl text-white">
      <header className="flex flex-col gap-5 border-b border-white/[0.08] pb-7 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-blue-400">
            VEXORA / {t("adminCourseAcademy")}
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Academy Management
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-gray-400">
            {t("adminCourseIntro")}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/academy/courses" target="_blank" className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-blue-400/20 px-4 py-3 text-sm font-semibold text-blue-200 transition hover:border-blue-400/40 hover:bg-blue-400/[0.06]">{t("adminCourseViewPublic")} ↗</Link>
          <button
            type="button"
            onClick={() => {
              setShowForm((current) => !current);
              setFormError("");
              setSuccessMessage("");
            }}
            className="inline-flex w-fit items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500"
          >
            <span aria-hidden="true">{showForm ? "×" : "+"}</span>
            {showForm ? t("adminCourseCloseForm") : t("adminCourseAddNew")}
          </button>

          <button
            type="button"
            onClick={() => void loadCourses()}
            disabled={loading}
            className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm transition hover:border-blue-400/40 hover:bg-white/[0.04] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true">↻</span>
            {t("adminCourseRefresh")}
          </button>
        </div>
      </header>

      {successMessage && (
        <div
          role="status"
          className="mt-5 rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4 text-sm text-emerald-300"
        >
          {successMessage}
        </div>
      )}

      {showForm && (
        <section className="mt-7 rounded-2xl border border-blue-400/20 bg-[#0d121d] p-5 sm:p-7">
          <div className="mb-6">
            <p className="text-xs font-semibold tracking-wider text-blue-400">
              {t("adminCourseNewLabel")}
            </p>
            <h2 className="mt-2 text-xl font-bold">{t("adminCourseCreateTitle")}</h2>
            <p className="mt-2 text-sm leading-7 text-gray-400">
              {t("adminCourseCreateIntro")}
            </p>
          </div>

          <form onSubmit={handleCreateCourse} className="space-y-5">
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label
                  htmlFor="course-title"
                  className="mb-2 block text-sm font-medium text-gray-300"
                >
                  {t("adminCourseTitle")} <span className="text-red-400">*</span>
                </label>
                <input
                  id="course-title"
                  required
                  maxLength={200}
                  value={form.title}
                  onChange={(event) =>
                    updateForm("title", event.target.value)
                  }
                  placeholder={t("adminCourseTitlePlaceholder")}
                  className={fieldClass}
                />
              </div>

              <div>
                <label
                  htmlFor="course-slug"
                  className="mb-2 block text-sm font-medium text-gray-300"
                >
                  {t("adminCourseSlug")}
                </label>
                <input
                  id="course-slug"
                  dir="ltr"
                  value={form.slug}
                  onChange={(event) =>
                    updateForm("slug", event.target.value)
                  }
                  placeholder={t("adminCourseSlugPlaceholder")}
                  className={fieldClass}
                />
                <p className="mt-2 text-xs leading-5 text-gray-500">
                  {t("adminCourseSlugHint")}
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="course-description"
                className="mb-2 block text-sm font-medium text-gray-300"
              >
                {t("adminCourseDescription")}
              </label>
              <textarea
                id="course-description"
                rows={4}
                maxLength={10000}
                value={form.description}
                onChange={(event) =>
                  updateForm("description", event.target.value)
                }
                placeholder={t("adminCourseDescriptionPlaceholder")}
                className={`${fieldClass} resize-y`}
              />
            </div>

            <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] p-4 text-sm text-emerald-200">
              <strong>{t("adminCourseFree")}</strong>
              <p className="mt-1 text-xs leading-5 text-emerald-100/70">{t("adminCourseFreeNotice")}</p>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="course-cover-image" className="mb-2 block text-sm font-medium text-gray-300">{t("adminCourseCoverUrl")}</label>
                <input id="course-cover-image" type="url" value={form.cover_image_url} onChange={(event) => updateForm("cover_image_url", event.target.value)} placeholder="https://…" className={fieldClass} />
              </div>
              <div>
                <label htmlFor="course-promo-video" className="mb-2 block text-sm font-medium text-gray-300">{t("adminCoursePreviewVideo")}</label>
                <input id="course-promo-video" type="url" value={form.promo_video_url} onChange={(event) => updateForm("promo_video_url", event.target.value)} placeholder="https://…" className={fieldClass} />
              </div>
            </div>

            <div className="mb-5">
              <label htmlFor="course-category" className="mb-2 block text-sm font-medium text-gray-300">
                {t("adminCourseDepartment")}
              </label>
              <select
                id="course-category"
                required
                value={form.category}
                onChange={(event) => updateForm("category", event.target.value as CourseForm["category"])}
                className={fieldClass}
              >
                <option value="Cybersecurity">{t("adminCourseCategoryCybersecurity")}</option>
                <option value="Software Development">{t("adminCourseCategorySoftware")}</option>
                <option value="Networks & Infrastructure">{t("adminCourseCategoryNetworks")}</option>
                <option value="Data Analytics">{t("adminCourseCategoryAnalytics")}</option>
                <option value="Digital Marketing">{t("adminCourseCategoryMarketing")}</option>
              </select>
              <p className="mt-2 text-xs text-gray-500">{t("adminCoursePublishedTrackHint")}</p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              <div>
                <label
                  htmlFor="course-difficulty"
                  className="mb-2 block text-sm font-medium text-gray-300"
                >
                  {t("adminCourseDifficulty")}
                </label>
                <select
                  id="course-difficulty"
                  value={form.difficulty}
                  onChange={(event) =>
                    updateForm(
                      "difficulty",
                      event.target.value as CourseForm["difficulty"]
                    )
                  }
                  className={fieldClass}
                >
                  <option value="beginner">{t("adminCourseDifficulty_beginner")}</option>
                  <option value="intermediate">{t("adminCourseDifficulty_intermediate")}</option>
                  <option value="advanced">{t("adminCourseDifficulty_advanced")}</option>
                  
                </select>
              </div>

              <div>
                <label
                  htmlFor="course-type"
                  className="mb-2 block text-sm font-medium text-gray-300"
                >
                  {t("adminCourseFormat")}
                </label>
                <select
                  id="course-type"
                  value={form.course_type}
                  onChange={(event) =>
                    updateForm(
                      "course_type",
                      event.target.value as CourseForm["course_type"]
                    )
                  }
                  className={fieldClass}
                >
                  <option value="online">{t("adminCourseFormat_online")}</option>
                  <option value="in_person">{t("adminCourseFormat_in_person")}</option>
                  <option value="hybrid">{t("adminCourseFormat_hybrid")}</option>
                  
                </select>
              </div>

              <div>
                <label
                  htmlFor="course-hours"
                  className="mb-2 block text-sm font-medium text-gray-300"
                >
                  {t("adminCourseEstimatedHours")}
                </label>
                <input
                  id="course-hours"
                  type="number"
                  min={1}
                  step={1}
                  value={form.estimated_hours}
                  onChange={(event) =>
                    updateForm("estimated_hours", event.target.value)
                  }
                  placeholder={t("adminCourseHoursPlaceholder")}
                  className={fieldClass}
                />
              </div>

              <div>
                <label
                  htmlFor="course-status"
                  className="mb-2 block text-sm font-medium text-gray-300"
                >
                  {t("adminCourseStatusLabel")}
                </label>
                <select
                  id="course-status"
                  value={form.status}
                  onChange={(event) =>
                    updateForm(
                      "status",
                      event.target.value as CourseForm["status"]
                    )
                  }
                  className={fieldClass}
                >
                  <option value="draft">{t("adminCourseStatus_draft")}</option>
                  <option value="published">{t("adminCourseStatus_published")}</option>
                  <option value="archived">{t("adminCourseStatus_archived")}</option>
                </select>
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                className="rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm leading-7 text-red-300"
              >
                {formError}
              </div>
            )}

            <div className="flex flex-wrap gap-3 border-t border-white/[0.08] pt-5">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? t("adminCourseSaving") : t("adminCourseSave")}
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => {
                  setForm(initialForm);
                  setFormError("");
                  setShowForm(false);
                }}
                className="rounded-xl border border-white/10 px-6 py-3 text-sm transition hover:bg-white/[0.04] disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "adminCourseTotal", value: courses.length },
          { label: "adminCoursePublished", value: publishedCount },
          { label: "adminCourseDrafts", value: draftCount },
          { label: "adminCourseArchived", value: archivedCount },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-white/[0.08] bg-[#0d121d] p-5"
          >
            <p className="text-sm text-gray-400">{t(item.label)}</p>
            <p className="mt-3 text-3xl font-bold tabular-nums">
              {loading ? "—" : item.value.toLocaleString(locale === "ar" ? "ar-EG" : locale === "fr" ? "fr-FR" : locale === "de" ? "de-DE" : locale === "es" ? "es-ES" : "en-US")}
            </p>
          </div>
        ))}
      </section>

      <section className="mt-8 rounded-2xl border border-white/[0.08] bg-[#0d121d] p-5 sm:p-7">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-xl font-bold">{t("adminCourseRecords")}</h2>
            <p className="mt-2 text-sm text-gray-400">
              {t("adminCourseSearchHint")}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t("adminCourseSearch")}
              aria-label={t("adminCourseSearch")}
              className={fieldClass}
            />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label={t("adminCourseFilterStatus")}
              className={fieldClass}
            >
              <option value="all">{t("adminCourseAllStatuses")}</option>
              <option value="draft">{t("adminCourseStatus_draft")}</option>
              <option value="published">{t("adminCourseStatus_published")}</option>
              <option value="archived">{t("adminCourseStatus_archived")}</option>
            </select>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm leading-7 text-red-300"
          >
            <p className="font-semibold">{t("adminCourseLoadFailed")}</p>
            <p className="mt-1 break-words">{error}</p>
            <p className="mt-2 text-red-200/80">
              {t("adminCourseLoadHelp")}
            </p>
          </div>
        )}

        {loading ? (
          <div className="py-16 text-center text-sm text-gray-400">
            {t("adminCourseLoading")}
          </div>
        ) : error ? (
          <div className="py-8 text-center text-sm text-gray-500">
            {t("adminCourseFixRefresh")}
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="py-16 text-center">
            <div className="text-3xl text-gray-600" aria-hidden="true">
              ▣
            </div>
            <p className="mt-4 font-semibold">
              {courses.length === 0
                ? t("adminCourseNoneCreated")
                : t("adminCourseNoMatch")}
            </p>
            <p className="mt-2 text-sm text-gray-500">
              {courses.length === 0
                ? t("adminCourseFirstHint")
                : t("adminCourseChangeFilters")}
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {filteredCourses.map((course) => (
              <article
                key={course.id}
                className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 transition hover:border-blue-400/20 sm:p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-lg font-semibold">
                        {course.title}
                      </h3>
                      <span className="rounded-full border border-blue-400/20 bg-blue-400/5 px-2.5 py-1 text-xs text-blue-200">
                        {t(categoryKeys[course.category] ?? "adminCourseCategoryOther")}
                      </span>

                      <span
                        className={`rounded-full border px-2.5 py-1 text-xs ${
                          statusStyles[course.status] ??
                          "border-white/10 text-gray-400"
                        }`}
                      >
                        {t(`adminCourseStatus_${course.status}`)}
                      </span>
                    </div>

                    <p className="mt-2 break-all text-xs text-gray-500">
                      /{course.slug}
                    </p>

                    {course.description && (
                      <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-400">
                        {course.description}
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap gap-2">
                      {course.difficulty && (
                        <span className="rounded-lg border border-white/[0.08] px-3 py-1.5 text-xs text-gray-300">
                          {t("adminCourseDifficulty")}: {t(`adminCourseDifficulty_${course.difficulty}`)}
                        </span>
                      )}

                      {course.course_type && (
                        <span className="rounded-lg border border-white/[0.08] px-3 py-1.5 text-xs text-gray-300">
                          {t("adminCourseFormat")}: {t(`adminCourseFormat_${course.course_type}`)}
                        </span>
                      )}

                      {course.estimated_hours !== null && (
                        <span className="rounded-lg border border-white/[0.08] px-3 py-1.5 text-xs text-gray-300">
                          {course.estimated_hours} {t("adminCourseHours")}
                        </span>
                      )}

                    </div>
                  </div>

                  <p className="shrink-0 text-xs text-gray-500">
                    {new Date(course.created_at).toLocaleDateString(locale === "ar" ? "ar-EG" : locale === "fr" ? "fr-FR" : locale === "de" ? "de-DE" : locale === "es" ? "es-ES" : "en-US")}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}

        {!loading && !error && courses.length > 0 && (
          <p className="mt-5 border-t border-white/[0.07] pt-4 text-xs text-gray-500">
            {t("adminCourseShowing")} {filteredCourses.length} {t("adminCourseOf")} {courses.length} {t("adminCourseCourses")}.
          </p>
        )}
      </section>
    </div>
  );
}

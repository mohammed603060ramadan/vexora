
"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/browser";
import { useLanguage } from "@/components/i18n/language-provider";

type StudentProfile = {
  full_name: string | null;
  avatar_url: string | null;
};

type CourseDetails = {
  id: string;
  title: string;
  description: string | null;
  difficulty: string;
  course_type: string;
  estimated_hours: number | null;
};

type StudentEnrollment = {
  id: string;
  course_id: string;
  status: "pending" | "active" | "completed" | "cancelled";
  progress_percent: number;
  enrolled_at: string;
  course: CourseDetails | null;
};

type StudentProject = {
  id: string; title: string; description: string | null; status: string;
  deadline: string | null; progress_percent: number | null;
};

type StudentProjectRequest = {
  id: string; project_id: string; project_title: string; status: string;
  message: string | null; created_at: string; updated_at: string;
};

type StudentTask = {
  id: string; project_id: string; project_title: string; title: string;
  description: string | null; status: string; priority: string;
  due_date: string | null; updated_at: string;
};

type TechArticle = {
  id: number;
  title: string;
  description: string;
  url: string;
  publishedAt: string;
  readingTime: number;
  tags: string[];
};

const resources = [
  {
    category: "Web Development",
    title: "Next.js Documentation",
    description: "Learn routing, rendering, server components and modern web development.", descriptionKey: "studentResourceDesc1",
    url: "https://nextjs.org/docs",
    icon: "⌘",
  },
  {
    category: "Programming",
    title: "MDN Web Docs",
    description: "Practical references for HTML, CSS, JavaScript and browser APIs.", descriptionKey: "studentResourceDesc2",
    url: "https://developer.mozilla.org/",
    icon: "</>",
  },
  {
    category: "Artificial Intelligence",
    title: "Hugging Face",
    description: "Explore AI models, datasets and machine-learning projects.", descriptionKey: "studentResourceDesc3",
    url: "https://huggingface.co/",
    icon: "✳",
  },
  {
    category: "Cybersecurity",
    title: "OWASP",
    description: "Security guides, application risks and practical best practices.", descriptionKey: "studentResourceDesc4",
    url: "https://owasp.org/",
    icon: "◈",
  },
  {
    category: "Cloud & Development",
    title: "GitHub Explore",
    description: "Discover repositories, open-source projects and developer tools.", descriptionKey: "studentResourceDesc5",
    url: "https://github.com/explore",
    icon: "⌘",
  },
  {
    category: "Technology News",
    title: "Google Developers Blog",
    description: "Read official updates about developer tools, platforms and technologies.", descriptionKey: "studentResourceDesc6",
    url: "https://developers.googleblog.com/",
    icon: "↗",
  },
];

const navigation = [
  { label: "Overview", href: "/student", icon: "▦" },
  { label: "Academy", href: "/academy", icon: "▤" },
  { label: "Profile & Security", href: "/account/profile", icon: "◉" },
  { label: "Main Website", href: "/", icon: "⌂" },
];

const eventSources = [
  {
    title: "Google Cloud Events",
    description: "Cloud, AI, data and developer events from Google Cloud.", descriptionKey: "studentEventDesc1",
    url: "https://cloud.google.com/events",
    icon: "☁",
  },
  {
    title: "Microsoft Events",
    description: "Technology sessions, workshops and Microsoft developer events.", descriptionKey: "studentEventDesc2",
    url: "https://events.microsoft.com/",
    icon: "▦",
  },
  {
    title: "AWS Events",
    description: "Explore cloud computing events, webinars and technical sessions.", descriptionKey: "studentEventDesc3",
    url: "https://aws.amazon.com/events/",
    icon: "◇",
  },
  {
    title: "GitHub Events",
    description: "Discover developer community events and GitHub sessions.", descriptionKey: "studentEventDesc4",
    url: "https://github.com/resources/events",
    icon: "⌘",
  },
];

function formatDate(value: string, locale: string, fallback: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return fallback;
  }

  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

function safeProgress(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

export default function StudentDashboard() {
  const { t, locale } = useLanguage();
  const router = useRouter();

  const categoryLabel = (value: string) => {
    const keys: Record<string, string> = {
      All: "settingsAllFilter", "Web Development": "studentCategoryWeb",
      Programming: "studentCategoryProgramming", "Artificial Intelligence": "studentCategoryAI",
      Cybersecurity: "adminCourseCategoryCybersecurity", "Cloud & Development": "studentCategoryCloud",
      "Technology News": "studentCategoryNews",
    };
    return keys[value] ? t(keys[value]) : value;
  };
  const statusLabel = (value: string) => {
    const key = value.toLowerCase().replaceAll("_", " ").replaceAll("-", " ");
    const keys: Record<string, string> = {
      approved: "studentStatusApproved", pending: "studentStatusPending",
      rejected: "studentStatusRejected", active: "studentStatusActive",
      cancelled: "studentStatusCancelled", canceled: "studentStatusCancelled",
      accepted: "studentStatusAccepted", "in progress": "studentStatusInProgress",
      todo: "studentStatusTodo", completed: "studentCompleted",
      review: "studentStatusReview", blocked: "studentStatusBlocked",
    };
    return keys[key] ? t(keys[key]) : value.replaceAll("_", " ");
  };
  const priorityLabel = (value: string) => {
    const key = value.toLowerCase();
    const keys: Record<string, string> = { high: "studentPriorityHigh", urgent: "studentPriorityHigh", critical: "studentPriorityHigh", medium: "studentPriorityMedium", normal: "studentPriorityMedium", low: "studentPriorityLow" };
    return keys[key] ? t(keys[key]) : value;
  };
  const levelLabel = (value: string) => {
    const key = value.toLowerCase();
    const keys: Record<string, string> = {
      beginner: "adminCourseDifficulty_beginner",
      intermediate: "adminCourseDifficulty_intermediate",
      advanced: "adminCourseDifficulty_advanced",
    };
    return keys[key] ? t(keys[key]) : value;
  };
  const modeLabel = (value: string) => {
    const key = value.toLowerCase().replaceAll("_", " ");
    if (key === "in person" || key === "inperson") return t("academyFormatPerson");
    if (key === "hybrid") return t("academyFormatHybrid");
    if (key === "online") return t("academyFormatOnline");
    return value;
  };


  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [enrollments, setEnrollments] = useState<StudentEnrollment[]>([]);
  const [courseRegistrations, setCourseRegistrations] = useState<Array<{
    id: string; full_name: string; email: string; track: string; status: string; created_at: string;
  }>>([]);
  const [registrationError, setRegistrationError] = useState("");
  const [studentProjects, setStudentProjects] = useState<StudentProject[]>([]);
  const [projectRequests, setProjectRequests] = useState<StudentProjectRequest[]>([]);
  const [studentTasks, setStudentTasks] = useState<StudentTask[]>([]);
  const [workspaceError, setWorkspaceError] = useState("");
  const [taskBusyId, setTaskBusyId] = useState("");
  const [coursesError, setCoursesError] = useState("");
  const [coursesLoading, setCoursesLoading] = useState(false);

  const [articles, setArticles] = useState<TechArticle[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError, setNewsError] = useState("");

  const loadStudent = useCallback(async () => {
    setLoading(true);
    setError("");
    setCoursesError("");
    setCoursesLoading(true);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) {
        console.error("Student authentication failed:", authError);
        router.replace("/login?next=/student");
        return;
      }

      if (!user) {
        router.replace("/login?next=/student");
        return;
      }

      const { data: accountProfile, error: accountProfileError } = await supabase
        .from("profiles")
        .select("account_type")
        .eq("id", user.id)
        .maybeSingle();

      if (accountProfileError) throw accountProfileError;
      if (accountProfile?.account_type !== "student") {
        router.replace(accountProfile?.account_type === "client" ? "/client" : "/login");
        return;
      }

      setEmail(user.email ?? "");

      try {
        const registrationResponse = await fetch("/api/student-registration", { cache: "no-store" });
        const registrationPayload = await registrationResponse.json() as {
          registrations?: Array<{ id: string; full_name: string; email: string; track: string; status: string; created_at: string }>;
          error?: string;
        };
        if (!registrationResponse.ok) throw new Error(registrationPayload.error || "Unable to load course registrations.");
        setCourseRegistrations(Array.isArray(registrationPayload.registrations) ? registrationPayload.registrations : []);
        setRegistrationError("");
      } catch (caught) {
        setCourseRegistrations([]);
        setRegistrationError(caught instanceof Error ? caught.message : "Unable to load course registrations.");
      }

      try {
        const workspaceResponse = await fetch("/api/student/workspace", { cache: "no-store" });
        const workspacePayload = await workspaceResponse.json() as {
          projects?: StudentProject[]; requests?: StudentProjectRequest[]; tasks?: StudentTask[]; error?: string;
        };
        if (!workspaceResponse.ok) throw new Error(workspacePayload.error || "Unable to load your project workspace.");
        setStudentProjects(Array.isArray(workspacePayload.projects) ? workspacePayload.projects : []);
        setProjectRequests(Array.isArray(workspacePayload.requests) ? workspacePayload.requests : []);
        setStudentTasks(Array.isArray(workspacePayload.tasks) ? workspacePayload.tasks : []);
        setWorkspaceError("");

      } catch (workspaceLoadError) {
        setWorkspaceError(workspaceLoadError instanceof Error ? workspaceLoadError.message : "Unable to load your project workspace.");
      }

      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("full_name, avatar_url")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) {
        console.error("Student profile loading failed:", profileError);
        setProfile(null);
        setError(
          `Profile error: ${profileError.message} (code: ${profileError.code || "unknown"})`
        );
      } else {
        setProfile(profileData);
      }

      const { data: enrollmentData, error: enrollmentError } =
        await supabase
          .from("enrollments")
          .select("id, course_id, status, progress_percent, enrolled_at")
          .eq("student_id", user.id)
          .order("enrolled_at", { ascending: false });

      if (enrollmentError) {
        console.error(
          "Student enrollments loading failed:",
          enrollmentError
        );

        setEnrollments([]);
        setCoursesError(
          `Enrollment error: ${enrollmentError.message} (code: ${enrollmentError.code || "unknown"})`
        );
        return;
      }

      if (!enrollmentData || enrollmentData.length === 0) {
        setEnrollments([]);
        setCoursesError("");
        return;
      }

      const courseIds = [
        ...new Set(
          enrollmentData
            .map((item) => item.course_id)
            .filter((id): id is string => Boolean(id))
        ),
      ];

      if (courseIds.length === 0) {
        setEnrollments(
          enrollmentData.map((item) => ({
            ...item,
            status: item.status as StudentEnrollment["status"],
            progress_percent: safeProgress(item.progress_percent),
            course: null,
          }))
        );

        setCoursesError("");
        return;
      }

      const { data: courseData, error: courseError } = await supabase
        .from("courses")
        .select(
          "id, title, description, difficulty, course_type, estimated_hours"
        )
        .in("id", courseIds);

      if (courseError) {
        console.error("Course details loading failed:", courseError);

        setEnrollments([]);
        setCoursesError(
          `Course details error: ${courseError.message} (code: ${courseError.code || "unknown"})`
        );
        return;
      }

      const courseMap = new Map(
        (courseData ?? []).map((course) => [course.id, course])
      );

      setEnrollments(
        enrollmentData.map((item) => ({
          ...item,
          status: item.status as StudentEnrollment["status"],
          progress_percent: safeProgress(item.progress_percent),
          course: courseMap.get(item.course_id) ?? null,
        }))
      );

      setCoursesError("");
    } catch (caughtError) {
      console.error("Student dashboard loading failed:", caughtError);

      const message =
        caughtError instanceof Error
          ? caughtError.message
          : "An unexpected error occurred.";

      setError(`Dashboard error: ${message}`);
    } finally {
      setLoading(false);
      setCoursesLoading(false);
    }
  }, [router]);

  const loadTechnologyNews = useCallback(async () => {
    setNewsLoading(true);
    setNewsError("");

    try {
      const response = await fetch("/api/student/technology", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Technology feed request failed.");
      }

      const result: { articles?: TechArticle[] } = await response.json();
      setArticles(result.articles ?? []);
    } catch (caughtError) {
      console.error("Technology feed loading failed:", caughtError);
      setNewsError("Technology updates are temporarily unavailable.");
      setArticles([]);
    } finally {
      setNewsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadStudent();
      void loadTechnologyNews();
    }, 0);

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        router.replace("/login?next=/student");
      }
    });

    return () => {
      window.clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, [loadStudent, loadTechnologyNews, router]);

  async function updateStudentTask(task: StudentTask, status: string) {
    setTaskBusyId(task.id);
    setWorkspaceError("");
    try {
      const response = await fetch("/api/student/workspace", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId: task.id, status }),
      });
      const payload = await response.json() as { task?: { id: string; status: string; updated_at: string }; error?: string };
      if (!response.ok || !payload.task) throw new Error(payload.error || "Could not update this task.");
      setStudentTasks((current) => current.map((item) => item.id === task.id ? { ...item, status: payload.task!.status, updated_at: payload.task!.updated_at } : item));
    } catch (caught) {
      setWorkspaceError(caught instanceof Error ? caught.message : "Could not update this task.");
    } finally {
      setTaskBusyId("");
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    setError("");

    try {
      const { error: signOutError } = await supabase.auth.signOut();

      if (signOutError) {
        setError(t("studentSignoutError"));
        return;
      }

      router.replace("/login");
      router.refresh();
    } catch (caughtError) {
      console.error("Sign out failed:", caughtError);
      setError(t("studentSignoutError"));
    } finally {
      setSigningOut(false);
    }
  }

  const categories = useMemo(
    () => [
      "All",
      ...Array.from(new Set(resources.map((resource) => resource.category))),
    ],
    []
  );

  const filteredResources = useMemo(() => {
    const term = search.trim().toLowerCase();

    return resources.filter((resource) => {
      const matchesCategory =
        category === "All" || resource.category === category;

      const text =
        `${resource.title} ${resource.description} ${categoryLabel(resource.category)}`.toLowerCase();

      return matchesCategory && text.includes(term);
    });
  }, [search, category]);

  const completedCourses = enrollments.filter(
    (item) => item.status === "completed"
  ).length;

  const activeCourses = enrollments.filter(
    (item) => item.status === "active"
  ).length;

  const averageProgress =
    enrollments.length > 0
      ? Math.round(
          enrollments.reduce(
            (total, item) => total + safeProgress(item.progress_percent),
            0
          ) / enrollments.length
        )
      : 0;

  if (loading) {
    return (
      <main dir={locale === "ar" ? "rtl" : "ltr"} className="student-loading">
        <div className="student-spinner" />
        <p>{t("studentLoading")}</p>

        <style jsx>{`
          .student-loading {
            min-height: 100vh;
            display: grid;
            place-content: center;
            justify-items: center;
            gap: 16px;
            background: #080d17;
            color: #dbe7f8;
            font-family: Arial, sans-serif;
          }
          .student-spinner {
            width: 36px;
            height: 36px;
            border: 3px solid #24334b;
            border-top-color: #48a6ff;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
          }
          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }
        `}</style>
      </main>
    );
  }

  return (
    <main dir={locale === "ar" ? "rtl" : "ltr"} className="student-app">
      <aside className="student-sidebar">
        <Link href="/" className="brand">
          <Image src="/vexora-logo.png" alt="VEXORA" width={132} height={48} priority className="brand-logo" />
          <span>
            VEXORA
            <small>{t("studentSpace")}</small>
          </span>
        </Link>

        <p className="nav-heading">{t("studentWorkspace")}</p>

        <nav className="student-nav" aria-label={t("studentAuthenticatedNav")}>
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-link ${item.href === "/student" ? "selected" : ""}`}
              aria-current={item.href === "/student" ? "page" : undefined}
            >
              <span className="nav-icon" aria-hidden="true">
                {item.icon}
              </span>
              <span>{item.label === "Overview" ? t("overview") : item.label === "Academy" ? t("academy") : item.label === "Profile & Security" ? t("profileSecurity") : t("studentMainWebsite")}</span>
              <span className="nav-arrow" aria-hidden="true">
                ↗
              </span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="secure-label">
            <span className="online-dot" />
            {t("studentAuthenticated")}
          </div>

          <button
            type="button"
            className="signout-button"
            onClick={handleSignOut}
            disabled={signingOut}
          >
            <span aria-hidden="true">⇥</span>
            {signingOut ? t("studentSigningOut") : t("studentSignOut")}
          </button>
        </div>
      </aside>

      <section className="student-main">
        <header className="topbar">
          <div>
            <p className="eyebrow">{t("studentPortal")}</p>
            <h1>{t("studentMySpace")}</h1>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="refresh-button"
              onClick={() => {
                void loadStudent();
                void loadTechnologyNews();
              }}
              disabled={loading || newsLoading}
            >
              <span aria-hidden="true">↻</span>
              <span>{t("studentRefresh")}</span>
            </button>
          </div>
        </header>

        {error && (
          <div className="error-banner" role="alert">
            <span>{error}</span>
            <button type="button" onClick={() => void loadStudent()}>
              Try again
            </button>
          </div>
        )}

        <section className="welcome-panel">
          <div className="welcome-content">
            <span className="welcome-tag">{t("studentWelcomeTag")}</span>
            <h2>
              Learn. Build.
              <br />
              
            </h2>
            <p>
              {t("studentWelcomeDesc")}
            </p>
            <Link href="/academy" className="primary-button">
              {t("exploreAcademy")} <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="welcome-graphic" aria-hidden="true">
            <div className="graphic-orbit orbit-one" />
            <div className="graphic-orbit orbit-two" />
            <div className="graphic-core">V.</div>
            <span className="graphic-node node-one">AI</span>
            <span className="graphic-node node-two">DEV</span>
            <span className="graphic-node node-three">SEC</span>
          </div>
        </section>

        <section className="profile-strip">
          <div className="profile-avatar">
            {profile?.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.avatar_url} alt="Student avatar" />
            ) : (
              (profile?.full_name || email || "S").charAt(0).toUpperCase()
            )}
          </div>

          <div className="profile-details">
            <span className="muted-label">{t("studentSignedIn")}</span>
            <strong>{profile?.full_name || t("studentFallback")}</strong>
            <span>{email}</span>
          </div>

          <div className="session-status">
            <span className="online-dot" />
            {t("studentSessionActive")}
          </div>
        </section>

        <section className="stats-grid" aria-label={t("studentLearningStats")}>
          <article className="stat-card">
            <span className="stat-icon blue">▤</span>
            <span className="stat-label">{t("studentRegisteredCourses")}</span>
            <strong>{enrollments.length}</strong>
            <small>{t("studentTotalRegistrations")}</small>
          </article>
          <article className="stat-card">
            <span className="stat-icon cyan">◷</span>
            <span className="stat-label">{t("studentActiveCourses")}</span>
            <strong>{activeCourses}</strong>
            <small>{t("studentInProgress")}</small>
          </article>
          <article className="stat-card">
            <span className="stat-icon purple">✓</span>
            <span className="stat-label">{t("studentCompletedCourses")}</span>
            <strong>{completedCourses}</strong>
            <small>{t("studentSuccessfullyCompleted")}</small>
          </article>
          <article className="stat-card">
            <span className="stat-icon gold">↗</span>
            <span className="stat-label">{t("studentAverageProgress")}</span>
            <strong>{averageProgress}%</strong>
            <small>{t("studentAcrossCourses")}</small>
          </article>
        </section>

        <section className="section-block">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{t("workspace")}</p>
              <h2>{t("myProjects")}</h2>
              <p className="section-description">{t("studentProjectsDesc")}</p>
            </div>
            <span className="resource-count">{studentProjects.length} {t("studentProjectsCount")}</span>
          </div>
          {workspaceError && <div className="error-banner" role="alert"><span>{workspaceError}</span><button type="button" onClick={() => void loadStudent()}>{t("studentTryAgain")}</button></div>}
          {studentProjects.length === 0 ? (
            <div className="empty-state"><span aria-hidden="true">✧</span><strong>{t("studentNoProjects")}</strong><p>{t("studentNoProjectsDesc")}</p><Link href="/contact" className="primary-button">{t("studentContactVexora")} ↗</Link></div>
          ) : (
            <div className="resource-grid">
              {studentProjects.map((project) => (
                <article key={project.id} className="resource-card group relative overflow-hidden">
                  <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-cyan-400/10 blur-2xl transition group-hover:bg-cyan-400/20" />
                  <div className="resource-top"><span className="resource-icon" aria-hidden="true">✦</span><span className={`status-pill ${project.status === "completed" ? "status-active" : "status-pending"}`}>{statusLabel(project.status)}</span></div>
                  <h3>{project.title}</h3><p>{project.description || t("studentProjectDelivered")}</p>
                  <div className="course-meta"><span>{Math.max(0, Math.min(100, Number(project.progress_percent) || 0))}% {t("studentProgressLabel")}</span>{project.deadline && <span>{t("studentDue")} {formatDate(project.deadline, locale, t("studentDateUnavailable"))}</span>}</div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all" style={{ width: `${Math.max(0, Math.min(100, Number(project.progress_percent) || 0))}%` }} /></div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="section-block">
          <div className="section-heading"><div><p className="eyebrow">{t("studentProjectCommunication")}</p><h2>{t("studentProjectRequests")}</h2><p className="section-description">{t("studentTrackRequests")}</p></div><span className="resource-count">{projectRequests.length} {t("studentRequestsCount")}</span></div>
          {projectRequests.length === 0 ? <div className="empty-state"><span aria-hidden="true">⌁</span><strong>{t("studentNoProjectRequests")}</strong><p>{t("studentNoProjectRequestsDesc")}</p><Link href="/projects" className="primary-button">{t("studentExploreProjectsAction")} ↗</Link></div> : (
            <div className="resource-grid">
              {projectRequests.map((request) => <article key={request.id} className="resource-card"><div className="resource-top"><span className="resource-icon" aria-hidden="true">⌁</span><span className={`status-pill ${request.status === "approved" || request.status === "completed" ? "status-active" : request.status === "rejected" ? "status-cancelled" : "status-pending"}`}>{statusLabel(request.status)}</span></div><h3>{request.project_title}</h3><p>{request.message || t("studentProjectSubmitted")}</p><div className="course-meta"><span>{t("studentSubmitted")} {formatDate(request.created_at, locale, t("studentDateUnavailable"))}</span><span>{t("studentUpdated")} {formatDate(request.updated_at, locale, t("studentDateUnavailable"))}</span></div></article>)}
            </div>
          )}
        </section>

        <section className="section-block">
          <div className="section-heading"><div><p className="eyebrow">{t("studentAssignedByVexora")}</p><h2>{t("studentMyTasks")}</h2><p className="section-description">{t("studentTaskDesc")}</p></div><span className="resource-count">{studentTasks.length} {t("studentTasksCount")}</span></div>
          {studentTasks.length === 0 ? <div className="empty-state"><span aria-hidden="true">◈</span><strong>{t("studentNoTasks")}</strong><p>{t("studentNoTasksDesc")}</p></div> : (
            <div className="resource-grid">
              {studentTasks.map((task) => <article key={task.id} className="resource-card"><div className="resource-top"><span className="resource-icon" aria-hidden="true">◈</span><span className={`status-pill ${task.status === "completed" ? "status-active" : task.status === "blocked" ? "status-cancelled" : "status-pending"}`}>{statusLabel(task.status)}</span></div><h3>{task.title}</h3><p>{task.description || task.project_title}</p><div className="course-meta"><span>{task.project_title}</span><span>{priorityLabel(task.priority)} {t("studentPriority")}</span>{task.due_date && <span>{t("studentDue")} {formatDate(task.due_date, locale, t("studentDateUnavailable"))}</span>}</div><label className="mt-4 block text-xs font-semibold uppercase tracking-wider text-slate-500">{t("studentUpdateTaskStatus")}<select value={task.status} disabled={taskBusyId === task.id} onChange={(event) => void updateStudentTask(task, event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#080d16] px-3 py-2.5 text-sm normal-case text-white outline-none focus:border-cyan-300/50 disabled:opacity-50"><option value="todo">{t("studentTodo")}</option><option value="in_progress">{t("studentInProgressStatus")}</option><option value="review">{t("studentReadyReview")}</option><option value="completed">{t("studentCompleted")}</option><option value="blocked">{t("studentBlocked")}</option></select></label></article>)}
            </div>
          )}
        </section>

        <section className="section-block">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{t("studentLearningJourney")}</p>
              <h2>{t("studentMyCourses")}</h2>
              <p className="section-description">
                {t("studentTrackCourses")}
              </p>
            </div>
            <span className="resource-count">{enrollments.length} {t("studentCoursesCount")}</span>
          </div>

          {coursesLoading ? (
            <div className="empty-state">
              <div className="mini-spinner" />
              <p>{t("studentLoadingCourses")}</p>
            </div>
          ) : coursesError ? (
            <div className="error-banner" role="alert">
              <span>{coursesError}</span>
              <button type="button" onClick={() => void loadStudent()}>
                Try again
              </button>
            </div>
          ) : enrollments.length === 0 ? (
            <div className="empty-state">
              <span aria-hidden="true">▤</span>
              <strong>{t("studentNoEnrolledCourses")}</strong>
              <p>{t("studentRegisteredCoursesAppear")}</p>
              <Link href="/academy" className="primary-button">
                Explore the Academy ↗
              </Link>
            </div>
          ) : (
            <div className="resource-grid">
              {enrollments.map((enrollment) => {
                const progress = safeProgress(enrollment.progress_percent);

                return (
                  <article
                    className="resource-card course-card"
                    key={enrollment.id}
                  >
                    <div className="resource-top">
                      <span className="resource-icon" aria-hidden="true">
                        ◈
                      </span>
                      <span
                        className={`status-pill status-${enrollment.status}`}
                      >
                        {statusLabel(enrollment.status)}
                      </span>
                    </div>

                    <h3>
                      {enrollment.course?.title ??
                        "Course details unavailable"}
                    </h3>
                    <p>
                      {enrollment.course?.description ||
                        "Continue your learning journey with VEXORA Academy."}
                    </p>

                    {enrollment.course && (
                      <div className="course-meta">
                        <span>{t("studentCourseLevel")}: {levelLabel(enrollment.course.difficulty)}</span>
                        <span>
                          {t("studentCourseMode")}: {modeLabel(enrollment.course.course_type)}
                        </span>
                        {enrollment.course.estimated_hours !== null && (
                          <span>
                            {enrollment.course.estimated_hours} {t("studentLearningHours")}
                          </span>
                        )}
                      </div>
                    )}

                    <div
                      className="progress-track"
                      role="progressbar"
                      aria-label={`${t("studentCourseProgress")} ${enrollment.course?.title ?? t("studentMyCourses")}`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={progress}
                    >
                      <div
                        className="progress-fill"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <div className="progress-label">
                      <span>{t("studentCourseProgress")}</span>
                      <strong>{progress}%</strong>
                    </div>

                    <span className="course-enrolled-date">
                      {t("studentEnrolled")} {formatDate(enrollment.enrolled_at, locale, t("studentDateUnavailable"))}
                    </span>
                  </article>
                );
              })}
            </div>
          )}
        </section>


        <section className="section-block">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{t("studentOfflineLearning")}</p>
              <h2>{t("studentCourseRegistrations")}</h2>
              <p className="section-description">
                Registration requests made with {email || "your account email"}.
              </p>
            </div>
            <span className="resource-count">{courseRegistrations.length} {t("studentRequestsCount")}</span>
          </div>
          {registrationError ? (
            <div className="error-banner" role="alert">
              <span>{registrationError}</span>
              <button type="button" onClick={() => void loadStudent()}>{t("studentTryAgain")}</button>
            </div>
          ) : courseRegistrations.length === 0 ? (
            <div className="empty-state">
              <span aria-hidden="true">◇</span>
              <strong>{t("studentNoCourseRequests")}</strong>
              <p>{t("studentOfflineApplications")}</p>
              <Link href="/academy" className="primary-button">{t("studentBrowseOffline")} ↗</Link>
            </div>
          ) : (
            <div className="resource-grid">
              {courseRegistrations.map((registration) => (
                <article className="resource-card course-card" key={registration.id}>
                  <div className="resource-top">
                    <span className="resource-icon" aria-hidden="true">◇</span>
                    <span className={`status-pill status-${registration.status === "accepted" ? "active" : registration.status === "rejected" ? "cancelled" : "pending"}`}>
                      {statusLabel(registration.status)}
                    </span>
                  </div>
                  <h3>{registration.track}</h3>
                  <p>{t("studentOfflineReceived")}</p>
                  <div className="course-meta">
                    <span>{registration.email}</span>
                    <span>{t("studentSubmitted")} {formatDate(registration.created_at, locale, t("studentDateUnavailable"))}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="section-block">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{t("studentKeepExploring")}</p>
              <h2>{t("studentLearningShortcuts")}</h2>
              <p className="section-description">
                {t("studentShortcutsDesc")}
              </p>
            </div>
          </div>

          <div className="shortcut-grid">
            <Link href="/academy" className="shortcut-card">
              <span className="shortcut-icon blue">▤</span>
              <strong>{t("studentAcademyPrograms")}</strong>
              <span>{t("studentExploreLearning")}</span>
              <span className="card-action">{t("studentBrowsePrograms")} ↗</span>
            </Link>

            <a
              href="https://developer.mozilla.org/"
              target="_blank"
              rel="noreferrer"
              className="shortcut-card"
            >
              <span className="shortcut-icon purple">&lt;/&gt;</span>
              <strong>{t("studentDeveloperLibrary")}</strong>
              <span>
                {t("studentStudyWeb")}
              </span>
              <span className="card-action">{t("studentOpenLibrary")} ↗</span>
            </a>

            <a
              href="https://github.com/explore"
              target="_blank"
              rel="noreferrer"
              className="shortcut-card"
            >
              <span className="shortcut-icon cyan">⌘</span>
              <strong>{t("studentBuildGithub")}</strong>
              <span>
                {t("studentDiscoverProjects")}
              </span>
              <span className="card-action">{t("studentExploreProjectsAction")} ↗</span>
            </a>
          </div>
        </section>

        <section className="section-block">
          <div className="section-heading resources-heading">
            <div>
              <p className="eyebrow">{t("studentTechnologyRadar")}</p>
              <h2>{t("studentExploreTechWorld")}</h2>
              <p className="section-description">
                {t("studentTechResourcesDesc")}
              </p>
            </div>
            <span className="resource-count">
              {filteredResources.length} {t("studentResourcesCount")}
            </span>
          </div>

          <div className="resource-controls">
            <label className="search-box">
              <span aria-hidden="true">⌕</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t("studentSearchTechnologies")}
                aria-label={t("studentSearchResources")}
              />
            </label>

            <label className="category-select-label">
              <span className="sr-only">{t("studentFilterResources")}</span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {filteredResources.length > 0 ? (
            <div className="resource-grid">
              {filteredResources.map((resource) => (
                <article className="resource-card" key={resource.title}>
                  <div className="resource-top">
                    <span className="resource-icon" aria-hidden="true">
                      {resource.icon}
                    </span>
                    <span className="resource-category">
                      {categoryLabel(resource.category)}
                    </span>
                  </div>
                  <h3>{resource.title}</h3>
                  <p>{t(resource.descriptionKey)}</p>
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noreferrer"
                    className="resource-link"
                  >
                    {t("studentVisitResource")} <span aria-hidden="true">↗</span>
                  </a>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span aria-hidden="true">⌕</span>
              <strong>{t("studentNoResources")}</strong>
              <p>
                {t("studentSearchAgain")}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </section>

        <section className="section-block">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{t("studentLiveFeed")}</p>
              <h2>{t("studentLatestUpdates")}</h2>
              <p className="section-description">
                {t("studentRecentArticles")}
              </p>
            </div>
            <button
              type="button"
              className="text-button"
              onClick={() => void loadTechnologyNews()}
              disabled={newsLoading}
            >
              {newsLoading ? t("studentLoading") : `↻ ${t("studentRefreshNews")}`}
            </button>
          </div>

          {newsLoading ? (
            <div className="empty-state">
              <div className="mini-spinner" />
              <p>{t("studentLoadingUpdates")}</p>
            </div>
          ) : newsError ? (
            <div className="error-banner" role="alert">
              <span>{newsError}</span>
              <button type="button" onClick={() => void loadTechnologyNews()}>
                Try again
              </button>
            </div>
          ) : articles.length === 0 ? (
            <div className="empty-state">
              <strong>{t("studentNoUpdates")}</strong>
              <p>{t("studentRefreshSoon")}</p>
            </div>
          ) : (
            <div className="resource-grid">
              {articles.map((article) => (
                <article className="resource-card news-card" key={article.id}>
                  <div className="resource-top">
                    <span className="resource-icon" aria-hidden="true">
                      ↗
                    </span>
                    <span className="resource-category">
                      {article.tags[0] || t("studentTechnologyFallback")}
                    </span>
                  </div>
                  <h3>{article.title}</h3>
                  <p>
                    {article.description ||
                      "Read the full article for more details."}
                  </p>
                  <div className="news-meta">
                    <span>{formatDate(article.publishedAt, locale, t("studentRecentlyPublished"))}</span>
                    <span>{article.readingTime} {t("studentMinRead")}</span>
                  </div>
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noreferrer"
                    className="resource-link"
                  >
                    {t("studentReadArticle")} <span aria-hidden="true">↗</span>
                  </a>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="section-block">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{t("studentLearnCommunity")}</p>
              <h2>{t("studentTechEvents")}</h2>
              <p className="section-description">
                {t("studentEventsDesc")}
              </p>
            </div>
          </div>

          <div className="shortcut-grid">
            {eventSources.map((event) => (
              <a
                href={event.url}
                target="_blank"
                rel="noreferrer"
                className="shortcut-card"
                key={event.title}
              >
                <span className="shortcut-icon blue" aria-hidden="true">
                  {event.icon}
                </span>
                <strong>{event.title}</strong>
                <span>{t(event.descriptionKey)}</span>
                <span className="card-action">{t("studentExploreEvents")} ↗</span>
              </a>
            ))}
          </div>
        </section>

        <footer className="student-footer">
          <span>© {new Date().getFullYear()} VEXORA Technology</span>
          <Link href="/contact">{t("studentContactTeam")} ↗</Link>
        </footer>
      </section>

      <style jsx>{`
        :global(*) { box-sizing: border-box; }
        .student-app { min-height: 100vh; display: flex; background: #080d17; color: #edf4ff; font-family: Arial, Helvetica, sans-serif; }
        .student-sidebar { width: 250px; flex-shrink: 0; min-height: 100vh; padding: 28px 16px 20px; display: flex; flex-direction: column; border-right: 1px solid #1b2638; background: #0b1220; }
        .brand { display: flex; align-items: center; gap: 12px; color: #f4f8ff; text-decoration: none; font-size: 18px; font-weight: 800; letter-spacing: 2px; padding: 0 8px; }
        .brand-mark { width: 42px; height: 42px; display: grid; place-items: center; border: 1px solid #318fe6; border-radius: 12px; background: linear-gradient(145deg,#173b64,#0c1a2d); color: #69bdff; font-size: 25px; }
        .brand small { display: block; margin-top: 5px; color: #71839d; font-size: 9px; letter-spacing: 2px; }
        .nav-heading { margin: 48px 10px 12px; color: #62738d; font-size: 10px; font-weight: 700; letter-spacing: 1.8px; }
        .student-nav { display: grid; gap: 7px; }
        .nav-link { min-height: 47px; display: flex; align-items: center; gap: 12px; padding: 0 12px; border: 1px solid transparent; border-radius: 10px; color: #9aabc2; text-decoration: none; font-size: 13px; transition: 160ms ease; }
        .nav-link:hover,.nav-link.selected { border-color: #23476d; background: #112640; color: #75bdff; }
        .nav-icon { width: 22px; text-align: center; font-size: 19px; }
        .nav-arrow { margin-left: auto; opacity: .65; }
        .sidebar-bottom { margin-top: auto; display: grid; gap: 18px; padding: 20px 8px 0; }
        .secure-label,.session-status { display: flex; align-items: center; gap: 8px; color: #92a5bd; font-size: 11px; }
        .online-dot { width: 7px; height: 7px; flex-shrink: 0; border-radius: 50%; background: #45d6a2; box-shadow: 0 0 10px #45d68850; }
        .signout-button { display: flex; align-items: center; gap: 10px; min-height: 42px; padding: 0 12px; border: 1px solid #293448; border-radius: 9px; background: transparent; color: #b6c4d8; cursor: pointer; text-align: left; }
        .signout-button:hover { border-color: #a74b5b; color: #ff9ba9; }
        button:disabled { opacity: .6; cursor: wait; }
        .student-main { width: min(100%,1500px); min-width: 0; margin: 0 auto; padding: 34px clamp(18px,4vw,54px) 20px; }
        .topbar,.section-heading { display: flex; align-items: center; justify-content: space-between; gap: 20px; }
        .topbar { margin-bottom: 28px; }
        .topbar-actions { display: flex; gap: 10px; }
        .eyebrow { margin: 0 0 9px; color: #59afff; font-size: 10px; font-weight: 700; letter-spacing: 2px; }
        h1,h2,h3,p { overflow-wrap: anywhere; }
        h1 { margin: 0; font-size: clamp(25px,3vw,34px); letter-spacing: -1px; }
        .refresh-button,.text-button { display: flex; align-items: center; gap: 8px; padding: 10px 13px; border: 1px solid #293950; border-radius: 9px; background: #101b2b; color: #c9d8eb; cursor: pointer; }
        .refresh-button:hover,.text-button:hover { border-color: #398bd4; color: #77c1ff; }
        .welcome-panel { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 24px; min-height: 300px; overflow: hidden; padding: clamp(25px,4vw,44px); border: 1px solid #24466c; border-radius: 20px; background: radial-gradient(ellipse at 80% 50%,#174a783f,transparent 43%),linear-gradient(115deg,#101f33,#0c1524 72%); }
        .welcome-content { position: relative; z-index: 1; max-width: 540px; }
        .welcome-tag { color: #80c6ff; font-size: 10px; font-weight: 700; letter-spacing: 1.8px; }
        .welcome-panel h2 { margin: 18px 0 12px; font-size: clamp(34px,4vw,49px); line-height: 1.08; letter-spacing: -1.8px; }
        .welcome-panel h2 span { color: #66b8ff; }
        .welcome-panel p { max-width: 430px; color: #a6b6cc; font-size: 14px; line-height: 1.8; }
        .primary-button { display: inline-flex; align-items: center; gap: 16px; margin-top: 14px; padding: 13px 17px; border: 1px solid #60b5ff; border-radius: 9px; background: #2184d7; color: white; text-decoration: none; font-size: 13px; font-weight: 700; transition: 160ms ease; }
        .primary-button:hover { background: #3199ed; transform: translateY(-1px); }
        .welcome-graphic { position: relative; width: 235px; height: 235px; flex-shrink: 0; margin-right: 20px; animation: student-graphic-float 7s ease-in-out infinite; } @keyframes student-graphic-float { 0%,100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-8px) rotate(1deg); } } .brand-logo { display: block; width: 132px; height: 48px; object-fit: contain; filter: drop-shadow(0 0 12px #218de533); } .brand { display: flex; align-items: center; gap: 12px; } .graphic-core { animation: student-core-glow 3s ease-in-out infinite alternate; } @keyframes student-core-glow { from { box-shadow: 0 0 28px #218de522; } to { box-shadow: 0 0 52px #218de577, inset 0 0 20px #218de522; } } .graphic-orbit { animation: student-orbit-pulse 5s ease-in-out infinite alternate; } .orbit-two { animation-delay: -2.5s; } @keyframes student-orbit-pulse { from { opacity: .45; } to { opacity: 1; } } .stat-icon { transition: transform 220ms ease, box-shadow 220ms ease; } .stat-card:hover .stat-icon { transform: translateY(-3px) rotate(-5deg); box-shadow: 0 0 22px currentColor; } .resource-icon { transition: transform 220ms ease, box-shadow 220ms ease, border-color 220ms ease; } .resource-card:hover .resource-icon { transform: translateY(-2px) rotate(4deg); box-shadow: 0 0 20px #218de533; border-color: #55baff; } .shortcut-icon { transition: transform 220ms ease, box-shadow 220ms ease; } .shortcut-card:hover .shortcut-icon { transform: translateY(-3px) scale(1.05); box-shadow: 0 0 20px #218de533; }
        .graphic-orbit { position: absolute; inset: 8px; border: 1px solid #3a8dd45c; border-radius: 50%; }
        .orbit-two { inset: 37px -15px; transform: rotate(-32deg); border-color: #53b7ff66; }
        .graphic-core { position: absolute; top: 50%; left: 50%; width: 96px; height: 96px; display: grid; place-items: center; transform: translate(-50%,-50%); border: 1px solid #4eafff; border-radius: 26px; background: linear-gradient(145deg,#173b60,#0c1b2e); box-shadow: 0 0 55px #218de544; color: #8bd0ff; font-size: 38px; font-weight: 800; }
        .graphic-node { position: absolute; display: grid; place-items: center; min-width: 43px; height: 36px; padding: 0 8px; border: 1px solid #315f88; border-radius: 9px; background: #122a42; color: #9bd4ff; font-size: 11px; font-weight: 700; }
        .node-one { top: 0; left: 95px; } .node-two { right: -15px; bottom: 40px; } .node-three { bottom: 20px; left: 5px; }
        .profile-strip { display: flex; align-items: center; gap: 15px; margin-top: 20px; padding: 17px 20px; border: 1px solid #1d2a3d; border-radius: 13px; background: #0d1625; }
        .profile-avatar { width: 46px; height: 46px; display: grid; place-items: center; overflow: hidden; border: 1px solid #2c6ba0; border-radius: 50%; background: #132d48; color: #8dceff; font-size: 20px; font-weight: 700; }
        .profile-avatar img { width: 100%; height: 100%; object-fit: cover; }
        .profile-details { min-width: 0; display: grid; gap: 4px; } .profile-details strong { font-size: 14px; } .profile-details>span:last-child { overflow-wrap: anywhere; color: #91a4bc; font-size: 12px; }
        .muted-label { color: #6f829c; font-size: 9px; font-weight: 700; letter-spacing: 1.4px; } .session-status { margin-left: auto; white-space: nowrap; }
        .stats-grid { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: 13px; margin-top: 18px; }
        .stat-card { display: grid; gap: 9px; padding: 18px; border: 1px solid #202e42; border-radius: 13px; background: #0d1625; }
        .stat-icon { width: 35px; height: 35px; display: grid; place-items: center; border-radius: 10px; font-size: 17px; }
        .blue { background: #173a60; color: #7fc5ff; } .purple { background: #30234e; color: #c0a6ff; } .cyan { background: #143e43; color: #75e0e5; } .gold { background: #40351d; color: #f4ce78; }
        .stat-label { color: #93a6be; font-size: 11px; } .stat-card strong { font-size: 27px; } .stat-card small { color: #71849d; font-size: 10px; }
        .section-block { margin-top: 40px; } .section-heading { align-items: flex-end; margin-bottom: 19px; } .section-heading h2 { margin: 0; font-size: 22px; letter-spacing: -.5px; } .section-description { margin: 8px 0 0; color: #8fa1b8; font-size: 13px; line-height: 1.6; }
        .shortcut-grid,.resource-grid { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 14px; }
        .shortcut-card { min-width: 0; display: flex; flex-direction: column; align-items: flex-start; padding: 20px; border: 1px solid #202e42; border-radius: 14px; background: #0d1625; color: #eef5ff; text-decoration: none; transition: 160ms ease; }
        .shortcut-card:hover,.resource-card:hover { transform: translateY(-3px); border-color: #356b9d; background: #101d30; }
        .shortcut-icon { width: 42px; height: 42px; display: grid; place-items: center; margin-bottom: 17px; border-radius: 11px; font-size: 19px; font-weight: 700; }
        .shortcut-card strong { font-size: 14px; } .shortcut-card>span:not(.shortcut-icon) { margin-top: 9px; color: #96a8bf; font-size: 12px; line-height: 1.7; } .shortcut-card .card-action { margin-top: 18px!important; color: #71bcff!important; font-weight: 700; }
        .resources-heading { align-items: center; } .resource-count { flex-shrink: 0; padding: 8px 10px; border: 1px solid #243951; border-radius: 8px; color: #9eb5ce; font-size: 11px; }
        .resource-controls { display: flex; gap: 12px; margin-bottom: 17px; } .search-box { min-width: 0; flex: 1; display: flex; align-items: center; gap: 10px; padding: 0 13px; border: 1px solid #27374c; border-radius: 9px; background: #0d1625; color: #83a0bf; }
        .search-box input { width: 100%; min-width: 0; padding: 12px 0; border: 0; outline: 0; background: transparent; color: #f0f6ff; font: inherit; font-size: 12px; } .search-box:focus-within { border-color: #398bd4; }
        .category-select-label select { max-width: 220px; min-height: 43px; padding: 0 32px 0 12px; border: 1px solid #27374c; border-radius: 9px; background: #0d1625; color: #d8e5f5; font-size: 12px; }
        .resource-card { min-width: 0; display: flex; flex-direction: column; padding: 19px; border: 1px solid #202e42; border-radius: 13px; background: #0d1625; transition: 160ms ease; }
        .resource-top { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; } .resource-icon { width: 37px; height: 37px; display: grid; place-items: center; border: 1px solid #2b4c6c; border-radius: 10px; background: #122840; color: #82c8ff; font-size: 13px; font-weight: 700; }
        .resource-category { color: #82bdf1; font-size: 10px; font-weight: 700; } .resource-card h3 { margin: 19px 0 8px; font-size: 15px; } .resource-card p { flex: 1; margin: 0 0 17px; color: #96a8bf; font-size: 12px; line-height: 1.8; }
        .resource-link { display: inline-flex; align-items: center; justify-content: space-between; gap: 10px; padding-top: 13px; border-top: 1px solid #202e42; color: #78c0ff; text-decoration: none; font-size: 12px; font-weight: 700; } .resource-link:hover { color: #b5e0ff; }
        .empty-state { display: grid; justify-items: center; gap: 10px; padding: 38px 15px; border: 1px dashed #2a3c52; border-radius: 12px; color: #9aadc4; text-align: center; } .empty-state>span { font-size: 27px; } .empty-state strong { color: #e4eefc; } .empty-state p { margin: 0; font-size: 12px; }
        .empty-state button,.error-banner button { padding: 9px 12px; border: 1px solid #365c7e; border-radius: 8px; background: #13283e; color: #9bd1ff; cursor: pointer; }
        .error-banner { display: flex; align-items: center; justify-content: space-between; gap: 14px; margin-bottom: 18px; padding: 13px 15px; border: 1px solid #733a48; border-radius: 10px; background: #28151d; color: #ffc0c8; font-size: 13px; }
        .status-pill { padding: 6px 8px; border-radius: 7px; font-size: 9px; font-weight: 800; text-transform: uppercase; } .status-active { background: #123b32; color: #74e4bd; } .status-completed { background: #183957; color: #8dccff; } .status-pending { background: #40351d; color: #f4ce78; } .status-cancelled { background: #40232b; color: #ffa4b0; }
        .course-card { min-height: 290px; } .course-meta { display: grid; gap: 7px; margin: 0 0 17px; color: #96a8bf; font-size: 11px; text-transform: capitalize; }
        .progress-track { height: 7px; overflow: hidden; margin-top: auto; border-radius: 20px; background: #223149; } .progress-fill { height: 100%; border-radius: inherit; background: linear-gradient(90deg,#2184d7,#69c2ff); transition: width 250ms ease; }
        .progress-label { display: flex; justify-content: space-between; gap: 12px; margin-top: 9px; color: #9aadc4; font-size: 11px; } .progress-label strong { color: #80c6ff; } .course-enrolled-date { margin-top: 13px; color: #72849c; font-size: 10px; }
        .news-meta { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; margin: 0 0 15px; color: #71849d; font-size: 10px; } .text-button { white-space: nowrap; } .mini-spinner { width: 22px; height: 22px; border: 2px solid #24334b; border-top-color: #48a6ff; border-radius: 50%; animation: spin .8s linear infinite; } @keyframes spin { to { transform: rotate(360deg); } }
        .student-footer { display: flex; align-items: center; justify-content: space-between; gap: 14px; margin-top: 48px; padding: 20px 0; border-top: 1px solid #1b293b; color: #72849c; font-size: 11px; } .student-footer a { color: #8ecbff; text-decoration: none; } .student-footer a:hover { text-decoration: underline; }
        .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
        @media(max-width:1050px) { .student-sidebar { width: 210px; } .welcome-graphic { width: 180px; height: 180px; margin-right: 0; } .graphic-core { width: 76px; height: 76px; } .shortcut-grid,.resource-grid { grid-template-columns: repeat(2,minmax(0,1fr)); } .stats-grid { grid-template-columns: repeat(2,minmax(0,1fr)); } }
        @media(prefers-reduced-motion: reduce) { .welcome-graphic, .graphic-core, .graphic-orbit, .stat-icon, .resource-icon, .shortcut-icon { animation: none !important; transition: none !important; } } @media(max-width:720px) { .student-app { display: block; } .student-sidebar { width: 100%; min-height: auto; padding: 14px; border-right: 0; border-bottom: 1px solid #1b2638; } .brand { padding: 0 3px 12px; } .nav-heading,.sidebar-bottom { display: none; } .student-nav { display: flex; gap: 7px; overflow-x: auto; padding-bottom: 3px; } .nav-link { flex-shrink: 0; min-height: 39px; gap: 7px; padding: 0 10px; font-size: 11px; } .nav-icon { width: auto; font-size: 15px; } .nav-arrow { display: none; } .student-main { padding: 23px 15px 12px; } .topbar { align-items: flex-start; } .refresh-button { padding: 10px; } .refresh-button>span:last-child { display: none; } .welcome-panel { min-height: auto; padding: 26px 22px; } .welcome-graphic { display: none; } .profile-strip { padding: 13px; } .session-status { display: none; } .shortcut-grid,.resource-grid { grid-template-columns: 1fr; } .resource-controls { flex-direction: column; } .category-select-label select { width: 100%; max-width: none; } .section-heading { align-items: flex-start; } .resource-count { font-size: 10px; } .student-footer { align-items: flex-start; flex-direction: column; } .stats-grid { grid-template-columns: repeat(2,minmax(0,1fr)); } }
      `}</style>
    </main>
  );
}

import Link from "next/link";
import { TranslatedText } from "@/components/i18n/translated-text";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Reports | VEXORA Admin",
  description: "Live operational reports for VEXORA.",
};

type ReportItem = {
  label: string;
  table: string;
  href: string;
  description: string;
  count: number | null;
  error: string | null;
};

function formatCount(value: number | null) {
  if (value === null) return "—";
  return new Intl.NumberFormat("en-US").format(value);
}

export default async function AdminReportsPage() {
  await connection();

  const supabase = await createClient();
  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  if (authError || !authData.user) {
    redirect("/login?next=/admin/reports");
  }

  if (authData.user.app_metadata?.role !== "admin") {
    redirect("/client");
  }

  const definitions = [
    {
      label: "reportClients",
      table: "clients",
      href: "/admin/clients",
      description: "reportRegisteredClients",
    },
    {
      label: "reportProjects",
      table: "projects",
      href: "/admin/projects",
      description: "reportRecordedProjects",
    },
    {
      label: "reportTasks",
      table: "tasks",
      href: "/admin/tasks",
      description: "reportRecordedTasks",
    },
    {
      label: "reportServices",
      table: "services",
      href: "/admin/services",
      description: "reportAvailableServices",
    },
  ] as const;

  const results = await Promise.all(
    definitions.map(async (item): Promise<ReportItem> => {
      const { count, error } = await supabase
        .from(item.table as never)
        .select("id", { count: "exact", head: true });

      return {
        label: item.label,
        table: item.table,
        href: item.href,
        description: item.description,
        count: error ? null : (count ?? 0),
        error: error?.message ?? null,
      };
    }),
  );

  const failedCount = results.filter((item) => item.error).length;
  const availableCount = results.length - failedCount;

  return (
    <main className="min-h-screen bg-[#080b10] px-4 py-8 text-white sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/admin"
              className="text-sm text-slate-400 transition hover:text-[#45a5ff]"
            >
              ← <TranslatedText k="reportBackAdmin" />
            </Link>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.3em] text-[#45a5ff]">
              VEXORA / <TranslatedText k="reportAnalytics" />
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Operational Reports
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
              <TranslatedText k="reportIntro" />
            </p>
          </div>

        </header>

        {failedCount > 0 && (
          <section
            role="alert"
            className="rounded-2xl border border-amber-400/30 bg-amber-400/5 p-5"
          >
            <h2 className="font-semibold text-amber-300">
              <TranslatedText k="reportSomeQueriesFailed" />
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              {failedCount} <TranslatedText k="reportOf" /> {results.length} <TranslatedText k="reportQueriesFailedHelp" />
            </p>
          </section>
        )}

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-sm text-slate-400"><TranslatedText k="reportSources" /></p>
            <p className="mt-3 text-3xl font-semibold">
              {results.length}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              <TranslatedText k="reportConfiguredTables" />
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-sm text-slate-400"><TranslatedText k="reportAvailableSources" /></p>
            <p className="mt-3 text-3xl font-semibold text-emerald-300">
              {availableCount}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              <TranslatedText k="reportQueriesSuccess" />
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-sm text-slate-400"><TranslatedText k="reportUnavailableSources" /></p>
            <p className="mt-3 text-3xl font-semibold text-amber-300">
              {failedCount}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              <TranslatedText k="reportRequiresInvestigation" />
            </p>
          </div>

          <div className="rounded-2xl border border-[#45a5ff]/20 bg-[#1687ff]/[0.06] p-5">
            <p className="text-sm text-slate-400"><TranslatedText k="reportDataAccess" /></p>
            <p className="mt-3 text-xl font-semibold text-[#8bc7ff]">
              Authenticated
            </p>
            <p className="mt-2 text-xs text-slate-500">
              <TranslatedText k="reportCurrentSession" />
            </p>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
          <div className="border-b border-white/10 px-5 py-5 sm:px-6">
            <h2 className="text-lg font-semibold"><TranslatedText k="reportDatabaseOverview" /></h2>
            <p className="mt-1 text-sm text-slate-400">
              <TranslatedText k="reportExactCounts" />
            </p>
          </div>

          <div className="divide-y divide-white/[0.07]">
            {results.map((item) => (
              <div
                key={item.table}
                className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="min-w-0">
                  <h3 className="font-medium"><TranslatedText k={item.label} /></h3>
                  <p className="mt-1 text-sm text-slate-400">
                    <TranslatedText k={item.description} />
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    <TranslatedText k="reportTable" />: {item.table}
                  </p>
                  {item.error && (
                    <p className="mt-2 break-words text-xs text-amber-300">
                      <TranslatedText k="reportQueryError" />: {item.error}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-5 sm:justify-end">
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-slate-500"><TranslatedText k="reportRecords" /></p>
                    <p className="mt-1 text-xl font-semibold tabular-nums">
                      {formatCount(item.count)}
                    </p>
                  </div>

                  <Link
                    href={item.href}
                    className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-300 transition hover:border-[#45a5ff]/40 hover:text-[#8bc7ff]"
                  >
                    Open
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        <footer className="text-xs leading-6 text-slate-500">
          VEXORA Admin · <TranslatedText k="reportFooter" />
        </footer>
      </div>
    </main>
  );
}

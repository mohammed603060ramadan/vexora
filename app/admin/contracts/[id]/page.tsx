import Link from "next/link";
import type { ReactNode } from "react";
import { TranslatedText } from "@/components/i18n/translated-text";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type Contract = {
  id: string;
  contract_number: string | null;
  title: string | null;
  name: string | null;
  status: string | null;
  currency: string | null;
  total_amount: number | string | null;
  amount: number | string | null;
  start_date: string | null;
  end_date: string | null;
  created_at: string | null;
  client_id: string | null;
  project_id: string | null;
};

type PageProps = {
  params: Promise<{ id: string }>;
};

function formatDate(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatAmount(value: number | string | null, currency: string | null) {
  if (value === null || value === "") return "—";

  const amount = Number(value);
  if (!Number.isFinite(amount)) return String(value);

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency || "EGP",
    maximumFractionDigits: 2,
  }).format(amount);
}

function Detail({
  label,
  value,
}: {
  label: ReactNode;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
      <p className="text-xs uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-2 break-words text-sm font-medium text-slate-100">
        {value || "—"}
      </p>
    </div>
  );
}

export default async function ContractDetailsPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("contracts" as never)
    .select("*")
    .eq("id" as never, id)
    .maybeSingle();

  if (error) {
    return (
      <main className="min-h-screen bg-[#080b10] px-5 py-10 text-white sm:px-8">
        <div className="mx-auto max-w-5xl rounded-2xl border border-red-400/20 bg-red-400/5 p-6">
          <h1 className="text-xl font-semibold"><TranslatedText k="contractLoadErrorTitle" /></h1>
          <p className="mt-2 text-sm text-slate-400">
            <TranslatedText k="contractLoadErrorDesc" />
          </p>
          <Link
            href="/admin/contracts"
            className="mt-5 inline-flex rounded-xl border border-white/10 px-4 py-2 text-sm hover:bg-white/5"
          >
            <TranslatedText k="contractBack" />
          </Link>
        </div>
      </main>
    );
  }

  if (!data) notFound();

  const contract = data as unknown as Contract;
  const title = contract.title || contract.name || null;
  const status = (contract.status || "unknown").toLowerCase().replaceAll("_", " ");
  const statusKey: Record<string, string> = { draft: "contractStatusDraft", pending: "contractStatusPending", active: "contractStatusActive", signed: "contractStatusSigned", completed: "contractStatusCompleted", cancelled: "contractStatusCancelled", canceled: "contractStatusCancelled", expired: "contractStatusExpired", terminated: "contractStatusTerminated" };

  return (
    <main className="min-h-screen bg-[#080b10] px-5 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/admin/contracts"
          className="text-sm text-blue-400 transition hover:text-blue-300"
        >
          ← <TranslatedText k="contractBack" />
        </Link>

        <header className="mt-6 flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-start">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
              <TranslatedText k="contractDetails" />
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              {title || <TranslatedText k="contractUntitled" />}
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              <TranslatedText k="contractNumber" />: {contract.contract_number || contract.id}
            </p>
          </div>

          <span className="w-fit rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1.5 text-xs font-medium capitalize text-blue-300">
            {statusKey[status] ? <TranslatedText k={statusKey[status]} /> : <TranslatedText k="contractStatusUnknown" />}
          </span>
        </header>

        <section className="mt-8">
          <h2 className="text-lg font-semibold"><TranslatedText k="contractFinancialInfo" /></h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Detail
              label={<TranslatedText k="contractValue" />}
              value={formatAmount(
                contract.total_amount ?? contract.amount,
                contract.currency
              )}
            />
            <Detail label={<TranslatedText k="contractCurrency" />} value={contract.currency || "EGP"} />
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-lg font-semibold"><TranslatedText k="contractTimeline" /></h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Detail label={<TranslatedText k="contractStartDate" />} value={formatDate(contract.start_date)} />
            <Detail label={<TranslatedText k="contractEndDate" />} value={formatDate(contract.end_date)} />
            <Detail
              label={<TranslatedText k="contractCreatedAt" />}
              value={formatDate(contract.created_at)}
            />
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-lg font-semibold"><TranslatedText k="contractRelatedRecords" /></h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Detail label={<TranslatedText k="contractClientId" />} value={contract.client_id || "—"} />
            <Detail label={<TranslatedText k="contractProjectId" />} value={contract.project_id || "—"} />
          </div>
        </section>

        <div className="mt-8 rounded-xl border border-white/10 bg-white/[0.02] p-4 text-sm text-slate-400">
          <TranslatedText k="contractReadOnlyNotice" />
        </div>
      </div>
    </main>
  );
}

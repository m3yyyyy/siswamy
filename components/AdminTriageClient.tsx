"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Lock,
  LogOut,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";

type ReportStatus = "OPEN" | "RESOLVED" | "DISMISSED";
type ReportFilter = ReportStatus | "ALL";
type BenefitStatus = "ACTIVE" | "UPCOMING" | "EXPIRED" | "PAUSED";

interface TriageReport {
  id: string;
  benefit_id: string;
  report_type: string;
  details: string | null;
  reporter_email: string | null;
  status: ReportStatus;
  admin_note: string | null;
  created_at: string;
  resolved_at: string | null;
  benefit: {
    slug: string;
    title_en: string;
    status: string;
    official_url: string;
    last_verified_at: string;
  } | null;
}

interface WatchlistBenefit {
  id: string;
  slug: string;
  provider_name: string;
  title_en: string;
  status: BenefitStatus;
  official_url: string;
  last_verified_at: string;
  last_link_status: number | null;
  last_link_checked_at: string | null;
}

interface TriageResponse {
  source: string;
  filter: ReportFilter;
  stale_days_threshold: number;
  watchlist_showing_fallback: boolean;
  stats: {
    open_reports: number;
    total_benefits: number;
    flagged_watchlist: number;
    stale_count: number;
    inactive_count: number;
    broken_link_count: number;
  };
  reports: TriageReport[];
  watchlist: WatchlistBenefit[];
}

interface Props {
  initialAuthenticated: boolean;
  authConfigured: boolean;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toISOString().slice(0, 10);
}

export default function AdminTriageClient({
  initialAuthenticated,
  authConfigured,
}: Props) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [filter, setFilter] = useState<ReportFilter>("OPEN");
  const [data, setData] = useState<TriageResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [statusDrafts, setStatusDrafts] = useState<Record<string, BenefitStatus>>({});

  const loadTriage = useCallback(async (targetFilter: ReportFilter) => {
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/triage?status=${targetFilter}`, {
        cache: "no-store",
      });
      if (res.status === 401) {
        setAuthenticated(false);
        setData(null);
        return;
      }
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ kind: "err", text: json.error ?? "Failed to load triage data." });
        return;
      }
      const typed = json as TriageResponse;
      setData(typed);
      setNotes((prev) => {
        const next = { ...prev };
        for (const r of typed.reports) {
          if (!(r.id in next)) next[r.id] = r.admin_note ?? "";
        }
        return next;
      });
      setStatusDrafts((prev) => {
        const next = { ...prev };
        for (const b of typed.watchlist) {
          if (!(b.id in next)) next[b.id] = b.status;
        }
        return next;
      });
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof Error ? err.message : "Network error loading triage data.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
void loadTriage(filter);
    }
  }, [authenticated, filter, loadTriage]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setLoginError(json.error ?? "Invalid password.");
        return;
      }
      setPassword("");
      setAuthenticated(true);
    } catch {
      setLoginError("Network error while signing in.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setData(null);
    setFeedback(null);
  }

  async function updateReport(
    reportId: string,
    status: ReportStatus,
    markBenefitVerified = false
  ) {
    setActionId(reportId);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/triage", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_report",
          report_id: reportId,
          status,
          admin_note: notes[reportId] ?? "",
          mark_benefit_verified: markBenefitVerified,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ kind: "err", text: json.error ?? "Failed updating report." });
        return;
      }
      setFeedback({
        kind: "ok",
        text: markBenefitVerified
          ? "Report resolved and benefit marked verified today."
          : `Report marked ${status}.`,
      });
      await loadTriage(filter);
    } finally {
      setActionId(null);
    }
  }

  async function verifyBenefit(benefitId: string) {
    setActionId(benefitId);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/triage", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify_benefit",
          benefit_id: benefitId,
          status: statusDrafts[benefitId],
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ kind: "err", text: json.error ?? "Failed verifying benefit." });
        return;
      }
      setFeedback({
        kind: "ok",
        text: `Updated ${json.benefit.slug} (${json.benefit.status}) and verified today.`,
      });
      await loadTriage(filter);
    } finally {
      setActionId(null);
    }
  }

  if (!authenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">SiswaMY Admin Triage</h1>
              <p className="text-sm text-slate-500">Protected moderation queue</p>
            </div>
          </div>

          {!authConfigured && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              <code>ADMIN_PASSWORD</code> or <code>ADMIN_SESSION_SECRET</code> (32+ chars)
              is missing on the server. Add both to <code>.env.local</code> / Vercel.
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Admin Password
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoFocus
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                placeholder="Enter ADMIN_PASSWORD"
              />
            </div>

            {loginError && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn || !authConfigured}
              className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loggingIn ? "Signing in..." : "Sign in to Triage"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link href="/" className="text-sm text-slate-500 hover:text-emerald-700">
              Back to SiswaMY Benefits Hub
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 pb-16">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">SiswaMY Admin Triage</h1>
              <p className="text-xs text-slate-500">
                Community reports & staleness watchlist ·{" "}
                <span className="font-medium text-emerald-700">
                  {data?.source ?? "connecting"}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadTriage(filter)}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <Link
              href="/"
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              View Site
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-100"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-6 px-4 pt-6">
        {feedback && (
          <div
            className={`rounded-xl border px-4 py-3 text-sm ${
              feedback.kind === "ok"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-800"
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Stats */}
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Open Reports
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {data?.stats.open_reports ?? "—"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Watchlist Flagged
            </p>
            <p className="mt-1 text-2xl font-bold text-amber-600">
              {data?.stats.flagged_watchlist ?? "—"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Broken Links / Inactive
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {data
                ? `${data.stats.broken_link_count} / ${data.stats.inactive_count}`
                : "—"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Catalog Size
            </p>
            <p className="mt-1 text-2xl font-bold text-emerald-700">
              {data?.stats.total_benefits ?? "—"}
            </p>
          </div>
        </section>

        {/* Community Reports Queue */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900">
              Community Reports Queue
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {(["OPEN", "RESOLVED", "DISMISSED", "ALL"] as ReportFilter[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    filter === tab
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {!loading && data?.reports.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
              No {filter === "ALL" ? "" : filter.toLowerCase()} reports in queue.
            </div>
          ) : (
            <div className="space-y-4">
              {data?.reports.map((report) => (
                <article
                  key={report.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                          {report.report_type.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())}
                        </span>
                        <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                          {report.status}
                        </span>
                        <span className="text-xs text-slate-500">
                          {formatDate(report.created_at)}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-bold text-slate-900">
                        {report.benefit ? (
                          <Link
                            href={`/benefits/${report.benefit.slug}`}
                            target="_blank"
                            className="hover:text-emerald-700 hover:underline"
                          >
                            {report.benefit.title_en}
                          </Link>
                        ) : (
                          report.benefit_id
                        )}
                      </h3>
                      {report.details && (
                        <p className="mt-1 text-sm text-slate-700">{report.details}</p>
                      )}
                      {report.reporter_email && (
                        <p className="mt-1 text-xs text-slate-500">
                          Reporter: {report.reporter_email}
                        </p>
                      )}
                    </div>

                    {report.benefit?.official_url && (
                      <a
                        href={report.benefit.official_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Portal <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>

                  <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      value={notes[report.id] ?? ""}
                      onChange={(e) =>
                        setNotes((prev) => ({ ...prev, [report.id]: e.target.value }))
                      }
                      placeholder="Optional admin note..."
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {report.status !== "RESOLVED" && (
                        <>
                          <button
                            type="button"
                            disabled={actionId === report.id}
                            onClick={() => void updateReport(report.id, "RESOLVED", true)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Resolve & Verify
                          </button>
                          <button
                            type="button"
                            disabled={actionId === report.id}
                            onClick={() => void updateReport(report.id, "RESOLVED", false)}
                            className="rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                          >
                            Resolve
                          </button>
                        </>
                      )}
                      {report.status !== "DISMISSED" && (
                        <button
                          type="button"
                          disabled={actionId === report.id}
                          onClick={() => void updateReport(report.id, "DISMISSED")}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Dismiss
                        </button>
                      )}
                      {report.status !== "OPEN" && (
                        <button
                          type="button"
                          disabled={actionId === report.id}
                          onClick={() => void updateReport(report.id, "OPEN")}
                          className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                        >
                          Reopen
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Staleness Watchlist */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Clock className="h-4 w-4 text-amber-600" />
                Staleness Watchlist
              </h2>
              <p className="text-xs text-slate-500">
                {data?.watchlist_showing_fallback
                  ? `No benefits exceed ${data.stale_days_threshold} days or have broken links — showing 10 oldest verified records.`
                  : `Showing benefits older than ${data?.stale_days_threshold ?? 60} days, inactive (EXPIRED/PAUSED), or returning HTTP errors.`}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="py-2 pr-3">Benefit</th>
                  <th className="px-3 py-2">Last Verified</th>
                  <th className="px-3 py-2">Link Check</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="py-2 pl-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data?.watchlist.map((item) => {
                  const linkBad =
                    item.last_link_status !== null &&
                    (item.last_link_status === 0 || item.last_link_status >= 400);
                  return (
                    <tr key={item.id}>
                      <td className="py-2.5 pr-3">
                        <Link
                          href={`/benefits/${item.slug}`}
                          target="_blank"
                          className="font-medium text-slate-900 hover:text-emerald-700 hover:underline"
                        >
                          {item.title_en}
                        </Link>
                        <div className="text-xs text-slate-500">{item.provider_name}</div>
                      </td>
                      <td className="px-3 py-2.5 text-xs text-slate-600">
                        {formatDate(item.last_verified_at)}
                      </td>
                      <td className="px-3 py-2.5 text-xs">
                        {item.last_link_status === null ? (
                          <span className="text-slate-400">Not run</span>
                        ) : linkBad ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-red-600">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            HTTP {item.last_link_status}
                          </span>
                        ) : (
                          <span className="font-medium text-emerald-700">
                            HTTP {item.last_link_status}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5">
                        <select
                          value={statusDrafts[item.id] ?? item.status}
                          onChange={(e) =>
                            setStatusDrafts((prev) => ({
                              ...prev,
                              [item.id]: e.target.value as BenefitStatus,
                            }))
                          }
                          className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-800"
                        >
                          <option value="ACTIVE">ACTIVE</option>
                          <option value="UPCOMING">UPCOMING</option>
                          <option value="EXPIRED">EXPIRED</option>
                          <option value="PAUSED">PAUSED</option>
                        </select>
                      </td>
                      <td className="py-2.5 pl-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <a
                            href={item.official_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50"
                          >
                            Open
                          </a>
                          <button
                            type="button"
                            disabled={actionId === item.id}
                            onClick={() => void verifyBenefit(item.id)}
                            className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                          >
                            Save & Verify
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
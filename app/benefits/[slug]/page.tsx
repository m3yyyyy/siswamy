import type { Metadata } from "next";
import { getStatusLabel } from "@/lib/benefits/i18n";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  FileText,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import BenefitActionsClient from "@/components/BenefitActionsClient";
import { ThemeToggle } from "@/components/ThemeProvider";
import {
  categoryToSlug,
  getAllBenefits,
  getBenefitBySlug,
  getRelatedBenefits,
  safeExternalHref,
} from "@/lib/benefits/catalog";
import { CATEGORY_LABELS, type ProviderType } from "@/lib/benefits/types";
import { getSiteUrl } from "@/lib/siteUrl";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const PROVIDER_ACCENT: Record<ProviderType, string> = {
  FEDERAL: "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300",
  STATE: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  ZAKAT: "bg-teal-500/12 text-teal-700 dark:text-teal-300",
  CORPORATE: "bg-violet-500/12 text-violet-700 dark:text-violet-300",
  UNIVERSITY: "bg-amber-500/12 text-amber-700 dark:text-amber-300",
};

export function generateStaticParams() {
  return getAllBenefits({ includeExpired: true }).map((b) => ({
    slug: b.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const benefit = getBenefitBySlug(slug);
  if (!benefit) return { title: "Benefit Not Found — SiswaMY" };

  const siteUrl = getSiteUrl();
  const canonicalUrl = `${siteUrl}/benefits/${benefit.slug}`;
  const description = `${benefit.value_highlight} — ${benefit.summary_en}`.slice(
    0,
    160
  );

  return {
    title: `${benefit.title_en} (${benefit.value_highlight}) | SiswaMY`,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${benefit.title_en} — ${benefit.value_highlight}`,
      description,
      url: canonicalUrl,
      siteName: "SiswaMY Benefits Hub",
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `${benefit.title_en} — ${benefit.value_highlight}`,
      description,
    },
  };
}

export default async function BenefitDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const benefit = getBenefitBySlug(slug);
  if (!benefit) notFound();

  const siteUrl = getSiteUrl();
  const canonicalUrl = `${siteUrl}/benefits/${benefit.slug}`;
  const categorySlug = categoryToSlug(benefit.category);
  const categoryLabel = CATEGORY_LABELS[benefit.category];
  const officialHref = safeExternalHref(benefit.official_url);
  const related = getRelatedBenefits(benefit, 4);

  const isGovOrZakat =
    benefit.provider_type === "FEDERAL" ||
    benefit.provider_type === "STATE" ||
    benefit.provider_type === "ZAKAT";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": isGovOrZakat ? "GovernmentService" : "Service",
        name: benefit.title_en,
        alternateName: benefit.title_ms,
        description: benefit.summary_en,
        url: canonicalUrl,
        ...(officialHref ? { sameAs: officialHref } : {}),
        serviceType: categoryLabel.en,
        provider: {
          "@type": "Organization",
          name: benefit.provider_name,
        },
        areaServed: {
          "@type": "Country",
          name: "Malaysia",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "SiswaMY",
            item: siteUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: categoryLabel.en,
            item: `${siteUrl}/categories/${categorySlug}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: benefit.title_en,
            item: canonicalUrl,
          },
        ],
      },
    ],
  };

  const r = benefit.rules;
  const docsMs = benefit.required_documents_ms ?? [];

  return (
    <div className="min-h-screen pb-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <header className="glass-panel sticky top-0 z-30 border-x-0 border-t-0">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-sm font-bold tracking-tight text-ink transition hover:text-emerald-600 dark:hover:text-emerald-400"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm">
              <GraduationCap className="h-4 w-4" />
            </span>
            <span>SiswaMY</span>
          </Link>

          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink-secondary transition hover:border-line-strong hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Eligibility Checker</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 pt-6 sm:px-6 sm:pt-8">
        <nav className="flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
          <Link
            href="/"
            className="transition hover:text-emerald-600 hover:underline dark:hover:text-emerald-400"
          >
            Home
          </Link>
          <span>/</span>
          <Link
            href={`/categories/${categorySlug}`}
            className="transition hover:text-emerald-600 hover:underline dark:hover:text-emerald-400"
          >
            {categoryLabel.en}
          </Link>
          <span>/</span>
          <span className="font-mono text-[11px] text-ink-secondary">
            {benefit.slug}
          </span>
        </nav>

        <article className="space-y-6 rounded-2xl border border-line bg-surface p-6 shadow-xs sm:p-8">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <Link
                  href={`/categories/${categorySlug}`}
                  className="rounded-full border border-line bg-elevated/80 px-3 py-1 text-[11px] font-semibold text-ink-secondary transition hover:border-line-strong hover:text-ink"
                >
                  {categoryLabel.en} / {categoryLabel.ms}
                </Link>
                <span
                  className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wide ${
                    benefit.status === "ACTIVE"
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : benefit.status === "UPCOMING"
                        ? "bg-sky-500/15 text-sky-700 dark:text-sky-300"
                        : "bg-elevated text-ink-muted"
                  }`}
                >
                  {getStatusLabel(benefit.status, "en")}
                </span>
                {benefit.is_emergency_resource && (
                  <span className="rounded-full bg-rose-500/15 px-2.5 py-1 text-[11px] font-bold text-rose-700 dark:text-rose-300">
                    Crisis Helpline
                  </span>
                )}
              </div>

              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-ink-muted">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                Verified {benefit.last_verified_at.slice(0, 10)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span
                className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide ${
                  PROVIDER_ACCENT[benefit.provider_type]
                }`}
              >
                {benefit.provider_type}
              </span>
              <p className="text-xs font-semibold text-ink-muted">
                {benefit.provider_name}
              </p>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {benefit.title_en}
            </h1>
            <p className="text-sm font-medium text-ink-muted">
              {benefit.title_ms}
            </p>

            {/* Value Highlight Box */}
            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.07] p-4">
              <p className="font-mono text-xl font-bold tracking-tight text-ink sm:text-2xl">
                {benefit.value_highlight}
              </p>
              {benefit.value_highlight_ms && (
                <p className="mt-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  BM: {benefit.value_highlight_ms}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 rounded-2xl border border-line bg-elevated/45 p-4 sm:grid-cols-2">
            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                English Summary
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary sm:text-sm">
                {benefit.summary_en}
              </p>
            </div>
            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                Ringkasan Bahasa Melayu
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary sm:text-sm">
                {benefit.summary_ms}
              </p>
            </div>
          </div>

          {(benefit.warnings_en || benefit.warnings_ms) && (
            <div className="space-y-1.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-900 dark:text-amber-200">
              <div className="flex items-center gap-1.5 font-bold text-amber-800 dark:text-amber-300">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
                <span>Important Notes / Peringatan Penting</span>
              </div>
              {benefit.warnings_en && (
                <p className="leading-relaxed">{benefit.warnings_en}</p>
              )}
              {benefit.warnings_ms && (
                <p className="leading-relaxed opacity-90">
                  {benefit.warnings_ms}
                </p>
              )}
            </div>
          )}

          {/* Action CTA bar */}
          <div className="flex flex-wrap items-center gap-2.5 border-y border-line py-4">
            {officialHref && (
              <a
                href={officialHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-500"
              >
                <span>Open Official Portal</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            <BenefitActionsClient
              benefit={{
                id: benefit.id,
                slug: benefit.slug,
                title_en: benefit.title_en,
                title_ms: benefit.title_ms,
                value_highlight: benefit.value_highlight,
              }}
              shareUrl={canonicalUrl}
            />
          </div>

          {/* Eligibility Snapshot */}
          <section className="space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
              Eligibility Snapshot
            </h2>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-full border border-line bg-elevated/70 px-3 py-1 font-medium text-ink-secondary">
                Levels: {r.education_levels.join(", ")}
              </span>
              <span className="rounded-full border border-line bg-elevated/70 px-3 py-1 font-medium text-ink-secondary">
                Mode: {r.study_modes.join(" / ")}
              </span>
              <span className="rounded-full border border-line bg-elevated/70 px-3 py-1 font-medium text-ink-secondary">
                Scope:{" "}
                {r.state_mode === "NONE"
                  ? "Nationwide"
                  : `${r.state_mode === "HOME_STATE" ? "Home state" : "Campus state"} (${r.eligible_states.join(", ")})`}
              </span>
              {r.income_tiers.length > 0 && (
                <span className="rounded-full border border-line bg-elevated/70 px-3 py-1 font-medium text-ink-secondary">
                  Income: {r.income_tiers.join(" / ")}
                </span>
              )}
              {r.max_household_income_rm !== null && (
                <span className="rounded-full border border-line bg-elevated/70 px-3 py-1 font-mono text-[11px] font-medium text-ink-secondary">
                  Max Household: RM{r.max_household_income_rm.toLocaleString()}
                </span>
              )}
              {(r.age_min !== null || r.age_max !== null) && (
                <span className="rounded-full border border-line bg-elevated/70 px-3 py-1 font-mono text-[11px] font-medium text-ink-secondary">
                  Age: {r.age_min ?? "Any"}–{r.age_max ?? "Any"}
                </span>
              )}
              {r.requires_malaysian_citizen && (
                <span className="rounded-full bg-emerald-500/12 px-3 py-1 font-semibold text-emerald-700 dark:text-emerald-300">
                  Malaysian Citizen
                </span>
              )}
              {r.requires_muslim && (
                <span className="rounded-full bg-emerald-500/12 px-3 py-1 font-semibold text-emerald-700 dark:text-emerald-300">
                  Muslim Only
                </span>
              )}
              {r.requires_bumiputera && (
                <span className="rounded-full bg-emerald-500/12 px-3 py-1 font-semibold text-emerald-700 dark:text-emerald-300">
                  Bumiputera Only
                </span>
              )}
              {r.requires_oku && (
                <span className="rounded-full bg-emerald-500/12 px-3 py-1 font-semibold text-emerald-700 dark:text-emerald-300">
                  OKU (JKM Card)
                </span>
              )}
              {r.requires_edu_email && (
                <span className="rounded-full bg-emerald-500/12 px-3 py-1 font-semibold text-emerald-700 dark:text-emerald-300">
                  .edu.my Verification
                </span>
              )}
              {r.requires_working_or_epf && (
                <span className="rounded-full bg-emerald-500/12 px-3 py-1 font-semibold text-emerald-700 dark:text-emerald-300">
                  Working / EPF Contributor
                </span>
              )}
              {r.requires_inter_region_travel && (
                <span className="rounded-full bg-indigo-500/12 px-3 py-1 font-semibold text-indigo-700 dark:text-indigo-300">
                  East ↔ Peninsular Flight Route
                </span>
              )}
            </div>
          </section>

          {/* Steps & Required Documents */}
          <div className="grid gap-6 sm:grid-cols-2">
            <section className="space-y-3">
              <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-muted">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span>How to Apply / Langkah Permohonan</span>
              </h2>
              <ol className="space-y-2.5 text-xs leading-relaxed">
                {benefit.application_steps.map((s, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-xl border border-line bg-elevated/40 p-3"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="font-semibold text-ink">{s.step_en}</p>
                      <p className="mt-0.5 text-ink-muted">{s.step_ms}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section className="space-y-5">
              <div className="space-y-2.5">
                <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-muted">
                  <FileText className="h-4 w-4 text-indigo-500" />
                  <span>Required Documents / Dokumen Diperlukan</span>
                </h2>
                <ul className="space-y-1.5 text-xs">
                  {benefit.required_documents.map((doc, idx) => (
                    <li
                      key={idx}
                      className="rounded-xl border border-line bg-elevated/40 px-3 py-2 text-ink-secondary"
                    >
                      <span className="font-medium text-ink">{doc}</span>
                      {docsMs[idx] && docsMs[idx] !== doc && (
                        <span className="block text-[11px] text-ink-muted">
                          {docsMs[idx]}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              {benefit.deadlines.length > 0 && (
                <div className="space-y-2.5">
                  <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-muted">
                    <CalendarClock className="h-4 w-4 text-amber-500" />
                    <span>Deadlines & Intake Windows</span>
                  </h2>
                  <ul className="space-y-2 text-xs">
                    {benefit.deadlines.map((d, idx) => (
                      <li
                        key={idx}
                        className="rounded-xl border border-line bg-elevated/45 p-3.5 text-ink-secondary"
                      >
                        <p className="font-mono text-[11px] font-bold uppercase text-ink">
                          {d.type.replaceAll("_", " ")}
                          {d.close_date ? ` · Closes ${d.close_date}` : ""}
                          {d.relative_days_limit
                            ? ` · Within ${d.relative_days_limit} days of registration`
                            : ""}
                        </p>
                        {d.typical_months.length > 0 && (
                          <p className="mt-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                            Typical months:{" "}
                            {d.typical_months
                              .map((m) => MONTH_NAMES[m - 1] ?? String(m))
                              .join(", ")}
                          </p>
                        )}
                        <p className="mt-1 text-ink-secondary">{d.notes_en}</p>
                        <p className="mt-0.5 text-ink-muted">{d.notes_ms}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          </div>
        </article>

        {/* Related Schemes */}
        {related.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-sm font-bold tracking-tight text-ink">
              Related Student Benefits
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/benefits/${item.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-line bg-surface p-4 shadow-xs transition hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-md"
                >
                  <div>
                    <p className="text-[11px] font-semibold text-ink-muted">
                      {item.provider_name}
                    </p>
                    <h3 className="mt-1 text-sm font-bold text-ink transition group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                      {item.title_en}
                    </h3>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-emerald-500/12 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                      {item.value_highlight}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-ink-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-500" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
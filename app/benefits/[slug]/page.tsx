import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  FileText,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import BenefitActionsClient from "@/components/BenefitActionsClient";
import {
  categoryToSlug,
  getAllBenefits,
  getBenefitBySlug,
  getRelatedBenefits,
  safeExternalHref,
} from "@/lib/benefits/catalog";
import { CATEGORY_LABELS } from "@/lib/benefits/types";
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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 hover:text-emerald-700"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <GraduationCap className="size-4" />
            </span>
            SiswaMY
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <ArrowLeft className="size-3.5" />
            Eligibility Checker
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <nav className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
          <Link href="/" className="hover:text-emerald-700 hover:underline">
            Home
          </Link>
          <span>/</span>
          <Link
            href={`/categories/${categorySlug}`}
            className="hover:text-emerald-700 hover:underline"
          >
            {categoryLabel.en}
          </Link>
          <span>/</span>
          <span className="font-medium text-slate-700">{benefit.slug}</span>
        </nav>

        <article className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <Link
                  href={`/categories/${categorySlug}`}
                  className="rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-200"
                >
                  {categoryLabel.en} / {categoryLabel.ms}
                </Link>
                <span
                  className={`rounded-md px-2.5 py-1 text-[11px] font-bold ${
                    benefit.status === "ACTIVE"
                      ? "bg-emerald-600 text-white"
                      : benefit.status === "UPCOMING"
                        ? "bg-sky-600 text-white"
                        : "bg-slate-500 text-white"
                  }`}
                >
                  {benefit.status}
                </span>
                {benefit.is_emergency_resource && (
                  <span className="rounded-md bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white">
                    Crisis Helpline
                  </span>
                )}
              </div>

              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                <ShieldCheck className="size-3.5 text-emerald-600" />
                Verified {benefit.last_verified_at.slice(0, 10)}
              </span>
            </div>

            <p className="text-xs font-semibold text-slate-500">
              {benefit.provider_name} &middot; {benefit.provider_type}
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {benefit.title_en}
            </h1>
            <p className="text-sm font-medium text-slate-500">
              {benefit.title_ms}
            </p>

            <div className="inline-flex items-center rounded-xl bg-emerald-50 px-3.5 py-1.5 text-sm font-bold text-emerald-800">
              {benefit.value_highlight}
            </div>
          </div>

          <div className="grid gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4 sm:grid-cols-2">
            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                English Summary
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-700 sm:text-sm">
                {benefit.summary_en}
              </p>
            </div>
            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                Ringkasan Bahasa Melayu
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-700 sm:text-sm">
                {benefit.summary_ms}
              </p>
            </div>
          </div>

          {(benefit.warnings_en || benefit.warnings_ms) && (
            <div className="space-y-1.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
              <div className="flex items-center gap-1.5 font-bold text-amber-900">
                <AlertTriangle className="size-4 shrink-0 text-amber-600" />
                Important Notes / Peringatan Penting
              </div>
              {benefit.warnings_en && (
                <p className="leading-relaxed">{benefit.warnings_en}</p>
              )}
              {benefit.warnings_ms && (
                <p className="leading-relaxed text-amber-900/90">
                  {benefit.warnings_ms}
                </p>
              )}
            </div>
          )}

          {/* Action CTA bar */}
          <div className="flex flex-wrap items-center gap-3 border-y border-slate-100 py-4">
            {officialHref && (
              <a
                href={officialHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Open Official Portal
                <ExternalLink className="size-3.5" />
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
            <h2 className="text-sm font-bold text-slate-900">
              Eligibility Snapshot
            </h2>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                Levels: {r.education_levels.join(", ")}
              </span>
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                Mode: {r.study_modes.join(" / ")}
              </span>
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                Scope:{" "}
                {r.state_mode === "NONE"
                  ? "Nationwide"
                  : `${r.state_mode === "HOME_STATE" ? "Home state" : "Campus state"} (${r.eligible_states.join(", ")})`}
              </span>
              {r.income_tiers.length > 0 && (
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                  Income: {r.income_tiers.join(" / ")}
                </span>
              )}
              {r.max_household_income_rm !== null && (
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                  Max Household: RM{r.max_household_income_rm.toLocaleString()}
                </span>
              )}
              {(r.age_min !== null || r.age_max !== null) && (
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                  Age: {r.age_min ?? "Any"}–{r.age_max ?? "Any"}
                </span>
              )}
              {r.requires_malaysian_citizen && (
                <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-medium text-emerald-800">
                  Malaysian Citizen
                </span>
              )}
              {r.requires_muslim && (
                <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-medium text-emerald-800">
                  Muslim Only
                </span>
              )}
              {r.requires_bumiputera && (
                <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-medium text-emerald-800">
                  Bumiputera Only
                </span>
              )}
              {r.requires_oku && (
                <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-medium text-emerald-800">
                  OKU (JKM Card)
                </span>
              )}
              {r.requires_edu_email && (
                <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-medium text-emerald-800">
                  .edu.my Verification
                </span>
              )}
              {r.requires_working_or_epf && (
                <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-medium text-emerald-800">
                  Working / EPF Contributor
                </span>
              )}
              {r.requires_inter_region_travel && (
                <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-medium text-emerald-800">
                  East ↔ Peninsular Flight Route
                </span>
              )}
            </div>
          </section>

          {/* Steps & Required Documents */}
          <div className="grid gap-6 sm:grid-cols-2">
            <section className="space-y-2.5">
              <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <CheckCircle2 className="size-4 text-emerald-600" />
                How to Apply / Langkah Permohonan
              </h2>
              <ol className="list-decimal space-y-2.5 pl-5 text-xs leading-relaxed text-slate-700">
                {benefit.application_steps.map((s, idx) => (
                  <li key={idx}>
                    <p className="font-medium text-slate-900">{s.step_en}</p>
                    <p className="mt-0.5 text-slate-500">{s.step_ms}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section className="space-y-4">
              <div className="space-y-2">
                <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <FileText className="size-4 text-emerald-600" />
                  Required Documents
                </h2>
                <ul className="list-disc space-y-1 pl-5 text-xs text-slate-700">
                  {benefit.required_documents.map((doc, idx) => (
                    <li key={idx}>{doc}</li>
                  ))}
                </ul>
              </div>

              {benefit.deadlines.length > 0 && (
                <div className="space-y-2">
                  <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                    <CalendarClock className="size-4 text-emerald-600" />
                    Deadlines & Intake Windows
                  </h2>
                  <ul className="space-y-2 text-xs">
                    {benefit.deadlines.map((d, idx) => (
                      <li
                        key={idx}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-700"
                      >
                        <p className="font-bold text-slate-900">
                          {d.type.replaceAll("_", " ")}
                          {d.close_date ? ` · Closes ${d.close_date}` : ""}
                          {d.relative_days_limit
                            ? ` · Within ${d.relative_days_limit} days of registration`
                            : ""}
                        </p>
                        {d.typical_months.length > 0 && (
                          <p className="mt-0.5 text-[11px] font-medium text-emerald-700">
                            Typical months:{" "}
                            {d.typical_months
                              .map((m) => MONTH_NAMES[m - 1] ?? String(m))
                              .join(", ")}
                          </p>
                        )}
                        <p className="mt-1">{d.notes_en}</p>
                        <p className="mt-0.5 text-slate-500">{d.notes_ms}</p>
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
            <h2 className="text-sm font-bold text-slate-900">
              Related Student Benefits
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/benefits/${item.slug}`}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-emerald-500"
                >
                  <p className="text-[11px] font-semibold text-slate-500">
                    {item.provider_name}
                  </p>
                  <h3 className="mt-0.5 text-sm font-bold text-slate-900">
                    {item.title_en}
                  </h3>
                  <span className="mt-2 inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                    {item.value_highlight}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
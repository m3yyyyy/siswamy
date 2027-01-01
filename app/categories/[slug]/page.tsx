import { getStatusLabel } from "@/lib/benefits/i18n";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeProvider";
import {
  ALL_CATEGORIES,
  categoryToSlug,
  getBenefitsByCategory,
  slugToCategory,
} from "@/lib/benefits/catalog";
import { CATEGORY_LABELS, type ProviderType } from "@/lib/benefits/types";
import { getSiteUrl } from "@/lib/siteUrl";

const PROVIDER_ACCENT: Record<ProviderType, string> = {
  FEDERAL: "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300",
  STATE: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  ZAKAT: "bg-teal-500/12 text-teal-700 dark:text-teal-300",
  CORPORATE: "bg-violet-500/12 text-violet-700 dark:text-violet-300",
  UNIVERSITY: "bg-amber-500/12 text-amber-700 dark:text-amber-300",
};

export function generateStaticParams() {
  return ALL_CATEGORIES.map((category) => ({
    slug: categoryToSlug(category),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = slugToCategory(slug);
  if (!category) return { title: "Category Not Found | SiswaMY" };

  const label = CATEGORY_LABELS[category];
  const siteUrl = getSiteUrl();
  const count = getBenefitsByCategory(category).length;

  const canonicalUrl = `${siteUrl}/categories/${slug}`;
  const description = `Browse ${count} verified Malaysian student schemes under ${label.en} (${label.ms}).`;

  return {
    title: `${label.en} (${count}) | SiswaMY Benefits Hub`,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${label.en} (${count}) | SiswaMY`,
      description,
      url: canonicalUrl,
      siteName: "SiswaMY",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${label.en} (${count}) | SiswaMY`,
      description,
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = slugToCategory(slug);
  if (!category) notFound();

  const label = CATEGORY_LABELS[category];
  const items = getBenefitsByCategory(category);

  return (
    <div className="min-h-screen pb-14">
      <header className="glass-panel sticky top-0 z-30 border-x-0 border-t-0">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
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
              <span>Full Matcher</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 pt-6 sm:px-6 sm:pt-8">
        <div>
          <span className="inline-flex items-center rounded-full bg-emerald-500/12 px-3 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            Category Directory
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {label.en}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {label.ms} &middot; {items.length} listed schemes
          </p>
        </div>

        <nav className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {ALL_CATEGORIES.map((cat) => {
            const catSlug = categoryToSlug(cat);
            const active = cat === category;
            return (
              <Link
                key={cat}
                href={`/categories/${catSlug}`}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "border border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
                }`}
              >
                {CATEGORY_LABELS[cat].en}
              </Link>
            );
          })}
        </nav>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((b) => (
            <Link
              key={b.slug}
              href={`/benefits/${b.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide ${
                        PROVIDER_ACCENT[b.provider_type]
                      }`}
                    >
                      {b.provider_type}
                    </span>
                    <span className="truncate text-[11px] font-medium text-ink-muted">
                      {b.provider_name}
                    </span>
                  </div>
                </div>

                <p className="mt-3 font-mono text-xl font-bold tracking-tight text-ink">
                  {b.value_highlight}
                </p>

                <h2 className="mt-1.5 line-clamp-2 text-sm font-bold leading-snug text-ink transition group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                  {b.title_en}
                </h2>
                <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-ink-secondary">
                  {b.summary_en}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>
                    {getStatusLabel(b.status, "en")}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-elevated px-3 py-1 text-[11px] font-semibold text-ink transition group-hover:bg-emerald-600 group-hover:text-white">
                  <span>Details</span>
                  <ArrowUpRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}

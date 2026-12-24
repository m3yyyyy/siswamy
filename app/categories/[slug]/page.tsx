import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, GraduationCap } from "lucide-react";
import {
  ALL_CATEGORIES,
  categoryToSlug,
  getBenefitsByCategory,
  slugToCategory,
} from "@/lib/benefits/catalog";
import { CATEGORY_LABELS } from "@/lib/benefits/types";
import { getSiteUrl } from "@/lib/siteUrl";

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
  if (!category) return { title: "Category Not Found — SiswaMY" };

  const label = CATEGORY_LABELS[category];
  const siteUrl = getSiteUrl();
  const count = getBenefitsByCategory(category).length;

  return {
    title: `${label.en} (${count}) — SiswaMY Benefits Hub`,
    description: `Browse ${count} verified Malaysian student schemes under ${label.en} (${label.ms}).`,
    alternates: { canonical: `${siteUrl}/categories/${slug}` },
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
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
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
            Full Matcher
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Category Directory
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {label.en}
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            {label.ms} &middot; {items.length} listed schemes
          </p>
        </div>

        <nav className="flex flex-wrap gap-1.5">
          {ALL_CATEGORIES.map((cat) => {
            const catSlug = categoryToSlug(cat);
            const active = cat === category;
            return (
              <Link
                key={cat}
                href={`/categories/${catSlug}`}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  active
                    ? "bg-emerald-600 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-emerald-500"
                }`}
              >
                {CATEGORY_LABELS[cat].en}
              </Link>
            );
          })}
        </nav>

        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((b) => (
            <Link
              key={b.slug}
              href={`/benefits/${b.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-500"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-500">
                    {b.provider_name}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                      b.status === "ACTIVE"
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-500 text-white"
                    }`}
                  >
                    {b.status}
                  </span>
                </div>
                <h2 className="mt-1.5 text-base font-bold text-slate-900 group-hover:text-emerald-700">
                  {b.title_en}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 line-clamp-3">
                  {b.summary_en}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                  {b.value_highlight}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 group-hover:text-emerald-700">
                  Details
                  <ArrowRight className="size-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
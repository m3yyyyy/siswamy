import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  HeartHandshake,
  PhoneCall,
  ShieldAlert,
  Siren,
  WifiOff,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeProvider";

export const metadata: Metadata = {
  title: "Offline Crisis Card — HEAL 15555 & NSRC 997 | SiswaMY",
  description:
    "Quick offline Malaysian student emergency contacts: Talian HEAL 15555, NSRC 997 anti-scam hotline and 999.",
};

export default function OfflineCrisisCardPage() {
  return (
    <div className="min-h-screen px-4 py-8 sm:px-6">
      <main className="mx-auto max-w-xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/12 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
            <WifiOff className="h-3.5 w-3.5" />
            <span>Offline Ready &middot; Kad Kecemasan</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-secondary transition hover:border-line-strong hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Retry Home</span>
            </Link>
          </div>
        </div>

        <header className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            Need help right now?
          </h1>
          <p className="text-sm text-ink-secondary">
            Even without mobile data, these free Malaysian national helplines
            work over standard phone calls.
          </p>
          <p className="text-xs text-ink-muted">
            Walaupun tanpa data internet, talian bantuan rasmi ini boleh
            dihubungi melalui panggilan biasa.
          </p>
        </header>

        {/* Talian HEAL 15555 */}
        <section className="rounded-2xl border border-emerald-500/30 bg-surface p-5 shadow-sm">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
              <HeartHandshake className="h-4 w-4" />
              <span>Mental Health Support / Kesihatan Mental</span>
            </div>
            <h2 className="text-xl font-bold text-ink">Talian HEAL 15555</h2>
            <p className="text-xs leading-relaxed text-ink-secondary">
              Confidential emotional support with Ministry of Health (KKM)
              counseling psychology officers. Daily, 8:00 AM – 12:00 AM.
            </p>
            <p className="text-[11px] text-ink-muted">
              Sokongan emosi sulit bersama Pegawai Psikologi Kaunseling KKM.
              Setiap hari, 8:00 pagi – 12:00 tengah malam.
            </p>
          </div>

          <a
            href="tel:15555"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-500"
          >
            <PhoneCall className="h-4 w-4" />
            <span>Call 15555 Now</span>
          </a>
        </section>

        {/* NSRC 997 */}
        <section className="rounded-2xl border border-amber-500/30 bg-surface p-5 shadow-sm">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-600 dark:text-amber-400">
              <ShieldAlert className="h-4 w-4" />
              <span>Scam Rapid Response / Anti-Scam</span>
            </div>
            <h2 className="text-xl font-bold text-ink">NSRC 997</h2>
            <p className="text-xs leading-relaxed text-ink-secondary">
              Hit by a fake job, loan, parcel or phishing transfer? Call within{" "}
              <strong className="text-ink">24 hours</strong> to help freeze
              outgoing money flow, then lodge a police report.
            </p>
            <p className="text-[11px] text-ink-muted">
              Hubungi dalam tempoh 24 jam jika terlibat penipuan perbankan dalam
              talian untuk membantu menyekat aliran wang keluar.
            </p>
          </div>

          <a
            href="tel:997"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-amber-500 py-3 text-sm font-bold text-slate-950 shadow-xs transition hover:bg-amber-400"
          >
            <PhoneCall className="h-4 w-4" />
            <span>Call 997 Now</span>
          </a>
        </section>

        {/* Life-Threatening Emergency 999 */}
        <section className="rounded-2xl border border-rose-500/30 bg-surface p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-rose-600 dark:text-rose-400">
                <Siren className="h-4 w-4" />
                <span>Immediate Danger / Kecemasan Nyawa</span>
              </div>
              <h2 className="text-lg font-bold text-ink">
                Police, Ambulance & Fire (999)
              </h2>
            </div>

            <a
              href="tel:999"
              className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-rose-500"
            >
              <PhoneCall className="h-4 w-4" />
              <span>Dial 999</span>
            </a>
          </div>
        </section>

        <footer className="rounded-2xl border border-line bg-elevated/60 p-4 text-[11px] leading-relaxed text-ink-muted">
          <strong className="text-ink">Tips:</strong> You can also save your
          campus security hotline and Student Affairs (HEP) counseling unit
          number in your phone contacts. This page stays cached on your device
          after visiting SiswaMY online once.
        </footer>
      </main>
    </div>
  );
}
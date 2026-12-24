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

export const metadata: Metadata = {
  title: "Offline Crisis Card — HEAL 15555 & NSRC 997 | SiswaMY",
  description:
    "Quick offline Malaysian student emergency contacts: Talian HEAL 15555, NSRC 997 anti-scam hotline, and 999.",
};

export default function OfflineCrisisCardPage() {
  return (
    <div className="min-h-screen bg-slate-900 px-4 py-8 text-slate-50 sm:px-6">
      <main className="mx-auto max-w-xl space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300 ring-1 ring-amber-400/30">
            <WifiOff className="size-3.5" />
            Offline Ready &middot; Kad Kecemasan
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
          >
            <ArrowLeft className="size-3.5" />
            Retry Home
          </Link>
        </div>

        <header className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Need help right now?
          </h1>
          <p className="text-sm text-slate-300">
            Even without mobile data, these free Malaysian national helplines
            work over standard phone calls.
          </p>
          <p className="text-xs text-slate-400">
            Walaupun tanpa data internet, talian bantuan rasmi ini boleh
            dihubungi melalui panggilan biasa.
          </p>
        </header>

        {/* Talian HEAL 15555 */}
        <section className="rounded-2xl border border-emerald-500/30 bg-slate-800/90 p-5 shadow-lg">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-400">
                <HeartHandshake className="size-4" />
                Mental Health Support / Kesihatan Mental
              </div>
              <h2 className="text-xl font-bold text-white">
                Talian HEAL 15555
              </h2>
              <p className="text-xs leading-relaxed text-slate-300">
                Confidential emotional support with Ministry of Health (KKM)
                counseling psychology officers. Daily, 8:00 AM – 12:00 AM.
              </p>
              <p className="text-[11px] text-slate-400">
                Sokongan emosi sulit bersama Pegawai Psikologi Kaunseling KKM.
                Setiap hari, 8:00 pagi – 12:00 tengah malam.
              </p>
            </div>
          </div>

          <a
            href="tel:15555"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white transition hover:bg-emerald-500"
          >
            <PhoneCall className="size-4" />
            Call 15555 Now
          </a>
        </section>

        {/* NSRC 997 */}
        <section className="rounded-2xl border border-amber-500/30 bg-slate-800/90 p-5 shadow-lg">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-400">
              <ShieldAlert className="size-4" />
              Scam Rapid Response / Anti-Scam
            </div>
            <h2 className="text-xl font-bold text-white">NSRC 997</h2>
            <p className="text-xs leading-relaxed text-slate-300">
              Hit by a fake job, loan, parcel, or phishing transfer? Call within{" "}
              <strong className="text-white">24 hours</strong> to help freeze
              outgoing money flow, then lodge a police report.
            </p>
            <p className="text-[11px] text-slate-400">
              Hubungi dalam tempoh 24 jam jika terlibat penipuan perbankan dalam
              talian untuk membantu menyekat aliran wang keluar.
            </p>
          </div>

          <a
            href="tel:997"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-400"
          >
            <PhoneCall className="size-4" />
            Call 997 Now
          </a>
        </section>

        {/* Life-Threatening Emergency 999 */}
        <section className="rounded-2xl border border-red-500/30 bg-slate-800/90 p-5 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-red-400">
                <Siren className="size-4" />
                Immediate Danger / Kecemasan Nyawa
              </div>
              <h2 className="text-lg font-bold text-white">
                Police, Ambulance & Fire (999)
              </h2>
            </div>

            <a
              href="tel:999"
              className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-500"
            >
              <PhoneCall className="size-4" />
              Dial 999
            </a>
          </div>
        </section>

        <footer className="rounded-xl border border-slate-700/80 bg-slate-800/50 p-4 text-[11px] leading-relaxed text-slate-400">
          <strong className="text-slate-200">Tips:</strong> You can also save
          your campus security hotline and Student Affairs (HEP) counseling unit
          number in your phone contacts. This page stays cached on your device
          after visiting SiswaMY online once.
        </footer>
      </main>
    </div>
  );
}
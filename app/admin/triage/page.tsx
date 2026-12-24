import type { Metadata } from "next";
import { Suspense } from "react";
import AdminTriageClient from "@/components/AdminTriageClient";
import { isAdminAuthConfigured, isAdminAuthenticated } from "@/lib/admin/auth";

export const metadata: Metadata = {
  title: "Admin Triage — SiswaMY",
  robots: { index: false, follow: false },
};

async function TriageGate() {
  const [authenticated, configured] = await Promise.all([
    isAdminAuthenticated(),
    Promise.resolve(isAdminAuthConfigured()),
  ]);

  return (
    <AdminTriageClient
      initialAuthenticated={authenticated}
      authConfigured={configured}
    />
  );
}

export default function AdminTriagePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
          Loading admin triage...
        </div>
      }
    >
      <TriageGate />
    </Suspense>
  );
}
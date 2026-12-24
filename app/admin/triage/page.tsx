import type { Metadata } from "next";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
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
        <div className="flex min-h-screen items-center justify-center gap-2 bg-canvas text-sm text-ink-muted">
          <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />
          <span>Loading admin triage...</span>
        </div>
      }
    >
      <TriageGate />
    </Suspense>
  );
}
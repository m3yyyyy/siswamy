import type { Metadata } from "next";
import BenefitsHubClient from "@/components/BenefitsHubClient";

export const metadata: Metadata = {
  title: "Student Benefits & Corridor Map — SiswaMY",
  description:
    "Match federal aid, all 14 state IPT grants, Zakat education schemes, FlySiswa vouchers, and transit passes to your Malaysia corridor.",
};

export default function BenefitsPage() {
  return <BenefitsHubClient />;
}

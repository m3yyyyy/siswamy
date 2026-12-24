import type { Metadata } from "next";
import BenefitsHubClient from "@/components/BenefitsHubClient";

export const metadata: Metadata = {
  title: "SiswaMY Benefits Hub — Malaysian Student Grants, Zakat & Perks",
  description:
    "Discover federal aid, all 14 state IPT grants, Zakat education schemes, transit passes, and .edu.my student perks across Malaysia.",
};

export default function HomePage() {
  return <BenefitsHubClient />;
}
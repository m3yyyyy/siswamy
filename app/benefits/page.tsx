import type { Metadata } from "next";
import BenefitsHubClient from "@/components/BenefitsHubClient";
import { getSiteUrl } from "@/lib/siteUrl";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  title: "Student Benefits & Corridor Map | SiswaMY",
  description:
    "Match federal aid, all 14 state IPT grants, Zakat education schemes, FlySiswa vouchers and transit passes to your Malaysia corridor.",
  openGraph: {
    title: "Student Benefits & Corridor Map | SiswaMY",
    description:
      "Match federal aid, all 13 states + 3 federal territory IPT grants, Zakat schemes and transit passes.",
    url: `${siteUrl}/benefits`,
    siteName: "SiswaMY",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Student Benefits & Corridor Map | SiswaMY",
    description:
      "Match federal aid, state IPT grants, Zakat education schemes & transit passes.",
  },
};

export default function BenefitsPage() {
  return <BenefitsHubClient />;
}

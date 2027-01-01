import type { Metadata } from "next";
import MainHubGateway from "@/components/MainHubGateway";
import { getSiteUrl } from "@/lib/siteUrl";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  title: "SiswaMY | Malaysian Student Benefits, Certs, LI & Tools",
  description:
    "All-in-one Malaysian student hub: match federal & state IPT grants, claim RM0 global certifications, browse competitions, compare LI allowances and run CGPA/PTPTN calculators.",
  openGraph: {
    title: "SiswaMY | Malaysian Student Grants, Free Certs, LI & Tools",
    description:
      "Match state grants & Zakat, claim RM0 global certs, join hackathons, compare LI tracks and plan CGPA in one place.",
    url: siteUrl,
    siteName: "SiswaMY",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SiswaMY | Malaysian Student Hub",
    description:
      "Malaysian student grants, Zakat, free global certs, hackathons, LI tracks & calculators.",
  },
};

export default function HomePage() {
  return <MainHubGateway />;
}

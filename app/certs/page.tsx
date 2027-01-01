import type { Metadata } from "next";
import CertsHubClient from "@/components/CertsHubClient";
import { getSiteUrl } from "@/lib/siteUrl";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  title: "Free & Sponsored Student Certifications | SiswaMY",
  description:
    "Explore 25+ verified free exam vouchers, professional sponsorships and discounted industry certifications for Malaysian students.",
  openGraph: {
    title: "Free & Sponsored Student Certifications | SiswaMY",
    description:
      "Unlock RM0 exam vouchers and student sponsorships from AWS, Microsoft, Google, Huawei and ACCA.",
    url: `${siteUrl}/certs`,
    siteName: "SiswaMY",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free & Sponsored Student Certifications | SiswaMY",
    description:
      "Verified RM0 exam vouchers & global certifications for Malaysian students.",
  },
};

export default function CertsPage() {
  return <CertsHubClient />;
}

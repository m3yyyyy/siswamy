import type { Metadata } from "next";
import CertsHubClient from "@/components/CertsHubClient";

export const metadata: Metadata = {
  title: "Free & Sponsored Student Certifications — SiswaMY",
  description:
    "Explore 25+ verified free exam vouchers, professional sponsorships, and discounted industry certifications for Malaysian students.",
};

export default function CertsPage() {
  return <CertsHubClient />;
}

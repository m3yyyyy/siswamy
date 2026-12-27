import type { Metadata } from "next";
import MainHubGateway from "@/components/MainHubGateway";

export const metadata: Metadata = {
  title: "SiswaMY — Malaysian Student Benefits, Grants & Free Certifications",
  description:
    "Choose your track: match Malaysian student grants, Zakat & transit subsidies by state corridor, or explore 25+ free & sponsored industry certifications.",
};

export default function HomePage() {
  return <MainHubGateway />;
}

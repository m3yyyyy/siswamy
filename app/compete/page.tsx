import type { Metadata } from "next";
import CompeteHubClient from "@/components/CompeteHubClient";

export const metadata: Metadata = {
  title: "Malaysian Student Hackathons & Case Challenges — SiswaMY",
  description:
    "Discover verified Malaysian university hackathons, AI challenges, CFA research competitions, and engineering design awards.",
};

export default function CompetePage() {
  return <CompeteHubClient />;
}

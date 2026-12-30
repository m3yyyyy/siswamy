import type { Metadata } from "next";
import CareerHubClient from "@/components/CareerHubClient";

export const metadata: Metadata = {
  title: "Internships, LI & Student Templates | SiswaMY",
  description:
    "Curated Malaysian internship and Latihan Industri (LI) tracks with allowance ranges, plus fillable Surat Akuan Pendapatan, LI cold email templates, and intern rights guide.",
};

export default function CareerPage() {
  return <CareerHubClient />;
}

import type { Metadata } from "next";
import ToolsHubClient from "@/components/ToolsHubClient";

export const metadata: Metadata = {
  title: "Student Calculators (CGPA, DOSM B40/M40/T20 & PTPTN) | SiswaMY",
  description:
    "Interactive Malaysian student calculators: CGPA First-Class waiver planner, DOSM 2024 B40/M40/T20 household tier checker, and PTPTN 1% Ujrah repayment estimator.",
};

export default function ToolsPage() {
  return <ToolsHubClient />;
}

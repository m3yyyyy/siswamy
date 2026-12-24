import { ImageResponse } from "next/og";
import { getAllBenefits, getBenefitBySlug } from "@/lib/benefits/catalog";
import { CATEGORY_LABELS } from "@/lib/benefits/types";

export const alt = "SiswaMY Benefit Preview Card";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getAllBenefits({ includeExpired: true }).map((b) => ({
    slug: b.slug,
  }));
}

export default async function BenefitOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const benefit = getBenefitBySlug(slug);

  const title = benefit?.title_en ?? "SiswaMY Benefits Hub";
  const provider = benefit?.provider_name ?? "Malaysian Student Portal";
  const highlight = benefit?.value_highlight ?? "Check Eligibility";
  const category = benefit ? CATEGORY_LABELS[benefit.category].en : "Directory";
  const status = benefit?.status ?? "ACTIVE";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0f172a",
          color: "#ffffff",
          padding: "60px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                backgroundColor: "#059669",
                color: "#ffffff",
                borderRadius: "999px",
                padding: "8px 20px",
                fontSize: "20px",
                fontWeight: 700,
                marginRight: "14px",
                display: "flex",
              }}
            >
              {status}
            </div>
            <div
              style={{
                backgroundColor: "#1e293b",
                color: "#e2e8f0",
                borderRadius: "999px",
                padding: "8px 20px",
                fontSize: "20px",
                fontWeight: 600,
                display: "flex",
              }}
            >
              {category}
            </div>
          </div>

          <div style={{ fontSize: "24px", fontWeight: 700, color: "#34d399" }}>
            SiswaMY
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: "24px",
              color: "#94a3b8",
              fontWeight: 600,
              marginBottom: "14px",
            }}
          >
            {provider}
          </div>
          <div
            style={{
              fontSize: title.length > 56 ? "44px" : "52px",
              fontWeight: 700,
              lineHeight: 1.15,
              marginBottom: "26px",
            }}
          >
            {title}
          </div>
          <div style={{ display: "flex" }}>
            <div
              style={{
                backgroundColor: "#064e3b",
                color: "#a7f3d0",
                borderRadius: "14px",
                padding: "12px 24px",
                fontSize: "28px",
                fontWeight: 700,
                display: "flex",
              }}
            >
              {highlight}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", fontSize: "20px", color: "#94a3b8" }}>
          Verified {benefit?.last_verified_at.slice(0, 10) ?? "2026-12-24"} ·
          Check steps, docs & official portal on SiswaMY
        </div>
      </div>
    ),
    { ...size }
  );
}
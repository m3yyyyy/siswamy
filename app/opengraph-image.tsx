import { ImageResponse } from "next/og";
import { getAllBenefits } from "@/lib/benefits/catalog";

export const alt = "SiswaMY Benefits Hub — Malaysian Student Grants, Zakat & Perks";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const total = getAllBenefits({ includeExpired: true }).length;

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
          padding: "64px",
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
                width: "56px",
                height: "56px",
                borderRadius: "14px",
                backgroundColor: "#059669",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "28px",
                fontWeight: 700,
                marginRight: "16px",
              }}
            >
              S
            </div>
            <div style={{ fontSize: "28px", fontWeight: 700 }}>
              SiswaMY Benefits Hub
            </div>
          </div>

          <div
            style={{
              backgroundColor: "#064e3b",
              color: "#a7f3d0",
              borderRadius: "999px",
              padding: "10px 22px",
              fontSize: "20px",
              fontWeight: 700,
              display: "flex",
            }}
          >
            {total} Verified Schemes
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 700,
              lineHeight: 1.12,
              marginBottom: "20px",
            }}
          >
            Malaysian Student Grants, Zakat & Perks in One Place
          </div>
          <div
            style={{
              fontSize: "26px",
              color: "#cbd5e1",
              lineHeight: 1.4,
            }}
          >
            Match federal aid, all 14 state IPT grants, transit passes, and
            .edu.my discounts — plus offline HEAL 15555 & NSRC 997 support.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            fontSize: "22px",
            color: "#34d399",
            fontWeight: 600,
          }}
        >
          siswamy · Bilingual EN / BM · Free for students
        </div>
      </div>
    ),
    { ...size }
  );
}
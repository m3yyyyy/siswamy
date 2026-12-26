import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import { ThemeSync } from "@/components/ThemeProvider";
import { getSiteUrl } from "@/lib/siteUrl";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = getSiteUrl();

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("siswamy_theme_v2")||"light";var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);document.documentElement.dataset.theme=d?"dark":"light";}catch(e){}})();`;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f4f2" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0e08" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "SiswaMY Benefits Hub — Malaysian Student Grants, Zakat & Perks",
    template: "%s",
  },
  description:
    "Discover federal aid, all 14 state IPT grants, Zakat education schemes, transit passes and .edu.my student perks across Malaysia.",
  applicationName: "SiswaMY",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "SiswaMY",
  },
  openGraph: {
    title: "SiswaMY Benefits Hub — Malaysian Student Grants, Zakat & Perks",
    description:
      "Match federal aid, state IPT grants, Zakat schemes, transit passes and .edu.my discounts in one place.",
    url: siteUrl,
    siteName: "SiswaMY Benefits Hub",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SiswaMY Benefits Hub",
    description:
      "Malaysian student grants, Zakat education schemes, transit passes & perks.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-canvas text-ink antialiased flagship-mesh`}
      >
        <ThemeSync />
        {children}
        <ServiceWorkerRegister />
        <Analytics />
      </body>
    </html>
  );
}
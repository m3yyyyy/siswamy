import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve("public/logos");
fs.mkdirSync(outDir, { recursive: true });

const MISS_SOURCES = {
  "penang-ibita-ipt-grant": [
    "https://www.google.com/s2/favicons?domain=ibita.penang.gov.my&sz=256",
    "https://www.google.com/s2/favicons?domain=penang.gov.my&sz=256",
    "https://icons.duckduckgo.com/ip3/penang.gov.my.ico",
  ],
  "pakej-rahmah-siswa-data": [
    "https://commons.wikimedia.org/wiki/Special:FilePath/MCMC_Logo.png?width=256",
    "https://www.google.com/s2/favicons?domain=mcmc.gov.my&sz=256",
    "https://icons.duckduckgo.com/ip3/mcmc.gov.my.ico",
  ],
  "mara-tesp-degree": [
    "https://www.mara.gov.my/wp-content/uploads/2025/11/251118-BM-header-logo-resize-1.svg",
    "https://commons.wikimedia.org/wiki/Special:FilePath/MARA_Malaysia_logo.svg?width=256",
    "https://www.google.com/s2/favicons?domain=mara.gov.my&sz=256",
  ],
  "kpt-mybrain-2-postgrad": [
    "https://www.mohe.gov.my/images/new_logo_kpt_black.svg",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Logo_Kementerian_Pendidikan_Tinggi_Malaysia.svg?width=256",
    "https://www.google.com/s2/favicons?domain=mohe.gov.my&sz=256",
  ],
  "ktmb-myraillife-pass": [
    "https://commons.wikimedia.org/wiki/Special:FilePath/Keretapi_Tanah_Melayu_Berhad_Logo.svg?width=256",
    "https://commons.wikimedia.org/wiki/Special:FilePath/KTM_Intercity_logo_(new).png?width=256",
    "https://www.google.com/s2/favicons?domain=ktmb.com.my&sz=256",
  ],
  "ktmb-student-icard": [
    "https://commons.wikimedia.org/wiki/Special:FilePath/KTM_Intercity_logo_(new).png?width=256",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Keretapi_Tanah_Melayu_Berhad_Logo.svg?width=256",
    "https://www.google.com/s2/favicons?domain=ktmb.com.my&sz=256",
  ],
  "jpj-mylesen-b2": [
    "https://commons.wikimedia.org/wiki/Special:FilePath/Jabatan_Pengangkutan_Jalan.svg?width=256",
    "https://www.google.com/s2/favicons?domain=jpj.gov.my&sz=256",
    "https://icons.duckduckgo.com/ip3/jpj.gov.my.ico",
  ],
  "maidam-ypm-bantuan-awal-ipt": [
    "https://ezakat.maidam.gov.my/favicon.ico",
    "https://www.google.com/s2/favicons?domain=maidam.gov.my&sz=256",
    "https://icons.duckduckgo.com/ip3/maidam.gov.my.ico",
  ],
  "kpt-bka-ua-foundation": [
    "https://www.mohe.gov.my/images/new_logo_kpt_black.svg",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Logo_Kementerian_Pendidikan_Tinggi_Malaysia.svg?width=256",
    "https://www.google.com/s2/favicons?domain=mohe.gov.my&sz=256",
  ],
  "ptpk-skill-training-loan": [
    "https://commons.wikimedia.org/wiki/Special:FilePath/PTPK_Logo.png?width=256",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Logo_ptpk2.png?width=256",
    "https://www.google.com/s2/favicons?domain=ptpk.gov.my&sz=256",
  ],
};

let fixed = 0;
const stillMissing = [];

for (const [slug, urls] of Object.entries(MISS_SOURCES)) {
  let saved = false;
  for (const url of urls) {
    try {
      const res = await fetch(url, {
        redirect: "follow",
        signal: AbortSignal.timeout(10000),
        headers: { "User-Agent": "Mozilla/5.0 SiswaMYLogoFetcher/1.0" },
      });
      if (!res.ok) continue;
      const ct = (res.headers.get("content-type") || "").toLowerCase();
      if (ct.includes("text/html") || ct.includes("application/json")) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 250) continue;

      const ext = ct.includes("svg") || url.endsWith(".svg") ? "svg" : "png";
      fs.writeFileSync(path.join(outDir, `${slug}.${ext}`), buf);
      console.log(`OK   ${slug}.${ext} <- ${url}`);
      fixed++;
      saved = true;
      break;
    } catch {
      // try next URL
    }
  }
  if (!saved) {
    stillMissing.push(slug);
    console.log(`MISS ${slug}`);
  }
}

const allFiles = fs.readdirSync(outDir).filter((f) => /\.(png|svg)$/i.test(f));
const uniqueSlugs = new Set(allFiles.map((f) => f.replace(/\.(png|svg)$/i, "")));
console.log(`\nRecovered ${fixed}/10. Total unique logos in public/logos/: ${uniqueSlugs.size}/57`);
if (stillMissing.length) console.log("Still missing:", stillMissing.join(", "));

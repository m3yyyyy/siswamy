import fs from "node:fs";
import path from "node:path";

const seed = JSON.parse(fs.readFileSync("data/seed_benefits.json", "utf8"));
const outDir = path.resolve("public/logos");
fs.mkdirSync(outDir, { recursive: true });

// Canonical agency domains & Wikipedia pages for all 57 Malaysian schemes
const AGENCY_MAP = {
  "kpt-bkoku-allowance": { domains: ["mohe.gov.my"], wiki: "Ministry_of_Higher_Education_(Malaysia)" },
  "kpm-form6-bap-aid": { domains: ["moe.gov.my"], wiki: "Ministry_of_Education_(Malaysia)" },
  "sara-student-credit": { domains: ["mykasih.com.my", "mof.gov.my"] },
  "selangor-hpipt-1000": { domains: ["selangor.gov.my", "hpipt.selangor.gov.my"] },
  "kelantan-maik-ipt-zakat": { domains: ["e-maik.my", "kelantan.gov.my"] },
  "sabah-budi-ipt-grant": { domains: ["sabah.gov.my", "budi.sabah.gov.my"] },
  "sarawak-yss-ipt-grant": { domains: ["yayasansarawak.org.my", "sarawak.gov.my"] },
  "johor-ypj-ipt-grant": { domains: ["ypj.gov.my", "johor.gov.my"] },
  "kedah-bakipt-sppnk": { domains: ["kedah.gov.my", "lbnk.kedah.gov.my"] },
  "penang-ibita-ipt-grant": { domains: ["penang.gov.my", "ibita.penang.gov.my"] },
  "perak-yayasan-perak-ipt": { domains: ["yayasanperak.gov.my", "perak.gov.my"] },
  "pahang-yayasan-pahang-ipt": { domains: ["yp.org.my", "pahang.gov.my"] },
  "terengganu-yt-ipt-grant": { domains: ["yt.gov.my", "terengganu.gov.my"] },
  "ns-yns-ipt-grant": { domains: ["yns.gov.my", "ns.gov.my"] },
  "melaka-tapem-ipt-grant": { domains: ["tapem.melaka.gov.my", "melaka.gov.my"] },
  "perlis-maips-ipt-zakat": { domains: ["maips.gov.my", "perlis.gov.my"] },
  "wp-ywp-maiwp-ipt-aid": { domains: ["yayasanwp.org.my", "maiwp.gov.my"] },
  "ptptn-wpp-first-class": { domains: ["ptptn.gov.my"], wiki: "National_Higher_Education_Fund_Corporation" },
  "lhdn-kwsp-working-student-relief": { domains: ["hasil.gov.my", "kwsp.gov.my"] },
  "pakej-rahmah-siswa-data": { domains: ["mcmc.gov.my", "kkd.gov.my"] },
  "rapid-pelajar-klang-valley": { domains: ["myrapid.com.my"], wiki: "Rapid_KL" },
  "flysiswa-madani-flight-voucher": { domains: ["mot.gov.my"], wiki: "Ministry_of_Transport_(Malaysia)" },
  "bas-my-concession-pass": { domains: ["apad.gov.my", "mot.gov.my"] },
  "github-student-developer-pack": { domains: ["education.github.com", "github.com"], wiki: "GitHub" },
  "edu-hardware-discounts-my": { domains: ["apple.com", "myunidays.com"], wiki: "Apple_Inc." },
  "rhb-mysiswa-debit-card": { domains: ["rhbgroup.com"], wiki: "RHB_Bank" },
  "foodbank-siswa-menu-rahmah": { domains: ["kpdn.gov.my"] },
  "kkm-rm1-clinic-dental": { domains: ["moh.gov.my"], wiki: "Ministry_of_Health_(Malaysia)" },
  "talian-heal-15555-nsrc-997": { domains: ["moh.gov.my", "bnm.gov.my"] },
  "mysip-internship-labour-rights": { domains: ["talentcorp.com.my", "mohr.gov.my"] },
  "upustaka-digital-library": { domains: ["u-pustaka.gov.my", "pnm.gov.my"] },
  "student-streaming-shopee-cinema": { domains: ["spotify.com", "shopee.com.my"] },
  "jpa-pkl-overseas": { domains: ["jpa.gov.my"], wiki: "Public_Service_Department_(Malaysia)" },
  "jpa-pidn-degree": { domains: ["jpa.gov.my"], wiki: "Public_Service_Department_(Malaysia)" },
  "jpa-jkpj-overseas": { domains: ["jpa.gov.my"], wiki: "Public_Service_Department_(Malaysia)" },
  "mara-ytp-foundation": { domains: ["mara.gov.my"], wiki: "Majlis_Amanah_Rakyat" },
  "mara-tesp-degree": { domains: ["mara.gov.my"], wiki: "Majlis_Amanah_Rakyat" },
  "kpt-mybrain-2-postgrad": { domains: ["mohe.gov.my"], wiki: "Ministry_of_Higher_Education_(Malaysia)" },
  "ktmb-myraillife-pass": { domains: ["ktmb.com.my"], wiki: "Keretapi_Tanah_Melayu" },
  "ktmb-student-icard": { domains: ["ktmb.com.my"], wiki: "Keretapi_Tanah_Melayu" },
  "jpj-mylesen-b2": { domains: ["jpj.gov.my"], wiki: "Road_Transport_Department_Malaysia" },
  "google-ai-plus-student": { domains: ["one.google.com", "google.com"], wiki: "Google" },
  "kpt-baucar-buku-madani": { domains: ["mohe.gov.my"], wiki: "Ministry_of_Higher_Education_(Malaysia)" },
  "lzs-bdpt-zakat-selangor": { domains: ["zakatselangor.com.my"] },
  "maiwp-bantuan-am-ipt": { domains: ["maiwp.gov.my"] },
  "maidam-ypm-bantuan-awal-ipt": { domains: ["maidam.gov.my"] },
  "mainpp-skim-permulaan-ipt": { domains: ["zakatpenang2u.com", "zakat.mainpp.gov.my", "mainpp.gov.my"] },
  "lznk-skim-agihan-awal-ipt": { domains: ["zakatkedah.com.my"] },
  "petronas-pesp-scholarship": { domains: ["petronas.com"], wiki: "Petronas" },
  "yayasan-uem-global-spm": { domains: ["yayasanuem.org", "uem.com.my"] },
  "yayasan-uem-wira-ipta": { domains: ["yayasanuem.org", "uem.com.my"] },
  "ybr-ppbu-convertible-loan": { domains: ["yayasanbankrakyat.com.my", "bankrakyat.com.my"] },
  "kpt-bka-ua-foundation": { domains: ["mohe.gov.my"], wiki: "Ministry_of_Higher_Education_(Malaysia)" },
  "kpt-bka-tvet-polytechnic": { domains: ["mypolycc.edu.my", "mohe.gov.my"] },
  "jpa-db40-tvet-diploma": { domains: ["jpa.gov.my"], wiki: "Public_Service_Department_(Malaysia)" },
  "kpt-bkpkk-kolej-komuniti": { domains: ["mypolycc.edu.my", "mohe.gov.my"] },
  "ptpk-skill-training-loan": { domains: ["ptpk.gov.my"] },
};

async function fetchBuffer(url, minBytes = 350) {
  try {
    const res = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
      headers: { "User-Agent": "Mozilla/5.0 SiswaMYLogoFetcher/1.0" },
    });
    if (!res.ok) return null;
    const ct = (res.headers.get("content-type") || "").toLowerCase();
    if (ct.includes("text/html") || ct.includes("application/json")) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return buf.length >= minBytes ? buf : null;
  } catch {
    return null;
  }
}

async function fetchFromWiki(title) {
  try {
    const api = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=pageimages&pithumbsize=256&format=json`;
    const res = await fetch(api, { signal: AbortSignal.timeout(7000) });
    if (!res.ok) return null;
    const json = await res.json();
    const pages = Object.values(json?.query?.pages || {});
    const thumb = pages[0]?.thumbnail?.source;
    if (!thumb) return null;
    return await fetchBuffer(thumb, 500);
  } catch {
    return null;
  }
}

async function scrapeSiteIcons(domain) {
  try {
    const res = await fetch(`https://${domain}`, {
      redirect: "follow",
      signal: AbortSignal.timeout(7000),
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    if (!res.ok) return null;
    const html = await res.text();
    const matches = [
      ...html.matchAll(/<link[^>]+rel=["'](?:apple-touch-icon|shortcut icon|icon)["'][^>]+href=["']([^"']+)["']/gi),
      ...html.matchAll(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["'](?:apple-touch-icon|shortcut icon|icon)["']/gi),
    ];
    for (const m of matches) {
      try {
        const iconUrl = new URL(m[1], `https://${domain}`).href;
        const buf = await fetchBuffer(iconUrl, 500);
        if (buf) return buf;
      } catch {}
    }
  } catch {}
  return null;
}

let ok = 0;
let missed = [];

for (const b of seed.benefits) {
  const dest = path.join(outDir, `${b.slug}.png`);
  const cfg = AGENCY_MAP[b.slug] || { domains: [] };
  let urlHost = null;
  try { urlHost = new URL(b.official_url).hostname; } catch {}

  const domains = [...new Set([...(cfg.domains || []), ...(urlHost ? [urlHost] : [])])];
  let buf = null;
  let sourceUsed = "";

  // 1. Try Wikimedia/Wikipedia official crest first (highest clarity)
  if (cfg.wiki) {
    buf = await fetchFromWiki(cfg.wiki);
    if (buf) sourceUsed = `wiki:${cfg.wiki}`;
  }

  // 2. Try Google high-res favicon (256px) on canonical domains
  if (!buf) {
    for (const d of domains) {
      buf = await fetchBuffer(`https://www.google.com/s2/favicons?domain=${encodeURIComponent(d)}&sz=256`, 500);
      if (buf) { sourceUsed = `google:${d}`; break; }
    }
  }

  // 3. Scrape apple-touch-icon / icon directly from official homepage HTML
  if (!buf) {
    for (const d of domains) {
      buf = await scrapeSiteIcons(d);
      if (buf) { sourceUsed = `html:${d}`; break; }
    }
  }

  // 4. Fallback to DuckDuckGo icon service
  if (!buf) {
    for (const d of domains) {
      buf = await fetchBuffer(`https://icons.duckduckgo.com/ip3/${encodeURIComponent(d)}.ico`, 300);
      if (buf) { sourceUsed = `ddg:${d}`; break; }
    }
  }

  if (buf) {
    fs.writeFileSync(dest, buf);
    ok++;
    console.log(`OK   ${b.slug} <- ${sourceUsed}`);
  } else {
    missed.push(b.slug);
    console.log(`MISS ${b.slug}`);
  }
}

console.log(`\nSaved ${ok}/${seed.benefits.length} official agency logos to public/logos/`);
if (missed.length) console.log("Missed:", missed.join(", "));

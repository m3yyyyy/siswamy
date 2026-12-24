import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;

  for (const rawLine of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

const REQUEST_TIMEOUT_MS = 10_000;
const CONCURRENCY = 5;
const USER_AGENT =
  "Mozilla/5.0 (compatible; SiswaMYLinkChecker/1.0; +https://siswamy.vercel.app)";

async function fetchWithTimeout(url, method) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method,
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "text/html,application/xhtml+xml,*/*;q=0.8",
      },
    });
    if (method === "GET") {
      try {
        await res.body?.cancel();
      } catch {
        // Ignore stream cancel errors
      }
    }
    return { status: res.status, error: null };
  } catch (err) {
    return {
      status: 0,
      error: err instanceof Error ? err.message : "Network error",
    };
  } finally {
    clearTimeout(timer);
  }
}

async function checkOfficialUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return { status: 0, error: `Unsupported protocol: ${parsed.protocol}` };
    }
  } catch {
    return { status: 0, error: "Invalid URL" };
  }

  const head = await fetchWithTimeout(rawUrl, "HEAD");
  if (head.status >= 200 && head.status < 400) {
    return head;
  }

  // Many .gov.my and Cloudflare-protected portals reject HEAD with 403/405/501
  return fetchWithTimeout(rawUrl, "GET");
}

async function main() {
  loadEnvLocal();
  const dryRun = process.argv.includes("--dry-run");

  const url = (
    process.env.SUPABASE_URL ??
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
    ""
  ).trim();
  const key = (
    process.env.SUPABASE_SECRET_KEY ??
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    ""
  ).trim();

  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL) or SUPABASE_SECRET_KEY."
    );
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: benefits, error } = await supabase
    .from("benefits")
    .select("id, slug, title_en, status, official_url")
    .order("slug", { ascending: true });

  if (error) {
    throw new Error(`Failed loading benefits: ${error.message}`);
  }

  const rows = benefits ?? [];
  const results = new Array(rows.length);
  let cursor = 0;

  console.log(
    `Checking ${rows.length} official URLs${dryRun ? " (DRY RUN — no DB writes)" : ""}...`
  );

  const workers = Array.from(
    { length: Math.min(CONCURRENCY, rows.length) },
    async () => {
      while (cursor < rows.length) {
        const idx = cursor++;
        const row = rows[idx];
        const check = await checkOfficialUrl(row.official_url);
        const checkedAt = new Date().toISOString();

        if (!dryRun) {
          const { error: updateErr } = await supabase
            .from("benefits")
            .update({
              last_link_status: check.status,
              last_link_checked_at: checkedAt,
            })
            .eq("id", row.id);

          if (updateErr) {
            console.warn(`DB update failed for ${row.slug}: ${updateErr.message}`);
          }
        }

        results[idx] = { ...row, ...check };
      }
    }
  );

  await Promise.all(workers);

  const ok = results.filter((r) => r.status >= 200 && r.status < 400);
  const blocked403 = results.filter((r) => r.status === 403);
  const broken = results.filter(
    (r) => r.status === 0 || (r.status >= 400 && r.status !== 403)
  );

  console.log("\n=== Link Check Summary ===");
  console.log(`OK (2xx-3xx): ${ok.length}`);
  console.log(`WAF/Bot check (403): ${blocked403.length}`);
  console.log(`Broken / Timeout (0, 404, 5xx, etc.): ${broken.length}`);

  if (blocked403.length > 0) {
    console.log("\n--- 403 (verify manually in browser) ---");
    for (const r of blocked403) {
      console.log(`  [403] ${r.slug} -> ${r.official_url}`);
    }
  }

  if (broken.length > 0) {
    console.log("\n--- Broken / Unreachable ---");
    for (const r of broken) {
      const note = r.error ? ` (${r.error})` : "";
      console.log(`  [${r.status}] ${r.slug} -> ${r.official_url}${note}`);
    }
  }
}

main().catch((err) => {
  console.error("Link check failed:", err.message);
  process.exitCode = 1;
});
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

const EAST_MALAYSIA = new Set(["SBH", "SWK", "WPLB"]);
const MONTH_NAMES = [
  "",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function getMalaysiaDateParts(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kuala_Lumpur",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    isoDate: `${map.year}-${map.month}-${map.day}`,
  };
}

function parseIsoDateUtcMs(dateStr) {
  if (typeof dateStr !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return null;
  }
  const [y, m, d] = dateStr.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

function findDueDeadlines(benefit, today) {
  const deadlines = Array.isArray(benefit.deadlines) ? benefit.deadlines : [];
  const todayMs = Date.UTC(today.year, today.month - 1, today.day);
  const due = [];

  for (const dl of deadlines) {
    if (dl?.type === "FIXED_DATE" && dl.close_date) {
      const closeMs = parseIsoDateUtcMs(dl.close_date);
      if (closeMs === null) continue;
      const daysUntil = Math.round((closeMs - todayMs) / 86_400_000);
      if (daysUntil >= 0 && daysUntil <= 14) {
        const bucket = daysUntil <= 3 ? "3d" : daysUntil <= 7 ? "7d" : "14d";
        due.push({
          key: `fixed:${dl.close_date}:${bucket}`,
          label: `Closes in ${daysUntil} day${daysUntil === 1 ? "" : "s"} (${dl.close_date})`,
          note: dl.notes_en || "",
        });
      }
    } else if (
      dl?.type === "RECURRING_ANNUAL" &&
      Array.isArray(dl.typical_months)
    ) {
      const targetWindows = [];
      if (today.day <= 7) {
        targetWindows.push({ year: today.year, month: today.month, prefix: "Now open" });
      }
      if (today.day >= 20) {
        const nextYear = today.month === 12 ? today.year + 1 : today.year;
        const nextMonth = today.month === 12 ? 1 : today.month + 1;
        targetWindows.push({
          year: nextYear,
          month: nextMonth,
          prefix: "Upcoming window",
        });
      }

      for (const win of targetWindows) {
        if (dl.typical_months.includes(win.month)) {
          const ym = `${win.year}-${String(win.month).padStart(2, "0")}`;
          due.push({
            key: `recurring:${ym}`,
            label: `${win.prefix}: ${MONTH_NAMES[win.month]} ${win.year}`,
            note: dl.notes_en || "",
          });
        }
      }
    }
  }

  return due;
}

function unwrapRule(raw) {
  if (!raw) return null;
  return Array.isArray(raw) ? (raw[0] ?? null) : raw;
}

function benefitMatchesSubscriber(benefit, sub) {
  const rule = unwrapRule(benefit.benefit_rules);
  if (!rule) return true;

  if (rule.state_mode === "HOME_STATE") {
    if (!sub.home_state) return false;
    if (!(rule.eligible_states ?? []).includes(sub.home_state)) return false;
  }

  if (rule.state_mode === "CAMPUS_STATE") {
    if (!sub.campus_state) return false;
    if (!(rule.eligible_states ?? []).includes(sub.campus_state)) return false;
  }

  if (rule.requires_inter_region_travel) {
    if (!sub.home_state || !sub.campus_state) return false;
    if (EAST_MALAYSIA.has(sub.home_state) === EAST_MALAYSIA.has(sub.campus_state)) {
      return false;
    }
  }

  return true;
}

async function sendTelegramMessage(botToken, chatId, text) {
  const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      link_preview_options: { is_disabled: true },
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Telegram API ${res.status}: ${body}`);
  }
}

async function main() {
  loadEnvLocal();
  const dryRun = process.argv.includes("--dry-run");
  const siteUrl = (process.env.SITE_URL ?? "https://siswamy.vercel.app").replace(
    /\/+$/,
    ""
  );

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
  const botToken = (process.env.TELEGRAM_BOT_TOKEN ?? "").trim();

  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL) or SUPABASE_SECRET_KEY."
    );
  }
  if (!dryRun && (!botToken || botToken.includes("PASTE_"))) {
    throw new Error("TELEGRAM_BOT_TOKEN is missing or still a placeholder.");
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const today = getMalaysiaDateParts();
  console.log(
    `SiswaMY Deadline Reminders — ${today.isoDate} (MYT)${dryRun ? " [DRY RUN]" : ""}`
  );

  const [benefitsRes, subsRes, logsRes] = await Promise.all([
    supabase
      .from("benefits")
      .select(
        "id, slug, title_en, status, official_url, deadlines, benefit_rules(state_mode, eligible_states, requires_inter_region_travel)"
      )
      .in("status", ["ACTIVE", "UPCOMING"]),
    supabase
      .from("telegram_subscriptions")
      .select("chat_id, home_state, campus_state")
      .eq("is_active", true),
    supabase
      .from("reminder_logs")
      .select("chat_id, benefit_id, reminder_key"),
  ]);

  if (benefitsRes.error) throw new Error(benefitsRes.error.message);
  if (subsRes.error) throw new Error(subsRes.error.message);
  if (logsRes.error) throw new Error(logsRes.error.message);

  const dueItems = [];
  for (const b of benefitsRes.data ?? []) {
    for (const match of findDueDeadlines(b, today)) {
      dueItems.push({ benefit: b, ...match });
    }
  }

  console.log(`Due/upcoming benefit windows matched: ${dueItems.length}`);
  for (const item of dueItems.slice(0, 12)) {
    console.log(`  - ${item.benefit.slug} | ${item.label} [${item.key}]`);
  }
  if (dueItems.length > 12) {
    console.log(`  ...and ${dueItems.length - 12} more`);
  }

  const subs = subsRes.data ?? [];
  console.log(`Active Telegram subscribers: ${subs.length}`);

  const sentSet = new Set(
    (logsRes.data ?? []).map(
      (l) => `${l.chat_id}:${l.benefit_id}:${l.reminder_key}`
    )
  );

  let planned = 0;
  let sent = 0;

  for (const sub of subs) {
    const relevant = dueItems.filter(
      (item) =>
        benefitMatchesSubscriber(item.benefit, sub) &&
        !sentSet.has(`${sub.chat_id}:${item.benefit.id}:${item.key}`)
    );

    if (relevant.length === 0) continue;
    planned += 1;

    const lines = [
      `SiswaMY Deadline Reminder (${today.isoDate})`,
      "",
      ...relevant.slice(0, 8).map(
        (r) => `• ${r.benefit.title_en}\n  ${r.label}\n  ${siteUrl}/benefits/${r.benefit.slug}`
      ),
    ];
    if (relevant.length > 8) {
      lines.push("", `...and ${relevant.length - 8} more at ${siteUrl}`);
    }
    const message = lines.join("\n");

    if (dryRun) {
      console.log(
        `[DRY RUN] Would send ${relevant.length} item(s) to chat_id=${sub.chat_id}`
      );
      continue;
    }

    await sendTelegramMessage(botToken, sub.chat_id, message);

    const logRows = relevant.slice(0, 8).map((r) => ({
      chat_id: sub.chat_id,
      benefit_id: r.benefit.id,
      reminder_key: r.key,
    }));
    const { error: logErr } = await supabase.from("reminder_logs").insert(logRows);
    if (logErr) {
      console.warn(`Failed logging reminders for chat_id=${sub.chat_id}: ${logErr.message}`);
    }
    sent += 1;
  }

  console.log(
    dryRun
      ? `Dry run complete — ${planned} subscriber digest(s) would be sent.`
      : `Done — sent ${sent}/${planned} subscriber digest(s).`
  );
}

main().catch((err) => {
  console.error("Reminder job failed:", err.message);
  process.exitCode = 1;
});
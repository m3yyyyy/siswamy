export type UpdateSourceRoute = "/benefits" | "/certs" | "/tools" | "/compete" | "/career";

export interface PortalVisitRecord {
  id?: string;
  slug: string;
  title_en: string;
  title_ms: string;
  provider: string;
  route: Exclude<UpdateSourceRoute, "/tools">;
  official_url?: string;
  clickedAt: number;
}

const VISIT_SESSION_KEY = "siswamy_portal_visit_v1";
const COOLDOWN_STORAGE_KEY = "siswamy_portal_toast_cooldown_v1";
const SESSION_ACTED_KEY = "siswamy_portal_toast_acted_v1";

const MIN_AWAY_MS = 3_000;
const MAX_STALE_MS = 30 * 60 * 1000;
const SLUG_COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000; // 3 days per listing

export function recordPortalVisit(
  record: Omit<PortalVisitRecord, "clickedAt">
): void {
  if (typeof window === "undefined") return;
  try {
    const payload: PortalVisitRecord = {
      ...record,
      clickedAt: Date.now(),
    };
    sessionStorage.setItem(VISIT_SESSION_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }
}

export function clearPendingPortalVisit(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(VISIT_SESSION_KEY);
  } catch {
    // Ignore
  }
}

export function markToastCooldown(slug: string, markSessionActed = true): void {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(COOLDOWN_STORAGE_KEY);
    const map: Record<string, number> = raw ? JSON.parse(raw) : {};
    map[slug] = Date.now();
    localStorage.setItem(COOLDOWN_STORAGE_KEY, JSON.stringify(map));
    if (markSessionActed) {
      sessionStorage.setItem(SESSION_ACTED_KEY, "1");
    }
  } catch {
    // Ignore
  }
}

export function readEligiblePortalVisit(
  route: Exclude<UpdateSourceRoute, "/tools">
): PortalVisitRecord | null {
  if (typeof window === "undefined") return null;
  try {
    if (sessionStorage.getItem(SESSION_ACTED_KEY) === "1") return null;

    const raw = sessionStorage.getItem(VISIT_SESSION_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as PortalVisitRecord;
    if (!parsed || parsed.route !== route || !parsed.slug) return null;

    const elapsed = Date.now() - Number(parsed.clickedAt || 0);
    if (elapsed < MIN_AWAY_MS) return null;
    if (elapsed > MAX_STALE_MS) {
      sessionStorage.removeItem(VISIT_SESSION_KEY);
      return null;
    }

    const rawCd = localStorage.getItem(COOLDOWN_STORAGE_KEY);
    if (rawCd) {
      const cdMap = JSON.parse(rawCd) as Record<string, number>;
      const last = cdMap[parsed.slug];
      if (last && Date.now() - last < SLUG_COOLDOWN_MS) {
        return null;
      }
    }

    return parsed;
  } catch {
    return null;
  }
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type {
  GeoJSONSource,
  Map as MapLibreMap,
  Marker as MapLibreMarker,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { ArrowLeftRight, LocateFixed, Minus, Plane, Plus } from "lucide-react";
import MalaysiaCorridorMap from "@/components/MalaysiaCorridorMap";
import { EAST_MALAYSIA_SET } from "@/lib/benefits/malaysiaMapPaths";
import {
  STATE_OPTIONS,
  type MalaysianState,
  type MatchedBenefit,
  type StudentProfile,
} from "@/lib/benefits/types";
import { playUiSound } from "@/lib/ui/sound";

interface CartographicCorridorMapProps {
  profile: StudentProfile;
  onChangeHome: (state: MalaysianState) => void;
  onChangeCampus: (state: MalaysianState) => void;
  onSwapStates: () => void;
  onOpenProfile: () => void;
  lang: "en" | "ms";
  benefits?: MatchedBenefit[];
  onSelectBenefit?: (benefit: MatchedBenefit) => void;
  compact?: boolean;
}

const STATE_COORDS: Record<MalaysianState, [number, number]> = {
  PLS: [100.204, 6.445],
  KDH: [100.52, 6.02],
  PNG: [100.329, 5.414],
  PRK: [101.09, 4.72],
  KTN: [102.238, 5.75],
  TRG: [103.132, 5.18],
  PHG: [102.55, 3.78],
  SGR: [101.42, 3.12],
  WPKL: [101.687, 3.139],
  WPPJ: [101.696, 2.926],
  NSN: [102.08, 2.74],
  MLK: [102.25, 2.189],
  JHR: [103.52, 1.85],
  SWK: [112.4, 2.55],
  WPLB: [115.241, 5.283],
  SBH: [116.85, 5.6],
};

const WEST_COAST_STATES = new Set<MalaysianState>([
  "PLS",
  "KDH",
  "PNG",
  "PRK",
  "SGR",
  "MLK",
]);

function shouldOpenPinRight(
  state: MalaysianState,
  peerState: MalaysianState,
  sameState: boolean
): boolean {
  // Always keep SGR opening left so its label never covers KL / Putrajaya dots
  if (state === "SGR") return false;
  // Keep Sabah opening left so its pill stays inside the eastern map edge
  if (state === "SBH") return false;

  if (sameState) {
    return !WEST_COAST_STATES.has(state) && state !== "WPLB";
  }

  // Auto-flip the western pin to the left so labels open outward away from the arc
  return STATE_COORDS[state][0] > STATE_COORDS[peerState][0];
}

// Multi-anchor region points so clicking anywhere inside large states selects accurately
const REGION_ANCHORS: Array<{
  code: MalaysianState;
  lng: number;
  lat: number;
  maxDist: number;
}> = [
  { code: "PLS", lng: 100.204, lat: 6.445, maxDist: 0.42 },
  { code: "KDH", lng: 100.55, lat: 6.05, maxDist: 0.65 },
  { code: "KDH", lng: 100.78, lat: 5.72, maxDist: 0.5 },
  { code: "PNG", lng: 100.33, lat: 5.41, maxDist: 0.35 },
  { code: "PRK", lng: 101.09, lat: 4.85, maxDist: 0.72 },
  { code: "PRK", lng: 101.25, lat: 4.2, maxDist: 0.6 },
  { code: "PRK", lng: 101.18, lat: 5.45, maxDist: 0.55 },
  { code: "KTN", lng: 102.24, lat: 5.95, maxDist: 0.68 },
  { code: "KTN", lng: 102.05, lat: 5.12, maxDist: 0.68 },
  { code: "TRG", lng: 103.13, lat: 5.25, maxDist: 0.68 },
  { code: "TRG", lng: 103.28, lat: 4.45, maxDist: 0.62 },
  { code: "PHG", lng: 102.45, lat: 3.9, maxDist: 0.9 },
  { code: "PHG", lng: 103.18, lat: 3.65, maxDist: 0.78 },
  { code: "PHG", lng: 102.9, lat: 2.95, maxDist: 0.65 },
  { code: "WPKL", lng: 101.687, lat: 3.139, maxDist: 0.16 },
  { code: "WPPJ", lng: 101.696, lat: 2.926, maxDist: 0.14 },
  { code: "SGR", lng: 101.38, lat: 3.28, maxDist: 0.55 },
  { code: "SGR", lng: 101.55, lat: 2.98, maxDist: 0.42 },
  { code: "NSN", lng: 102.12, lat: 2.74, maxDist: 0.48 },
  { code: "MLK", lng: 102.26, lat: 2.22, maxDist: 0.38 },
  { code: "JHR", lng: 103.05, lat: 2.15, maxDist: 0.65 },
  { code: "JHR", lng: 103.72, lat: 1.68, maxDist: 0.72 },
  { code: "JHR", lng: 103.82, lat: 2.32, maxDist: 0.6 },
  { code: "SWK", lng: 110.35, lat: 1.55, maxDist: 1.35 },
  { code: "SWK", lng: 111.83, lat: 2.28, maxDist: 1.45 },
  { code: "SWK", lng: 113.35, lat: 2.85, maxDist: 1.5 },
  { code: "SWK", lng: 114.25, lat: 3.85, maxDist: 1.35 },
  { code: "SWK", lng: 115.25, lat: 4.55, maxDist: 0.75 },
  { code: "WPLB", lng: 115.241, lat: 5.283, maxDist: 0.28 },
  { code: "SBH", lng: 116.15, lat: 5.95, maxDist: 1.05 },
  { code: "SBH", lng: 116.85, lat: 5.45, maxDist: 1.15 },
  { code: "SBH", lng: 117.85, lat: 5.75, maxDist: 1.15 },
  { code: "SBH", lng: 118.1, lat: 4.55, maxDist: 1.05 },
];

const INITIAL_BOUNDS: [[number, number], [number, number]] = [
  [98.6, -2.6],
  [119.6, 8.6],
];

function findStateAtLngLat(lng: number, lat: number): MalaysianState | null {
  let bestCode: MalaysianState | null = null;
  let bestScore = Infinity;

  for (const a of REGION_ANCHORS) {
    const d = Math.hypot(lng - a.lng, lat - a.lat);
    if (d <= a.maxDist) {
      // Slightly prefer tight Federal Territories (KL, Putrajaya, Labuan) on direct hits
      const isFt = a.code === "WPKL" || a.code === "WPPJ" || a.code === "WPLB";
      const score = isFt && d <= 0.1 ? d * 0.65 : d;
      if (score < bestScore) {
        bestScore = score;
        bestCode = a.code;
      }
    }
  }
  return bestCode;
}

function getShortStateName(code: MalaysianState): string {
  const full = STATE_OPTIONS.find((s) => s.code === code)?.label ?? code;
  return full
    .replace("WP Kuala Lumpur", "KL")
    .replace("WP Putrajaya", "Putrajaya")
    .replace("WP Labuan", "Labuan")
    .replace("Negeri Sembilan", "N. Sembilan")
    .replace("Pulau Pinang", "Penang");
}

function buildCurvedRoute(
  from: [number, number],
  to: [number, number]
): [number, number][] {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);

  if (dist < 0.05) return [from, to];

  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;

  // Perpendicular normal vector so every route bows smoothly regardless of direction
  let nx = -dy / dist;
  let ny = dx / dist;
  if (Math.abs(dx) >= Math.abs(dy)) {
    if (ny < 0) {
      nx = -nx;
      ny = -ny;
    }
  } else if (nx > 0) {
    nx = -nx;
    ny = -ny;
  }

  const bend = Math.min(2.4, Math.max(0.28, dist * 0.2));
  const cx = mx + nx * bend;
  const cy = my + ny * bend;

  const pts: [number, number][] = [];
  const steps = 64;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const inv = 1 - t;
    const x = inv * inv * x1 + 2 * inv * t * cx + t * t * x2;
    const y = inv * inv * y1 + 2 * inv * t * cy + t * t * y2;
    pts.push([x, y]);
  }
  return pts;
}

function buildStatesFeatureCollection(
  homeState: MalaysianState,
  campusState: MalaysianState,
  hoveredState: MalaysianState | null
) {
  return {
    type: "FeatureCollection" as const,
    features: (Object.keys(STATE_COORDS) as MalaysianState[]).map((code) => ({
      type: "Feature" as const,
      properties: {
        code,
        isActive: code === homeState || code === campusState ? 1 : 0,
        isHovered: code === hoveredState ? 1 : 0,
        isEnclave: code === "WPKL" || code === "WPPJ" || code === "WPLB" ? 1 : 0,
      },
      geometry: {
        type: "Point" as const,
        coordinates: STATE_COORDS[code],
      },
    })),
  };
}

function applyEditorialStyle(map: MapLibreMap, isDark: boolean) {
  const style = map.getStyle();
  if (!style?.layers) return;

  const land = isDark ? "#1B2017" : "#EFECE4";
  const water = isDark ? "#0E110C" : "#FAF9F6";
  const landTint = isDark ? "#23291E" : "#E6E1D5";
  const borderMajor = isDark ? "#4C5444" : "#5D5B54";
  const borderMinor = isDark ? "#353C2F" : "#9E9A8E";

  for (const layer of style.layers) {
    const id = layer.id.toLowerCase();

    if (
      id === "corridor-route-glow" ||
      id === "corridor-route-core" ||
      id === "malaysia-states-dots"
    ) {
      continue;
    }

    if (layer.type === "symbol") {
      map.setLayoutProperty(layer.id, "visibility", "none");
      continue;
    }

    if (
      id.includes("road") ||
      id.includes("highway") ||
      id.includes("tunnel") ||
      id.includes("bridge") ||
      id.includes("rail") ||
      id.includes("aeroway") ||
      id.includes("building") ||
      id.includes("poi") ||
      id.includes("ferry")
    ) {
      map.setLayoutProperty(layer.id, "visibility", "none");
      continue;
    }

    if (layer.type === "background") {
      try {
        map.setPaintProperty(layer.id, "background-color", land);
      } catch {
        // Ignore
      }
      continue;
    }

    if (id.includes("water") && layer.type === "fill") {
      try {
        map.setPaintProperty(layer.id, "fill-color", water);
        map.setPaintProperty(
          layer.id,
          "fill-outline-color",
          isDark ? "#434C3C" : "#969184"
        );
      } catch {
        // Ignore
      }
      continue;
    }

    if (id.includes("waterway") && layer.type === "line") {
      map.setLayoutProperty(layer.id, "visibility", "none");
      continue;
    }

    if (
      (id.includes("landcover") ||
        id.includes("landuse") ||
        id.includes("park") ||
        id.includes("wood") ||
        id.includes("grass") ||
        id.includes("ice")) &&
      layer.type === "fill"
    ) {
      try {
        map.setPaintProperty(layer.id, "fill-color", landTint);
        map.setPaintProperty(layer.id, "fill-opacity", 0.52);
      } catch {
        // Ignore
      }
      continue;
    }

    if (id.includes("boundary") && layer.type === "line") {
      const isCountry =
        id.includes("country") || id.includes("2") || !id.includes("state");
      try {
        map.setPaintProperty(
          layer.id,
          "line-color",
          isCountry ? borderMajor : borderMinor
        );
        map.setPaintProperty(layer.id, "line-width", isCountry ? 1.15 : 0.75);
        map.setPaintProperty(layer.id, "line-opacity", isCountry ? 0.85 : 0.6);
      } catch {
        // Ignore
      }
    }
  }
}

function createPinMarkerElement(
  label: string,
  roleText: string,
  isDark: boolean,
  alignRight: boolean,
  onClick?: () => void
): HTMLDivElement {
  // Keep outer root without inline position so MapLibre's `.maplibregl-marker` stays `position: absolute`
  const root = document.createElement("div");
  root.style.width = "16px";
  root.style.height = "16px";
  root.style.cursor = onClick ? "pointer" : "default";

  if (onClick) {
    root.addEventListener("click", (e) => {
      e.stopPropagation();
      onClick();
    });
  }

  const inner = document.createElement("div");
  inner.style.position = "relative";
  inner.style.width = "100%";
  inner.style.height = "100%";
  root.appendChild(inner);

  const halo = document.createElement("span");
  halo.style.position = "absolute";
  halo.style.inset = "-7px";
  halo.style.borderRadius = "9999px";
  halo.style.background = isDark
    ? "rgba(79, 107, 255, 0.34)"
    : "rgba(2, 10, 253, 0.22)";
  halo.style.boxShadow = isDark
    ? "0 0 14px rgba(79, 107, 255, 0.65)"
    : "0 0 12px rgba(2, 10, 253, 0.45)";
  inner.appendChild(halo);

  const dot = document.createElement("span");
  dot.style.position = "absolute";
  dot.style.inset = "1px";
  dot.style.borderRadius = "9999px";
  dot.style.background = isDark ? "#4F6BFF" : "#020AFD";
  dot.style.border = `2.5px solid ${isDark ? "#0E110C" : "#FFFFFF"}`;
  dot.style.boxShadow = "0 2px 6px rgba(11, 14, 8, 0.28)";
  inner.appendChild(dot);

  const pill = document.createElement("div");
  pill.style.position = "absolute";
  pill.style.top = "50%";
  pill.style.transform = "translateY(-50%)";
  if (alignRight) {
    pill.style.left = "22px";
  } else {
    pill.style.right = "22px";
  }
  pill.style.whiteSpace = "nowrap";
  pill.style.display = "inline-flex";
  pill.style.alignItems = "center";
  pill.style.gap = "5px";
  pill.style.padding = "4px 10px";
  pill.style.borderRadius = "8px";
  pill.style.fontSize = "11.5px";
  pill.style.lineHeight = "1.2";
  pill.style.fontFamily = "var(--font-sans), system-ui, sans-serif";
  pill.style.background = isDark
    ? "rgba(19, 22, 16, 0.94)"
    : "rgba(255, 255, 255, 0.96)";
  pill.style.border = isDark
    ? "1px solid rgba(255, 255, 255, 0.14)"
    : "1px solid rgba(11, 14, 8, 0.1)";
  pill.style.boxShadow = "0 4px 14px rgba(11, 14, 8, 0.12)";
  pill.style.backdropFilter = "blur(8px)";

  const strong = document.createElement("span");
  strong.textContent = label;
  strong.style.fontWeight = "700";
  strong.style.color = isDark ? "#F4F4F2" : "#0B0E08";

  const sep = document.createElement("span");
  sep.textContent = "/";
  sep.style.color = isDark ? "#7C8275" : "#9E9A8E";

  const role = document.createElement("span");
  role.textContent = roleText;
  role.style.fontWeight = "500";
  role.style.color = isDark ? "#A8ADA2" : "#737372";

  pill.appendChild(strong);
  pill.appendChild(sep);
  pill.appendChild(role);
  inner.appendChild(pill);

  return root;
}

export default function CartographicCorridorMap(
  props: CartographicCorridorMapProps
) {
  const {
    profile,
    onChangeHome,
    onChangeCampus,
    onSwapStates,
    lang,
    compact = false,
  } = props;
  const boundsPadding = compact
    ? { top: 44, bottom: 16, left: 10, right: 10 }
    : { top: 52, bottom: 190, left: 20, right: 20 };
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<MapLibreMarker[]>([]);
  const maplibreglRef = useRef<typeof import("maplibre-gl") | null>(null);
  const selectTargetRef = useRef<"home" | "campus">("campus");
  const callbacksRef = useRef({ onChangeHome, onChangeCampus });

  const [selectTarget, setSelectTarget] = useState<"home" | "campus">("campus");
  const [hoveredState, setHoveredState] = useState<MalaysianState | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [isDark, setIsDark] = useState(false);

  const homeState = profile.home_state;
  const campusState = profile.campus_state;
  const sameState = homeState === campusState;
  const isInterRegion =
    EAST_MALAYSIA_SET.has(homeState) !== EAST_MALAYSIA_SET.has(campusState);

  useEffect(() => {
    selectTargetRef.current = selectTarget;
  }, [selectTarget]);

  useEffect(() => {
    callbacksRef.current = { onChangeHome, onChangeCampus };
  }, [onChangeHome, onChangeCampus]);

  const routeCoords = useMemo(() => {
    const from = STATE_COORDS[homeState];
    const to = STATE_COORDS[campusState];
    return buildCurvedRoute(from, to);
  }, [homeState, campusState]);

  // Track dark/light class changes on <html>
  useEffect(() => {
    const syncTheme = () => {
      setIsDark(document.documentElement.classList.contains("dark"));
    };
    syncTheme();
    const obs = new MutationObserver(syncTheme);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => obs.disconnect();
  }, []);

  // Initialize MapLibre GL once on client
  useEffect(() => {
    if (!containerRef.current || webglFailed) return;
    let cancelled = false;
    let map: MapLibreMap | null = null;

    async function init() {
      try {
        const mod = await import("maplibre-gl");
        if (cancelled || !containerRef.current) return;
        const maplibregl =
          "Map" in mod
            ? mod
            : (mod as unknown as { default: typeof import("maplibre-gl") })
                .default;
        maplibreglRef.current = maplibregl;

        // Required for MapLibre GL v6 under Next.js Turbopack
        if (typeof maplibregl.setWorkerUrl === "function") {
          const ver =
            typeof maplibregl.getVersion === "function"
              ? maplibregl.getVersion()
              : "6";
          const workerUrl = new URL(
            `/maplibre/maplibre-gl-worker.mjs?v=${ver}`,
            window.location.origin
          ).href;
          maplibregl.setWorkerUrl(workerUrl);
        }

        const instance = new maplibregl.Map({
          container: containerRef.current,
          style: "https://tiles.openfreemap.org/styles/positron",
          bounds: INITIAL_BOUNDS,
          fitBoundsOptions: {
            padding: boundsPadding,
          },
          minZoom: compact ? 2.4 : 3.2,
          maxZoom: 9.5,
          dragRotate: false,
          pitchWithRotate: false,
          attributionControl: { compact: true },
        });

        map = instance;
        mapRef.current = instance;

        if (typeof ResizeObserver !== "undefined" && containerRef.current) {
          const ro = new ResizeObserver(() => {
            instance.resize();
          });
          ro.observe(containerRef.current);
          instance.once("remove", () => ro.disconnect());
        }

        instance.on("style.load", () => {
          if (cancelled) return;
          const darkNow = document.documentElement.classList.contains("dark");
          applyEditorialStyle(instance, darkNow);

          if (!instance.getSource("corridor-route")) {
            instance.addSource("corridor-route", {
              type: "geojson",
              data: {
                type: "Feature",
                properties: {},
                geometry: {
                  type: "LineString",
                  coordinates: routeCoords,
                },
              },
            });

            instance.addLayer({
              id: "corridor-route-glow",
              type: "line",
              source: "corridor-route",
              layout: {
                "line-cap": "round",
                "line-join": "round",
              },
              paint: {
                "line-color": darkNow ? "#4F6BFF" : "#020AFD",
                "line-width": 10,
                "line-opacity": 0.22,
                "line-blur": 5,
              },
            });

            instance.addLayer({
              id: "corridor-route-core",
              type: "line",
              source: "corridor-route",
              layout: {
                "line-cap": "round",
                "line-join": "round",
              },
              paint: {
                "line-color": darkNow ? "#6C8CFF" : "#020AFD",
                "line-width": 3.2,
                "line-opacity": 0.92,
              },
            });
          }

          if (!instance.getSource("malaysia-states")) {
            instance.addSource("malaysia-states", {
              type: "geojson",
              data: buildStatesFeatureCollection(homeState, campusState, null),
            });

            instance.addLayer({
              id: "malaysia-states-dots",
              type: "circle",
              source: "malaysia-states",
              paint: {
                "circle-radius": [
                  "case",
                  ["==", ["get", "isHovered"], 1],
                  6.5,
                  ["==", ["get", "isActive"], 1],
                  4.5,
                  ["==", ["get", "isEnclave"], 1],
                  3.2,
                  4,
                ],
                "circle-color": [
                  "case",
                  ["==", ["get", "isHovered"], 1],
                  darkNow ? "#6C8CFF" : "#020AFD",
                  darkNow ? "#9A9A96" : "#5D5B54",
                ],
                "circle-opacity": [
                  "case",
                  ["==", ["get", "isActive"], 1],
                  0,
                  ["==", ["get", "isHovered"], 1],
                  0.95,
                  0.58,
                ],
                "circle-stroke-color": darkNow ? "#0E110C" : "#FFFFFF",
                "circle-stroke-width": [
                  "case",
                  ["==", ["get", "isActive"], 1],
                  0,
                  ["==", ["get", "isHovered"], 1],
                  1.5,
                  ["==", ["get", "isEnclave"], 1],
                  1.2,
                  1.5,
                ],
              },
            }, "corridor-route-glow");
          }

          setMapReady(true);
        });

        // Interactive region hover detection across all 16 Malaysian states
        instance.on("mousemove", (e) => {
          const found = findStateAtLngLat(e.lngLat.lng, e.lngLat.lat);
          setHoveredState((prev) => (prev === found ? prev : found));
          instance.getCanvas().style.cursor = found ? "pointer" : "grab";
        });

        instance.on("mouseout", () => {
          setHoveredState(null);
        });

        // Click any Malaysian state land area or pin to update Home or Campus
        instance.on("click", (e) => {
          const found = findStateAtLngLat(e.lngLat.lng, e.lngLat.lat);
          if (!found) return;
          playUiSound("tick");
          if (selectTargetRef.current === "home") {
            callbacksRef.current.onChangeHome(found);
          } else {
            callbacksRef.current.onChangeCampus(found);
          }
        });

        instance.on("error", () => {
          // Non-fatal tile hiccups should not destroy an initialized map
        });
      } catch {
        if (!cancelled) setWebglFailed(true);
      }
    }

    init();

    return () => {
      cancelled = true;
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      if (map) map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webglFailed]);

  // Re-tint basemap, arc & dots when theme toggles
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    applyEditorialStyle(map, isDark);
    if (map.getLayer("corridor-route-glow")) {
      map.setPaintProperty(
        "corridor-route-glow",
        "line-color",
        isDark ? "#4F6BFF" : "#020AFD"
      );
    }
    if (map.getLayer("corridor-route-core")) {
      map.setPaintProperty(
        "corridor-route-core",
        "line-color",
        isDark ? "#6C8CFF" : "#020AFD"
      );
    }
    if (map.getLayer("malaysia-states-dots")) {
      map.setPaintProperty("malaysia-states-dots", "circle-color", [
        "case",
        ["==", ["get", "isHovered"], 1],
        isDark ? "#6C8CFF" : "#020AFD",
        isDark ? "#9A9A96" : "#5D5B54",
      ]);
      map.setPaintProperty(
        "malaysia-states-dots",
        "circle-stroke-color",
        isDark ? "#0E110C" : "#FFFFFF"
      );
    }
  }, [isDark, mapReady]);

  // Keep 16-state dot source in sync with active corridor & hover
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const statesSrc = map.getSource("malaysia-states") as
      | GeoJSONSource
      | undefined;
    if (statesSrc) {
      statesSrc.setData(
        buildStatesFeatureCollection(homeState, campusState, hoveredState)
      );
    }
  }, [homeState, campusState, hoveredState, mapReady]);

  // Update GeoJSON arc + clickable HTML pin markers
  useEffect(() => {
    const map = mapRef.current;
    const maplibregl = maplibreglRef.current;
    if (!map || !maplibregl || !mapReady) return;

    const src = map.getSource("corridor-route") as GeoJSONSource | undefined;
    if (src) {
      src.setData({
        type: "Feature",
        properties: {},
        geometry: {
          type: "LineString",
          coordinates: sameState ? [] : routeCoords,
        },
      });
    }

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    const homeCoord = STATE_COORDS[homeState];
    const campusCoord = STATE_COORDS[campusState];

    const homeRight = shouldOpenPinRight(homeState, campusState, sameState);
    const homeEl = createPinMarkerElement(
      `${getShortStateName(homeState)} (${homeState})`,
      sameState
        ? lang === "ms"
          ? "Asal & Kampus"
          : "Home & Campus"
        : lang === "ms"
          ? "Asal"
          : "Home",
      isDark,
      homeRight,
      () => setSelectTarget("home")
    );

    const homeMarker = new maplibregl.Marker({
      element: homeEl,
      anchor: "center",
    })
      .setLngLat(homeCoord)
      .addTo(map);
    markersRef.current.push(homeMarker);

    if (!sameState) {
      const campusRight = shouldOpenPinRight(campusState, homeState, sameState);
      const campusEl = createPinMarkerElement(
        `${getShortStateName(campusState)} (${campusState})`,
        lang === "ms" ? "Kampus" : "Campus",
        isDark,
        campusRight,
        () => setSelectTarget("campus")
      );

      const campusMarker = new maplibregl.Marker({
        element: campusEl,
        anchor: "center",
      })
        .setLngLat(campusCoord)
        .addTo(map);
      markersRef.current.push(campusMarker);
    }
  }, [homeState, campusState, sameState, routeCoords, lang, isDark, mapReady]);

  function handleZoomIn() {
    mapRef.current?.zoomIn({ duration: 220 });
  }

  function handleZoomOut() {
    mapRef.current?.zoomOut({ duration: 220 });
  }

  function handleResetView() {
    mapRef.current?.fitBounds(INITIAL_BOUNDS, {
      padding: boundsPadding,
      duration: 380,
    });
  }

  if (webglFailed) {
    return <MalaysiaCorridorMap splitPane {...props} />;
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#FAF9F6] dark:bg-[#0E110C]">
      <div
        ref={containerRef}
        className="h-full w-full"
        aria-label={`Interactive Malaysia corridor map from ${homeState} to ${campusState}`}
      />

      {/* Minimal Top-Left Interactive Corridor Controls */}
      <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() =>
            setSelectTarget((prev) => (prev === "home" ? "campus" : "home"))
          }
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/92 px-3 py-1 text-[11px] font-semibold text-ink shadow-xs backdrop-blur-md transition hover:border-line-strong cursor-pointer"
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              selectTarget === "home"
                ? "bg-[#020AFD] dark:bg-[#4F6BFF]"
                : "bg-[#424E2D] dark:bg-[#8B915C]"
            }`}
          />
          <span>
            {selectTarget === "home"
              ? lang === "ms"
                ? "Klik Negeri: Asal"
                : "Click Region: Home"
              : lang === "ms"
                ? "Klik Negeri: Kampus"
                : "Click Region: Campus"}
          </span>
        </button>

        <button
          type="button"
          onClick={onSwapStates}
          className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-line bg-surface/92 px-2.5 py-1 text-[11px] font-semibold text-ink-secondary shadow-xs backdrop-blur-md transition hover:border-[#020AFD]/40 hover:text-ink cursor-pointer"
        >
          <ArrowLeftRight className="h-3 w-3" />
          <span>{lang === "ms" ? "Tukar" : "Swap"}</span>
        </button>

        {isInterRegion && (
          <span className="inline-flex items-center gap-1 rounded-full border border-[#020AFD]/25 bg-surface/92 px-2.5 py-1 text-[11px] font-semibold text-[#020AFD] shadow-xs backdrop-blur-md dark:border-[#4F6BFF]/35 dark:text-[#A5B8FF]">
            <Plane className="h-3 w-3" />
            <span>FlySiswa</span>
          </span>
        )}
      </div>

      {/* Live Hovered State Pill */}
      {hoveredState && (
        <div className="pointer-events-none absolute left-3 top-12 z-10 inline-flex items-center gap-1.5 rounded-full border border-line bg-[#0B0E08]/90 px-2.5 py-1 text-[11px] font-semibold text-white shadow-md backdrop-blur-md dark:bg-[#F4F4F2]/95 dark:text-[#0B0E08]">
          <span>
            {getShortStateName(hoveredState)} ({hoveredState})
          </span>
          <span className="opacity-55">/</span>
          <span className="font-normal opacity-85">
            {selectTarget === "home"
              ? lang === "ms"
                ? "Klik untuk set Asal"
                : "Click to set Home"
              : lang === "ms"
                ? "Klik untuk set Kampus"
                : "Click to set Campus"}
          </span>
        </div>
      )}

      {/* Minimal Top-Right Zoom & Reset Controls */}
      <div className="absolute right-3 top-3 z-10 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label="Zoom in map"
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-surface/92 text-ink-secondary shadow-2xs backdrop-blur-md transition hover:border-line-strong hover:text-ink cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          aria-label="Zoom out map"
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-surface/92 text-ink-secondary shadow-2xs backdrop-blur-md transition hover:border-line-strong hover:text-ink cursor-pointer"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={handleResetView}
          title={lang === "ms" ? "Reset paparan penuh Malaysia" : "Reset full Malaysia view"}
          aria-label="Reset full Malaysia view"
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-surface/92 text-ink-secondary shadow-2xs backdrop-blur-md transition hover:border-line-strong hover:text-ink cursor-pointer"
        >
          <LocateFixed className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

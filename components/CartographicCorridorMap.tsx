"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type {
  GeoJSONSource,
  Map as MapLibreMap,
  Marker as MapLibreMarker,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { ArrowLeftRight, ChevronDown, GraduationCap, LocateFixed, Minus, Plane, Plus, Search, X } from "lucide-react";
import MalaysiaCorridorMap from "@/components/MalaysiaCorridorMap";
import { EAST_MALAYSIA_SET } from "@/lib/benefits/malaysiaMapPaths";
import { CAMPUS_CLUSTERS, UNIVERSITY_PRESETS, getUniversityPresetById, type UniversityPreset } from "@/lib/benefits/universityPresets";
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
  selectedUniId?: string | null;
  onSelectUniversity?: (preset: UniversityPreset | null) => void;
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
      // Slightly prefer tight territories (KL, Putrajaya, Labuan, Penang) only on direct hits
      const score = d;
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
  const campusMarkersRef = useRef<MapLibreMarker[]>([]);
  const uniMenuRef = useRef<HTMLDivElement>(null);
  const lastMarkerClickAtRef = useRef<number>(0);
  const [mapZoom, setMapZoom] = useState(4.6);
  const [hoveredUni, setHoveredUni] = useState<UniversityPreset | null>(null);
  const [hoveredClusterLabel, setHoveredClusterLabel] = useState<string | null>(null);
  const [uniMenuOpen, setUniMenuOpen] = useState(false);
  const [uniQuery, setUniQuery] = useState("");
  const selectedUniPreset = useMemo(
    () => getUniversityPresetById(props.selectedUniId),
    [props.selectedUniId]
  );
  const activeUniPreset =
    selectedUniPreset && selectedUniPreset.campusState === props.profile.campus_state
      ? selectedUniPreset
      : null;
  const filteredPresets = useMemo(() => {
    const q = uniQuery.trim().toLowerCase();
    if (!q) return UNIVERSITY_PRESETS;
    return UNIVERSITY_PRESETS.filter((u) =>
      `${u.shortLabel} ${u.fullName} ${u.campusState} ${u.institutionType}`.toLowerCase().includes(q)
    );
  }, [uniQuery]);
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
          maxZoom: 10.5,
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
                  ["==", ["get", "isEnclave"], 1],
                  0,
                  0,
                ],
                "circle-stroke-color": darkNow ? "#0E110C" : "#FFFFFF",
                "circle-stroke-width": [
                  "case",
                  ["==", ["get", "isActive"], 1],
                  0,
                  ["==", ["get", "isHovered"], 1],
                  1.5,
                  ["==", ["get", "isEnclave"], 1],
                  0,
                  0,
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
          if (Date.now() - lastMarkerClickAtRef.current < 260) return;
          if (e.originalEvent?.target && e.originalEvent.target !== instance.getCanvas()) return;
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
    const homeCoord: [number, number] =
      sameState && activeUniPreset
        ? [activeUniPreset.lng, activeUniPreset.lat]
        : STATE_COORDS[homeState];
    const campusCoord: [number, number] = activeUniPreset
      ? [activeUniPreset.lng, activeUniPreset.lat]
      : STATE_COORDS[campusState];
    const activeRoute = sameState ? [] : buildCurvedRoute(homeCoord, campusCoord);

    if (src) {
      src.setData({
        type: "Feature",
        properties: {},
        geometry: {
          type: "LineString",
          coordinates: activeRoute,
        },
      });
    }

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    const homeRight =
      sameState && activeUniPreset?.labelSide
        ? activeUniPreset.labelSide !== "left"
        : homeCoord[0] < 113;
    const homeEl = createPinMarkerElement(
      sameState && activeUniPreset
        ? `${activeUniPreset.shortLabel} (${homeState})`
        : `${getShortStateName(homeState)} (${homeState})`,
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
      const campusRight = activeUniPreset?.labelSide ? activeUniPreset.labelSide !== "left" : campusCoord[0] < 113;
      const campusEl = createPinMarkerElement(
        activeUniPreset
          ? `${activeUniPreset.shortLabel} (${campusState})`
          : `${getShortStateName(campusState)} (${campusState})`,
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
  }, [homeState, campusState, sameState, routeCoords, lang, isDark, mapReady, activeUniPreset]);

  // Track zoom level (only re-renders when crossing cluster breakpoints)
  useEffect(() => {
    const map = mapRef.current;
    if (!mapReady || !map) return;
    const syncZoom = () => {
      const z = map.getZoom();
      setMapZoom((prev) => {
        const prevKey = CAMPUS_CLUSTERS.map((c) => (prev >= c.expandZoom ? "1" : "0")).join("-");
        const nextKey = CAMPUS_CLUSTERS.map((c) => (z >= c.expandZoom ? "1" : "0")).join("-");
        return prevKey === nextKey ? prev : z;
      });
    };
    syncZoom();
    map.on("zoom", syncZoom);
    map.on("zoomend", syncZoom);
    return () => {
      map.off("zoom", syncZoom);
      map.off("zoomend", syncZoom);
    };
  }, [mapReady]);

  // Hide raw state center dots inside clusters once expanded so no stray dots appear
  useEffect(() => {
    const map = mapRef.current;
    if (!mapReady || !map || !map.getLayer("malaysia-states-dots")) return;
    const hiddenCodes: string[] = [];
    const kv = CAMPUS_CLUSTERS.find((c) => c.id === "klang_valley");
    const ktn = CAMPUS_CLUSTERS.find((c) => c.id === "kelantan");
    if (kv && mapZoom >= kv.expandZoom) hiddenCodes.push("SGR", "WPKL", "WPPJ");
    if (ktn && mapZoom >= ktn.expandZoom) hiddenCodes.push("KTN");
    map.setFilter(
      "malaysia-states-dots",
      hiddenCodes.length > 0
        ? ["!", ["in", ["get", "code"], ["literal", hiddenCodes]]]
        : ["has", "code"]
    );
  }, [mapReady, mapZoom]);

  // Close campus dropdown on outside click or Escape
  useEffect(() => {
    if (!uniMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (uniMenuRef.current && !uniMenuRef.current.contains(e.target as Node)) {
        setUniMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setUniMenuOpen(false);
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [uniMenuOpen]);

  // Render exact-location campus pins + zoom-aware clusters
  useEffect(() => {
    const map = mapRef.current;
    if (!mapReady || !map || !props.onSelectUniversity) return;
    let cancelled = false;

    const clearCampusMarkers = () => {
      campusMarkersRef.current.forEach((m) => m.remove());
      campusMarkersRef.current = [];
    };

    import("maplibre-gl").then(({ Marker }) => {
      if (cancelled || !mapRef.current) return;
      const liveMap = mapRef.current;
      clearCampusMarkers();

      const hCoord = STATE_COORDS[homeState];
      const cCoord: [number, number] = activeUniPreset
        ? [activeUniPreset.lng, activeUniPreset.lat]
        : STATE_COORDS[campusState];

      const stopBubbleAndStamp = (e: Event) => {
        lastMarkerClickAtRef.current = Date.now();
        e.stopPropagation();
      };

      const expandedSet = new Set<string>();
      for (const c of CAMPUS_CLUSTERS) {
        if (mapZoom >= c.expandZoom) {
          expandedSet.add(c.id);
        } else {
          const members = UNIVERSITY_PRESETS.filter((u) => u.cluster === c.id);
          const hasActive = members.some((u) => u.id === activeUniPreset?.id);

          const root = document.createElement("div");
          root.style.cssText = "display:flex;align-items:center;justify-content:center;";

          const btn = document.createElement("button");
          btn.type = "button";
          btn.setAttribute("aria-label", `${c.labelEn} (${members.length})`);
          btn.style.cssText = [
            "display:inline-flex",
            "align-items:center",
            "justify-content:center",
            "min-width:22px",
            "height:22px",
            "padding:0 6px",
            "border-radius:9999px",
            "font-size:10px",
            "font-weight:800",
            "cursor:pointer",
            "transform-origin:center",
            "transition:transform 140ms ease, box-shadow 140ms ease",
            hasActive
              ? "background:#4F6BFF;color:#FFFFFF;border:2px solid #FFFFFF;box-shadow:0 2px 10px rgba(79,107,255,0.55);"
              : isDark
                ? "background:rgba(79,107,255,0.28);color:#DCE4FF;border:1.5px solid #6C8CFF;box-shadow:0 2px 8px rgba(0,0,0,0.45);"
                : "background:rgba(2,10,253,0.14);color:#020AFD;border:1.5px solid #020AFD;box-shadow:0 2px 6px rgba(2,10,253,0.18);",
          ].join(";");
          btn.textContent = String(members.length);

          btn.addEventListener("pointerdown", stopBubbleAndStamp);
          btn.addEventListener("mousedown", stopBubbleAndStamp);
          btn.addEventListener("pointerup", stopBubbleAndStamp);
          btn.addEventListener("mouseup", stopBubbleAndStamp);
          btn.addEventListener("mouseenter", () => {
            btn.style.transform = "scale(1.14)";
            root.style.zIndex = "12";
            setHoveredClusterLabel(
              `${lang === "ms" ? c.labelMs : c.labelEn} (${members.length}) / ${
                lang === "ms" ? "Klik untuk zum" : "Click to zoom"
              }`
            );
          });
          btn.addEventListener("mouseleave", () => {
            btn.style.transform = "scale(1)";
            root.style.zIndex = hasActive ? "8" : "5";
            setHoveredClusterLabel(null);
          });
          btn.addEventListener("click", (e) => {
            stopBubbleAndStamp(e);
            playUiSound("tick");
            setHoveredClusterLabel(null);
            liveMap.fitBounds(c.bounds, {
              padding: {
                top: 62,
                right: 44,
                bottom: props.compact ? 36 : 128,
                left: 44,
              },
              duration: 550,
            });
          });

          root.appendChild(btn);

          // If a university in this cluster is active, anchor the badge opposite the route exit
          // directly above or below the active dot so it never covers the label or arc.
          let anchorLngLat: [number, number] = c.center;
          let markerOffset: [number, number] = [0, 0];
          if (hasActive && activeUniPreset) {
            anchorLngLat = [activeUniPreset.lng, activeUniPreset.lat];
            const routeExitsUp = !sameState && hCoord[1] > activeUniPreset.lat;
            markerOffset = routeExitsUp ? [0, 26] : [0, -26];
          } else {
            const nearHome =
              Math.hypot(c.center[0] - hCoord[0], c.center[1] - hCoord[1]) < 0.45;
            const nearCampus =
              !sameState &&
              Math.hypot(c.center[0] - cCoord[0], c.center[1] - cCoord[1]) < 0.45;
            if (nearHome || nearCampus) {
              const routeExitsUp = !sameState && hCoord[1] > c.center[1];
              markerOffset = routeExitsUp ? [0, 26] : [0, -26];
            }
          }

          const marker = new Marker({
            element: root,
            anchor: "center",
            offset: markerOffset,
          })
            .setLngLat(anchorLngLat)
            .addTo(liveMap);
          marker.getElement().style.zIndex = hasActive ? "8" : "5";
          campusMarkersRef.current.push(marker);
        }
      }

      for (const preset of UNIVERSITY_PRESETS) {
        if (preset.cluster && !expandedSet.has(preset.cluster)) continue;
        const isActive = activeUniPreset?.id === preset.id;
        // Skip duplicate dot when this university is already rendered as the active Campus or Home & Campus pin
        if (isActive) continue;
        const showLabel = Boolean(preset.cluster && expandedSet.has(preset.cluster));
        const side = preset.labelSide ?? "right";

        const root = document.createElement("div");
        root.style.cssText = "position:relative;width:26px;height:26px;";

        // Generous 26x26 transparent hit box so standalone dots are easy to click accurately
        const wrap = document.createElement("button");
        wrap.type = "button";
        wrap.setAttribute(
          "aria-label",
          `${preset.fullName} (${preset.campusState}, ${preset.institutionType})`
        );
        wrap.style.cssText = [
          "position:relative",
          "display:flex",
          "align-items:center",
          "justify-content:center",
          "width:26px",
          "height:26px",
          "background:transparent",
          "border:none",
          "padding:0",
          "cursor:pointer",
        ].join(";");

        const dot = document.createElement("span");
        dot.style.cssText = [
          "display:block",
          "width:10px",
          "height:10px",
          "border-radius:9999px",
          "transform-origin:center",
          "transition:transform 140ms ease, box-shadow 140ms ease",
          isDark
            ? "background:#8BA0FF;border:1.5px solid #0E110C;box-shadow:0 1px 6px rgba(0,0,0,0.6);"
            : "background:#020AFD;border:1.5px solid #FFFFFF;box-shadow:0 1px 4px rgba(2,10,253,0.32);",
        ].join(";");
        wrap.appendChild(dot);

        let lbl: HTMLSpanElement | null = null;
        if (showLabel) {
          lbl = document.createElement("span");
          lbl.textContent = preset.shortLabel;
          let posCss = "left:21px;top:50%;transform:translateY(-50%);";
          if (side === "left") {
            posCss = "right:21px;top:50%;transform:translateY(-50%);";
          } else if (side === "top") {
            posCss = "bottom:21px;left:50%;transform:translateX(-50%);";
          } else if (side === "bottom") {
            posCss = "top:21px;left:50%;transform:translateX(-50%);";
          }
          lbl.style.cssText = [
            "position:absolute",
            posCss,
            "white-space:nowrap",
            "border-radius:9999px",
            "padding:2px 7px",
            "font-size:10px",
            "font-weight:700",
            "line-height:1.35",
            "pointer-events:auto",
            "transition:border-color 140ms ease, background-color 140ms ease, color 140ms ease",
            isDark
              ? "background:rgba(14,17,12,0.92);color:#E8ECE6;border:1px solid rgba(255,255,255,0.16);"
              : "background:rgba(255,255,255,0.95);color:#111510;border:1px solid rgba(0,0,0,0.14);",
          ].join(";");
          wrap.appendChild(lbl);
        }

        // Only scale the dot and highlight label border on hover (keeps label text crisp & steady)
        const setHoveredStyle = (hovered: boolean) => {
          dot.style.transform = hovered ? "scale(1.28)" : "scale(1)";
          dot.style.boxShadow = hovered
            ? "0 0 0 4px rgba(79,107,255,0.32)"
            : isDark
              ? "0 1px 6px rgba(0,0,0,0.6)"
              : "0 1px 4px rgba(2,10,253,0.32)";
          if (lbl) {
            lbl.style.borderColor = hovered
              ? isDark
                ? "#7E96FF"
                : "#020AFD"
              : isDark
                ? "rgba(255,255,255,0.16)"
                : "rgba(0,0,0,0.14)";
          }
          root.style.zIndex = hovered ? "12" : showLabel ? "5" : "4";
          setHoveredUni(hovered ? preset : null);
        };

        wrap.addEventListener("pointerdown", stopBubbleAndStamp);
        wrap.addEventListener("mousedown", stopBubbleAndStamp);
        wrap.addEventListener("pointerup", stopBubbleAndStamp);
        wrap.addEventListener("mouseup", stopBubbleAndStamp);
        wrap.addEventListener("mouseenter", () => setHoveredStyle(true));
        wrap.addEventListener("mouseleave", () => setHoveredStyle(false));
        wrap.addEventListener("click", (e) => {
          stopBubbleAndStamp(e);
          playUiSound("switch");
          setHoveredUni(null);
          props.onSelectUniversity?.(preset);
        });

        root.appendChild(wrap);

        const marker = new Marker({
          element: root,
          anchor: "center",
        })
          .setLngLat([preset.lng, preset.lat])
          .addTo(liveMap);
        marker.getElement().style.zIndex = showLabel ? "5" : "4";
        campusMarkersRef.current.push(marker);
      }
    });

    return () => {
      cancelled = true;
      clearCampusMarkers();
    };
  }, [mapReady, mapZoom, isDark, lang, activeUniPreset, props.compact, props.onSelectUniversity, homeState, campusState, sameState]);

  function handleSelectPresetFromMenu(preset: UniversityPreset | null) {
    playUiSound("switch");
    setUniMenuOpen(false);
    setUniQuery("");
    props.onSelectUniversity?.(preset);
    if (preset && mapRef.current) {
      const homeCoord = STATE_COORDS[homeState];
      const campusCoord: [number, number] = [preset.lng, preset.lat];
      const dist = Math.hypot(campusCoord[0] - homeCoord[0], campusCoord[1] - homeCoord[1]);
      if (dist < 0.35) {
        mapRef.current.flyTo({ center: campusCoord, zoom: 9.8, duration: 550 });
      }
    }
  }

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

        {props.onSelectUniversity && (
          <div ref={uniMenuRef} className="pointer-events-auto relative">
            <button
              type="button"
              onClick={() => {
                playUiSound("tick");
                setUniMenuOpen((prev) => !prev);
              }}
              aria-expanded={uniMenuOpen}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold shadow-xs backdrop-blur-md transition cursor-pointer ${
                activeUniPreset
                  ? "border-[#020AFD]/45 bg-[#020AFD]/12 text-[#020AFD] dark:border-[#4F6BFF]/55 dark:bg-[#4F6BFF]/22 dark:text-[#C5D2FF]"
                  : "border-line bg-surface/92 text-ink-secondary hover:border-[#020AFD]/40 hover:text-ink"
              }`}
            >
              <GraduationCap className="h-3 w-3 shrink-0" />
              <span className="max-w-[110px] truncate">
                {activeUniPreset
                  ? activeUniPreset.shortLabel
                  : lang === "ms"
                    ? "Kampus"
                    : "Campuses"}
              </span>
              <ChevronDown className="h-3 w-3 shrink-0 opacity-70" />
            </button>

            {uniMenuOpen && (
              <div className="absolute left-0 top-9 z-30 w-60 overflow-hidden rounded-2xl border border-line-strong bg-surface/98 shadow-2xl backdrop-blur-md">
                <div className="flex items-center gap-1.5 border-b border-line px-2.5 py-2">
                  <Search className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                  <input
                    type="text"
                    value={uniQuery}
                    onChange={(e) => setUniQuery(e.target.value)}
                    placeholder={lang === "ms" ? "Cari kampus..." : "Find campus..."}
                    className="w-full bg-transparent text-xs text-ink placeholder:text-ink-muted focus:outline-none"
                  />
                  {uniQuery && (
                    <button
                      type="button"
                      onClick={() => setUniQuery("")}
                      aria-label="Clear search"
                      className="text-ink-muted hover:text-ink cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                <div className={`overflow-y-auto p-1.5 ${props.compact ? "max-h-[168px]" : "max-h-[250px]"}`}>
                  {activeUniPreset && !uniQuery && (
                    <button
                      type="button"
                      onClick={() => handleSelectPresetFromMenu(null)}
                      className="mb-1 flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium text-ink-muted transition hover:bg-elevated hover:text-ink cursor-pointer"
                    >
                      <span>{lang === "ms" ? "Kosongkan pilihan kampus" : "Clear campus pin"}</span>
                      <X className="h-3 w-3" />
                    </button>
                  )}
                  {filteredPresets.length === 0 ? (
                    <p className="px-2.5 py-3 text-center text-[11px] text-ink-muted">
                      {lang === "ms" ? "Tiada kampus ditemui" : "No campus found"}
                    </p>
                  ) : (
                    filteredPresets.map((preset) => {
                      const active = activeUniPreset?.id === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleSelectPresetFromMenu(active ? null : preset)}
                          className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] transition cursor-pointer ${
                            active
                              ? "bg-[#020AFD] font-semibold text-white dark:bg-[#4F6BFF]"
                              : "text-ink hover:bg-elevated"
                          }`}
                        >
                          <span className="truncate font-medium">{preset.shortLabel}</span>
                          <span
                            className={`shrink-0 font-mono text-[9px] uppercase ${
                              active ? "text-white/85" : "text-ink-muted"
                            }`}
                          >
                            {preset.campusState}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {isInterRegion && (
          <span className="inline-flex items-center gap-1 rounded-full border border-[#020AFD]/25 bg-surface/92 px-2.5 py-1 text-[11px] font-semibold text-[#020AFD] shadow-xs backdrop-blur-md dark:border-[#4F6BFF]/35 dark:text-[#A5B8FF]">
            <Plane className="h-3 w-3" />
            <span>FlySiswa</span>
          </span>
        )}
      </div>

      {/* Live Hovered Campus / Cluster / State Pill */}
      {(hoveredUni || hoveredClusterLabel) ? (
        <div className="pointer-events-none absolute left-3 top-12 z-10 inline-flex items-center gap-1.5 rounded-full border border-line bg-[#0B0E08]/92 px-2.5 py-1 text-[11px] font-semibold text-white shadow-md backdrop-blur-md dark:bg-[#F4F4F2]/95 dark:text-[#0B0E08]">
          {hoveredUni ? (
            <>
              <span>{hoveredUni.fullName}</span>
              <span className="opacity-55">/</span>
              <span className="font-normal opacity-85">
                {hoveredUni.campusState} ({hoveredUni.institutionType})
              </span>
            </>
          ) : (
            <span>{hoveredClusterLabel}</span>
          )}
        </div>
      ) : hoveredState && (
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

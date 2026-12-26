"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { GeoJSONSource, Map as MapLibreMap, Marker as MapLibreMarker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import MalaysiaCorridorMap from "@/components/MalaysiaCorridorMap";
import {
  STATE_OPTIONS,
  type MalaysianState,
  type MatchedBenefit,
  type StudentProfile,
} from "@/lib/benefits/types";

interface CartographicCorridorMapProps {
  profile: StudentProfile;
  onChangeHome: (state: MalaysianState) => void;
  onChangeCampus: (state: MalaysianState) => void;
  onSwapStates: () => void;
  onOpenProfile: () => void;
  lang: "en" | "ms";
  benefits?: MatchedBenefit[];
  onSelectBenefit?: (benefit: MatchedBenefit) => void;
}

const STATE_COORDS: Record<MalaysianState, [number, number]> = {
  PLS: [100.204, 6.445],
  KDH: [100.368, 6.121],
  PNG: [100.329, 5.414],
  PRK: [101.09, 4.597],
  KTN: [102.238, 5.975],
  TRG: [103.132, 5.311],
  PHG: [102.435, 3.812],
  SGR: [101.518, 3.073],
  WPKL: [101.687, 3.139],
  WPPJ: [101.696, 2.926],
  NSN: [101.942, 2.725],
  MLK: [102.25, 2.189],
  JHR: [103.761, 1.492],
  SWK: [111.83, 2.30],
  WPLB: [115.241, 5.283],
  SBH: [116.55, 5.65],
};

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

  if (dist < 0.05) {
    return [from, to];
  }

  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;

  // Cross-sea route curves gracefully upward; intra-peninsular curves slightly westward
  const isCrossSea = Math.abs(dx) > 4.5;
  let cx: number;
  let cy: number;
  if (isCrossSea) {
    cx = mx;
    cy = Math.max(y1, y2) + Math.min(2.6, Math.max(1.2, dist * 0.16));
  } else {
    cx = mx - Math.min(1.05, Math.max(0.35, dist * 0.24));
    cy = my + 0.12;
  }

  const pts: [number, number][] = [];
  const steps = 48;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const inv = 1 - t;
    const x = inv * inv * x1 + 2 * inv * t * cx + t * t * x2;
    const y = inv * inv * y1 + 2 * inv * t * cy + t * t * y2;
    pts.push([x, y]);
  }
  return pts;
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
        // Ignore paint property mismatch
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
  alignRight: boolean
): HTMLDivElement {
  const root = document.createElement("div");
  root.style.position = "relative";
  root.style.width = "16px";
  root.style.height = "16px";
  root.style.pointerEvents = "none";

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
  root.appendChild(halo);

  const dot = document.createElement("span");
  dot.style.position = "absolute";
  dot.style.inset = "1px";
  dot.style.borderRadius = "9999px";
  dot.style.background = isDark ? "#4F6BFF" : "#020AFD";
  dot.style.border = `2.5px solid ${isDark ? "#0E110C" : "#FFFFFF"}`;
  dot.style.boxShadow = "0 2px 6px rgba(11, 14, 8, 0.28)";
  root.appendChild(dot);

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
    : "rgba(255, 255, 255, 0.95)";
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
  sep.textContent = "·";
  sep.style.color = isDark ? "#7C8275" : "#9E9A8E";

  const role = document.createElement("span");
  role.textContent = roleText;
  role.style.fontWeight = "500";
  role.style.color = isDark ? "#A8ADA2" : "#737372";

  pill.appendChild(strong);
  pill.appendChild(sep);
  pill.appendChild(role);
  root.appendChild(pill);

  return root;
}

export default function CartographicCorridorMap(
  props: CartographicCorridorMapProps
) {
  const { profile, lang } = props;
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<MapLibreMarker[]>([]);
  const maplibreglRef = useRef<typeof import("maplibre-gl") | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [isDark, setIsDark] = useState(false);

  const homeState = profile.home_state;
  const campusState = profile.campus_state;
  const sameState = homeState === campusState;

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

        // Required for MapLibre GL v6 under Next.js Turbopack so tiles & GeoJSON load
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
          bounds: [
            [98.6, -2.6],
            [119.6, 8.6],
          ],
          fitBoundsOptions: {
            padding: { top: 28, bottom: 180, left: 18, right: 18 },
          },
          minZoom: 3.8,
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

          setMapReady(true);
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
      if (map) {
        map.remove();
      }
      mapRef.current = null;
      setMapReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webglFailed]);

  // Re-tint basemap & arc when theme toggles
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
  }, [isDark, mapReady]);

  // Update GeoJSON arc + crisp HTML pin markers whenever corridor, language or theme changes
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

    const homeRight = homeCoord[0] < 113;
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
      homeRight
    );

    const homeMarker = new maplibregl.Marker({
      element: homeEl,
      anchor: "center",
    })
      .setLngLat(homeCoord)
      .addTo(map);
    markersRef.current.push(homeMarker);

    if (!sameState) {
      const campusRight = campusCoord[0] < 113;
      const campusEl = createPinMarkerElement(
        `${getShortStateName(campusState)} (${campusState})`,
        lang === "ms" ? "Kampus" : "Campus",
        isDark,
        campusRight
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
    </div>
  );
}

import type { InstitutionType, MalaysianState } from "@/lib/benefits/types";

export type CampusClusterId = "klang_valley" | "kelantan";
export type CampusLabelSide = "left" | "right" | "top" | "bottom";

export interface UniversityPreset {
  id: string;
  shortLabel: string;
  fullName: string;
  campusState: MalaysianState;
  institutionType: InstitutionType;
  lng: number;
  lat: number;
  cluster?: CampusClusterId;
  labelSide?: CampusLabelSide;
}

export interface CampusClusterMeta {
  id: CampusClusterId;
  labelEn: string;
  labelMs: string;
  center: [number, number];
  bounds: [[number, number], [number, number]];
  expandZoom: number;
}

export const CAMPUS_CLUSTERS: CampusClusterMeta[] = [
  {
    id: "klang_valley",
    labelEn: "Klang Valley Campuses",
    labelMs: "Kampus Lembah Klang",
    center: [101.62, 3.065],
    bounds: [
      [101.28, 2.84],
      [101.94, 3.32],
    ],
    expandZoom: 8.8,
  },
  {
    id: "kelantan",
    labelEn: "Kelantan Campuses",
    labelMs: "Kampus Kelantan",
    center: [102.35, 5.88],
    bounds: [
      [102.08, 5.62],
      [102.62, 6.14],
    ],
    expandZoom: 7.2,
  },
];

export const UNIVERSITY_PRESETS: UniversityPreset[] = [
  {
    id: "uitm-shah-alam",
    shortLabel: "UiTM Shah Alam",
    fullName: "UiTM Shah Alam",
    campusState: "SGR",
    institutionType: "IPTA",
    lng: 101.497,
    lat: 3.070,
    cluster: "klang_valley",
    labelSide: "left",
  },
  {
    id: "uitm-puncak-alam",
    shortLabel: "UiTM Puncak Alam",
    fullName: "UiTM Puncak Alam",
    campusState: "SGR",
    institutionType: "IPTA",
    lng: 101.451,
    lat: 3.195,
    cluster: "klang_valley",
    labelSide: "left",
  },
  {
    id: "uitm-machang",
    shortLabel: "UiTM Machang",
    fullName: "UiTM Machang",
    campusState: "KTN",
    institutionType: "IPTA",
    lng: 102.273,
    lat: 5.757,
    cluster: "kelantan",
    labelSide: "left",
  },
  {
    id: "um-kl",
    shortLabel: "UM",
    fullName: "Universiti Malaya (UM)",
    campusState: "WPKL",
    institutionType: "IPTA",
    lng: 101.653,
    lat: 3.120,
    cluster: "klang_valley",
    labelSide: "right",
  },
  {
    id: "utm-skudai",
    shortLabel: "UTM Skudai",
    fullName: "UTM Skudai",
    campusState: "JHR",
    institutionType: "IPTA",
    lng: 103.638,
    lat: 1.559,
  },
  {
    id: "usm-penang",
    shortLabel: "USM Penang",
    fullName: "USM Penang",
    campusState: "PNG",
    institutionType: "IPTA",
    lng: 100.302,
    lat: 5.356,
  },
  {
    id: "upm-serdang",
    shortLabel: "UPM Serdang",
    fullName: "UPM Serdang",
    campusState: "SGR",
    institutionType: "IPTA",
    lng: 101.709,
    lat: 2.999,
    cluster: "klang_valley",
    labelSide: "right",
  },
  {
    id: "ukm-bangi",
    shortLabel: "UKM Bangi",
    fullName: "UKM Bangi",
    campusState: "SGR",
    institutionType: "IPTA",
    lng: 101.778,
    lat: 2.929,
    cluster: "klang_valley",
    labelSide: "right",
  },
  {
    id: "iium-gombak",
    shortLabel: "IIUM Gombak",
    fullName: "IIUM Gombak",
    campusState: "SGR",
    institutionType: "IPTA",
    lng: 101.735,
    lat: 3.251,
    cluster: "klang_valley",
    labelSide: "right",
  },
  {
    id: "politeknik-sgr",
    shortLabel: "Politeknik",
    fullName: "Politeknik (Shah Alam / Premier)",
    campusState: "SGR",
    institutionType: "POLYTECHNIC",
    lng: 101.558,
    lat: 3.088,
    cluster: "klang_valley",
    labelSide: "bottom",
  },
  {
    id: "mmu-cyberjaya",
    shortLabel: "MMU Cyberjaya",
    fullName: "MMU Cyberjaya",
    campusState: "SGR",
    institutionType: "IPTS",
    lng: 101.642,
    lat: 2.928,
    cluster: "klang_valley",
    labelSide: "left",
  },
  {
    id: "utp-seri-iskandar",
    shortLabel: "UTP",
    fullName: "UTP Seri Iskandar",
    campusState: "PRK",
    institutionType: "IPTS",
    lng: 100.971,
    lat: 4.382,
  },
  {
    id: "ums-kk",
    shortLabel: "UMS KK",
    fullName: "UMS Kota Kinabalu",
    campusState: "SBH",
    institutionType: "IPTA",
    lng: 116.119,
    lat: 6.036,
  },
  {
    id: "unimas-samarahan",
    shortLabel: "UNIMAS",
    fullName: "UNIMAS Kota Samarahan",
    campusState: "SWK",
    institutionType: "IPTA",
    lng: 110.429,
    lat: 1.464,
  },
  {
    id: "umk-bachok",
    shortLabel: "UMK Bachok",
    fullName: "UMK Bachok",
    campusState: "KTN",
    institutionType: "IPTA",
    lng: 102.427,
    lat: 6.008,
    cluster: "kelantan",
    labelSide: "right",
  },
  {
    id: "umt-terengganu",
    shortLabel: "UMT",
    fullName: "UMT Kuala Nerus",
    campusState: "TRG",
    institutionType: "IPTA",
    lng: 103.088,
    lat: 5.408,
  },
];

export function getUniversityPresetById(
  id: string | null | undefined
): UniversityPreset | null {
  if (!id) return null;
  const normalized = id.trim().toLowerCase();
  return UNIVERSITY_PRESETS.find((u) => u.id === normalized) ?? null;
}

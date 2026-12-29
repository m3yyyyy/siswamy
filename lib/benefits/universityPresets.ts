import type { InstitutionType, MalaysianState } from "@/lib/benefits/types";

export interface UniversityPreset {
  id: string;
  shortLabel: string;
  fullName: string;
  campusState: MalaysianState;
  institutionType: InstitutionType;
}

export const UNIVERSITY_PRESETS: UniversityPreset[] = [
  {
    id: "uitm-shah-alam",
    shortLabel: "UiTM Shah Alam",
    fullName: "UiTM Shah Alam",
    campusState: "SGR",
    institutionType: "IPTA",
  },
  {
    id: "uitm-puncak-alam",
    shortLabel: "UiTM Puncak Alam",
    fullName: "UiTM Puncak Alam",
    campusState: "SGR",
    institutionType: "IPTA",
  },
  {
    id: "uitm-machang",
    shortLabel: "UiTM Machang",
    fullName: "UiTM Machang",
    campusState: "KTN",
    institutionType: "IPTA",
  },
  {
    id: "um-kl",
    shortLabel: "UM",
    fullName: "Universiti Malaya (UM)",
    campusState: "WPKL",
    institutionType: "IPTA",
  },
  {
    id: "utm-skudai",
    shortLabel: "UTM Skudai",
    fullName: "UTM Skudai",
    campusState: "JHR",
    institutionType: "IPTA",
  },
  {
    id: "usm-penang",
    shortLabel: "USM Penang",
    fullName: "USM Penang",
    campusState: "PNG",
    institutionType: "IPTA",
  },
  {
    id: "upm-serdang",
    shortLabel: "UPM Serdang",
    fullName: "UPM Serdang",
    campusState: "SGR",
    institutionType: "IPTA",
  },
  {
    id: "ukm-bangi",
    shortLabel: "UKM Bangi",
    fullName: "UKM Bangi",
    campusState: "SGR",
    institutionType: "IPTA",
  },
  {
    id: "iium-gombak",
    shortLabel: "IIUM Gombak",
    fullName: "IIUM Gombak",
    campusState: "SGR",
    institutionType: "IPTA",
  },
  {
    id: "politeknik-sgr",
    shortLabel: "Politeknik",
    fullName: "Politeknik (Selangor / Premier)",
    campusState: "SGR",
    institutionType: "POLYTECHNIC",
  },
  {
    id: "mmu-cyberjaya",
    shortLabel: "MMU Cyberjaya",
    fullName: "MMU Cyberjaya",
    campusState: "SGR",
    institutionType: "IPTS",
  },
  {
    id: "utp-seri-iskandar",
    shortLabel: "UTP",
    fullName: "UTP Seri Iskandar",
    campusState: "PRK",
    institutionType: "IPTS",
  },
  {
    id: "ums-kk",
    shortLabel: "UMS KK",
    fullName: "UMS Kota Kinabalu",
    campusState: "SBH",
    institutionType: "IPTA",
  },
  {
    id: "unimas-samarahan",
    shortLabel: "UNIMAS",
    fullName: "UNIMAS Kota Samarahan",
    campusState: "SWK",
    institutionType: "IPTA",
  },
  {
    id: "umk-bachok",
    shortLabel: "UMK Bachok",
    fullName: "UMK Bachok",
    campusState: "KTN",
    institutionType: "IPTA",
  },
  {
    id: "umt-terengganu",
    shortLabel: "UMT",
    fullName: "UMT Kuala Nerus",
    campusState: "TRG",
    institutionType: "IPTA",
  },
];

export function getUniversityPresetById(
  id: string | null | undefined
): UniversityPreset | null {
  if (!id) return null;
  const normalized = id.trim().toLowerCase();
  return UNIVERSITY_PRESETS.find((u) => u.id === normalized) ?? null;
}

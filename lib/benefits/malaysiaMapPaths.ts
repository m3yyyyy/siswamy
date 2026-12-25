import type { MalaysianState } from "@/lib/benefits/types";

export interface StateGeometry {
  code: MalaysianState;
  path: string;
  labelX: number;
  labelY: number;
  isEnclave?: boolean;
  enclaveRadius?: number;
}

export const EAST_MALAYSIA_SET = new Set<MalaysianState>(["SBH", "SWK", "WPLB"]);

export type MapZoomMode = "all" | "peninsular" | "borneo";

export const MAP_VIEWBOX: Record<MapZoomMode, string> = {
  all: "18 22 642 230",
  peninsular: "28 34 196 208",
  borneo: "282 28 368 220",
};

// Accurate 16-state Malaysia vector geometry sharing exact border vertices (viewBox 680x260)
export const MALAYSIA_STATE_GEOMETRIES: StateGeometry[] = [
  {
    code: "PLS",
    path: "M 50 46 L 59 48 L 57 58 L 50 57 Z",
    labelX: 54,
    labelY: 52,
  },
  {
    code: "KDH",
    path: "M 50 57 L 57 58 L 59 48 L 78 56 L 85 76 L 70 98 L 64 100 L 63 86 L 58 85 L 59 78 L 56 67 Z M 37 59 L 43 57 L 44 62 L 38 63 Z",
    labelX: 68,
    labelY: 73,
  },
  {
    code: "PNG",
    path: "M 58 85 L 63 86 L 64 100 L 60 101 L 58 93 Z M 52 89 L 56 89 L 56 96 L 52 96 Z",
    labelX: 58,
    labelY: 93,
  },
  {
    code: "PRK",
    path: "M 60 101 L 64 100 L 70 98 L 85 76 L 98 74 L 106 83 L 100 102 L 98 119 L 103 150 L 76 144 L 69 131 L 65 110 Z",
    labelX: 85,
    labelY: 118,
  },
  {
    code: "KTN",
    path: "M 106 83 L 116 73 L 125 63 L 131 65 L 137 71 L 141 77 L 138 95 L 141 112 L 119 117 L 98 119 L 100 102 Z",
    labelX: 123,
    labelY: 92,
  },
  {
    code: "TRG",
    path: "M 141 77 L 165 94 L 175 113 L 176 134 L 157 130 L 141 112 L 138 95 Z",
    labelX: 158,
    labelY: 110,
  },
  {
    code: "PHG",
    path: "M 98 119 L 119 117 L 141 112 L 157 130 L 176 134 L 175 146 L 177 159 L 183 184 L 144 178 L 135 167 L 119 162 L 113 154 L 103 150 Z",
    labelX: 145,
    labelY: 150,
  },
  {
    code: "SGR",
    path: "M 76 144 L 103 150 L 113 154 L 119 162 L 111 187 L 96 177 L 93 162 Z",
    labelX: 100,
    labelY: 164,
  },
  {
    code: "NSN",
    path: "M 111 187 L 119 162 L 135 167 L 144 178 L 143 189 L 136 192 L 121 193 L 113 189 Z",
    labelX: 128,
    labelY: 181,
  },
  {
    code: "MLK",
    path: "M 121 193 L 136 192 L 140 203 L 131 201 Z",
    labelX: 132,
    labelY: 198,
  },
  {
    code: "JHR",
    path: "M 140 203 L 136 192 L 143 189 L 144 178 L 183 184 L 192 193 L 207 222 L 202 229 L 179 231 L 156 214 Z",
    labelX: 173,
    labelY: 207,
  },
  {
    code: "SWK",
    path: "M 292 204 L 317 216 L 346 212 L 353 181 L 409 168 L 448 125 L 468 119 L 484 109 L 500 107 L 510 133 L 502 163 L 472 210 L 430 229 L 369 241 L 312 236 L 292 219 Z",
    labelX: 416,
    labelY: 194,
  },
  {
    code: "SBH",
    path: "M 500 107 L 500 94 L 523 72 L 548 36 L 561 40 L 576 56 L 597 75 L 637 96 L 603 104 L 615 123 L 589 133 L 542 128 L 510 133 Z",
    labelX: 558,
    labelY: 92,
  },
  {
    code: "WPKL",
    path: "M 106 164 L 111 164 L 112 169 L 107 170 Z",
    labelX: 109,
    labelY: 167,
    isEnclave: true,
    enclaveRadius: 4.6,
  },
  {
    code: "WPPJ",
    path: "M 107 173 L 111 173 L 111 177 L 107 177 Z",
    labelX: 109,
    labelY: 176,
    isEnclave: true,
    enclaveRadius: 3.8,
  },
  {
    code: "WPLB",
    path: "M 488 92 L 495 91 L 496 98 L 489 98 Z",
    labelX: 492,
    labelY: 95,
    isEnclave: true,
    enclaveRadius: 5,
  },
];

export const STATE_GEOMETRY_MAP: Record<MalaysianState, StateGeometry> =
  Object.fromEntries(
    MALAYSIA_STATE_GEOMETRIES.map((g) => [g.code, g])
  ) as Record<MalaysianState, StateGeometry>;

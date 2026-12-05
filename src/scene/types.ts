export type CameraMode = 'explore' | 'orbit';

export type LightingMode = 'day' | 'sunset' | 'night';

export type PresetId = 'parvis' | 'nave' | 'crossing' | 'choir' | 'apse' | 'aerial';

export interface TelemetrySnapshot {
  zone: string;
  altitude: number;
  x: number;
  z: number;
  dirX: number;
  dirY: number;
  dirZ: number;
  viewedLandmarkId: string;
}

export interface TourStatus {
  active: boolean;
  playing: boolean;
  stopIndex: number;
  stage: 'traveling' | 'dwelling';
  progress: number;
  dwellAngleLabel?: string;
}

export interface CameraFocusTarget {
  mode: CameraMode;
  pos?: [number, number, number];
  yaw?: number;
  pitch?: number;
  radius?: number;
  theta?: number;
  phi?: number;
  target?: [number, number, number];
  toastLabel: string;
}

export interface PresetConfig<TId extends string = string> extends CameraFocusTarget {
  id: TId;
  shortLabel: string;
}

export const VIEWPOINT_PRESETS: Record<PresetId, PresetConfig> = {
  parvis: {
    id: 'parvis',
    shortLabel: 'Facciata Ovest',
    toastLabel: 'Parvis — Facciata Ovest',
    mode: 'explore',
    pos: [0, 7.5, 118],
    yaw: 0,
    pitch: 0.16,
  },
  nave: {
    id: 'nave',
    shortLabel: 'Interno Navata',
    toastLabel: 'Interno — Navata Centrale',
    mode: 'explore',
    pos: [0, 2.8, 51],
    yaw: 0,
    pitch: 0.14,
  },
  crossing: {
    id: 'crossing',
    shortLabel: 'Crociera & Rosoni',
    toastLabel: 'Crociera del Transetto e Rosoni',
    mode: 'explore',
    pos: [0, 2.8, 3],
    yaw: 0.55,
    pitch: 0.34,
  },
  choir: {
    id: 'choir',
    shortLabel: 'Coro & Altare',
    toastLabel: 'Coro, Altare Maggiore e Abside',
    mode: 'explore',
    pos: [0, 2.5, -10],
    yaw: 0,
    pitch: 0.08,
  },
  apse: {
    id: 'apse',
    shortLabel: 'Abside & Rampanti',
    toastLabel: 'Abside Orientale e Archi Rampanti',
    mode: 'explore',
    pos: [42, 16, -78],
    yaw: 2.58,
    pitch: 0.16,
  },
  aerial: {
    id: 'aerial',
    shortLabel: 'Vista Aerea Guglia',
    toastLabel: 'Vista Aerea e Guglia (96 m)',
    mode: 'orbit',
    radius: 132,
    theta: 0.72,
    phi: 0.98,
    target: [0, 32, -2],
  },
};

export const PRESET_ORDER: PresetId[] = [
  'parvis',
  'nave',
  'crossing',
  'choir',
  'apse',
  'aerial',
];

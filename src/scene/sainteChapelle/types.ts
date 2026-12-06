import type { PresetConfig } from '../types';

export type SainteChapellePresetId =
  | 'courtyard'
  | 'lowerChapel'
  | 'upperChapel'
  | 'stainedGlass'
  | 'relicTribune'
  | 'aerial';

export const SAINTE_CHAPELLE_PRESETS: Record<
  SainteChapellePresetId,
  PresetConfig<SainteChapellePresetId>
> = {
  courtyard: {
    id: 'courtyard',
    shortLabel: 'Cour du Mai & Facciata',
    toastLabel: 'Palais de la Cité — Cour du Mai, Facciata Occidentale e Guglia (75 m)',
    mode: 'explore',
    pos: [-3.2, 4.4, 41.0],
    yaw: -0.08,
    pitch: 0.24,
  },
  lowerChapel: {
    id: 'lowerChapel',
    shortLabel: 'Cappella Inferiore',
    toastLabel: 'Cappella Inferiore — Volte blu gigliate, colonne e altare della Vergine',
    mode: 'explore',
    pos: [0, 2.35, 11.5],
    yaw: 0,
    pitch: 0.14,
  },
  upperChapel: {
    id: 'upperChapel',
    shortLabel: 'Cappella Superiore',
    toastLabel: 'Cappella Superiore — Scrigno vetrato, 12 Apostoli e Rosone dell’Apocalisse',
    mode: 'explore',
    pos: [0, 9.85, 13.0],
    yaw: 0,
    pitch: 0.22,
  },
  stainedGlass: {
    id: 'stainedGlass',
    shortLabel: '15 Vetrate & Apostoli',
    toastLabel: 'Ciclo delle 15 Lancette da 15,4 metri e Statue dei Dodici Apostoli',
    mode: 'explore',
    pos: [-1.8, 10.6, 4.0],
    yaw: -0.82,
    pitch: 0.38,
  },
  relicTribune: {
    id: 'relicTribune',
    shortLabel: 'Tribuna & Grande Châsse',
    toastLabel: 'Tribuna delle Reliquie, Grande Châsse della Corona di Spine e Altare Maggiore',
    mode: 'explore',
    pos: [0, 10.2, -3.5],
    yaw: 0,
    pitch: 0.14,
  },
  aerial: {
    id: 'aerial',
    shortLabel: 'Vista Aerea Palais',
    toastLabel: 'Vista Aerea — Guglia neogotica (75 m), Rosone e Palais de la Cité',
    mode: 'orbit',
    radius: 82,
    theta: 0.68,
    phi: 0.94,
    target: [0, 24, 2],
  },
};

export const SAINTE_CHAPELLE_PRESET_ORDER: SainteChapellePresetId[] = [
  'courtyard',
  'lowerChapel',
  'upperChapel',
  'stainedGlass',
  'relicTribune',
  'aerial',
];

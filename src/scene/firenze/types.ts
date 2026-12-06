import type { PresetConfig } from '../types';

export type FirenzePresetId =
  | 'piazza'
  | 'facade'
  | 'nave'
  | 'cupola'
  | 'altar'
  | 'aerial';

export const FIRENZE_PRESETS: Record<FirenzePresetId, PresetConfig<FirenzePresetId>> = {
  piazza: {
    id: 'piazza',
    shortLabel: 'Piazza & Battistero',
    toastLabel: 'Piazza del Duomo — Facciata, Campanile di Giotto e Battistero',
    mode: 'explore',
    pos: [-4.2, 5.0, 71.2],
    yaw: -0.15,
    pitch: 0.14,
  },
  facade: {
    id: 'facade',
    shortLabel: 'Facciata & Campanile',
    toastLabel: 'Facciata Policroma di De Fabris e Campanile di Giotto',
    mode: 'explore',
    pos: [2.5, 6.2, 61.5],
    yaw: -0.08,
    pitch: 0.22,
  },
  nave: {
    id: 'nave',
    shortLabel: 'Navata & Orologio',
    toastLabel: 'Interno — Navata Gotica in Pietra Serena e Ballatoio',
    mode: 'explore',
    pos: [0, 2.8, 32.0],
    yaw: 0,
    pitch: 0.14,
  },
  cupola: {
    id: 'cupola',
    shortLabel: 'Cupola & Vasari',
    toastLabel: 'Sotto la Cupola — Giudizio Universale di Vasari e Zuccari',
    mode: 'explore',
    pos: [0, 2.6, -42.5],
    yaw: 0,
    pitch: 0.92,
  },
  altar: {
    id: 'altar',
    shortLabel: 'Coro & Altare',
    toastLabel: 'Coro Ottagonale del Bandinelli, Altare Maggiore e Cantorie',
    mode: 'explore',
    pos: [0, 2.8, -50.8],
    yaw: 0,
    pitch: 0.08,
  },
  aerial: {
    id: 'aerial',
    shortLabel: 'Vista Aerea Firenze',
    toastLabel: 'Vista Aerea — Cupola del Brunelleschi, Lanterna e Piazza del Duomo',
    mode: 'orbit',
    radius: 148,
    theta: 0.64,
    phi: 0.96,
    target: [0, 38, -20],
  },
};

export const FIRENZE_PRESET_ORDER: FirenzePresetId[] = [
  'piazza',
  'facade',
  'nave',
  'cupola',
  'altar',
  'aerial',
];

import type { PresetConfig } from '../types';

export type PantheonPresetId =
  | 'piazza'
  | 'pronaos'
  | 'rotunda'
  | 'oculus'
  | 'altar'
  | 'aerial';

export const PANTHEON_PRESETS: Record<PantheonPresetId, PresetConfig<PantheonPresetId>> = {
  piazza: {
    id: 'piazza',
    shortLabel: 'Piazza & Pronao',
    toastLabel: 'Piazza della Rotonda — Pronao e Fontana',
    mode: 'explore',
    pos: [0, 4.8, 76],
    yaw: 0,
    pitch: 0.14,
  },
  pronaos: {
    id: 'pronaos',
    shortLabel: 'Portico & Porte',
    toastLabel: 'Sotto il Pronao — Colonne in Granito e Porte Bronzee',
    mode: 'explore',
    pos: [0, 3.2, 41],
    yaw: 0,
    pitch: 0.12,
  },
  rotunda: {
    id: 'rotunda',
    shortLabel: 'Interno Rotonda',
    toastLabel: 'Interno — Rotonda di Adriano (43,3 m)',
    mode: 'explore',
    pos: [0, 2.4, 15.5],
    yaw: 0,
    pitch: 0.24,
  },
  oculus: {
    id: 'oculus',
    shortLabel: 'Cupola & Oculo',
    toastLabel: 'Cupola a 140 Cassettoni e Oculo (8,9 m)',
    mode: 'explore',
    pos: [0, 2.2, 6],
    yaw: 0,
    pitch: 0.96,
  },
  altar: {
    id: 'altar',
    shortLabel: 'Altare & Raffaello',
    toastLabel: 'Altare Maggiore, Edicole e Tomba di Raffaello',
    mode: 'explore',
    pos: [2.5, 2.4, -3.5],
    yaw: 0.18,
    pitch: 0.08,
  },
  aerial: {
    id: 'aerial',
    shortLabel: 'Vista Aerea Roma',
    toastLabel: 'Vista Aerea — Cupola, Archi di Scarico e Piazza',
    mode: 'orbit',
    radius: 92,
    theta: 0.62,
    phi: 0.98,
    target: [0, 20, 6],
  },
};

export const PANTHEON_PRESET_ORDER: PantheonPresetId[] = [
  'piazza',
  'pronaos',
  'rotunda',
  'oculus',
  'altar',
  'aerial',
];

import type { PresetConfig } from '../types';

export type ChartresPresetId =
  | 'parvis'
  | 'naveLabyrinth'
  | 'crossingGlass'
  | 'choirCloture'
  | 'transeptPorches'
  | 'aerial';

export const CHARTRES_PRESETS: Record<
  ChartresPresetId,
  PresetConfig<ChartresPresetId>
> = {
  parvis: {
    id: 'parvis',
    shortLabel: 'Parvis & Portale Reale',
    toastLabel: 'Parvis di Chartres — Portale Reale, Rosone e Guglie Asimmetriche (105 m e 113 m)',
    mode: 'explore',
    pos: [-4.5, 4.2, 98.0],
    yaw: -0.09,
    pitch: 0.24,
  },
  naveLabyrinth: {
    id: 'naveLabyrinth',
    shortLabel: 'Navata & Labirinto 1:1',
    toastLabel: 'Navata Centrale (37 m) — Il Labirinto pavimentale del 1200 (Ø 12,85 m)',
    mode: 'explore',
    pos: [0, 3.6, 46.5],
    yaw: 0,
    pitch: -0.18,
  },
  crossingGlass: {
    id: 'crossingGlass',
    shortLabel: 'Crociera & Blu di Chartres',
    toastLabel: 'Crociera del Transetto — Rosoni Nord/Sud e Notre-Dame de la Belle Verrière',
    mode: 'explore',
    pos: [-2.4, 3.2, 4.5],
    yaw: -0.45,
    pitch: 0.26,
  },
  choirCloture: {
    id: 'choirCloture',
    shortLabel: 'Coro & Clôture Scolpita',
    toastLabel: 'Coro, Clôture rinascimentale di Jehan de Beauce e Assunzione di Bridan',
    mode: 'explore',
    pos: [0, 2.8, -16.5],
    yaw: 0,
    pitch: 0.14,
  },
  transeptPorches: {
    id: 'transeptPorches',
    shortLabel: 'Portico Nord & Ange au Cadran',
    toastLabel: 'Portico Nord dell’Alleanza — Tre campate monumentali e cicli scultorei',
    mode: 'explore',
    pos: [-49.5, 3.4, 1.0],
    yaw: -1.57,
    pitch: 0.2,
  },
  aerial: {
    id: 'aerial',
    shortLabel: 'Vista Aerea Guglie',
    toastLabel: 'Vista Aerea — Clocher Vieux (105 m), Clocher Neuf (113 m) e Archi Rampanti a Ruota',
    mode: 'orbit',
    radius: 132,
    theta: 0.62,
    phi: 0.96,
    target: [0, 32, 12],
  },
};

export const CHARTRES_PRESET_ORDER: ChartresPresetId[] = [
  'parvis',
  'naveLabyrinth',
  'crossingGlass',
  'choirCloture',
  'transeptPorches',
  'aerial',
];

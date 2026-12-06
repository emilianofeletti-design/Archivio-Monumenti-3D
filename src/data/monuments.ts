import { ARCHITECTURAL_DETAILS } from './architecturalDetails';
import { CHARTRES_DETAILS } from './chartresDetails';
import { CHARTRES_TOUR_STOPS } from './chartresTour';
import { FIRENZE_DETAILS } from './firenzeDetails';
import { FIRENZE_TOUR_STOPS } from './firenzeTour';
import { GUIDED_TOUR_STOPS } from './guidedTour';
import { PANTHEON_DETAILS } from './pantheonDetails';
import { PANTHEON_TOUR_STOPS } from './pantheonTour';
import { SAINTE_CHAPELLE_DETAILS } from './sainteChapelleDetails';
import { SAINTE_CHAPELLE_TOUR_STOPS } from './sainteChapelleTour';

export type MonumentStatus = 'available' | 'upcoming';

export interface MonumentSpec {
  label: string;
  value: string;
}

export interface MonumentEntry {
  id: string;
  accessionCode: string;
  title: string;
  shortTitle?: string;
  subtitle: string;
  city: string;
  country: string;
  era: string;
  style: string;
  status: MonumentStatus;
  featured?: boolean;
  scaleLabel: string;
  summary: string;
  curatorialNote: string;
  imageUrl: string;
  imageAlt: string;
  imageCaption: string;
  tourStopsCount?: number;
  detailPlatesCount?: number;
  structures?: string[];
  specs: MonumentSpec[];
  highlights: string[];
  plannedMilestones?: string[];
}

export const MONUMENTS_CATALOG: MonumentEntry[] = [
  {
    id: 'notre-dame-de-paris',
    accessionCode: 'CAT. 01',
    title: 'Notre-Dame de Paris',
    shortTitle: 'Notre-Dame',
    subtitle: 'Cattedrale Metropolitana sull’Île de la Cité',
    city: 'Parigi',
    country: 'Francia',
    era: '1163 – 1345 · Restauro 2024',
    style: 'Gotico Primitivo e Rayonnant',
    status: 'available',
    scaleLabel: 'Scala reale 1:1',
    tourStopsCount: GUIDED_TOUR_STOPS.length,
    detailPlatesCount: ARCHITECTURAL_DETAILS.length,
    structures: [
      'Facciata Armonica & Torri (69 m)',
      'Rosoni Ovest, Nord e Sud',
      'Navata, Coro & Pietà di Coustou',
      'Guglia di Viollet-le-Duc (96 m) & Chimere',
    ],
    summary:
      'Ricostruzione tridimensionale integrale in scala 1:1 della cattedrale parigina: facciata armonica con i tre portali scolpiti, Galleria dei Re, rosoni del XIII secolo, navata, coro con la Pietà di Coustou, archi rampanti, coperture in piombo e guglia di Viollet-le-Duc.',
    curatorialNote:
      `Ogni prospetto è stato ricostruito incrociando rilievi fotogrammetrici storici e documentazione del restauro 2024. Include esplorazione libera a piedi o in volo, orbita a 360°, tre condizioni luminose (giorno, tramonto, notte), ${ARCHITECTURAL_DETAILS.length} schede fotografiche ravvicinate e un tour guidato in ${GUIDED_TOUR_STOPS.length} tappe con voce narrante italiana.`,
    imageUrl: '/src/assets/images/landing_hero_notre_dame_1796458839821.jpg',
    imageAlt: 'Facciata occidentale di Notre-Dame de Paris illuminata dalla luce dorata del tardo pomeriggio',
    imageCaption: 'Fig. 1 — Facciata occidentale, Galleria dei Re e torri campanarie di Notre-Dame de Paris.',
    specs: [
      { label: 'Lunghezza × Larghezza', value: '128 m × 48 m' },
      { label: 'Torri occidentali', value: '69 m' },
      { label: 'Guglia (Flèche)', value: '96 m' },
      { label: 'Tappe tour guidato', value: `${GUIDED_TOUR_STOPS.length} tappe · Audioguida IT` },
    ],
    highlights: [
      'Tre portali occidentali, Galleria dei 28 Re e statue dei contrafforti a tutto tondo 3D',
      'Rosoni Ovest, Nord e Sud con vetrate istoriate ad alta definizione',
      'Interno navigabile completo: Grand Orgue, stalli lignei del coro, crociera e Pietà',
      'Torri campanarie con abat-sons, chimere e tetto in tavole di piombo',
    ],
  },
  {
    id: 'sainte-chapelle',
    accessionCode: 'CAT. 02',
    title: 'Sainte-Chapelle',
    shortTitle: 'Sainte-Chapelle',
    subtitle: 'Cappella Palatina di Luigi IX sul Palais de la Cité',
    city: 'Parigi',
    country: 'Francia',
    era: '1242 – 1248 · Guglia 1853',
    style: 'Gotico Rayonnant',
    status: 'available',
    scaleLabel: 'Scala reale 1:1',
    tourStopsCount: SAINTE_CHAPELLE_TOUR_STOPS.length,
    detailPlatesCount: SAINTE_CHAPELLE_DETAILS.length,
    structures: [
      'Cappella Inferiore voltata & Scala a Chiocciola',
      'Cappella Superiore (15 vetrate da 15,4 m)',
      'Tribuna delle Reliquie, Grande Châsse & 12 Apostoli 3D',
      'Rosone dell’Apocalisse, Guglia (75 m) & Palais de la Cité',
    ],
    summary:
      'Ricostruzione tridimensionale integrale in scala 1:1 della cappella palatina di Re Luigi IX sul Palais de la Cité: Cappella Inferiore con volte blu gigliate, torretta scalare elicoidale percorribile tra i due piani, Cappella Superiore con le 15 grandi lancette bibliche alte 15,4 metri, statue policrome a tutto tondo 3D dei 12 Apostoli, Rosone Fiammeggiante dell’Apocalisse, Tribuna delle Reliquie con la Grande Châsse della Corona di Spine, cresta dorata e guglia di Lassus alta 75 metri.',
    curatorialNote:
      `Ogni vetrata, arcata policroma e scultura è stata ricostruita da cinque atlanti ortografici ad alta risoluzione con mappe normali PBR e sculture volumetriche 3D. Include esplorazione libera sui due livelli e sulla scala a chiocciola, tre condizioni luminose (giorno, tramonto sul rosone, notte), ${SAINTE_CHAPELLE_DETAILS.length} schede fotografiche e un tour guidato in ${SAINTE_CHAPELLE_TOUR_STOPS.length} tappe con voce narrante italiana.`,
    imageUrl: '/src/assets/images/monument_sainte_chapelle_1796458840686.jpg',
    imageAlt: 'Interno della Cappella Superiore della Sainte-Chapelle con le alte vetrate gotiche blu e rosse',
    imageCaption: 'Fig. 2 — Cappella Superiore della Sainte-Chapelle, vetrate e volte stellate.',
    specs: [
      { label: 'Altezza vetrate', value: '15,4 m · 15 lancette' },
      { label: 'Superficie vetrata', value: '618 m² · 1.113 scene' },
      { label: 'Altezza guglia', value: '75 m · Lunghezza 36 m' },
      { label: 'Tappe tour guidato', value: `${SAINTE_CHAPELLE_TOUR_STOPS.length} tappe · Audioguida IT` },
    ],
    highlights: [
      'Cappella Inferiore e Cappella Superiore collegate dalla torretta con scala a chiocciola percorribile',
      '15 grandi vetrate istoriate alte 15,4 metri e Rosone Fiammeggiante dell’Apocalisse da 8,7 m',
      '12 statue a tutto tondo 3D degli Apostoli, Tribuna delle Reliquie e Grande Châsse dorata',
      'Cour du Mai del Palais de la Cité, statua di San Luigi IX, cresta dorata e Guglia di Lassus',
    ],
  },
  {
    id: 'pantheon-roma',
    accessionCode: 'CAT. 03',
    title: 'Pantheon di Roma',
    shortTitle: 'Pantheon',
    subtitle: 'Tempio di Tutti gli Dei · Rotonda di Adriano',
    city: 'Roma',
    country: 'Italia',
    era: '118 – 128 d.C.',
    style: 'Architettura Romana Imperiale',
    status: 'available',
    scaleLabel: 'Scala reale 1:1',
    tourStopsCount: PANTHEON_TOUR_STOPS.length,
    detailPlatesCount: PANTHEON_DETAILS.length,
    structures: [
      'Pronao Corinzio (16 colonne in granito)',
      'Rotonda & Cupola a 140 Cassettoni',
      'Oculo Solare 3D, Altare & Tomba di Raffaello',
      'Piazza della Rotonda, Fontana & Obelisco',
    ],
    summary:
      'Ricostruzione tridimensionale ad altissima fedeltà in scala 1:1 del capolavoro di Adriano: pronao con 16 colonne monolitiche in granito egizio, porte bronzee antiche di 7,5 metri, rotonda sferica con 140 cassettoni scolpiti, oculo solare interattivo di 8,9 metri, Altare Maggiore, Tomba di Raffaello e Piazza della Rotonda.',
    curatorialNote:
      `Ogni superficie lapidea e bronzea è derivata da tavole fotografiche ortografiche con mappe normali PBR e sculture a tutto tondo 3D. Include la simulazione interattiva dell’ora solare attraverso l’oculo (con il fenomeno del 21 Aprile sull’arco d’ingresso), ${PANTHEON_DETAILS.length} schede fotografiche e un tour guidato in ${PANTHEON_TOUR_STOPS.length} tappe con voce narrante italiana.`,
    imageUrl: '/src/assets/images/monument_pantheon_roma_1796458840607.jpg',
    imageAlt: 'Pronao corinzio in granito e frontone in travertino del Pantheon di Roma nella luce del mattino',
    imageCaption: 'Fig. 3 — Pronao ottastilo e rotonda del Pantheon da Piazza della Rotonda.',
    specs: [
      { label: 'Diametro × Altezza', value: '43,3 m × 43,3 m' },
      { label: 'Diametro oculo', value: '8,9 m · Luce solare 3D' },
      { label: 'Colonne del pronao', value: '16 monoliti in granito' },
      { label: 'Tappe tour guidato', value: `${PANTHEON_TOUR_STOPS.length} tappe · Audioguida IT` },
    ],
    highlights: [
      'Fascio solare volumetrico dell’oculo regolabile per ora e preset 21 Aprile',
      'Cupola con 5 ordini di 28 cassettoni (140) e pavimento in opus sectile',
      'Altare Maggiore, Tomba di Raffaello a scala 1:1, Tombe Reali e Annunciazione di Melozzo',
      'Piazza della Rotonda con Fontana del Pantheon, Obelisco di Ramses II e palazzi romani',
    ],
  },
  {
    id: 'cattedrale-di-chartres',
    accessionCode: 'CAT. 04',
    title: 'Cattedrale di Chartres',
    shortTitle: 'Chartres',
    subtitle: 'Notre-Dame de Chartres · Portale Reale, Blu di Chartres e Labirinto 1:1',
    city: 'Chartres',
    country: 'Francia',
    era: '1145 – 1220 · Guglia Nord 1513',
    style: 'Gotico Classico e Flamboyant',
    status: 'available',
    featured: true,
    scaleLabel: 'Scala reale 1:1',
    tourStopsCount: CHARTRES_TOUR_STOPS.length,
    detailPlatesCount: CHARTRES_DETAILS.length,
    structures: [
      'Portale Reale (1145), Statue-Colonna 3D & L’Ange au Cadran',
      'Clocher Vieux (105 m) & Clocher Neuf (113 m · Campana 3D)',
      '176 Vetrate nel Blu di Chartres & Notre-Dame de la Belle Verrière',
      'Labirinto 1:1 (Ø 12,85 m), Clôture Scolpita & Assunzione di Bridan',
    ],
    summary:
      'Ricostruzione tridimensionale integrale in scala 1:1 di Notre-Dame de Chartres: facciata occidentale con il Portale Reale e le Statue-Colonna a tutto tondo 3D, le due guglie asimmetriche (Clocher Vieux romanico da 105 m e Clocher Neuf flamboyant di Jehan de Beauce da 113 m con campana bronzea in vista), la navata alta 37 metri con il Labirinto pavimentale percorribile in scala 1:1 (Ø 12,85 m), i portici scolpiti Nord e Sud, le vetrate nel leggendario Blu di Chartres con Notre-Dame de la Belle Verrière, la Clôture du Chœur rinascimentale, Notre-Dame du Pilier e l’Assunzione di Bridan.',
    curatorialNote:
      `Ogni scultura a tutto tondo, vetrata e rilievo architettonico è stato ricostruito da sei atlanti ortografici ad alta risoluzione (incluso l’atlante posteriore a 180° per il retro autentico di tutte le statue). Include esplorazione libera sul Labirinto e nel doppio deambulatorio, tre condizioni luminose (giorno, tramonto sul rosone, notte), ${CHARTRES_DETAILS.length} schede fotografiche e un tour guidato in ${CHARTRES_TOUR_STOPS.length} tappe con voce narrante italiana.`,
    imageUrl: '/src/assets/images/monument_chartres_cathedral_1796458840234.jpg',
    imageAlt: 'Facciata occidentale della Cattedrale di Chartres con i due campanili asimmetrici in pietra calcarea',
    imageCaption: 'Fig. 4 — Facciata occidentale della Cattedrale di Chartres con Clocher Vieux e Clocher Neuf.',
    specs: [
      { label: 'Lunghezza × Volte', value: '130 m × 37 m' },
      { label: 'Guglie asimmetriche', value: '105 m (Sud) · 113 m (Nord)' },
      { label: 'Labirinto pavimentale', value: 'Ø 12,85 m · 11 circuiti 1:1' },
      { label: 'Tappe tour guidato', value: `${CHARTRES_TOUR_STOPS.length} tappe · Audioguida IT` },
    ],
    highlights: [
      'Portale Reale con Statue-Colonna 3D, L’Ange au Cadran e portici monumentali Nord e Sud',
      'Labirinto pavimentale del 1200 percorribile in scala 1:1 (Ø 12,85 m · 261,5 m lineari)',
      'Vetrate nel Blu di Chartres con Notre-Dame de la Belle Verrière e tre grandi Rosoni',
      'Clôture du Chœur scolpita da Jehan de Beauce, Notre-Dame du Pilier e Assunzione di Bridan a 360°',
    ],
  },
  {
    id: 'santa-maria-del-fiore',
    accessionCode: 'CAT. 05',
    title: 'Santa Maria del Fiore',
    shortTitle: 'Duomo di Firenze',
    subtitle: 'Duomo di Firenze, Cupola del Brunelleschi, Campanile e Battistero',
    city: 'Firenze',
    country: 'Italia',
    era: '1296 – 1436 · Facciata 1887',
    style: 'Gotico Toscano e Primo Rinascimento',
    status: 'available',
    scaleLabel: 'Scala reale 1:1',
    tourStopsCount: FIRENZE_TOUR_STOPS.length,
    detailPlatesCount: FIRENZE_DETAILS.length,
    structures: [
      'Cattedrale & Cupola del Brunelleschi (114,5 m)',
      '15 Cappelle Tribune Affrescate & Statue Esterne 3D',
      'Campanile di Giotto (84,7 m · 16 Profeti)',
      'Battistero di San Giovanni, Scarsella & Porta del Paradiso',
    ],
    summary:
      'Ricostruzione tridimensionale ad altissima fedeltà in scala 1:1 dell’intero complesso di Piazza del Duomo: facciata tricroma di Emilio De Fabris, navata con orologio di Paolo Uccello e Dante di Michelino, 15 cappelle radiali affrescate delle Tribune, Coro del Bandinelli, Giudizio Universale di Vasari, Cupola del Brunelleschi (114,5 m), finestre gotiche esterne con statue sulle ghimberghe, Campanile di Giotto e Battistero visitabile.',
    curatorialNote:
      `Ogni paramento in marmo bianco di Carrara, verde di Prato e rosso di Maremma è derivato da sei atlanti fotografici ad alta risoluzione con mappe normali PBR e sculture a tutto tondo 3D. Include cappelle delle Tribune interamente affrescate e arredate, interno del Battistero con scarsella e mosaici d’oro, ${FIRENZE_DETAILS.length} schede fotografiche e un tour guidato in ${FIRENZE_TOUR_STOPS.length} tappe con voce narrante italiana.`,
    imageUrl: '/src/assets/images/monument_duomo_firenze_1796458842463.jpg',
    imageAlt: 'Cattedrale di Santa Maria del Fiore a Firenze con la cupola in cotto di Brunelleschi e il Campanile di Giotto',
    imageCaption: 'Fig. 5 — Cupola ottagonale di Brunelleschi, facciata marmorea e Campanile di Giotto.',
    specs: [
      { label: 'Lunghezza × Cupola', value: '153 m × Ø 45,5 m' },
      { label: 'Altezza alla croce', value: '114,5 m · Palla Verrocchio' },
      { label: 'Campanile di Giotto', value: '84,7 m · 16 statue 3D' },
      { label: 'Tappe tour guidato', value: `${FIRENZE_TOUR_STOPS.length} tappe · Audioguida IT` },
    ],
    highlights: [
      'Cupola a quinto acuto del Brunelleschi, Tribune Morte, Lanterna e Palla d’oro',
      '15 cappelle delle Tribune affrescate e statue marmoree 3D sulle ghimberghe esterne',
      'Navata con Giudizio Universale di Vasari, Paolo Uccello, Dante e Coro del Bandinelli',
      'Campanile di Giotto e Battistero visitabile con Scarsella, mosaici d’oro e Porta del Paradiso',
    ],
  },
];

export const METHOD_PLATES = [
  {
    index: '01',
    title: 'Rilievi scultorei e pietra reale',
    description:
      'Portali, timpani, statue a tutto tondo 3D, archi rampanti e coperture metalliche sono modellati in scala metrica 1:1 con mappe normali PBR ricavate da tavole ortografiche.',
    imageUrl: '/src/assets/images/detail_west_portals_1796419420923.jpg',
    imageAlt: 'Dettaglio fotografico dei portali gotici occidentali scolpiti di Notre-Dame de Paris',
    caption: 'Tav. A — Portali scolpiti e strombature in pietra calcarea luteziana.',
  },
  {
    index: '02',
    title: 'Vetrate istoriate e luce dinamica',
    description:
      'Rosoni, oculi e lancette vengono riprodotti nei dettagli iconografici e reagiscono in tempo reale al passaggio tra luce diurna, tramonto e illuminazione notturna.',
    imageUrl: '/src/assets/images/detail_south_rose_1796419420961.jpg',
    imageAlt: 'Rosone meridionale di Notre-Dame de Paris con medaglioni radiali in vetro colorato',
    caption: 'Tav. B — Rosone meridionale e proiezioni cromatiche nella crociera.',
  },
  {
    index: '03',
    title: 'Visita guidata con voce narrante',
    description:
      'Ogni monumento integra percorsi cinematografici multi-angolazione accompagnati da sintesi vocale italiana, schede fotografiche ravvicinate e piantina interattiva.',
    imageUrl: '/src/assets/images/detail_spire_apostles_1796419423886.jpg',
    imageAlt: 'Guglia di Viollet-le-Duc e statue in rame degli Apostoli sui tetti di Notre-Dame',
    caption: 'Tav. C — Guglia neogotica di Viollet-le-Duc e Apostoli in rame.',
  },
];

export function formatItalianConjunction(items: string[]): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} e ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`;
}

export interface CatalogSnapshot {
  totalCount: number;
  availableMonuments: MonumentEntry[];
  upcomingMonuments: MonumentEntry[];
  availableCount: number;
  upcomingCount: number;
  editionCode: string;
  featuredMonument: MonumentEntry;
  availableCities: string[];
  citiesSummary: string;
  totalTourStops: number;
  totalDetailPlates: number;
  totalStructuresCount: number;
}

export function getCatalogSnapshot(catalog: MonumentEntry[] = MONUMENTS_CATALOG): CatalogSnapshot {
  const availableMonuments = catalog.filter((m) => m.status === 'available');
  const upcomingMonuments = catalog.filter((m) => m.status === 'upcoming');
  const availableCount = availableMonuments.length;
  const upcomingCount = upcomingMonuments.length;
  const editionCode = String(availableCount).padStart(2, '0');

  const featuredMonument =
    availableMonuments.find((m) => m.featured) ??
    availableMonuments[availableMonuments.length - 1] ??
    catalog[0];

  const availableCities = Array.from(new Set(availableMonuments.map((m) => m.city)));
  const citiesSummary = formatItalianConjunction(availableCities);

  const totalTourStops = availableMonuments.reduce(
    (sum, m) => sum + (m.tourStopsCount ?? 0),
    0
  );
  const totalDetailPlates = availableMonuments.reduce(
    (sum, m) => sum + (m.detailPlatesCount ?? 0),
    0
  );
  const totalStructuresCount = availableMonuments.reduce(
    (sum, m) => sum + (m.structures?.length ?? 1),
    0
  );

  return {
    totalCount: catalog.length,
    availableMonuments,
    upcomingMonuments,
    availableCount,
    upcomingCount,
    editionCode,
    featuredMonument,
    availableCities,
    citiesSummary,
    totalTourStops,
    totalDetailPlates,
    totalStructuresCount,
  };
}

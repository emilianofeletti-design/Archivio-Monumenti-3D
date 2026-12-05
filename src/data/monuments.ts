export type MonumentStatus = 'available' | 'upcoming';

export interface MonumentSpec {
  label: string;
  value: string;
}

export interface MonumentEntry {
  id: string;
  accessionCode: string;
  title: string;
  subtitle: string;
  city: string;
  country: string;
  era: string;
  style: string;
  status: MonumentStatus;
  scaleLabel: string;
  summary: string;
  curatorialNote: string;
  imageUrl: string;
  imageAlt: string;
  imageCaption: string;
  specs: MonumentSpec[];
  highlights: string[];
  plannedMilestones?: string[];
}

export const MONUMENTS_CATALOG: MonumentEntry[] = [
  {
    id: 'notre-dame-de-paris',
    accessionCode: 'CAT. 01',
    title: 'Notre-Dame de Paris',
    subtitle: 'Cattedrale Metropolitana sull’Île de la Cité',
    city: 'Parigi',
    country: 'Francia',
    era: '1163 – 1345 · Restauro 2024',
    style: 'Gotico Primitivo e Rayonnant',
    status: 'available',
    scaleLabel: 'Scala reale 1:1',
    summary:
      'Ricostruzione tridimensionale integrale in scala 1:1 della cattedrale parigina: facciata armonica con i tre portali scolpiti, Galleria dei Re, rosoni del XIII secolo, navata, coro con la Pietà di Coustou, archi rampanti, coperture in piombo e guglia di Viollet-le-Duc.',
    curatorialNote:
      'Ogni prospetto è stato ricostruito incrociando rilievi fotogrammetrici storici e documentazione del restauro 2024. Include esplorazione libera a piedi o in volo, orbita a 360°, tre condizioni luminose (giorno, tramonto, notte) e un tour guidato in 13 tappe con voce narrante italiana.',
    imageUrl: '/src/assets/images/landing_hero_notre_dame_1796458839821.jpg',
    imageAlt: 'Facciata occidentale di Notre-Dame de Paris illuminata dalla luce dorata del tardo pomeriggio',
    imageCaption: 'Fig. 1 — Facciata occidentale, Galleria dei Re e torri campanarie di Notre-Dame de Paris.',
    specs: [
      { label: 'Lunghezza × Larghezza', value: '128 m × 48 m' },
      { label: 'Torri occidentali', value: '69 m' },
      { label: 'Guglia (Flèche)', value: '96 m' },
      { label: 'Tappe tour guidato', value: '13 tappe · Audioguida IT' },
    ],
    highlights: [
      'Tre portali occidentali, Galleria dei 28 Re e statue dei contrafforti',
      'Rosoni Ovest, Nord e Sud con vetrate istoriate ad alta definizione',
      'Interno navigabile completo: Grand Orgue, crociera, coro e Pietà',
      'Torri campanarie con abat-sons, chimere e tetto in tavole di piombo',
    ],
  },
  {
    id: 'sainte-chapelle',
    accessionCode: 'CAT. 02',
    title: 'Sainte-Chapelle',
    subtitle: 'Cappella Palatina di Luigi IX sul Palais de la Cité',
    city: 'Parigi',
    country: 'Francia',
    era: '1242 – 1248',
    style: 'Gotico Rayonnant',
    status: 'upcoming',
    scaleLabel: 'Scala reale 1:1',
    summary:
      'Reliquiario architettonico in vetro e pietra progettato per custodire la Corona di Spine. Quindici vetrate alte 15 metri dissolvono le pareti in 1.113 scene bibliche di luce cobalto e rubino.',
    curatorialNote:
      'La prossima edizione della collezione ricostruirà entrambi i livelli (Cappella Inferiore e Cappella Superiore) con tracciati luminosi direzionali attraverso le 15 lancette e il rosone dell’Apocalisse.',
    imageUrl: '/src/assets/images/monument_sainte_chapelle_1796458840686.jpg',
    imageAlt: 'Interno della Cappella Superiore della Sainte-Chapelle con le alte vetrate gotiche blu e rosse',
    imageCaption: 'Fig. 2 — Cappella Superiore della Sainte-Chapelle e volte stellate.',
    specs: [
      { label: 'Altezza vetrate', value: '15,4 m' },
      { label: 'Superficie vetrata', value: '618 m² · 1.113 scene' },
      { label: 'Lunghezza interna', value: '36 m' },
      { label: 'Altezza guglia', value: '75 m' },
    ],
    highlights: [
      'Ricostruzione integrale delle 15 grandi lancette narrative',
      'Policromia originale di colonne, basamenti e volte stellate',
      'Tribuna delle Reliquie e statue dei dodici Apostoli',
    ],
    plannedMilestones: [
      'Acquisizione ortografica dei 15 cicli vetrati biblici',
      'Modellazione 1:1 di Cappella Inferiore, scala a chiocciola e Cappella Superiore',
      'Tour guidato narrato con lettura iconografica delle vetrate',
    ],
  },
  {
    id: 'pantheon-roma',
    accessionCode: 'CAT. 03',
    title: 'Pantheon di Roma',
    subtitle: 'Tempio di Tutti gli Dei · Rotonda di Adriano',
    city: 'Roma',
    country: 'Italia',
    era: '118 – 128 d.C.',
    style: 'Architettura Romana Imperiale',
    status: 'available',
    scaleLabel: 'Scala reale 1:1',
    summary:
      'Ricostruzione tridimensionale ad altissima fedeltà in scala 1:1 del capolavoro di Adriano: pronao con 16 colonne monolitiche in granito egizio, porte bronzee antiche di 7,5 metri, rotonda sferica con 140 cassettoni scolpiti, oculo solare interattivo di 8,9 metri, Altare Maggiore, Tomba di Raffaello e Piazza della Rotonda.',
    curatorialNote:
      'Ogni superficie lapidea e bronzea è derivata da tavole fotografiche ortografiche con mappe normali PBR e rilievo 3D. Include la simulazione interattiva dell’ora solare attraverso l’oculo (con il fenomeno del 21 Aprile sull’arco d’ingresso), l’esplorazione da Piazza della Rotonda fino all’abside e un tour guidato in 8 tappe con voce narrante italiana.',
    imageUrl: '/src/assets/images/monument_pantheon_roma_1796458840607.jpg',
    imageAlt: 'Pronao corinzio in granito e frontone in travertino del Pantheon di Roma nella luce del mattino',
    imageCaption: 'Fig. 3 — Pronao ottastilo e rotonda del Pantheon da Piazza della Rotonda.',
    specs: [
      { label: 'Diametro × Altezza', value: '43,3 m × 43,3 m' },
      { label: 'Diametro oculo', value: '8,9 m · Luce solare 3D' },
      { label: 'Colonne del pronao', value: '16 monoliti in granito' },
      { label: 'Tappe tour guidato', value: '8 tappe · Audioguida IT' },
    ],
    highlights: [
      'Fascio solare volumetrico dell’oculo regolabile per ora e preset 21 Aprile',
      'Cupola con 5 ordini di 28 cassettoni (140) e pavimento in opus sectile',
      'Altare Maggiore, Tomba di Raffaello, Tombe Reali e Annunciazione di Melozzo',
      'Piazza della Rotonda con Fontana del Pantheon, Obelisco di Ramses II e palazzi romani',
    ],
  },
  {
    id: 'cattedrale-di-chartres',
    accessionCode: 'CAT. 04',
    title: 'Cattedrale di Chartres',
    subtitle: 'Notre-Dame de Chartres · Portale Reale e Labirinto',
    city: 'Chartres',
    country: 'Francia',
    era: '1194 – 1220',
    style: 'Gotico Classico',
    status: 'upcoming',
    scaleLabel: 'Scala reale 1:1',
    summary:
      'Archetipo del Gotico classico francese, célebre per i due campanili asimmetrici (Clocher Vieux e Clocher Neuf), le 176 vetrate originali nel celebre Blu di Chartres e il grande labirinto pavimentale.',
    curatorialNote:
      'La scheda 3D includerà l’esplorazione ravvicinata delle statue-colonna del Portale Reale, la chiusura scolpita del coro e il percorso completo lungo il labirinto circolare della navata.',
    imageUrl: '/src/assets/images/monument_chartres_cathedral_1796458840234.jpg',
    imageAlt: 'Facciata occidentale della Cattedrale di Chartres con i due campanili asimmetrici in pietra calcarea',
    imageCaption: 'Fig. 4 — Facciata occidentale della Cattedrale di Chartres con Clocher Vieux e Clocher Neuf.',
    specs: [
      { label: 'Lunghezza totale', value: '130 m' },
      { label: 'Altezza volta navata', value: '37 m' },
      { label: 'Clocher Neuf (Nord)', value: '113 m' },
      { label: 'Vetrate medievali', value: '176 · 2.600 m²' },
    ],
    highlights: [
      'Portale Reale con statue-colonna e timpani romanico-gotici',
      'Ciclo vetrato originale con la celebre vetrata di Notre-Dame de la Belle Verrière',
      'Labirinto pavimentale percorribile in scala 1:1 (261,5 metri)',
    ],
    plannedMilestones: [
      'Modellazione delle due guglie asimmetriche e dei portali Nord/Sud',
      'Calibrazione cromatica delle vetrate nel Blu di Chartres',
      'Percorso audio-narrato sul simbolismo della Scuola di Chartres',
    ],
  },
  {
    id: 'santa-maria-del-fiore',
    accessionCode: 'CAT. 05',
    title: 'Santa Maria del Fiore',
    subtitle: 'Duomo di Firenze e Cupola di Filippo Brunelleschi',
    city: 'Firenze',
    country: 'Italia',
    era: '1296 – 1436',
    style: 'Gotico Toscano e Primo Rinascimento',
    status: 'upcoming',
    scaleLabel: 'Scala reale 1:1',
    summary:
      'Simbolo del Rinascimento italiano: rivestimento esterno in marmi bianchi di Carrara, verdi di Prato e rosa di Maremma coronato dalla doppia calotta ottagonale autoportante a spina di pesce di Brunelleschi.',
    curatorialNote:
      'Il progetto prevede l’esplorazione tanto della piazza monumentale con il Campanile di Giotto quanto dell’intercapedine interna tra le due calotte della cupola fino alla lanterna sommitale.',
    imageUrl: '/src/assets/images/monument_duomo_firenze_1796458842463.jpg',
    imageAlt: 'Cattedrale di Santa Maria del Fiore a Firenze con la cupola in cotto di Brunelleschi e il Campanile di Giotto',
    imageCaption: 'Fig. 5 — Cupola ottagonale di Brunelleschi, facciata marmorea e Campanile di Giotto.',
    specs: [
      { label: 'Lunghezza cattedrale', value: '153 m' },
      { label: 'Diametro cupola', value: '45,5 m' },
      { label: 'Altezza alla croce', value: '114,5 m' },
      { label: 'Campanile di Giotto', value: '84,7 m' },
    ],
    highlights: [
      'Marmi policromi esterni e geometria della doppia calotta in cotto',
      'Affreschi del Giudizio Universale di Vasari e Zuccari nella volta',
      'Salita virtuale fino alla lanterna con vista panoramica su Firenze',
    ],
    plannedMilestones: [
      'Ricostruzione dei paramenti marmorei policromi e del Campanile di Giotto',
      'Modellazione interna della doppia calotta e degli affreschi sommitali',
      'Tour guidato dedicato all’ingegneria brunelleschiana',
    ],
  },
];

export const METHOD_PLATES = [
  {
    index: '01',
    title: 'Rilievi scultorei e pietra reale',
    description:
      'Portali, timpani, statue-colonna, archi rampanti e coperture metalliche sono modellati in scala metrica 1:1 con mappe normali PBR ricavate da tavole ortografiche.',
    imageUrl: '/src/assets/images/detail_west_portals_1796419420923.jpg',
    imageAlt: 'Dettaglio fotografico dei portali gotici occidentali scolpiti di Notre-Dame de Paris',
    caption: 'Tav. A — Portali scolpiti e strombature in pietra calcarea luteziana.',
  },
  {
    index: '02',
    title: 'Vetrate istoriate e luce dinamica',
    description:
      'Rosoni e lancette vengono riprodotti nei dettagli iconografici e reagiscono in tempo reale al passaggio tra luce diurna, tramonto e illuminazione notturna.',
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

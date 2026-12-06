import type { ArchitecturalDetail } from './architecturalDetails';
import { CHARTRES_ATLAS_URLS } from '../scene/chartres/textures';

export const CHARTRES_DETAILS: ArchitecturalDetail[] = [
  {
    id: 'portale-reale-timpano-statue-colonna',
    title: 'Il Portale Reale e le Statue-Colonna (1145–1155)',
    era: '1145 – 1155 · Primo Gotico',
    master: 'Maestro del Portale Reale di Chartres',
    dimension: 'Triplo portale L 15,2 m · 24 Statue-Colonna H 2,85 m',
    imageUrl: CHARTRES_ATLAS_URLS.facadeSpires,
    cropRect: [0.012, 0.512, 0.476, 0.476],
    imageAlt: 'Timpano scolpito di Cristo in Maestà sul Portale Reale di Chartres',
    summary:
      'Scolpito nella pietra calcarea a grana fine di Berchères tra il 1145 e il 1155, il Portale Reale segna il passaggio decisivo dalla severità romanica alla grazia umanistica del Gotico. Nel timpano centrale Cristo siede entro la mandorla circondato dai quattro esseri viventi dell’Apocalisse, mentre sugli strombi le Statue-Colonna dei Re e delle Regine dell’Antico Testamento fondono architettura portante e figura umana.',
    craftNote:
      'Le Statue-Colonna sono ricostruite a tutto tondo 3D con il fusto colonnare e le trecce dorsali scolpite a 180° sul retro.',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 3.6, 72.0],
      yaw: 0,
      pitch: 0.24,
      toastLabel: 'Dettaglio 3D — Portale Reale, Timpano di Cristo in Maestà e Statue-Colonna',
    },
  },
  {
    id: 'guglie-asimmetriche-clocher-neuf-vieux',
    title: 'Le Due Guglie Asimmetriche e la Campana del Clocher Neuf',
    era: '1140 – 1160 (Sud) · 1507 – 1513 (Nord)',
    master: 'Jehan de Beauce (Clocher Neuf)',
    dimension: 'Clocher Vieux 105 m · Clocher Neuf 113 m',
    imageUrl: CHARTRES_ATLAS_URLS.facadeSpires,
    cropRect: [0.512, 0.012, 0.476, 0.476],
    imageAlt: 'Scaglie litiche del Clocher Vieux e trafori flamboyant del Clocher Neuf di Chartres',
    summary:
      'Le due guglie di Chartres sintetizzano quattro secoli di architettura medievale francese. A sud il Clocher Vieux passa senza interruzioni dalla base quadrata alla piramide ottagonale rivestita di scaglie litiche; a nord il Clocher Neuf dispiega una lanterna ottagonale traforata dove è sospesa in vista la grande campana di bronzo.',
    craftNote:
      'Nella cella campanaria aperta del Clocher Neuf (Y = 58 m) è modellata tridimensionalmente la campana bronzea con ceppo in quercia.',
    cameraFocus: {
      mode: 'explore',
      pos: [-32.0, 66.0, 74.0],
      yaw: -0.98,
      pitch: -0.12,
      toastLabel: 'Dettaglio 3D — Clocher Neuf di Jehan de Beauce (113 m) e Cella Campanaria',
    },
  },
  {
    id: 'labirinto-pavimentale-undici-circuiti',
    title: 'Il Labirinto Pavimentale del 1200 (Ø 12,85 m)',
    era: 'c. 1200 – 1205',
    master: 'Maestri Lapicidi della Scuola di Chartres',
    dimension: 'Diametro 12,85 m · Percorso lineare 261,55 m · 11 circuiti',
    imageUrl: CHARTRES_ATLAS_URLS.interiorLabyrinth,
    cropRect: [0.604, 0.006, 0.284, 0.488],
    imageAlt: 'Rilievo ortografico del Labirinto pavimentale a 11 circuiti della Cattedrale di Chartres',
    summary:
      'Incastonato nel pavimento della navata centrale in corrispondenza geometrica con il Rosone Occidentale, il Labirinto di Chartres è un unicursale sacro a undici anelli concentrici diviso in quattro quadranti. I pellegrini medievali lo percorrevano meditando fino alla rosetta centrale a sei petali, simbolo della Gerusalemme Celeste.',
    craftNote:
      'Intarsiato in calcare chiaro di Berchères e marmo grigio-blu di Senlis con ghiera esterna a 112 tacche lunari.',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 5.8, 38.5],
      yaw: 0,
      pitch: -0.72,
      toastLabel: 'Dettaglio 3D — Il Labirinto Pavimentale del 1200 (Ø 12,85 m)',
    },
  },
  {
    id: 'notre-dame-de-la-belle-verriere-blu-chartres',
    title: 'Notre-Dame de la Belle Verrière e il Blu di Chartres',
    era: 'c. 1180 (pannello centrale) · c. 1215 (cornice)',
    master: 'Botteghe dei Maestri Vetrai di Chartres',
    dimension: 'Altezza 8,8 m · Larghezza 3,2 m',
    imageUrl: CHARTRES_ATLAS_URLS.blueGlass,
    cropRect: [0.024, 0.052, 0.202, 0.883],
    imageAlt: 'Vetrata di Notre-Dame de la Belle Verrière nel leggendario Blu di Chartres',
    summary:
      'Sopravvissuta all’incendio del 1194, la figura centrale della Vergine incoronata con il Bambino brilla di un azzurro cobalto purissimo su un campo rosso rubino. La sua formula chimica a base sodica e cobalto sassone conferisce al “Blu di Chartres” una luminosità vellutata che non si altera nemmeno nella penombra.',
    craftNote:
      'Il vetro sodico al cobalto del XII secolo mantiene intatta la sua trasparenza luminosa da oltre ottocento anni.',
    cameraFocus: {
      mode: 'explore',
      pos: [17.4, 4.2, -16.5],
      yaw: -1.57,
      pitch: 0.42,
      toastLabel: 'Dettaglio 3D — Notre-Dame de la Belle Verrière (1180) in Blu di Chartres',
    },
  },
  {
    id: 'cloture-du-choeur-jehan-de-beauce',
    title: 'La Clôture du Chœur — Il Merletto di Pietra (dal 1514)',
    era: '1514 – 1716',
    master: 'Jehan de Beauce · Thomas Boudin · Jean Dedieu',
    dimension: 'Sviluppo ~100 m · Altezza 6,2 m · 40 gruppi ad altorilievo',
    imageUrl: CHARTRES_ATLAS_URLS.interiorLabyrinth,
    cropRect: [0.012, 0.512, 0.476, 0.476],
    imageAlt: 'Edicole scolpite e pinnacoli fiammeggianti della Clôture du Chœur di Chartres',
    summary:
      'Iniziata nel 1514 da Jehan de Beauce, la recinzione monumentale del coro racchiude il santuario con una cortina in pietra bianca di Tonnerre scolpita come un’oreficeria. Sotto una selva di guglie, archetti pensili e trine fiammeggianti si susseguono quaranta episodi della vita di Maria e di Gesù popolati da oltre duecento statue.',
    craftNote:
      'Unisce il basamento rinascimentale a medaglioni con i baldacchini traforati del tardo gotico flamboyant.',
    cameraFocus: {
      mode: 'explore',
      pos: [-12.2, 2.8, -19.0],
      yaw: -1.57,
      pitch: 0.14,
      toastLabel: 'Dettaglio 3D — La Clôture du Chœur di Jehan de Beauce (1514)',
    },
  },
  {
    id: 'vierge-du-pilier-assomption-bridan',
    title: 'Notre-Dame du Pilier (1508) e L’Assunzione di Bridan (1773)',
    era: 'c. 1508 (Vierge du Pilier) · 1773 (Assunzione)',
    master: 'Scultore della Loira · Charles-Antoine Bridan',
    dimension: 'Vierge du Pilier H 2,45 m · Assunzione di Bridan H 4,65 m',
    imageUrl: CHARTRES_ATLAS_URLS.sculpturesFront,
    cropRect: [0.292, 0.115, 0.160, 0.818],
    imageAlt: 'Statua incoronata di Notre-Dame du Pilier nella Cattedrale di Chartres',
    summary:
      'Due capolavori scultorei a tutto tondo incarnano la devozione mariana di Chartres: la Vierge du Pilier del 1508, con la corona d’oro e il manto broccato blu e oro sopra una colonna lapidea, e la monumentale Assunzione della Vergine scolpita nel 1773 da Charles-Antoine Bridan in marmo di Carrara sopra l’Altare Maggiore.',
    craftNote:
      'Entrambe le sculture sono visitabili a 360° con il rilievo posteriore autentico del velo e del manto a 180°.',
    cameraFocus: {
      mode: 'explore',
      pos: [-13.4, 2.7, -9.2],
      yaw: -0.85,
      pitch: 0.22,
      toastLabel: 'Dettaglio 3D — Cappella di Notre-Dame du Pilier (1508)',
    },
  },
  {
    id: 'archi-rampanti-a-ruota-portico-nord',
    title: 'Gli Archi Rampanti a Ruota (1194) e il Portico Nord',
    era: '1194 – 1230',
    master: 'Maestro Anonimo di Chartres',
    dimension: 'Contrafforti H 34,5 m · Portico Nord 3 campate H 11,4 m',
    imageUrl: CHARTRES_ATLAS_URLS.facadeSpires,
    cropRect: [0.012, 0.012, 0.476, 0.476],
    imageAlt: 'Archi rampanti a ruota con colonnine radiali della Cattedrale di Chartres',
    summary:
      'Per sostenere le volte quadripartite a 37 metri di altezza senza gallerie interne, l’architetto di Chartres ideò nel 1194 una serie di archi rampanti a doppio ordine uniti da colonnine disposte come i raggi di una ruota (arcs-boutants à roues), affiancati sui fronti del transetto da due portici monumentali a tre campate.',
    craftNote:
      'La galleria ad archetti radiali irrigidisce i due archi sovrapposti contro la spinta combinata delle volte e del vento.',
    cameraFocus: {
      mode: 'explore',
      pos: [-42.0, 44.0, 26.0],
      yaw: -1.35,
      pitch: -0.45,
      toastLabel: 'Dettaglio 3D — Gli Archi Rampanti a Ruota (1194)',
    },
  },
  {
    id: 'paramenti-esterni-facciata-torri',
    title: 'I Paramenti Esterni in Pietra di Berchères: Facciata, Lancette e Torri',
    era: '1134 – 1220 · Calcare di Berchères',
    master: 'Maestri Lapicidi della Beauce',
    dimension: 'Conci H 38 cm · Fregi a modiglioni e trifogli · Lesene colonnari',
    imageUrl: CHARTRES_ATLAS_URLS.westElevationRef,
    cropRect: [0.515, 0.025, 0.460, 0.425],
    imageAlt: 'Rilievo fotografico multi-angolazione dei muri esterni della facciata occidentale, delle tre lancette, della Galleria dei Re e dei fusti delle torri di Chartres',
    summary:
      'I muri esterni della facciata occidentale e dei fusti campanari sono edificati in calcare conchiglifero delle cave di Berchères-les-Pierres. I corsi orizzontali regolari sono scanditi da marcapiani scolpiti a modiglioni e archetti trilobati, lesene colonnari che inquadrano le tre lancette del XII secolo e aperture campanarie strombate con gelosie acustiche in rovere.',
    craftNote:
      'Ogni parete esterna applica la mappatura metrica 1:1 della pietra di Berchères con fregi scolpiti a modiglioni e trifogli lungo tutti i marcapiani.',
    cameraFocus: {
      mode: 'explore',
      pos: [-6.5, 16.5, 84.0],
      yaw: -0.18,
      pitch: 0.16,
      toastLabel: 'Dettaglio 3D — Muri Esterni della Facciata, Lancette e Marcapiani in Pietra di Berchères',
    },
  },
  {
    id: 'muri-laterali-claristorio-chevet',
    title: 'I Muri Esterni delle Navate, del Claristorio e del Chevet con Gargouilles',
    era: '1194 – 1225 · Gotico Classico',
    master: 'Maestro di Chartres',
    dimension: 'Zoccolo a glacis H 2 m · Balustrade di gronda · Gargouilles aggettanti',
    imageUrl: CHARTRES_ATLAS_URLS.flankWallsRef,
    cropRect: [0.022, 0.050, 0.465, 0.415],
    imageAlt: 'Rilievo fotografico multi-angolazione dei muri esterni delle navate laterali, del claristorio, dei contrafforti e delle cappelle radiali del chevet di Chartres',
    summary:
      'Lungo i fianchi settentrionale e meridionale e attorno all’abside semicircolare, la muratura esterna in pietra di Berchères poggia su uno zoccolo modanato a glacis con gocciolatoio continuo sotto le finestre, ed è coronata da cornici a modiglioni scolpiti, balaustre traforate di gronda e doccioni lapidei (gargouilles) aggettanti dai contrafforti.',
    craftNote:
      'I contrafforti esterni integrano le edicole cieche a gâble sotto i pinnacoli e le gargouilles lapidee sui due livelli di smaltimento delle acque.',
    cameraFocus: {
      mode: 'explore',
      pos: [-32.0, 18.0, 36.0],
      yaw: -1.38,
      pitch: -0.05,
      toastLabel: 'Dettaglio 3D — Muri Esterni Laterali, Balustrade di Gronda e Gargouilles',
    },
  },
];

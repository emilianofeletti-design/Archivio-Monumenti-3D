import type { ArchitecturalDetail } from './architecturalDetails';
import { SAINTE_CHAPELLE_ATLAS_URLS } from '../scene/sainteChapelle/textures';

export const SAINTE_CHAPELLE_DETAILS: ArchitecturalDetail[] = [
  {
    id: 'quindici-vetrate-15m',
    title: 'Le Quindici Lancette Bibliche (H 15,4 m)',
    era: '1243 – 1248',
    master: 'Botteghe dei Maestri Vetrai di Parigi',
    dimension: '618 m² di vetro · 1.113 scene in blu cobalto e rubino',
    imageUrl: SAINTE_CHAPELLE_ATLAS_URLS.stainedGlass,
    cropRect: [0.014, 0.010, 0.350, 0.980],
    imageAlt: 'Vetrate istoriate gotiche cobalto e rubino della Sainte-Chapelle',
    summary:
      'Le pareti portanti della Cappella Superiore cedono il passo a quindici altissime finestre ogivali da quindici metri e quaranta che raccontano in ordine biblico l’Antico Testamento, la Passione di Cristo e il trasporto delle Reliquie a Parigi.',
    craftNote:
      'I celebri vetri al cobalto del XIII secolo filtrano la luce naturale in un blu profondo che non sbiadisce neppure in pieno mezzogiorno.',
    cameraFocus: {
      mode: 'explore',
      pos: [-1.8, 10.6, 4.0],
      yaw: -0.82,
      pitch: 0.38,
      toastLabel: 'Dettaglio 3D — Quindici Vetrate della Cappella Superiore',
    },
  },
  {
    id: 'rosone-apocalisse-flamboyant',
    title: 'Rosone Fiammeggiante dell’Apocalisse',
    era: '1485 – 1495 (Donazione di Carlo VIII)',
    master: 'Maestri Vetrai del Gotico Flamboyant',
    dimension: 'Diametro 8,70 m · 86 petali e medaglioni radiali',
    imageUrl: SAINTE_CHAPELLE_ATLAS_URLS.facadeRoof,
    cropRect: [0.504, 0.006, 0.492, 0.486],
    imageAlt: 'Rosone dell’Apocalisse, facciata occidentale e cresta dorata della Sainte-Chapelle',
    summary:
      'Inserito nella controfacciata occidentale al termine del Quattrocento, il grande rosone intreccia petali a fiamma con le visioni dell’Apocalisse di San Giovanni attorno alla figura centrale di Cristo Giudice.',
    craftNote:
      'Perfettamente allineato all’asse est-ovest, raccoglie gli ultimi raggi del sole parigino al tramonto illuminando tutta la navata superiore.',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 11.5, 4.5],
      yaw: Math.PI,
      pitch: 0.56,
      toastLabel: 'Dettaglio 3D — Rosone Fiammeggiante dell’Apocalisse',
    },
  },
  {
    id: 'tribuna-grande-chasse',
    title: 'Tribuna delle Reliquie e Grande Châsse',
    era: '1248 · Ricostruzione storica del baldacchino',
    master: 'Orafi reali di Luigi IX',
    dimension: 'Baldacchino H 7,6 m · Grande Châsse 2,35 m in oro e smalti',
    imageUrl: SAINTE_CHAPELLE_ATLAS_URLS.relicsApostles,
    cropRect: [0.465, 0.045, 0.340, 0.915],
    imageAlt: 'Grande Châsse dorata della Corona di Spine, San Luigi IX e statue degli Apostoli',
    summary:
      'Sopra l’Altare Maggiore, un palco sopraelevato su snelle colonne dorate con doppia scala laterale sosteneva la grande teca-reliquiario in argento dorato progettata per esibire la Corona di Spine e i frammenti della Vera Croce.',
    craftNote:
      'Le due rampe simmetriche permettevano al Sovrano e ai diaconi di salire fino alla piattaforma superiore sotto il baldacchino traforato.',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 10.4, -3.5],
      yaw: 0,
      pitch: 0.16,
      toastLabel: 'Dettaglio 3D — Tribuna delle Reliquie e Grande Châsse',
    },
  },
  {
    id: 'apostoli-e-policromia',
    title: 'I Dodici Apostoli e le Arcate Cieche Dorate',
    era: '1245 – 1248 · Restauro XIX sec.',
    master: 'Atelier Reale di Scultura & Louis Steinheil',
    dimension: '12 statue in pietra calcarea policroma · Basamento H 3,45 m',
    imageUrl: SAINTE_CHAPELLE_ATLAS_URLS.upperPolychromy,
    cropRect: [0.504, 0.006, 0.492, 0.486],
    imageAlt: 'Volte stellate blu e oro, arcate cieche policrome e pavimento della Cappella Superiore',
    summary:
      'Addossati ai pilastri tra le vetrate con le croci di consacrazione, i Dodici Apostoli sovrastano la fascia di arcate cieche vermiglio e oro decorata con medaglioni dei santi martiri e drappeggi araldici a fleur-de-lis.',
    craftNote:
      'Ogni statua a tutto tondo 3D poggia su una mensola fogliata dorata ed è protetta da un piccolo baldacchino architettonico.',
    cameraFocus: {
      mode: 'explore',
      pos: [1.6, 12.8, 6.0],
      yaw: 1.57,
      pitch: 0.12,
      toastLabel: 'Dettaglio 3D — Statue dei Dodici Apostoli e Policromia',
    },
  },
  {
    id: 'cappella-inferiore-storia',
    title: 'Cappella Inferiore e Scala a Chiocciola',
    era: '1242 – 1248',
    master: 'Pierre de Montreuil (attr.)',
    dimension: 'Altezza 6,6 m · Volta blu oltremare con gigli d’oro',
    imageUrl: SAINTE_CHAPELLE_ATLAS_URLS.lowerChapel,
    cropRect: [0.004, 0.006, 0.492, 0.440],
    imageAlt: 'Volte blu gigliate, pareti affrescate di Castiglia e portale della Cappella Inferiore',
    summary:
      'Destinata alla corte reale e dedicata alla Vergine Maria, l’aula bassa compensa lo spessore ridotto con esili colonne policrome, piccoli archi rampanti interni, zoccolature di Castiglia e volte blu cosparse di gigli di Francia.',
    craftNote:
      'Nell’angolo nord-occidentale la torretta a chiocciola da 32 gradini collega direttamente in esplorazione il piano inferiore al santuario superiore.',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 2.35, 11.5],
      yaw: 0,
      pitch: 0.14,
      toastLabel: 'Dettaglio 3D — Cappella Inferiore Voltata',
    },
  },
  {
    id: 'guglia-lassus-cresta',
    title: 'Guglia di Jean-Baptiste Lassus e Cresta Dorata',
    era: '1853 · Quarta guglia della Sainte-Chapelle',
    master: 'Jean-Baptiste Lassus',
    dimension: 'Altezza totale 75 m dal cortile · Legno di cedro e piombo',
    imageUrl: SAINTE_CHAPELLE_ATLAS_URLS.coverPlate,
    imageAlt: 'Vista della Sainte-Chapelle con la guglia neogotica di Lassus e il tetto in ardesia',
    summary:
      'La quarta guglia nella storia del monumento si eleva a 75 metri con una lanterna ottagonale traforata affiancata dalle statue degli Evangelisti, sormontata da una guglia affusolata in piombo e dall’Arcangelo Michele dorato.',
    craftNote:
      'Lungo il colmo del ripido tetto in ardesia corre una preziosa cresta continua di gigli metallici dorati.',
    cameraFocus: {
      mode: 'orbit',
      radius: 62,
      theta: 0.62,
      phi: 0.78,
      target: [0, 42, -2],
      toastLabel: 'Dettaglio 3D — Guglia da 75 metri e Cresta Reale',
    },
  },
];

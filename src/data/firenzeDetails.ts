import type { ArchitecturalDetail } from './architecturalDetails';
import { FIRENZE_ATLAS_URLS } from '../scene/firenze/textures';

export const FIRENZE_DETAILS: ArchitecturalDetail[] = [
  {
    id: 'brunelleschi-cupola-lanterna',
    title: 'Cupola a Quinto Acuto, Lanterna e Palla del Verrocchio',
    era: '1420 – 1436 · Lanterna 1446–1461 · Palla 1471',
    master: 'Filippo Brunelleschi · Andrea del Verrocchio',
    dimension: 'Ø 45,5 m · Altezza totale 114,5 m · 8 costoloni in marmo',
    imageUrl: FIRENZE_ATLAS_URLS.marmiFacciata,
    cropRect: [0.504, 0.506, 0.492, 0.488],
    imageAlt: 'Tegole a spina di pesce in cotto e costoloni in marmo di Carrara della Cupola del Brunelleschi',
    summary:
      'La più grande volta in muratura della storia fu voltata senza centine grazie alla doppia calotta autoportante e alla muratura a spina di pesce inventata da Filippo Brunelleschi, serrata dagli otto costoloni bianchi fino alla Lanterna e alla Palla d’oro del Verrocchio.',
    craftNote:
      'L’intercapedine tra calotta interna portante e calotta esterna protettiva ospita le scale e i corridoi di ispezione fino ai piedi della Lanterna marmorea.',
    cameraFocus: {
      mode: 'orbit',
      radius: 95,
      theta: 0.72,
      phi: 0.85,
      target: [0, 74, -58.2],
      toastLabel: 'Dettaglio 3D — Cupola del Brunelleschi e Lanterna',
    },
  },
  {
    id: 'vasari-giudizio-universale',
    title: 'Affresco del Giudizio Universale di Vasari e Zuccari',
    era: '1572 – 1579 · Restauro 1980–1995',
    master: 'Giorgio Vasari · Federico Zuccari · Vincenzo Borghini',
    dimension: 'Superficie 3.600 m² · Oltre 700 figure sulle 8 vele',
    imageUrl: FIRENZE_ATLAS_URLS.cupolaInterna,
    cropRect: [0.004, 0.006, 0.492, 0.488],
    imageAlt: 'Volta della cupola di Firenze affrescata con il Giudizio Universale di Vasari e Zuccari',
    summary:
      'Commissionato da Cosimo I de’ Medici, il gigantesco ciclo ad affresco ricopre interamente la calotta interna del Brunelleschi con cori angelici, Vegliardi, Cristo Giudice, Virtù e scene infernali disposte lungo i registri concentrici dell’ottagono.',
    craftNote:
      'Le otto vele a quinto acuto ricevono luce sia dalla Lanterna sommitale che dagli otto grandi oculi circolari del tamburo.',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 2.8, -48.5],
      yaw: 0,
      pitch: 1.04,
      toastLabel: 'Dettaglio 3D — Affresco del Giudizio Universale',
    },
  },
  {
    id: 'facciata-de-fabris',
    title: 'Facciata Tricroma, Rosone e Loggia degli Apostoli',
    era: '1871 – 1887',
    master: 'Emilio De Fabris · Giovanni Duprè · Augusto Passaglia',
    dimension: 'Larghezza 41 m · Altezza 47,4 m · 3 portali scolpiti',
    imageUrl: FIRENZE_ATLAS_URLS.marmiFacciata,
    cropRect: [0.004, 0.006, 0.490, 0.486],
    imageAlt: 'Facciata in marmo bianco, verde di Prato e rosso di Maremma con rosone e Apostoli',
    summary:
      'Completata alla fine dell’Ottocento in rigorosa coerenza cromatica con Giotto e il Battistero, la facciata accosta pannelli geometrici in marmo di Carrara, verde di Prato e rosso di Maremma attorno al grande rosone e alla galleria dei Dodici Apostoli.',
    craftNote:
      'Sul portale centrale la Madonna del Fiore domina la ghimberga tra i battenti bronzei di Augusto Passaglia e Giuseppe Cassioli.',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 9.5, 62.5],
      yaw: 0,
      pitch: 0.24,
      toastLabel: 'Dettaglio 3D — Facciata di Emilio De Fabris',
    },
  },
  {
    id: 'campanile-giotto',
    title: 'Campanile di Giotto, Formelle e Profeti di Donatello',
    era: '1334 – 1359 · Statue 1415–1436',
    master: 'Giotto · Andrea Pisano · Francesco Talenti · Donatello',
    dimension: 'Altezza 84,70 m · Pianta 14,45 m · 16 statue in nicchia',
    imageUrl: FIRENZE_ATLAS_URLS.campanileBattistero,
    cropRect: [0.004, 0.006, 0.490, 0.488],
    imageAlt: 'Campanile di Giotto con trifore gotiche, rilievi esagonali e coronamento a beccatelli',
    summary:
      'Esempio supremo di architettura gotica toscana, il Campanile alterna al basamento le celebri formelle sulle Arti e le Scienze ai piani superiori traforati da bifore e grandi trifore sotto il maestoso cornicione aggettante a beccatelli.',
    craftNote:
      'Le sedici nicchie del secondo ordine furono popolate da celebri statue a tutto tondo dei Profeti e delle Sibille scolpite da Donatello e Nanni di Bartolo.',
    cameraFocus: {
      mode: 'explore',
      pos: [12.5, 11.5, 66.0],
      yaw: -0.58,
      pitch: 0.34,
      toastLabel: 'Dettaglio 3D — Campanile di Giotto',
    },
  },
  {
    id: 'battistero-porta-paradiso',
    title: 'Battistero di San Giovanni e Porta del Paradiso',
    era: 'XI–XII sec. · 1425–1452',
    master: 'Lorenzo Ghiberti · Coppo di Marcovaldo',
    dimension: 'Ottagono Ø 27,5 m · 10 formelle in bronzo dorato',
    imageUrl: FIRENZE_ATLAS_URLS.campanileBattistero,
    cropRect: [0.504, 0.506, 0.242, 0.488],
    imageAlt: 'Battistero ottagonale di Firenze, Porta del Paradiso di Ghiberti e mosaici dorati',
    summary:
      'Di fronte al Duomo, il Battistero di San Giovanni custodisce sul fronte orientale la Porta del Paradiso di Lorenzo Ghiberti, capolavoro della fusione a cera persa e della prospettiva rinascimentale, oltre alla cupola interna interamente rivestita di mosaici d’oro.',
    craftNote:
      'Puoi attraversare liberamente le porte settentrionale e meridionale del Battistero per ammirarne all’interno la fonte battesimale e la volta musiva.',
    cameraFocus: {
      mode: 'explore',
      pos: [2.2, 3.8, 69.5],
      yaw: 3.02,
      pitch: 0.08,
      toastLabel: 'Dettaglio 3D — Porta del Paradiso e Battistero',
    },
  },
  {
    id: 'coro-bandinelli-cantorie',
    title: 'Coro del Bandinelli, Altare Maggiore e Cantorie',
    era: '1431–1439 (Cantorie) · 1547–1572 (Coro)',
    master: 'Baccio Bandinelli · Donatello · Luca della Robbia',
    dimension: 'Coro Ø 16,8 m · 88 rilievi marmorei · 2 Cantorie pensili',
    imageUrl: FIRENZE_ATLAS_URLS.altareCoro,
    cropRect: [0.004, 0.006, 0.492, 0.486],
    imageAlt: 'Coro ottagonale marmoreo del Bandinelli, Altare Maggiore e Cantoria del Duomo',
    summary:
      'Al centro dell’ottagono sorge il recinto marmoreo scolpito da Baccio Bandinelli attorno all’Altare Maggiore, mentre sulle pareti diagonali sopra le sagrestie si affacciano le celebri Cantorie quattrocentesche di Donatello e Luca della Robbia.',
    craftNote:
      'L’impostazione ottagonale del Coro replica fedelmente a scala umana la geometria delle otto vele della cupola sovrastante.',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 2.8, -50.8],
      yaw: 0,
      pitch: 0.1,
      toastLabel: 'Dettaglio 3D — Coro del Bandinelli e Altare Maggiore',
    },
  },
  {
    id: 'uccello-clock-dante',
    title: 'Orologio di Paolo Uccello e Dante di Domenico di Michelino',
    era: '1443 (Orologio) · 1465 (Tavola di Dante)',
    master: 'Paolo Uccello · Domenico di Michelino',
    dimension: 'Quadrante 4,6 m × 4,6 m · Tavola 2,32 m × 2,90 m',
    imageUrl: FIRENZE_ATLAS_URLS.altareCoro,
    cropRect: [0.502, 0.006, 0.246, 0.486],
    imageAlt: 'Orologio liturgico di Paolo Uccello e affresco di Dante con la Divina Commedia',
    summary:
      'L’interno custodisce due straordinari monumenti della pittura civile e liturgica fiorentina: sulla controfacciata l’Orologio a 24 ore con movimento antiorario di Paolo Uccello e nella navata nord il celebre Dante che illumina Firenze di Domenico di Michelino.',
    craftNote:
      'L’orologio di Paolo Uccello è ancora oggi funzionante e scandisce il tempo dall’ora del tramonto secondo l’antico computo liturgico italico.',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 4.2, 30.5],
      yaw: Math.PI,
      pitch: 0.24,
      toastLabel: 'Dettaglio 3D — Orologio Liturgico di Paolo Uccello',
    },
  },
  {
    id: 'piazza-duomo-palazzi',
    title: 'Piazza del Duomo, Loggia del Bigallo e Marzocco',
    era: '1352–1358 (Loggia del Bigallo) · XIV–XVI sec.',
    master: 'Alberto Arnoldi · Maestranze fiorentine',
    dimension: 'Piazza lastricata in pietra forte · Loggia del Bigallo a sud-ovest',
    imageUrl: FIRENZE_ATLAS_URLS.piazzaPalazzi,
    cropRect: [0.504, 0.006, 0.492, 0.488],
    imageAlt: 'Palazzi fiorentini, Loggia del Bigallo, pietra forte e cresta della Lanterna',
    summary:
      'Lo spazio urbano tra Battistero, Campanile e Duomo è incorniciato dai palazzi rinascimentali fiorentini con tetti in coppi toscani, dalla Loggia trecentesca del Bigallo e dai leoni araldici del Marzocco che custodiscono l’asse della piazza.',
    craftNote:
      'La pavimentazione in lastroni di pietra forte collega armonicamente l’architettura sacra del Duomo con la città medievale e rinascimentale.',
    cameraFocus: {
      mode: 'explore',
      pos: [12.0, 4.8, 72.0],
      yaw: -0.68,
      pitch: 0.08,
      toastLabel: 'Dettaglio 3D — Piazza del Duomo e Loggia del Bigallo',
    },
  },
];

import { CHARTRES_ATLAS_URLS } from '../scene/chartres/textures';
import type { TourStop } from './guidedTour';

export const CHARTRES_TOUR_STOPS: TourStop[] = [
  {
    id: 'parvis-facciata-guglie-asimmetriche',
    phase: 'Esterno',
    title: 'Il Parvis e le Due Guglie Asimmetriche (105 m e 113 m)',
    subtitle: 'Il dialogo tra il Clocher Vieux romanico del XII secolo e il Clocher Neuf flamboyant di Jehan de Beauce.',
    era: '1140 – 1160 (Sud) · 1507 – 1513 (Nord)',
    masters: 'Maestro del Portale Reale · Jehan de Beauce',
    dimensions: 'Clocher Vieux 105 m · Clocher Neuf 113 m · Rosone Ø 13,4 m',
    source: 'Centre des monuments nationaux · Chartres',
    teaser: 'Le due torri occidentali riassumono quattro secoli di architettura medievale francese.',
    architecture:
      'A sud il Clocher Vieux passa senza soluzione di continuità dalla torre quadrata alla piramide ottagonale rivestita di scaglie di pietra calcarea della Beauce fino a 105 metri; a nord il Clocher Neuf, ricostruito da Jehan de Beauce dopo un fulmine nel 1506, slancia un traforo flamboyant fino a 113 metri con la grande campana bronzea visibile nella cella aperta.',
    art:
      'Al centro della facciata risplende il Rosone Occidentale del Giudizio Universale da 13,4 metri di diametro, sormontato dalla Galleria dei 16 Re di Giuda.',
    history:
      'Consacrata il 24 ottobre 1260 alla presenza di Re Luigi IX il Santo dopo l’incendio del 1194, Chartres conserva intatte quasi tutte le sue sculture e le sue 176 vetrate medievali.',
    narrationScript:
      'Benvenuti sul Parvis di Notre-Dame de Chartres, capolavoro assoluto dell’architettura gotica europea e patrimonio UNESCO dal 1979. Davanti a noi si innalza l’inconfondibile profilo asimmetrico delle due torri occidentali: a destra il Clocher Vieux, eretto intorno al 1160 con la sua austera piramide ottagonale rivestita di scaglie di pietra fino a 105 metri; a sinistra il Clocher Neuf, ricostruito in pietra traforata in stile gotico flamboyant da Jehan de Beauce tra il 1507 e il 1513 fino a 113 metri di altezza, con la grande campana bronzea visibile nella cella aperta. Al centro risplende il Rosone Occidentale del Giudizio Universale da 13,4 metri di diametro, sormontato dalla Galleria dei Re.',
    photoUrl: CHARTRES_ATLAS_URLS.coverPlate,
    photoAlt: 'Facciata occidentale della Cattedrale di Chartres con le due guglie asimmetriche',
    cameraPos: [-3.5, 4.4, 96.0],
    lookAt: [0, 38.0, 62.0],
    dwellSeconds: 24,
    approachFromPrev: [],
    dwellAngles: [
      {
        label: 'Clocher Neuf (113 m) e Clocher Vieux (105 m)',
        cameraPos: [-9.5, 6.2, 92.0],
        lookAt: [0, 62.0, 59.5],
      },
      {
        label: 'Rosone Occidentale del Giudizio e Galleria dei Re',
        cameraPos: [4.5, 5.2, 86.0],
        lookAt: [0, 27.5, 65.0],
      },
    ],
    gallery: [
      {
        url: CHARTRES_ATLAS_URLS.coverPlate,
        alt: 'Notre-Dame de Chartres — Facciata Occidentale e Guglie',
        title: 'Notre-Dame de Chartres — Facciata Occidentale e Guglie',
        caption: 'Veduta monumentale della facciata occidentale con le due guglie storiche e il grande Rosone.',
      },
      {
        url: CHARTRES_ATLAS_URLS.facadeSpires,
        alt: 'Scaglie Litiche del Clocher Vieux e Trafori del Clocher Neuf',
        title: 'Scaglie Litiche del Clocher Vieux e Trafori del Clocher Neuf',
        caption: 'Dettaglio dell’intreccio gotico flamboyant di Jehan de Beauce e delle scaglie di pietra calcarea della Beauce.',
        cropRect: [0.512, 0.012, 0.476, 0.476],
      },
      {
        url: CHARTRES_ATLAS_URLS.blueGlass,
        alt: 'Rosone Occidentale del Giudizio Universale',
        title: 'Rosone Occidentale del Giudizio Universale (Ø 13,4 m)',
        caption: 'Vetrata circolare del primo XIII secolo con Cristo Giudice al centro e medaglioni in Blu di Chartres.',
        cropRect: [0.512, 0.098, 0.226, 0.424],
      },
    ],
  },
  {
    id: 'portale-reale-statue-colonna',
    phase: 'Esterno',
    title: 'Il Portale Reale e le Statue-Colonna (1145–1155)',
    subtitle: 'Il timpano di Cristo in Maestà con il Tetramorfo e le figure regali dell’Antico Testamento.',
    era: '1145 – 1155 · Primo Gotico',
    masters: 'Maestro Principale di Chartres (Maître de Chartres)',
    dimensions: 'Larghezza triplo portale 15,2 m · Statue-Colonna H 2,85 m',
    source: 'Archivio Scultoreo di Notre-Dame de Chartres',
    teaser: 'La nascita della scultura gotica umanistica nei volti sereni dei Re e delle Regine di Giuda.',
    architecture:
      'Sopravvissuto all’incendio del 1194, il triplo portale unisce tre timpani scolpiti attraverso un fregio continuo di capitelli istoriati e ventiquattro statue-colonna sugli strombi.',
    art:
      'Nel timpano centrale troneggia Cristo in Maestà entro la mandorla circondato dai quattro simboli degli Evangelisti; all’angolo sud-occidentale della torre veglia L’Ange au Cadran con la meridiana solare.',
    history:
      'Il Portale Reale di Chartres fu il modello fondativo per tutti i grandi portali scolpiti delle cattedrali dell’Île-de-France.',
    narrationScript:
      'Avvicinandoci alla soglia occidentale ammiriamo il celebre Portale Reale, scolpito tra il 1145 e il 1155 e sopravvissuto miracolosamente all’incendio del 1194. Nel timpano centrale troneggia Cristo in Maestà entro la mandorla, circondato dai quattro simboli alati degli Evangelisti e dai ventiquattro Vegliardi dell’Apocalisse sugli archivolti. Sugli strombi si allineano le iconiche Statue-Colonna dei Re e delle Regine di Giuda: figure slanciate e cilindriche dalle vesti finemente plissettate, i cui volti sereni segnano la nascita della scultura gotica umanistica. All’angolo sud-occidentale della torre veglia anche L’Ange au Cadran, l’angelo del XII secolo che regge la meridiana solare.',
    photoUrl: CHARTRES_ATLAS_URLS.facadeSpires,
    photoAlt: 'Timpano del Portale Reale di Chartres con Cristo in Maestà',
    cameraPos: [0, 3.1, 74.5],
    lookAt: [0, 7.2, 65.0],
    dwellSeconds: 24,
    approachFromPrev: [
      [-1.5, 3.8, 84.0],
    ],
    dwellAngles: [
      {
        label: 'Timpano Centrale — Cristo in Maestà e Tetramorfo',
        cameraPos: [0, 4.2, 71.5],
        lookAt: [0, 9.2, 65.0],
      },
      {
        label: 'Statue-Colonna Regali e L’Ange au Cadran all’angolo Sud',
        cameraPos: [13.5, 3.2, 73.5],
        lookAt: [19.6, 3.8, 66.4],
      },
    ],
    gallery: [
      {
        url: CHARTRES_ATLAS_URLS.facadeSpires,
        alt: 'Timpano del Portale Reale — Cristo in Maestà',
        title: 'Timpano del Portale Reale — Cristo in Maestà',
        caption: 'Rilievo del 1145–1155 con Cristo benedicente entro la mandorla e i simboli di Matteo, Marco, Luca e Giovanni.',
        cropRect: [0.012, 0.512, 0.476, 0.476],
      },
      {
        url: CHARTRES_ATLAS_URLS.sculpturesFront,
        alt: 'Statua-Colonna Regale del Portale Reale',
        title: 'Statua-Colonna Regale del Portale Reale',
        caption: 'Scultura cilindrica del XII secolo raffigurante i sovrani biblici con panneggio verticale finemente inciso.',
        cropRect: [0.048, 0.095, 0.150, 0.840],
      },
      {
        url: CHARTRES_ATLAS_URLS.sculpturesFront,
        alt: 'L’Ange au Cadran — L’Angelo con la Meridiana Solare',
        title: 'L’Ange au Cadran — L’Angelo con la Meridiana Solare',
        caption: 'Statua angolare del XII secolo all’angolo sud-occidentale della facciata.',
        cropRect: [0.515, 0.115, 0.220, 0.818],
      },
    ],
  },
  {
    id: 'navata-centrale-pilieri-cantonati',
    phase: 'Interno',
    title: 'La Grande Navata e le Volte Quadripartite a 37 Metri',
    subtitle: 'L’invenzione dei pilieri cantonati, il triforio continuo e la triplice lancetta del XII secolo.',
    era: '1194 – 1220 · Gotico Classico',
    masters: 'Maestro Anonimo di Chartres',
    dimensions: 'Lunghezza 130 m · Larghezza navata 16,4 m · Altezza volte 37,0 m',
    source: 'Rilievo Architettonico 1:1 di Notre-Dame de Chartres',
    teaser: 'La più ampia navata gotica di Francia inaugura l’alzato classico a tre livelli.',
    architecture:
      'Eliminando le tribune del primo gotico, l’architetto di Chartres articolò le pareti in tre ordini slanciati: grandi arcate su pilieri cantonati alternati (nucleo cilindrico con colonnine ottagonali e viceversa), triforio continuo e altissimo claristorio.',
    art:
      'Sulla controfacciata occidentale brillano le tre grandi lancette romanico-gotiche del 1150 dedicate all’Albero di Jesse, alla Vita di Cristo e alla Passione.',
    history:
      'L’intera volta della navata fu completata in meno di trent’anni dopo l’incendio del 10 giugno 1194.',
    narrationScript:
      'Varcata la soglia del Portale Reale entriamo nella solenne Navata Centrale, lunga 130 metri e larga 16,4 metri — la più ampia navata gotica di Francia. Lo sguardo sale lungo i pilieri cantonati, dove un nucleo alternativamente cilindrico e ottagonale è affiancato da quattro colonnine che guidano l’occhio oltre la galleria del triforio fino alle chiavi delle volte quadripartite, sospese a 37 metri di altezza. Volgendoci verso la controfacciata occidentale vediamo brillare nel buio della pietra le tre grandi lancette del 1150 — l’Albero di Jesse, la Vita di Cristo e la Passione — sormontate dal Rosone del Giudizio.',
    photoUrl: CHARTRES_ATLAS_URLS.interiorLabyrinth,
    photoAlt: 'Volte quadripartite della navata di Chartres',
    cameraPos: [0, 3.2, 55.5],
    lookAt: [0, 16.0, 12.0],
    dwellSeconds: 24,
    approachFromPrev: [
      [0, 2.8, 68.0],
      [0, 2.8, 62.0],
    ],
    dwellAngles: [
      {
        label: 'Fuga delle Volte Quadripartite a 37 metri d’altezza',
        cameraPos: [-2.2, 4.2, 52.0],
        lookAt: [0, 26.0, 14.0],
      },
      {
        label: 'Controfacciata Occidentale — Lancetta dell’Albero di Jesse e Rosone',
        cameraPos: [1.8, 3.6, 48.5],
        lookAt: [0, 22.0, 65.0],
      },
    ],
    gallery: [
      {
        url: CHARTRES_ATLAS_URLS.interiorLabyrinth,
        alt: 'Volte Quadripartite e Chiave Scolpita (37 m)',
        title: 'Volte Quadripartite e Chiave Scolpita (37 m)',
        caption: 'Intradosso delle volte ogivali in calcare della Beauce con costoloni e chiave floreale.',
        cropRect: [0.012, 0.012, 0.476, 0.476],
      },
      {
        url: CHARTRES_ATLAS_URLS.blueGlass,
        alt: 'Vetrata dell’Albero di Jesse e della Passione',
        title: 'Vetrata dell’Albero di Jesse e della Passione (1150)',
        caption: 'Lancetta del XII secolo dominata dall’inimitabile Blu di Chartres al cobalto.',
        cropRect: [0.274, 0.055, 0.202, 0.877],
      },
    ],
  },
  {
    id: 'labirinto-pavimentale-1200',
    phase: 'Interno',
    title: 'Il Labirinto Pavimentale in Scala 1:1 (Ø 12,85 m)',
    subtitle: 'Il cammino iniziatico a undici spire intarsiato nel pavimento della navata intorno al 1200.',
    era: 'c. 1200 – 1205',
    masters: 'Maestri Lapicidi della Scuola di Chartres',
    dimensions: 'Diametro 12,85 m · Percorso lineare 261,55 m · 11 circuiti',
    source: 'Rilievo Pavimentale della Navata Centrale (Campate III–IV)',
    teaser: 'Il “Cammino di Gerusalemme” conservato intatto nel pavimento originale del XIII secolo.',
    architecture:
      'Incastonato tra la terza e la quarta campata, il Labirinto presenta un diametro di 12,85 metri — corrispondente in scala 1:1 al diametro del Rosone Occidentale sulla facciata — ed è formato da 272 pietre bianche di Berchères alternate a fasce di marmo grigio-blu di Senlis.',
    art:
      'Il tracciato unicursale attraversa undici anelli concentrici suddivisi in quattro quadranti prima di giungere alla rosetta centrale a sei petali.',
    history:
      'A differenza dei labirinti di Reims e Amiens, distrutti nel Settecento, il labirinto pavimentale di Chartres è giunto fino a noi integralmente nello stato originale del Duecento.',
    narrationScript:
      'Ai nostri piedi, tra la terza e la quarta campata della navata centrale, si apre in scala reale 1 a 1 il celebre Labirinto di Chartres, intarsiato intorno all’anno 1200. Con un diametro di 12,85 metri — quasi identico a quello del grande Rosone Occidentale proiettato sul pavimento — il tracciato si snoda per 261,5 metri lungo undici circuiti concentrici di pietra chiara di Berchères alternata a lastre grigio-blu di marmo di Senlis, fino a condurre alla rosetta centrale a sei lobi. Nel Medioevo i pellegrini lo percorrevano in ginocchio come “Cammino di Gerusalemme”, simbolo del pellegrinaggio terreno dell’anima verso la grazia.',
    photoUrl: CHARTRES_ATLAS_URLS.interiorLabyrinth,
    photoAlt: 'Labirinto pavimentale a undici circuiti della Cattedrale di Chartres',
    cameraPos: [0, 4.4, 41.5],
    lookAt: [0, 0.45, 33.0],
    dwellSeconds: 25,
    approachFromPrev: [
      [0, 3.6, 48.0],
    ],
    dwellAngles: [
      {
        label: 'Vista Zenitale sulla Rosetta a Sei Lobi e gli 11 Circuiti',
        cameraPos: [0, 6.8, 37.5],
        lookAt: [0, 0.45, 33.0],
      },
      {
        label: 'Prospettiva dal Centro del Labirinto verso la Crociera',
        cameraPos: [0, 2.3, 33.0],
        lookAt: [0, 14.0, 2.0],
      },
    ],
    gallery: [
      {
        url: CHARTRES_ATLAS_URLS.interiorLabyrinth,
        alt: 'Il Labirinto di Chartres (c. 1200, Ø 12,85 m)',
        title: 'Il Labirinto di Chartres (c. 1200, Ø 12,85 m)',
        caption: 'Rilievo ortografico degli undici circuiti in calcare chiaro della Beauce e marmo scuro di Senlis.',
        cropRect: [0.604, 0.006, 0.284, 0.488],
      },
      {
        url: CHARTRES_ATLAS_URLS.interiorLabyrinth,
        alt: 'Lastre Storiche in Calcare di Berchères',
        title: 'Lastre Storiche in Calcare di Berchères',
        caption: 'Tessitura originale del pavimento lapideo della navata di Chartres.',
        cropRect: [0.512, 0.512, 0.476, 0.476],
      },
    ],
  },
  {
    id: 'crociera-transetto-rosoni-nord-sud',
    phase: 'Interno',
    title: 'La Crociera del Transetto e i Rosoni Reali',
    subtitle: 'Il Rosone Nord di Bianca di Castiglia con i gigli di Francia e il Rosone Sud di Pietro di Dreux.',
    era: '1221 – 1235',
    masters: 'Botteghe Vetrarie Reali di Francia',
    dimensions: 'Larghezza transetto 64 m · Rosoni Nord e Sud Ø 10,5 m',
    source: 'Corpus Vitrearum Medii Aevi · Chartres',
    teaser: 'Due pareti di luce regale che fronteggiano i quatre grandi piloni della crociera.',
    architecture:
      'Quattro colossali pilastri a fascio sostengono l’incrocio tra la navata e l’ampio transetto a tre navate lungo 64 metri.',
    art:
      'A nord brilla il Rosone della Glorificazione della Vergine donato da Bianca di Castiglia sopra cinque lancette con Sant’Anna e i Re biblici; a sud risponde il Rosone di Cristo nell’Apocalisse sopra i quattro Evangelisti portati sulle spalle dei Profeti.',
    history:
      'Le 176 vetrate di Chartres formano una superficie continua di oltre 2.600 metri quadrati di vetro medievale autentico.',
    narrationScript:
      'Giungiamo sotto i quattro colossali pilastri della Crociera del Transetto, dove l’asse longitudinale della navata incontra i due bracci trasversali lunghi 64 metri. A sinistra brilla il Rosone Nord, donato intorno al 1230 dalla reggente Bianca di Castiglia e dedicato alla Glorificazione della Vergine, con le armi reali dei gigli d’oro su fondo azzurro e i castelli di Castiglia; sotto di esso cinque alte lancette raffigurano Sant’Anna con Maria bambina fiancheggiata da Davide, Salomone, Melchisedec e Aronne. A destra risponde il Rosone Sud dell’Apocalisse, donato da Pietro Mauclerc, duca di Bretagna.',
    photoUrl: CHARTRES_ATLAS_URLS.blueGlass,
    photoAlt: 'Rosone del Transetto Nord di Chartres',
    cameraPos: [0, 3.2, 3.5],
    lookAt: [-31.0, 24.0, 1.0],
    dwellSeconds: 24,
    approachFromPrev: [
      [0, 3.0, 22.0],
      [0, 3.0, 12.0],
    ],
    dwellAngles: [
      {
        label: 'Rosone Nord di Bianca di Castiglia e Cinque Lancette Reali',
        cameraPos: [4.0, 3.8, 1.0],
        lookAt: [-31.5, 22.0, 1.0],
      },
      {
        label: 'Rosone Sud dell’Apocalisse e Lancette degli Evangelisti',
        cameraPos: [-4.0, 3.8, 1.0],
        lookAt: [31.5, 22.0, 1.0],
      },
    ],
    gallery: [
      {
        url: CHARTRES_ATLAS_URLS.blueGlass,
        alt: 'Rosone del Transetto Nord — Glorificazione della Vergine',
        title: 'Rosone del Transetto Nord — Glorificazione della Vergine',
        caption: 'Vetrata reale donata da Bianca di Castiglia (c. 1230) in zaffiro e rubino.',
        cropRect: [0.762, 0.098, 0.224, 0.402],
      },
      {
        url: CHARTRES_ATLAS_URLS.blueGlass,
        alt: 'Lancette Gotiche in Blu di Chartres',
        title: 'Lancette Gotiche in Blu di Chartres',
        caption: 'Cicli biblici istoriati entro medaglioni polilobati.',
        cropRect: [0.274, 0.055, 0.202, 0.877],
      },
    ],
  },
  {
    id: 'vierge-du-pilier-notre-dame-sous-terre',
    phase: 'Interno',
    title: 'Notre-Dame du Pilier — La Vergine Nera Incoronata',
    subtitle: 'Il cuore devozionale del santuario mariano all’ingresso del deambulatorio settentrionale.',
    era: 'c. 1508 · Tardo Gotico / Primo Rinascimento',
    masters: 'Scultore della Loira',
    dimensions: 'Altezza statua 2,45 m su colonna lapidea',
    source: 'Santuario Mariano di Notre-Dame de Chartres',
    teaser: 'L’effigie incoronata in legno policromo e dorato venerata dai pellegrini da cinque secoli.',
    architecture:
      'Collocata all’imbocco del deambulatorio nord davanti alla Clôture du Chœur, la statua poggia su una colonna isolata circondata da ex-voto e lampade ardenti.',
    art:
      'Scolpita in legno di pero policromo e dorato, raffigura la Vergine incoronata in trono con manto broccato blu e oro che presenta il Bambino Gesù benedicente.',
    history:
      'Insieme alla Sancta Camisia (il velo della Vergine donato da Carlo il Calvo nell’876), Notre-Dame du Pilier rappresenta il fulcro spirituale della cattedrale.',
    narrationScript:
      'All’imbocco del deambulatorio nord ci raccogliamo davanti alla cappella di Notre-Dame du Pilier, celebre scultura lignea policroma e dorata del primo Cinquecento collocata in cima a una colonna lapidea davanti alla recinzione del coro. Raffigura la Vergine Maria incoronata in trono che presenta il Bambino Gesù benedicente, avvolta in un manto broccato blu e oro. Insieme a Notre-Dame de Sous-Terre venerata nella cripta e alla Sacra Tunica della Vergine — la Sancta Camisia donata da Carlo il Calvo nell’876 — questa effigie è da secoli la meta dei pellegrini di tutta Europa.',
    photoUrl: CHARTRES_ATLAS_URLS.sculpturesFront,
    photoAlt: 'Statua di Notre-Dame du Pilier nella Cattedrale di Chartres',
    cameraPos: [-13.5, 2.6, -7.2],
    lookAt: [-10.8, 3.2, -11.5],
    dwellSeconds: 22,
    approachFromPrev: [
      [-6.5, 2.8, 0.5],
      [-12.2, 2.7, -3.5],
    ],
    dwellAngles: [
      {
        label: 'Primo Piano Frontale — La Corona Aurea e il Bambino Benedicente',
        cameraPos: [-13.4, 2.7, -9.2],
        lookAt: [-10.8, 3.4, -11.5],
      },
      {
        label: 'Vista dal Deambulatorio sul Manto Broccato Posteriore e la Clôture',
        cameraPos: [-13.8, 2.8, -14.2],
        lookAt: [-10.8, 3.3, -11.5],
      },
    ],
    gallery: [
      {
        url: CHARTRES_ATLAS_URLS.sculpturesFront,
        alt: 'Notre-Dame du Pilier (c. 1508) — Vista Frontale',
        title: 'Notre-Dame du Pilier (c. 1508) — Vista Frontale',
        caption: 'Effigie mariana incoronata con veste dorata e manto blu notte.',
        cropRect: [0.292, 0.115, 0.160, 0.818],
      },
      {
        url: CHARTRES_ATLAS_URLS.statuesBack,
        alt: 'Notre-Dame du Pilier — Velo e Manto Broccato Posteriore',
        title: 'Notre-Dame du Pilier — Velo e Manto Broccato Posteriore',
        caption: 'Dettaglio dorsale della corona aurea e del panneggio broccato oro su blu.',
        cropRect: [0.268, 0.055, 0.214, 0.935],
      },
    ],
  },
  {
    id: 'notre-dame-de-la-belle-verriere',
    phase: 'Interno',
    title: 'Notre-Dame de la Belle Verrière e il Blu di Chartres',
    subtitle: 'Il capolavoro vetrario del 1180 nel deambulatorio meridionale del coro.',
    era: 'c. 1180 (centro) · c. 1215 (cornice)',
    masters: 'Maestri Vetrai del XII e XIII secolo',
    dimensions: 'Altezza 8,8 m · Larghezza 3,2 m',
    source: 'Deambulatorio Meridionale · Baia 30',
    teaser: 'Il vetro azzurro cobalto del 1180 che ha dato origine alla leggenda del “Blu di Chartres”.',
    architecture:
      'Incastonata nella prima campata del deambulatorio sud, la grande lancetta unisce la reliquia vetraria romanica del 1180 con la cornice gotica del 1215.',
    art:
      'La Vergine in trono, vestita d’azzurro celeste al cobalto su campo rosso rubino, sostiene il Bambino benedicente sotto la colomba dello Spirito Santo, circondata da angeli con candelabri e turiboli.',
    history:
      'Salvata dalle fiamme nel 1194, Notre-Dame de la Belle Verrière è la vetrata più venerata di tutta la cristianità occidentale.',
    narrationScript:
      'Attraversando il coro verso il deambulatorio meridionale raggiungiamo la vetrata più celebre del Medioevo cristiano: Notre-Dame de la Belle Verrière. Il pannello centrale, con la Vergine incoronata in trono vestita d’azzurro cobalto che tiene in grembo il Bambino su uno sfondo rosso rubino intenso, risale al 1180 e fu salvato dall’incendio della cattedrale romanica del 1194, venendo poi incastonato intorno al 1215 entro una cornice di angeli turiferari e scene delle Nozze di Cana. La straordinaria luminosità del suo vetro al cobalto, resistente all’ossidazione dei secoli, ha reso leggendario in tutto il mondo il “Blu di Chartres”.',
    photoUrl: CHARTRES_ATLAS_URLS.blueGlass,
    photoAlt: 'Vetrata di Notre-Dame de la Belle Verrière nel Blu di Chartres',
    cameraPos: [16.5, 3.2, -16.5],
    lookAt: [21.6, 8.2, -16.5],
    dwellSeconds: 24,
    approachFromPrev: [
      [-13.0, 2.8, -3.5],
      [0, 2.8, -2.5],
      [14.5, 3.0, -3.5],
      [16.0, 3.1, -11.0],
    ],
    dwellAngles: [
      {
        label: 'Inquadratura Ravvicinata — La Vergine in Trono nel Blu di Chartres (1180)',
        cameraPos: [17.8, 4.4, -16.5],
        lookAt: [21.6, 8.5, -16.5],
      },
      {
        label: 'Fuga del Doppio Deambulatorio e della Clôture Scolpita',
        cameraPos: [17.8, 3.1, -23.5],
        lookAt: [12.0, 4.6, -12.0],
      },
    ],
    gallery: [
      {
        url: CHARTRES_ATLAS_URLS.blueGlass,
        alt: 'Notre-Dame de la Belle Verrière (1180–1215)',
        title: 'Notre-Dame de la Belle Verrière (1180–1215)',
        caption: 'La Vergine in Maestà in vetro azzurro cobalto su fondo rosso rubino circondata da angeli incensieri.',
        cropRect: [0.024, 0.052, 0.202, 0.883],
      },
      {
        url: CHARTRES_ATLAS_URLS.interiorLabyrinth,
        alt: 'Clôture du Chœur vista dal Deambulatorio',
        title: 'Clôture du Chœur vista dal Deambulatorio',
        caption: 'Le edicole scolpite della recinzione rinascimentale del coro che fiancheggiano il deambulatorio.',
        cropRect: [0.012, 0.512, 0.476, 0.476],
      },
    ],
  },
  {
    id: 'coro-cloture-assunzione-bridan',
    phase: 'Interno',
    title: 'Il Coro, la Clôture Scolpita e l’Assunzione di Bridan',
    subtitle: 'Il pizzo di pietra di Jehan de Beauce (1514) e il gruppo marmoreo dell’Altare Maggiore (1773).',
    era: '1514 – 1716 (Clôture) · 1773 (Assunzione di Bridan)',
    masters: 'Jehan de Beauce · Thomas Boudin · Charles-Antoine Bridan',
    dimensions: 'Clôture sviluppo ~100 m × H 6,2 m · Assunzione H 4,65 m',
    source: 'Santuario e Recinzione Corale di Chartres',
    teaser: 'Quaranta gruppi ad altorilievo sotto baldacchini di pizzo e il trionfo in marmo di Carrara.',
    architecture:
      'Il vasto coro è cinto su tre lati dalla Clôture du Chœur in pietra bianca di Tonnerre e Vernon, che separa il presbiterio dal doppio deambulatorio attraverso un merletto di pinnacoli e edicole.',
    art:
      'Sull’Altare Maggiore dorato a sei candelabri svetta L’Assomption de la Vierge, scolpita nel 1773 da Charles-Antoine Bridan in marmo di Carrara.',
    history:
      'Durante la Rivoluzione Francese, nel 1793, il gruppo dell’Assunzione di Bridan fu ribattezzato “Dea della Ragione”, salvandosi così dalla distruzione.',
    narrationScript:
      'Entrando nel cuore del santuario attraverso il varco centrale ammiriamo il vastissimo Coro, racchosi su tre lati dalla monumentale Clôture du Chœur: un muro-merletto in pietra calcarea bianca iniziato da Jehan de Beauce nel 1514 e completato nel Settecento, in cui quaranta gruppi ad altorilievo narrano la vita della Vergine e di Cristo sotto baldacchini e pinnacoli fiammeggianti. Sull’Altare Maggiore dorato a sei candelabri svetta il gruppo scultoreo de L’Assomption de la Vierge, scolpito nel 1773 da Charles-Antoine Bridan in un unico blocco di marmo di Carrara: la Vergine ascende tra le nubi sorretta dagli angeli.',
    photoUrl: CHARTRES_ATLAS_URLS.sculpturesFront,
    photoAlt: 'Assunzione della Vergine di Bridan sull’Altare Maggiore di Chartres',
    cameraPos: [0, 2.8, -22.5],
    lookAt: [0, 4.6, -36.8],
    dwellSeconds: 25,
    approachFromPrev: [
      [15.0, 3.0, -24.0],
      [4.5, 2.8, -24.0],
    ],
    dwellAngles: [
      {
        label: 'Altare Maggiore e L’Assunzione in Marmo di Carrara di Bridan (1773)',
        cameraPos: [0, 3.2, -28.5],
        lookAt: [0, 4.8, -36.8],
      },
      {
        label: 'Altorilievi e Baldacchini Fiammeggianti della Clôture du Chœur',
        cameraPos: [3.2, 2.9, -20.0],
        lookAt: [-8.4, 3.5, -20.0],
      },
    ],
    gallery: [
      {
        url: CHARTRES_ATLAS_URLS.sculpturesFront,
        alt: 'L’Assomption de la Vierge — Charles-Antoine Bridan (1773)',
        title: 'L’Assomption de la Vierge — Charles-Antoine Bridan (1773)',
        caption: 'Gruppo scultoreo in marmo bianco di Carrara sopra l’Altare Maggiore del Coro.',
        cropRect: [0.762, 0.102, 0.222, 0.832],
      },
      {
        url: CHARTRES_ATLAS_URLS.interiorLabyrinth,
        alt: 'La Clôture du Chœur di Jehan de Beauce',
        title: 'La Clôture du Chœur di Jehan de Beauce (dal 1514)',
        caption: 'Quaranta scene bibliche ad altorilievo incorniciate da un traforo di guglie e baldacchini.',
        cropRect: [0.012, 0.512, 0.476, 0.476],
      },
      {
        url: CHARTRES_ATLAS_URLS.transeptContext,
        alt: 'Altare Maggiore Dorato e Candelabri del Santuario',
        title: 'Altare Maggiore Dorato e Candelabri del Santuario',
        caption: 'Fronte d’altare in bronzo dorato e marmi policromi con crocifisso centrale.',
        cropRect: [0.512, 0.012, 0.476, 0.476],
      },
    ],
  },
  {
    id: 'portico-nord-alleanza-vergine',
    phase: 'Esterno',
    title: 'Il Portico Nord dell’Alleanza e della Vergine',
    subtitle: 'Tre campate monumentali a baldacchino con oltre 700 figure scolpite del XIII secolo.',
    era: '1200 – 1230 · Gotico Classico',
    masters: 'Maestri Scultori del Portico dell’Alleanza',
    dimensions: 'Larghezza 17,6 m · Profondità 5,8 m · Altezza 11,4 m',
    source: 'Fronte Settentrionale del Transetto · Cloître Notre-Dame',
    teaser: 'Una summa enciclopedica in pietra dell’Antico Testamento e del trionfo mariano.',
    architecture:
      'Unico per profondità plastica, il pronao settentrionale aggetta dal transetto con tre grandi campate voltate sorrette da pilastri a fascio di colonnine e coronate da ghimberghe cuspidate.',
    art:
      'Sotto i timpani dell’Incoronazione della Vergine, della Creazione e dell’Infanzia di Cristo si allineano le grandi statue-colonna di Melchisedec, Abramo, Mosè, Isaia e Giovanni Battista.',
    history:
      'I due portici Nord e Sud di Chartres racchiudono insieme oltre 1.500 sculture intatte del XIII secolo.',
    narrationScript:
      'Uscendo attraverso il braccio settentrionale del transetto ci troviamo davanti al grandioso Portico Nord, eretto tra il 1200 e il 1230: un vero e proprio pronao trionfale a tre campate aggettanti, unico per ricchezza plastica in tutta l’architettura gotica. Sotto i tre timpani dedicati all’Incoronazione della Vergine, alla Creazione e all’Infanzia di Cristo si dispiega un ciclo enciclopedico di oltre settecento statue e rilievi, con i patriarchi e i profeti dell’Antica Alleanza — Melchisedec, Abramo, Mosè, Isaia e Giovanni Battista — scolpiti con un naturalismo e una profondità psicologica ormai pienamente classici.',
    photoUrl: CHARTRES_ATLAS_URLS.transeptContext,
    photoAlt: 'Portico Nord scolpito della Cattedrale di Chartres',
    cameraPos: [-48.5, 3.4, 1.0],
    lookAt: [-35.0, 9.5, 1.0],
    dwellSeconds: 24,
    approachFromPrev: [
      [0, 2.8, -14.0],
      [0, 2.8, 1.0],
      [-26.0, 2.8, 1.0],
      [-40.0, 3.0, 1.0],
    ],
    dwellAngles: [
      {
        label: 'Le Tre Campate a Baldacchino e i Pilastri Scolpiti del Portico Nord',
        cameraPos: [-45.5, 3.6, -4.5],
        lookAt: [-36.0, 7.0, 1.0],
      },
      {
        label: 'Facciata Settentrionale del Transetto e Case a Graticcio del Cloître',
        cameraPos: [-50.0, 4.5, 10.0],
        lookAt: [-32.0, 18.0, 1.0],
      },
    ],
    gallery: [
      {
        url: CHARTRES_ATLAS_URLS.transeptContext,
        alt: 'Portico Settentrionale del Transetto (1200–1230)',
        title: 'Portico Settentrionale del Transetto (1200–1230)',
        caption: 'Le tre campate aggettanti con ghimberghe scolpite, archivolti e statue dei Patriarchi.',
        cropRect: [0.012, 0.012, 0.476, 0.476],
      },
      {
        url: CHARTRES_ATLAS_URLS.transeptContext,
        alt: 'Case Medievali a Graticcio del Cloître Notre-Dame',
        title: 'Case Medievali a Graticcio del Cloître Notre-Dame',
        caption: 'Architettura storica in legno e calcare della Beauce che incornicia la cattedrale.',
        cropRect: [0.012, 0.512, 0.476, 0.476],
      },
    ],
  },
  {
    id: 'sorvolo-aereo-archi-rampanti-ruota',
    phase: 'Esterno',
    title: 'Sorvolo Aereo — Archi Rampanti a Ruota, Tetto in Rame e Guglie',
    subtitle: 'La rivoluzione ingegneristica del 1194, la Charpente de Fer e la guglia di crociera.',
    era: '1194 – 1220 (Archi rampanti) · 1837 – 1860 (Copertura e Flèche)',
    masters: 'Maestro di Chartres · Émile Martin',
    dimensions: 'Contrafforti H 34,5 m · Tetto H 50,5 m · Flèche H 74 m',
    source: 'Coperture e Strutture Esterne di Notre-Dame de Chartres',
    teaser: 'Gli archi rampanti a raggiera che permisero di innalzare le volte a 37 metri.',
    architecture:
      'Lungo entrambi i fianchi della navata e del coro si dispiegano gli archi rampanti a doppio volo uniti da colonnine radiali a ruota (arcs-boutants à roues), che assorbono la spinta delle volte liberando le pareti per le grandi vetrate.',
    art:
      'Il tetto in lastre di rame verde patina protegge la “Forêt de Fer” in ghisa del 1837 ed è coronato dalla guglia di crociera ottocentesca.',
    history:
      'Gli archi rampanti a ruota di Chartres furono i primi progettati fin dall’inizio come elemento strutturale ed estetico integrante di una grande cattedrale gotica.',
    narrationScript:
      'Concludiamo il nostro viaggio innalzandoci sopra i tetti in rame verde patina della cattedrale. Da quassù si svela l’innovazione strutturale che nel 1194 permise al Maestro di Chartres di portare le volte a 37 metri eliminando le tribune interne: la fila continua di archi rampanti a doppio volo collegati da colonnine radiali a raggiera, i celebri “archi rampanti a ruota” che scaricano all’esterno la spinta delle volte e lasciano spazio alle gigantesche finestre del claristorio. Sotto le lastre di rame verde si cela la celebre “Forêt de Fer”, la capriata in ghisa e ferro costruita nel 1837, dominata dalla guglia di crociera e dalle due torri occidentali.',
    photoUrl: CHARTRES_ATLAS_URLS.facadeSpires,
    photoAlt: 'Archi rampanti a ruota della Cattedrale di Chartres',
    cameraPos: [-48.0, 56.0, 38.0],
    lookAt: [0, 32.0, 18.0],
    dwellSeconds: 25,
    approachFromPrev: [
      [-51.0, 26.0, 18.0],
    ],
    dwellAngles: [
      {
        label: 'Gli Archi Rampanti a Ruota e il Tetto in Rame Verde Patina',
        cameraPos: [-44.0, 46.0, 24.0],
        lookAt: [-12.0, 28.0, 28.0],
      },
      {
        label: 'Inquadratura Aerea della Cella Campanaria del Clocher Neuf (113 m)',
        cameraPos: [-35.0, 66.0, 74.0],
        lookAt: [-14.0, 58.0, 59.8],
      },
    ],
    gallery: [
      {
        url: CHARTRES_ATLAS_URLS.facadeSpires,
        alt: 'Archi Rampanti a Ruota (Arcs-boutants à roues, 1194)',
        title: 'Archi Rampanti a Ruota (Arcs-boutants à roues, 1194)',
        caption: 'Doppio ordine di archi rampanti collegati da una galleria ad archetti radiali a ruota.',
        cropRect: [0.012, 0.012, 0.476, 0.476],
      },
      {
        url: CHARTRES_ATLAS_URLS.transeptContext,
        alt: 'Lastre in Rame Verde Patina della Copertura (1837)',
        title: 'Lastre in Rame Verde Patina della Copertura (1837)',
        caption: 'Copertura in rame ossidato sopra la storica capriata metallica dell’Ottocento.',
        cropRect: [0.512, 0.512, 0.476, 0.476],
      },
    ],
  },
];

export function detectChartresViewedLandmark(
  camX: number,
  camY: number,
  camZ: number,
  dirX: number,
  dirY: number,
  dirZ: number
): string {
  if (camY > 40.0) return 'sorvolo-aereo-archi-rampanti-ruota';

  const isInside =
    camY <= 38.0 &&
    ((camZ >= -43.0 && camZ <= 64.5 && Math.abs(camX) <= 22.0) ||
      (camZ >= -9.0 && camZ <= 11.0 && Math.abs(camX) <= 31.5) ||
      Math.hypot(camX, camZ + 42.0) <= 22.0);

  if (isInside) {
    if (Math.hypot(camX, camZ - 33.0) <= 10.5 && dirY < 0.2) {
      return 'labirinto-pavimentale-1200';
    }
    if (camZ >= 12.0) {
      return 'navata-centrale-pilieri-cantonati';
    }
    if (camZ >= -8.0) {
      return 'crociera-transetto-rosoni-nord-sud';
    }
    if (Math.hypot(camX - -10.8, camZ - -11.5) <= 6.5) {
      return 'vierge-du-pilier-notre-dame-sous-terre';
    }
    if (camX > 10.0 && Math.abs(camZ - -16.5) <= 8.0) {
      return 'notre-dame-de-la-belle-verriere';
    }
    return 'coro-cloture-assunzione-bridan';
  }

  if (camX < -31.0 && Math.abs(camZ - 1.0) <= 16.0) {
    return 'portico-nord-alleanza-vergine';
  }
  if (camZ >= 64.0 && camZ <= 78.0 && Math.abs(camX) <= 19.0) {
    return 'portale-reale-statue-colonna';
  }
  if (dirZ < 0 && dirX === 0 && dirY === 0) {
    return 'parvis-facciata-guglie-asimmetriche';
  }
  return 'parvis-facciata-guglie-asimmetriche';
}

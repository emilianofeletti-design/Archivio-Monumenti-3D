import type { TourStop } from './guidedTour';
import { TURRET_CENTER_X, TURRET_CENTER_Z } from '../scene/sainteChapelle/collision';
import { SAINTE_CHAPELLE_ATLAS_URLS } from '../scene/sainteChapelle/textures';

export const SAINTE_CHAPELLE_TOUR_STOPS: TourStop[] = [
  {
    id: 'cour-du-mai-facciata',
    phase: 'Esterno',
    title: 'La Cour du Mai, la Facciata e la Guglia',
    subtitle: 'Lo scrigno reale di Luigi IX nel cuore del Palais de la Cité sull’Île de la Cité',
    era: '1242 – 1248 · Restauro guglia 1853',
    masters: 'Pierre de Montreuil (attr.) · Jean-Baptiste Lassus · Eugène Viollet-le-Duc',
    dimensions: 'Altezza totale 75 m · Lunghezza 36 m · Larghezza 10,7 m',
    source: 'Centre des monuments nationaux · Paris',
    teaser: 'L’eleganza slanciata dei contrafforti in calcare luteziano, il grande rosone e la guglia dorata nel cortile reale.',
    architecture:
      'Costruita in appena sei anni nel cortile del palazzo dei re Capetingi, la Sainte-Chapelle elimina quasi ogni massa muraria esterna grazie a slanciati contrafforti coronati da pinnacoli che scaricano le spinte delle alte volte, lasciando spazio a pareti quasi interamente vetrate.',
    art:
      'Dalla Cour du Mai si leggono i due livelli sovrapposti della cappella palatina: il portico inferiore riservato alla corte e il loggiato superiore d’onore sotto il fiammeggiante rosone occidentale e la cresta di gigli dorati sul tetto in ardesia.',
    history:
      'Luigi IX, poi canonizzato come San Luigi, fece erigere il monumento tra il 1242 e il 1248 per custodire le reliquie della Passione — prima fra tutte la Corona di Spine acquistata dall’Imperatore di Costantinopoli.',
    narrationScript:
      'Benvenuti a Parigi, sull’Île de la Cité, nella storica Cour du Mai del Palais de la Cité davanti alla Sainte-Chapelle. Eretta tra il milleduecentoquarantadue e il quarantotto per volontà di Re Luigi IX, la cappella si erge su due piani sovrapposti come un gigantesco reliquiario in pietra calcarea luteziana. Dal cortile ammiriamo la statua di San Luigi che regge il modello del santuario, il portico doppio della facciata occidentale, il grande rosone e l’alta guglia di settantacinque metri.',
    photoUrl: SAINTE_CHAPELLE_ATLAS_URLS.coverPlate,
    photoAlt: 'Sainte-Chapelle de Paris nel cortile del Palais de la Cité',
    gallery: [
      {
        url: SAINTE_CHAPELLE_ATLAS_URLS.coverPlate,
        title: 'Prospetto della Sainte-Chapelle',
        alt: 'Interno ed esterno della cappella reale gotica di Luigi IX a Parigi',
        caption: 'Il capolavoro del Gotico Rayonnant parigino commissionato da Re Luigi IX.',
      },
      {
        url: SAINTE_CHAPELLE_ATLAS_URLS.facadeRoof,
        title: 'Facciata, Rosone, Contrafforti e Cresta del Tetto',
        alt: 'Dettagli ortografici di facciata occidentale, rosone dell’Apocalisse e copertura in ardesia',
        caption: 'Calcare luteziano, pinnacoli rayonnant e cresta dorata a fleur-de-lis.',
        cropRect: [0.504, 0.506, 0.492, 0.488],
      },
    ],
    cameraPos: [-3.2, 4.4, 41.0],
    lookAt: [0, 22.0, 18.0],
    dwellAngles: [
      { cameraPos: [5.2, 4.2, 36.5], lookAt: [9.5, 4.2, 31.0], label: 'Statua di San Luigi IX nel Cortile' },
      { cameraPos: [0, 4.6, 28.5], lookAt: [0, 18.5, 18.0], label: 'Asse Centrale della Facciata Occidentale' },
    ],
    approachFromPrev: [
      [0, 44.0, 44.0],
      [2.0, 18.0, 44.0],
    ],
    dwellSeconds: 18,
  },
  {
    id: 'portale-occidentale-timpano',
    phase: 'Esterno',
    title: 'Il Portale Occidentale e il Timpano del Giudizio',
    subtitle: 'L’ingresso cerimoniale tra sculture gotiche, ghimberghe e battenti in quercia',
    era: 'XIII sec. · Restauro XIX sec.',
    masters: 'Botteghe reali di Parigi · Adolphe-Victor Geoffroy-Dechaume',
    dimensions: 'Portale inferiore & loggia superiore · Strombatura scolpita',
    source: 'Centre des monuments nationaux · Archivio Sculture',
    teaser: 'Il timpano del Giudizio Universale e la soglia della Cappella Inferiore.',
    architecture:
      'La doppia facciata presenta due portali sovrapposti: quello inferiore immetteva i funzionari e il personale di palazzo al livello terreno, mentre la loggia superiore era collegata direttamente agli appartamenti reali di Luigi IX.',
    art:
      'Sotto l’arco acuto scolpito risalta il timpano con il Cristo Giudice, la Vergine e le figure degli eletti, inquadrato da stipiti colonnati e da alti battenti in legno di quercia cerchiati in ferro battuto.',
    history:
      'Varcando questa soglia si compie un’ascesa simbolica dall’oscurità raccolta del mondo terreno alla Gerusalemme Celeste trasfigurata dalla luce delle vetrate superiori.',
    narrationScript:
      'Avviciniamoci alla gradinata occidentale davanti al portale scolpito della Sainte-Chapelle. Sopra i battenti in legno di quercia ferrati spicca il timpano gotico con la scena del Giudizio Universale e le archivolte intagliate nel calcare parigino. Varchiamo ora il portale inferiore per entrare nell’ambiente più intimo e raccolto dell’intero monumento.',
    photoUrl: SAINTE_CHAPELLE_ATLAS_URLS.lowerChapel,
    photoAlt: 'Portale scolpito con timpano gotico e porte in quercia della Sainte-Chapelle',
    gallery: [
      {
        url: SAINTE_CHAPELLE_ATLAS_URLS.lowerChapel,
        title: 'Portale Gotico, Timpano e Cortile',
        alt: 'Timpano del Giudizio, porte ferrate e volte della Cappella Inferiore',
        caption: 'Rilievi del timpano occidentale e porte in quercia ferrate della Cappella Inferiore.',
        cropRect: [0.004, 0.506, 0.492, 0.440],
      },
    ],
    cameraPos: [0, 3.4, 24.5],
    lookAt: [0, 4.8, 17.5],
    dwellAngles: [
      { cameraPos: [0, 3.4, 24.5], lookAt: [0, 5.4, 18.0], label: 'Timpano del Giudizio Universale' },
      { cameraPos: [1.8, 2.8, 21.8], lookAt: [0, 2.6, 17.5], label: 'Soglia del Portale Inferiore' },
    ],
    approachFromPrev: [
      [0, 3.8, 32.0],
    ],
    dwellSeconds: 15,
  },
  {
    id: 'cappella-inferiore-volte',
    phase: 'Interno',
    title: 'La Cappella Inferiore e le Volte Blu Gigliate',
    subtitle: 'Santuario dedicato alla Vergine sotto le volte a crociera blu notte e oro',
    era: '1242 – 1248 · Policromia ottocentesca di Steinheil',
    masters: 'Pierre de Montreuil (attr.) · Louis Steinheil',
    dimensions: 'Altezza volte 6,6 m · Tre navate con archi di rinforzo',
    source: 'Centre des monuments nationaux · Paris',
    teaser: 'Colonne policrome, affreschi con gigli di Francia e castelli di Castiglia sotto la volta blu stellata.',
    architecture:
      'Nonostante la bassa altezza di appena sei metri e sessanta sotto il peso enorme del piano superiore, la Cappella Inferiore evita pilastri tozzi adottando esili colonne monolitiche collegate alle pareti da audaci piccoli archi rampanti interni.',
    art:
      'Ogni centimetro di pietra brilla di policromia medievale: le volte blu oltremare disseminate di gigli d’oro di Francia dialogano con i castelli dorati di Castiglia in omaggio alla regina madre Bianca di Castiglia.',
    history:
      'Mentre l’aula superiore era riservata esclusivamente al Re, alla famiglia reale e ai canonici custodi delle reliquie, la Cappella Inferiore accoglieva quotidianamente i dignitari e il personale di corte per la messa della Vergine.',
    narrationScript:
      'Siamo ora all’interno della Cappella Inferiore, dedicata alla Vergine Maria. Nonostante sostenga l’intero peso della chiesa soprastante, l’aula appare sorprendentemente ariosa grazie alle snelle colonnette policrome e ai piccoli archi di scarico laterali. Sopra di noi si stende la splendida volta blu oltremare trapunta di gigli d’oro di Francia, mentre le pareti sfoggiano i motivi araldici della madre di Luigi IX, Bianca di Castiglia.',
    photoUrl: SAINTE_CHAPELLE_ATLAS_URLS.lowerChapel,
    photoAlt: 'Volte blu stellate con gigli d’oro e pareti affrescate della Cappella Inferiore',
    gallery: [
      {
        url: SAINTE_CHAPELLE_ATLAS_URLS.lowerChapel,
        title: 'Volte Blu e Zoccolatura Araldica',
        alt: 'Costoloni dorati, volta azzurra gigliata e affreschi parietali',
        caption: 'Fleurs-de-lis di Francia e castelli di Castiglia sulle superfici inferiori.',
        cropRect: [0.004, 0.006, 0.492, 0.440],
      },
    ],
    cameraPos: [0, 2.35, 11.5],
    lookAt: [0, 4.5, -10.8],
    dwellAngles: [
      { cameraPos: [0, 2.2, 4.0], lookAt: [0, 6.8, -1.0], label: 'Volte Blu con Gigli d’Oro' },
      { cameraPos: [0, 2.35, -3.5], lookAt: [0, 2.5, -10.8], label: 'Altare della Vergine e Abside Inferiore' },
    ],
    approachFromPrev: [
      [0, 2.4, 20.5],
      [0, 2.4, 16.5],
    ],
    dwellSeconds: 17,
  },
  {
    id: 'scala-chiocciola-ascesa',
    phase: 'Interno',
    title: 'La Torretta a Chiocciola verso il Santuario Superiore',
    subtitle: 'La scala elicoidale in pietra che unisce i due livelli del palazzo reale',
    era: 'XIII sec.',
    masters: 'Maestranze reali di Francia',
    dimensions: '32 gradini a ventaglio · Dislivello 7,5 m',
    source: 'Palais de la Cité · Rilievi Architettonici',
    teaser: 'L’ascesa elicoidale dalla penombra raccolta della Cappella Inferiore alla luce della Cappella Superiore.',
    architecture:
      'Incastonata nella torretta nord-occidentale per non interrompere il perimetro vetrato delle pareti laterali, una scala a chiocciola in pietra chiara avvolge il fusto cilindrico centrale collegando in modo diretto e sicuro la cappella bassa a quella delle reliquie.',
    art:
      'La compressione dello spazio lungo la salita amplifica in modo magistrale l’effetto teatrale dell’arrivo: uscendo dalla torretta si viene improvvisamente investiti dallo splendore cromatico delle quindici vetrate alte quindici metri.',
    history:
      'Puoi percorrere liberamente questa scala a piedi durante l’esplorazione libera per salire o scendere tra i due piani reali del monumento.',
    narrationScript:
      'Ci spostiamo nella torretta nord-occidentale per risalire lungo la storica scala a chiocciola in pietra che collega i due livelli del monumento. Questa stretta ascesa elicoidale fu pensata per preparare lo sguardo al contrasto prodigioso che si spalanca oltre la soglia superiore.',
    photoUrl: SAINTE_CHAPELLE_ATLAS_URLS.facadeRoof,
    photoAlt: 'Torretta lapidea e paramento in calcare luteziano della Sainte-Chapelle',
    gallery: [
      {
        url: SAINTE_CHAPELLE_ATLAS_URLS.facadeRoof,
        title: 'Struttura in Calcare Luteziano',
        alt: 'Pietra da taglio parigina dei contrafforti e della torretta scalare',
        caption: 'Apparecchio lapideo gotico con blocchi squadrati in calcare della Senna.',
        cropRect: [0.004, 0.506, 0.492, 0.488],
      },
    ],
    cameraPos: [-6.45, 4.4, 15.4],
    lookAt: [-7.55, 7.8, 14.3],
    dwellAngles: [
      { cameraPos: [-6.65, 5.1, 15.8], lookAt: [-7.65, 8.6, 14.4], label: 'Gradini Elicoidali verso la Cappella Reale' },
    ],
    approachFromPrev: [
      [-2.5, 2.35, 15.4],
      [-6.35, 2.4, 15.4],
    ],
    dwellSeconds: 12,
  },
  {
    id: 'cappella-superiore-scrigno',
    phase: 'Interno',
    title: 'La Cappella Superiore: uno Scrigno di Vetro e Luce',
    subtitle: 'Oltre seicento metri quadrati di vetrate annullano la parete in una visione celeste',
    era: '1242 – 1248',
    masters: 'Pierre de Montreuil · Maestri Vetrai di Parigi',
    dimensions: 'Altezza interna 20,5 m · Lunghezza 36 m · Larghezza 10,7 m',
    source: 'Centre des monuments nationaux · Paris',
    teaser: 'L’aula unica più luminosa del Gotico: una gabbia sottilissima di pilastri policromi tra cielo e pietra.',
    architecture:
      'La Cappella Superiore realizza il sogno estremo dell’architettura gotica: ridurre le mura a esili fascette verticali unite da tiranti metallici nascosti, trasformando le quattro campate della navata e i sette lati dell’abside in una cortina traslucida continua.',
    art:
      'Sotto le volte blu notte costellate d’oro, l’intera aula vibra di blu cobalto, rosso rubino, verde smeraldo e giallo ambra proiettati sul pavimento intarsiato medievale e sulle zoccolature dorate.',
    history:
      'Qui il re Luigi IX pregava circondato dalle immagini della storia della Salvezza, identificando il regno di Francia come erede della regalità biblica di Davide e Salomone.',
    narrationScript:
      'Ed eccoci nella celebre Cappella Superiore: uno degli spazi più emozionanti della storia dell’architettura. A venti metri e mezzo d’altezza sotto le volte blu trapunte di stelle dorate, le pareti in pietra sembrano dissolversi in pura luce colorata. La struttura portante è concentrata all’esterno nei contrafforti, lasciando spazio a un unico, ininterrotto scrigno di cristallo e policromia regale.',
    photoUrl: SAINTE_CHAPELLE_ATLAS_URLS.upperPolychromy,
    photoAlt: 'Policromia della Cappella Superiore: volte stellate, basamento dorato e tappeti araldici',
    gallery: [
      {
        url: SAINTE_CHAPELLE_ATLAS_URLS.upperPolychromy,
        title: 'Volte Stellate, Zoccolatura e Pavimento Intarsiato',
        alt: 'Tavola policroma della Cappella Superiore della Sainte-Chapelle',
        caption: 'L’integrazione totale tra azzurro oltremare, oro, vermiglio e pietra intarsiata.',
        cropRect: [0.004, 0.006, 0.492, 0.486],
      },
    ],
    cameraPos: [0, 10.2, 13.5],
    lookAt: [0, 18.0, -9.0],
    dwellAngles: [
      { cameraPos: [0, 10.2, 13.5], lookAt: [0, 18.5, -9.0], label: 'Prospettiva Integrale della Navata Superiore' },
      { cameraPos: [0, 10.4, 2.0], lookAt: [0, 27.8, -4.0], label: 'Volte Oltremare con Stelle d’Oro' },
    ],
    approachFromPrev: [
      [-7.55, 6.4, 16.6],
      [-7.65, 9.85, 16.5],
      [-5.8, 9.85, 15.4],
      [-2.5, 9.85, 15.0],
    ],
    dwellSeconds: 18,
  },
  {
    id: 'quindici-vetrate-bibbia',
    phase: 'Interno',
    title: 'Le Quindici Grandi Vetrate: la Bibbia in 1.113 Scene',
    subtitle: 'Lancette alte oltre quindici metri dalla Genesi alla Passione di Cristo',
    era: '1243 – 1248 · Vetrate originali del XIII secolo',
    masters: 'Tre botteghe parigine dei Maestri Vetrai',
    dimensions: '15 vetrate · Altezza 15,4 m · 618 m² · 1.113 medaglioni',
    source: 'Corpus Vitrearum Medii Aevi · Paris',
    teaser: 'Il più vasto ciclo vetrato narrativo del Duecento conservatosi in situ.',
    architecture:
      'Ogni finestra della navata si eleva per 15,4 metri ed è suddivisa da esili colonnine in quattro lancette sormontate da rosoncini trilobati e quadrilobati; le sette finestre dell’abside sono invece a doppia lancetta ancora più slanciata.',
    art:
      'Si leggono in sequenza oraria dall’Antico Testamento sul lato nord — Genesi, Esodo, Numeri, Giudici — fino al fulcro dell’abside dedicato all’Infanzia e alla Passione di Cristo, al profeta Daniele, a Giovanni Battista e infine alle reliquie capetinge sul lato sud.',
    history:
      'Due terzi dei pannelli che brillano ancora oggi appartengono ai vetri originali fusi intorno al 1245 con ossidi di cobalto per il celebre «blu di Sainte-Chapelle».',
    narrationScript:
      'Osserviamo da vicino le quindici immense lancette vetrate, alte quindici metri e quaranta ciascuna: oltre seicento metri quadrati di vetro istoriato che narrano l’intera storia biblica in millecentotredici scene. Sulla sinistra scorrono la Genesi, l’Esodo e i libri dei Re, mentre al centro dell’abside risplendono i medaglioni cremisi e cobalto della Passione di Cristo.',
    photoUrl: SAINTE_CHAPELLE_ATLAS_URLS.stainedGlass,
    photoAlt: 'Vetrate istoriate gotiche cobalto, rubino e oro della Sainte-Chapelle',
    gallery: [
      {
        url: SAINTE_CHAPELLE_ATLAS_URLS.stainedGlass,
        title: 'Cicli Biblici della Navata e dell’Abside',
        alt: 'Dettagli delle lancette della Genesi, della Passione di Cristo e dei Profeti',
        caption: 'I tre principali registri cromatici del Duecento vetrato parigino.',
        cropRect: [0.008, 0.008, 0.984, 0.984],
      },
    ],
    cameraPos: [-1.8, 10.6, 4.5],
    lookAt: [5.35, 19.2, 3.0],
    dwellAngles: [
      { cameraPos: [-2.0, 11.5, 4.5], lookAt: [5.35, 18.8, 3.0], label: 'Lancette Meridionali · Reliquie e Ester' },
      { cameraPos: [2.0, 11.5, -2.5], lookAt: [-5.35, 18.8, -3.0], label: 'Lancette Settentrionali · Genesi ed Esodo' },
      { cameraPos: [0, 11.2, -3.5], lookAt: [0, 19.0, -14.3], label: 'Vetrata Assiale della Passione di Cristo' },
    ],
    approachFromPrev: [
      [0, 10.4, 8.5],
    ],
    dwellSeconds: 19,
  },
  {
    id: 'dodici-apostoli-policromia',
    phase: 'Interno',
    title: 'I Dodici Apostoli e le Arcate Cieche Policrome',
    subtitle: 'Le statue a tutto tondo sui pilastri e il basamento dipinto del santuario',
    era: '1245 – 1248',
    masters: 'Scultori dell’Atelier della Sainte-Chapelle',
    dimensions: '12 statue in pietra calcarea dipinta · Basamento H 3,45 m',
    source: 'Musée de Cluny & Sainte-Chapelle · Paris',
    teaser: 'I Dodici Apostoli sorreggono idealmente le volte tenendo le croci di consacrazione.',
    architecture:
      'Addossate ai fasci di colonnette tra una finestra e l’altra, dodici mensole fogliate sostengono le statue degli Apostoli sormontate da baldacchini gotici: ciascuna regge una croce di consacrazione simbolo delle dodici pietre fondamentali della Gerusalemme Celeste.',
    art:
      'Sotto le finestre corre la ricca zoccolatura ad arcate cieche trilobate, dipinta in vermiglio, oro e azzurro con medaglioni di martiri e grandi drappeggi a fleur-de-lis in rilievo.',
    history:
      'Questi Apostoli segnarono una svolta nella scultura gotica francese, inaugurando la naturalezza dei panneggi fluenti e dei volti sorridenti che influenzeranno l’arte di Reims e dell’intera Europa.',
    narrationScript:
      'Spostiamo l’attenzione sui sottili pilastri che separano le grandi vetrate. A mezz’altezza, su mensole dorate, vigilano le statue a tutto tondo dei Dodici Apostoli: ogni figura regge la croce di consacrazione della chiesa, mentre al di sotto corre la ricca galleria ad arcate cieche dipinte in oro e vermiglio con i medaglioni dei santi martiri.',
    photoUrl: SAINTE_CHAPELLE_ATLAS_URLS.relicsApostles,
    photoAlt: 'Statua policroma dell’Apostolo della Sainte-Chapelle e policromia murale',
    gallery: [
      {
        url: SAINTE_CHAPELLE_ATLAS_URLS.relicsApostles,
        title: 'Statua degli Apostoli e Reliquie Reali',
        alt: 'Scultura di Apostolo della Sainte-Chapelle, San Luigi IX e Grande Châsse',
        caption: 'I pilastri apostolici policromi in pietra calcarea dipinta e dorata.',
        cropRect: [0.015, 0.025, 0.220, 0.950],
      },
      {
        url: SAINTE_CHAPELLE_ATLAS_URLS.upperPolychromy,
        title: 'Arcate Cieche del Basamento (Soubassement)',
        alt: 'Arcate gotiche trilobate in oro, rosso e blu con medaglioni di santi',
        caption: 'La preziosa fascia basamentale sotto le lancette superiori.',
        cropRect: [0.504, 0.006, 0.492, 0.486],
      },
    ],
    cameraPos: [1.6, 12.8, 6.0],
    lookAt: [-4.8, 14.8, 6.0],
    dwellAngles: [
      { cameraPos: [1.6, 12.8, 6.0], lookAt: [-4.8, 14.8, 6.0], label: 'Apostolo su Mensola Fogliata e Baldacchino' },
      { cameraPos: [1.2, 9.8, 3.0], lookAt: [5.1, 9.6, 3.0], label: 'Arcate Cieche Policrome del Soubassement' },
    ],
    approachFromPrev: [
      [0.8, 11.8, 5.0],
    ],
    dwellSeconds: 17,
  },
  {
    id: 'tribuna-reliquie-grande-chasse',
    phase: 'Interno',
    title: 'La Tribuna delle Reliquie, l’Altare e la Grande Châsse',
    subtitle: 'Il baldacchino gotico dorato eretto per la Corona di Spine nell’abside orientale',
    era: '1248 · Ricostruzione storica del baldacchino',
    masters: 'Orafi reali di Parigi · Maestri intagliatori',
    dimensions: 'Baldacchino H 7,6 m · Grande Châsse 2,35 m · Doppia scala',
    source: 'Trésor de la Sainte-Chapelle · Paris',
    teaser: 'Il cuore sacro della cristianità medievale dove il Re esponeva la Corona di Spine.',
    architecture:
      'Dietro l’Altare Maggiore dell’abside si eleva su snelle colonne dorate la celebre Tribuna delle Reliquie, servita da due eleganti scale laterali che permettevano al Re e al clero di salire al cospetto della teca sacra sopra i fedeli.',
    art:
      'Sulla sommità del palco, protetta dal baldacchino ligneo intagliato, risplendeva la monumentale Grande Châsse in argento dorato, smalti e gemme, custode della Corona di Spine, di un frammento della Vera Croce e della Lancia Sacra.',
    history:
      'Solo il re in persona possedeva la chiave del forziere interno alla Grande Châsse e, nei giorni del Venerdì Santo, sollevava la Corona di Spine davanti ai dignitari radunati nella navata luminosa.',
    narrationScript:
      'Eccoci nel fulcro spirituale della Sainte-Chapelle, al termine dell’abside poligonale. Oltre l’Altare Maggiore con i sei candelabri d’oro e il paliotto gigliato si erge il maestoso baldacchino della Tribuna delle Reliquie con le due scalette laterali. Lassù brillava la monumentale Grande Châsse in oro e smalti, il prezioso reliquiario costruito da Re Luigi IX per custodire la Corona di Spine.',
    photoUrl: SAINTE_CHAPELLE_ATLAS_URLS.relicsApostles,
    photoAlt: 'La Grande Châsse dorata della Corona di Spine e dettagli del tesoro',
    gallery: [
      {
        url: SAINTE_CHAPELLE_ATLAS_URLS.relicsApostles,
        title: 'La Grande Châsse delle Sante Reliquie',
        alt: 'Reliquiario architettonico gotico in bronzo dorato, oro e smalti della Sainte-Chapelle',
        caption: 'Modello 3D basato sui disegni storici del tesoro reale distrutto nel 1793.',
        cropRect: [0.465, 0.045, 0.340, 0.915],
      },
    ],
    cameraPos: [0, 10.4, -3.2],
    lookAt: [0, 13.2, -11.4],
    dwellAngles: [
      { cameraPos: [0, 9.8, -5.2], lookAt: [0, 9.6, -9.2], label: 'Altare Maggiore e Candelabri Liturgici' },
      { cameraPos: [2.4, 13.4, -6.5], lookAt: [0, 13.8, -11.4], label: 'Grande Châsse sulla Tribuna delle Reliquie' },
    ],
    approachFromPrev: [
      [0, 10.4, 1.5],
    ],
    dwellSeconds: 18,
  },
  {
    id: 'rosone-apocalisse-ovest',
    phase: 'Interno',
    title: 'Il Grande Rosone Fiammeggiante dell’Apocalisse',
    subtitle: 'Ottanta petali di fuoco e cobalto sulla controfacciata occidentale di Carlo VIII',
    era: '1485 – 1495 · Stile Gotico Flamboyant',
    masters: 'Maestri Vetrai del tardo Quattrocento parigino',
    dimensions: 'Diametro 8,7 m · 86 pannelli radiali in vetro policromo',
    source: 'Centre des monuments nationaux · Paris',
    teaser: 'Le visioni di San Giovanni a Patmos ruotano attorno a Cristo in Maestà sopra l’ingresso regale.',
    architecture:
      'Sostituito intorno al 1490 per volontà di re Carlo VIII al rosone originario del XIII secolo, il grande occhio occidentale occupa l’intera larghezza superiore della controfacciata grazie al traforo sinuoso «a fiamma» tipico del Gotico Flamboyant.',
    art:
      'Attorno al medaglione centrale del Cristo trionfante si dispiegano i quattro Cavalieri, le trombe del Giudizio, gli angeli mietitori e la Nuova Gerusalemme dell’Apocalisse di Giovanni in verdi brillanti, turchesi e ori infuocati.',
    history:
      'Al tramonto, i raggi bassi del sole occidentale accendono direttamente questo rosone trasformandolo in una ruota fiammeggiante sospesa sopra l’entrata della cappella.',
    narrationScript:
      'Volgiamo ora lo sguardo indietro verso la controfacciata occidentale per contemplare il grande Rosone Fiammeggiante dell’Apocalisse, donato da Re Carlo VIII alla fine del Quattrocento. Largo quasi nove metri e intagliato con morbide curve a fiamma, raffigura in ottantasei pannelli le visioni dell’Apocalisse di San Giovanni, splendendo soprattutto nelle ore dorate del tramonto parigino.',
    photoUrl: SAINTE_CHAPELLE_ATLAS_URLS.facadeRoof,
    photoAlt: 'Rosone Fiammeggiante dell’Apocalisse sulla facciata occidentale della Sainte-Chapelle',
    gallery: [
      {
        url: SAINTE_CHAPELLE_ATLAS_URLS.facadeRoof,
        title: 'Rosone Fiammeggiante dell’Apocalisse',
        alt: 'Traforo Flamboyant e vetrate verdi, rosse e blu del rosone occidentale',
        caption: 'Il grande rosone quattrocentesco voluto da Re Carlo VIII.',
        cropRect: [0.504, 0.006, 0.492, 0.486],
      },
    ],
    cameraPos: [0, 11.5, 3.0],
    lookAt: [0, 21.6, 18.0],
    dwellAngles: [
      { cameraPos: [0, 11.5, 3.0], lookAt: [0, 21.6, 18.0], label: 'Rosone Flamboyant dalla Navata Superiore' },
      { cameraPos: [0, 14.5, 9.5], lookAt: [0, 21.6, 18.0], label: 'Dettaglio del Traforo a Fiamma' },
    ],
    approachFromPrev: [
      [0, 11.2, -1.0],
    ],
    dwellSeconds: 16,
  },
  {
    id: 'guglia-lassus-palais-volo',
    phase: 'Esterno',
    title: 'Il Tetto in Ardesia, la Cresta Dorata e la Guglia da 75 Metri',
    subtitle: 'Sorvolo sul Palais de la Cité attorno alle ghimberghe esterne e all’Arcangelo di Lassus',
    era: '1853 · Quarta guglia nella storia del monumento',
    masters: 'Jean-Baptiste Lassus · Bellu (carpenteria)',
    dimensions: 'Altezza guglia 75 m dal suolo · Legno di cedro rivestito in piombo',
    source: 'Centre des monuments nationaux · Paris',
    teaser: 'Dalle ghimberghe intagliate ai gigli di Francia sul colmo fino all’Arcangelo Michele dorato nel cielo di Parigi.',
    architecture:
      'Il tetto a fortissima pendenza in ardesia grigio-blu poggia direttamente sopra il coronamento di ghimberghe e pinnacoli che cingono tutte le quindici finestre, terminando al colmo con una preziosa cresta traforata di fleur-de-lis dorati.',
    art:
      'Al centro si lancia per trentatrè metri sopra il colmo la slanciata guglia neogotica progettata nel 1853 da Jean-Baptiste Lassus su modelli trecenteschi, animata da edicole traforate, statue di profeti in piombo e culminante con l’Arcangelo Michele dorato.',
    history:
      'Tutt’attorno le ali classiche del Palais de la Cité custodiscono intatto il dialogo tra l’architettura gotica reale e la sede secolare della giustizia parigina.',
    narrationScript:
      'Usciamo infine in volo aperto sopra i tetti del Palais de la Cité per ammirare l’intera silhouette della Sainte-Chapelle. Attorno al monumento scorgiamo la corona continua di ghimberghe traforate e pinnacoli, l’alta copertura in ardesia percorsa dalla cresta dorata a gigli di Francia e, a settantacinque metri dal suolo, la spettacolare guglia in legno e piombo realizzata da Jean-Baptiste Lassus e coronata dall’Arcangelo dorato.',
    photoUrl: SAINTE_CHAPELLE_ATLAS_URLS.relicsApostles,
    photoAlt: 'Guglia neogotica in piombo e oro con l’Arcangelo Michele sulla Sainte-Chapelle',
    gallery: [
      {
        url: SAINTE_CHAPELLE_ATLAS_URLS.relicsApostles,
        title: 'La Guglia Neogotica del 1853',
        alt: 'Dettaglio della guglia ottagonale in piombo e oro coronata dall’Arcangelo',
        caption: 'Ricostruzione di Jean-Baptiste Lassus ispirata alla guglia quattrocentesca.',
        cropRect: [0.815, 0.025, 0.165, 0.950],
      },
      {
        url: SAINTE_CHAPELLE_ATLAS_URLS.facadeRoof,
        title: 'Ardesia Parigina e Cresta a Fleur-de-Lis',
        alt: 'Tetto in lastre di ardesia e cresta metallica dorata',
        caption: 'Copertura ripida del tetto e crestina reale sul colmo.',
        cropRect: [0.504, 0.506, 0.492, 0.488],
      },
    ],
    cameraPos: [26.0, 56.0, 26.0],
    lookAt: [0, 46.0, -2.0],
    dwellAngles: [
      { cameraPos: [14.0, 62.0, 14.0], lookAt: [0, 68.0, -3.5], label: 'Sommità della Guglia di Lassus (75 m)' },
      { cameraPos: [-22.0, 42.0, 6.0], lookAt: [0, 32.0, 2.0], label: 'Cresta Dorata, Ghimberghe e Tetto in Ardesia' },
      { cameraPos: [38.0, 54.0, 46.0], lookAt: [0, 20.0, 8.0], label: 'Complesso della Sainte-Chapelle nel Palais de la Cité' },
    ],
    approachFromPrev: [
      [0, 10.8, 13.5],
      [0, 10.8, 19.6],
      [16.0, 28.0, 32.0],
    ],
    dwellSeconds: 20,
  },
];

export function detectSainteChapelleViewedLandmark(
  camX: number,
  camY: number,
  camZ: number,
  _dirX: number,
  dirY: number,
  dirZ: number
): string {
  if (camY > 36.0) return 'guglia-lassus-palais-volo';

  // Inside North-West Spiral Staircase Turret
  if (Math.hypot(camX - TURRET_CENTER_X, camZ - TURRET_CENTER_Z) <= 2.5 && camY <= 13.0) {
    return 'scala-chiocciola-ascesa';
  }

  // Inside Lower Chapel
  if (camY < 7.2 && camZ <= 18.2 && camZ >= -14.5 && Math.abs(camX) <= 5.2) {
    return 'cappella-inferiore-volte';
  }

  // Inside Upper Chapel
  if (camY >= 7.6 && camY <= 28.5 && camZ <= 18.2 && camZ >= -14.5 && Math.abs(camX) <= 5.2) {
    if (dirZ > 0.35 && dirY > 0.15) return 'rosone-apocalisse-ovest';
    if (camZ < -2.0 && dirZ < -0.25) return 'tribuna-reliquie-grande-chasse';
    if (Math.abs(_dirX) > 0.45 && camY > 11.2 && camY < 16.5 && dirY < 0.25) {
      return 'dodici-apostoli-policromia';
    }
    if (Math.abs(_dirX) > 0.35 || dirY > 0.3) return 'quindici-vetrate-bibbia';
    return 'cappella-superiore-scrigno';
  }

  // Courtyard close to West Portal
  if (camZ > 18.0 && camZ <= 27.5 && Math.abs(camX) <= 8.0) {
    return 'portale-occidentale-timpano';
  }

  return 'cour-du-mai-facciata';
}

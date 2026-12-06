import type { TourStop } from './guidedTour';
import { FIRENZE_ATLAS_URLS } from '../scene/firenze/textures';

export const FIRENZE_TOUR_STOPS: TourStop[] = [
  {
    id: 'piazza-battistero-paradiso',
    phase: 'Esterno',
    title: 'Piazza del Duomo, Battistero e Porta del Paradiso',
    subtitle: 'Il cuore sacro di Firenze tra romanico bicromo e Rinascimento aureo',
    era: 'XI–XII sec. · 1425–1452 (Porta del Paradiso)',
    masters: 'Lorenzo Ghiberti · Coppo di Marcovaldo',
    dimensions: 'Battistero ottagonale Ø 27,5 m · Porta 5,20 m × 3,10 m',
    source: 'Opera di Santa Maria del Fiore · Firenze',
    teaser: 'L’ottagono in marmo bianco e verde di Prato con le dieci formelle dorate di Ghiberti.',
    architecture:
      'Il Battistero di San Giovanni sorge di fronte alla facciata del Duomo su pianta ottagonale, simbolo dell’ottavo giorno della creazione. Il rivestimento geometrico a riquadri di marmo bianco di Carrara e verde di Prato definì la grammatica del Rinascimento fiorentino.',
    art:
      'Sul lato orientale rivolto verso la cattedrale splende la Porta del Paradiso fusa in bronzo dorato da Lorenzo Ghiberti in ventisette anni di lavoro: dieci formelle bibliche in prospettiva lineare che Michelangelo giudicò degne delle porte del Paradiso. All’interno brilla la cupola musiva d’oro bizantino di Coppo di Marcovaldo.',
    history:
      'Dante Alighieri fu battezzato sotto questa volta dorata e chiamò l’edificio «il mio bel San Giovanni». Il lastricato in pietra forte della piazza ospita anche i leoni araldici del Marzocco e la Colonna di San Zanobi.',
    narrationScript:
      'Benvenuti a Firenze, in Piazza del Duomo, davanti al complesso monumentale di Santa Maria del Fiore. Alle nostre spalle sorge l’antico Battistero di San Giovanni in marmi bianchi di Carrara e verdi di Prato, impreziosito sul fronte orientale dalla celebre Porta del Paradiso in bronzo dorato di Lorenzo Ghiberti, così battezzata da Michelangelo Buonarroti. Accanto ai leoni araldici del Marzocco, davanti a noi si dispiega la grandiosa facciata della cattedrale affiancata dal Campanile di Giotto.',
    photoUrl: FIRENZE_ATLAS_URLS.campanileBattistero,
    photoAlt: 'Battistero di San Giovanni in marmo bianco e verde, Porta del Paradiso e volta a mosaico d’oro',
    gallery: [
      {
        url: FIRENZE_ATLAS_URLS.campanileBattistero,
        title: 'Battistero di San Giovanni e Porta del Paradiso',
        alt: 'Facciata tricroma del Battistero, formelle dorate di Ghiberti e mosaico del Giudizio',
        caption: 'Marmi romanici fiorentini, la Porta del Paradiso di Ghiberti e i mosaici d’oro della cupola.',
        cropRect: [0.004, 0.506, 0.490, 0.488],
      },
      {
        url: FIRENZE_ATLAS_URLS.piazzaPalazzi,
        title: 'Piazza del Duomo e Loggia del Bigallo',
        alt: 'Palazzi rinascimentali fiorentini, Loggia del Bigallo e lastricato in pietra forte',
        caption: 'I palazzi storici in pietra forte e intonaco caldo attorno a Piazza San Giovanni.',
        cropRect: [0.504, 0.006, 0.492, 0.488],
      },
    ],
    cameraPos: [-3.5, 4.6, 67.5],
    lookAt: [0, 5.2, 78.5],
    dwellAngles: [
      { cameraPos: [4.2, 3.8, 69.2], lookAt: [0, 4.2, 76.4], label: 'Porta del Paradiso di Ghiberti' },
      { cameraPos: [18.8, 4.0, 88.5], lookAt: [0, 5.2, 92.0], label: 'Marmi Policromi del Battistero' },
      { cameraPos: [17.4, 4.2, 92.0], lookAt: [0, 12.5, 92.0], label: 'Interno a Mosaico d’Oro del Battistero' },
      { cameraPos: [18.8, 4.5, 86.0], lookAt: [0, 18.0, 45.0], label: 'Asse Piazza del Duomo — Cattedrale' },
    ],
    approachFromPrev: [
      [0, 68, 72],
      [12, 18, 68],
    ],
    dwellSeconds: 18,
  },
  {
    id: 'campanile-di-giotto',
    phase: 'Esterno',
    title: 'Il Campanile di Giotto e le Statue dei Profeti',
    subtitle: 'Ottantaquattro metri di marmi policromi, rilievi e sculture di Donatello',
    era: '1334 – 1359',
    masters: 'Giotto di Bondone · Andrea Pisano · Francesco Talenti · Donatello',
    dimensions: 'Altezza 84,70 m · Pianta quadrata 14,45 m · 414 gradini',
    source: 'Opera di Santa Maria del Fiore · Archivio Sculture',
    teaser: 'La torre campanaria gotica più elegante d’Italia tra formelle, nicchie e coronamento a beccatelli.',
    architecture:
      'Progettato da Giotto nel 1334, proseguito da Andrea Pisano e concluso da Francesco Talenti con i piani delle grandi bifore e dell’imponente trifora sommitale, il Campanile sostituisce l’aggressiva guglia nordica con un coronamento piano a beccatelli sporgenti.',
    art:
      'Lo zoccolo è ritmato dalle formelle esagonali di Andrea Pisano e dalle losanghe di Luca della Robbia dedicate alle Arti e alle Scienze dell’uomo; il secondo ordine custodisce sedici statue a tutto tondo di Profeti e Sibille, tra cui i celebri capolavori di Donatello come lo Zuccone e il Geremia.',
    history:
      'Nel Trecento Giotto dimostrò come una torre campanaria potesse trasformarsi in un’opera di pittura fatta pietra: i marmi bianchi, verdi e rosa assottigliano la massa man mano che salgono verso il cielo della Toscana.',
    narrationScript:
      'Volgiamo lo sguardo sul fianco meridionale della cattedrale verso il Campanile iniziato da Giotto di Bondone nel milletrecentotrentaquattro e completato da Francesco Talenti. Lungo i suoi ottantaquattro metri e settanta di altezza si alternano specchiature in marmo bianco di Carrara, verde di Prato e rosso di Maremma, arricchite dai rilievi delle Arti umane, dalle statue a tutto tondo dei Profeti scolpite da Donatello e dalle grandiose trifore sommitali coronate da mensole a beccatelli.',
    photoUrl: FIRENZE_ATLAS_URLS.campanileBattistero,
    photoAlt: 'Campanile di Giotto con bifore, trifore, rilievi e coronamento a beccatelli',
    gallery: [
      {
        url: FIRENZE_ATLAS_URLS.campanileBattistero,
        title: 'Campanile di Giotto: Trifora, Rilievi e Beccatelli',
        alt: 'Dettagli ortografici delle bifore, del cornicione a beccatelli e delle formelle del Campanile',
        caption: 'La progressione delle finestre gotiche e i bassorilievi di Andrea Pisano e Della Robbia.',
        cropRect: [0.004, 0.006, 0.490, 0.488],
      },
      {
        url: FIRENZE_ATLAS_URLS.scultureStatue,
        title: 'Profeti di Donatello e Statuaria Fiorentina',
        alt: 'Statue marmoree fiorentine del Campanile e della Facciata del Duomo',
        caption: 'I Profeti e le figure sacre in marmo di Carrara che popolano le nicchie del Duomo.',
        cropRect: [0.008, 0.012, 0.214, 0.976],
      },
    ],
    cameraPos: [14.5, 6.5, 65.5],
    lookAt: [29.5, 34.0, 39.0],
    dwellAngles: [
      { cameraPos: [14.5, 6.5, 65.5], lookAt: [29.5, 36.0, 39.0], label: 'Prospetto Completo del Campanile' },
      { cameraPos: [16.8, 18.5, 52.0], lookAt: [28.0, 22.8, 41.5], label: 'Nicchie con i Profeti di Donatello' },
      { cameraPos: [8.0, 22.0, 68.0], lookAt: [29.5, 72.0, 39.0], label: 'Trifora Sommitale e Beccatelli' },
    ],
    approachFromPrev: [
      [18.8, 5.5, 71.5],
      [16.2, 6.0, 66.5],
    ],
    dwellSeconds: 18,
  },
  {
    id: 'facciata-emilio-de-fabris',
    phase: 'Esterno',
    title: 'La Facciata Tricroma di Emilio De Fabris',
    subtitle: 'Un ricamo in marmi di Carrara, Prato e Maremma davanti ai portali del Duomo',
    era: '1871 – 1887 · Progetto originale Arnolfo di Cambio 1296',
    masters: 'Emilio De Fabris · Arnolfo di Cambio · Augusto Passaglia',
    dimensions: 'Larghezza 41 m · Altezza al timpano 47,4 m · 3 portali scolpiti',
    source: 'Opera di Santa Maria del Fiore · Archivio Ottocentesco',
    teaser: 'I tre portali con ghimberghe, il rosone traforato e la Loggia degli Apostoli.',
    architecture:
      'Rimasta incompiuta per secoli dopo la rimozione dell’abbozzo trecentesco di Arnolfo di Cambio nel 1587, la facciata fu realizzata tra il 1871 e il 1887 da Emilio De Fabris in stile neogotico fiorentino, riprendendo esattamente i colori di Giotto e del Battistero.',
    art:
      'Quattro contrafforti coronati da pinnacoli inquadrano i tre portali in bronzo sormontati da ghimberghe scolpite: al centro troneggia la statua della Madonna del Fiore, sopra cui si distende la Loggia dei Dodici Apostoli sotto il grande rosone circolare traforato.',
    history:
      'I battenti del portale maggiore aprono l’ingresso verso l’immensa aula gotica: prima di entrare, la pietra bianca di Carrara, verde serpentino e rosa di Maremma restituisce tutta la luminosa preziosità toscana.',
    narrationScript:
      'Ci portiamo al centro della piazza davanti alla scenografica facciata di Santa Maria del Fiore, realizzata nell’Ottocento da Emilio De Fabris. La superficie vibra nei tre marmi storici della Toscana: bianco di Carrara, verde di Prato e rosso di Maremma. Sopra i tre portali coronati da ghimberghe e dalla statua della Madonna del Fiore scorre la Loggia degli Apostoli sormontata dal grande rosone centrale traforato. Attraversiamo ora il portale bronzeo centrale per entrare nella cattedrale.',
    photoUrl: FIRENZE_ATLAS_URLS.marmiFacciata,
    photoAlt: 'Facciata policroma del Duomo di Firenze con rosone, loggia degli Apostoli e portale bronzeo',
    gallery: [
      {
        url: FIRENZE_ATLAS_URLS.marmiFacciata,
        title: 'Marmi Policromi, Rosone e Portale del Duomo',
        alt: 'Tavola dei marmi toscani, del rosone di De Fabris, degli Apostoli e delle porte bronzee',
        caption: 'Intarsi marmorei, rosone neogotico, Galleria degli Apostoli e portale bronzeo.',
        cropRect: [0.004, 0.006, 0.490, 0.486],
      },
    ],
    cameraPos: [0, 7.2, 62.5],
    lookAt: [0, 21.5, 46.2],
    dwellAngles: [
      { cameraPos: [0, 7.2, 62.5], lookAt: [0, 22.5, 46.2], label: 'Prospetto Generale di De Fabris' },
      { cameraPos: [0, 18.0, 56.5], lookAt: [0, 25.5, 46.2], label: 'Loggia degli Apostoli e Rosone' },
      { cameraPos: [0, 3.8, 52.5], lookAt: [0, 6.2, 46.2], label: 'Portale Maggiore e Madonna del Fiore' },
    ],
    approachFromPrev: [
      [8.0, 6.5, 62.0],
    ],
    dwellSeconds: 18,
  },
  {
    id: 'navata-uccello-ballatoio',
    phase: 'Interno',
    title: 'La Navata Gotica, il Ballatoio e l’Orologio di Paolo Uccello',
    subtitle: 'Quattro campate monumentali in pietra serena e il quadrante liturgico delle 24 ore',
    era: '1357 – 1443',
    masters: 'Francesco Talenti · Paolo Uccello',
    dimensions: 'Navata 79,2 m · Larghezza totale 40,2 m · Altezza volte 35,8 m',
    source: 'Cattedrale di Santa Maria del Fiore · Firenze',
    teaser: 'La solenne aula a tre navate scandita dai pilastri in pietra serena e l’orologio antiorario di Paolo Uccello.',
    architecture:
      'A differenza dell’impeto verticale del Gotico francese, l’interno di Francesco Talenti privilegia la misura orizzontale e l’ampiezza degli archi a sesto acuto: quattro immense campate quadrate separano la navata centrale dalle laterali sotto alte volte a crociera costolonate e un ballatoio continuo su mensole.',
    art:
      'Sulla controfacciata interna spicca lo straordinario Orologio Liturgico affrescato nel 1443 da Paolo Uccello con quattro vigorosi ritratti di Evangelisti negli angoli e un’unica lancetta che ruota in senso antiorario secondo le ventiquattro ore dell’ora italica.',
    history:
      'Il pavimento in marmi policromi disegna un tappeto geometrico prospettico che guida i fedeli e le processioni dall’ingresso fino all’ottagono luminoso sottostante alla cupola.',
    narrationScript:
      'Varchiamo la soglia e lasciamoci avvolgere dalla grandiosità austera della navata centrale di Francesco Talenti. Grandi archi acuti in pietra serena grigia poggiano su possenti pilastri compositi, sorreggendo l’elegante ballatoio continuo su mensole e le ampie volte costolonate. Guardando indietro sulla controfacciata ammiriamo l’orologio affrescato da Paolo Uccello nel millequattrocentoquarantatré, che segna le ore dal tramonto in senso antiorario.',
    photoUrl: FIRENZE_ATLAS_URLS.cupolaInterna,
    photoAlt: 'Interno gotico del Duomo di Firenze con archi in pietra serena, ballatoio e pavimento cosmatesco',
    gallery: [
      {
        url: FIRENZE_ATLAS_URLS.cupolaInterna,
        title: 'Parete della Navata, Ballatoio e Pavimento Marmoreo',
        alt: 'Archi acuti in pietra serena, ballatoio sporgente e tappeto marmoreo della navata',
        caption: 'L’ordine interno di Francesco Talenti e il pavimento policromo geometrico.',
        cropRect: [0.004, 0.506, 0.492, 0.488],
      },
      {
        url: FIRENZE_ATLAS_URLS.altareCoro,
        title: 'Orologio Liturgico di Paolo Uccello (1443)',
        alt: 'Affresco dell’orologio con le quattro teste di Profeti ed Evangelisti di Paolo Uccello',
        caption: 'Quadrante ad ora italica con lancetta a stella e ritratti angolari in monocromo.',
        cropRect: [0.502, 0.006, 0.246, 0.486],
      },
    ],
    cameraPos: [0, 3.0, 28.0],
    lookAt: [0, 12.0, -34.0],
    dwellAngles: [
      { cameraPos: [0, 3.0, 28.0], lookAt: [0, 13.0, -35.0], label: 'Asse della Navata verso il Coro' },
      { cameraPos: [0, 4.2, 30.0], lookAt: [0, 11.8, 45.2], label: 'Orologio di Paolo Uccello (Controfacciata)' },
      { cameraPos: [-4.5, 4.5, 8.0], lookAt: [9.5, 22.0, -6.0], label: 'Ballatoio Continuo e Volte a Crociera' },
    ],
    approachFromPrev: [
      [0, 3.5, 49.0],
      [0, 2.8, 40.5],
    ],
    dwellSeconds: 18,
  },
  {
    id: 'dante-michelino-navate-laterali',
    phase: 'Interno',
    title: 'Dante e la Divina Commedia nelle Navate Laterali',
    subtitle: 'Il celebre dipinto di Domenico di Michelino tra archi acuti e vetrate istoriate',
    era: '1465 · Restauro recente',
    masters: 'Domenico di Michelino · Alessio Baldovinetti (disegno)',
    dimensions: 'Navata Nord · Tavola monumentale 2,32 m × 2,90 m',
    source: 'Cattedrale di Santa Maria del Fiore · Archivio Pittura Fiorentina',
    teaser: 'Dante regge il poema davanti alla Firenze del Quattrocento, al Purgatorio e all’Inferno.',
    architecture:
      'Le ampie navate laterali creano un percorso processionale più raccolto accanto all’aula centrale, illuminato da alte monofore gotiche policrome progettate dai maggiori maestri del Quattrocento fiorentino tra cui Donatello, Uccello, Ghiberti e Andrea del Castagno.',
    art:
      'Sulla parete della navata settentrionale campeggia «La Commedia che illumina Firenze» di Domenico di Michelino: Dante Alighieri mostra il volume aperto della Divina Commedia indicando l’Inferno e il monte del Purgatorio mentre a destra si staglia l’immagine quattrocentesca di Firenze già coronata dalla Cupola del Brunelleschi.',
    history:
      'Commissionata nel bicentenario della nascita del Poeta (1465), l’opera sancì la riconciliazione simbolica della Repubblica Fiorentina con il suo figlio più illustre morto in esilio.',
    narrationScript:
      'Spostiamoci nella navata settentrionale per ammirare uno dei dipinti simbolici più celebri della città: Dante e la Divina Commedia di Domenico di Michelino, realizzato nel millequattrocentosessantacinque. Il sommo poeta tiene aperto il poema sacro tra i regni dell’Oltretomba e la veduta fedele di Firenze nel Quattrocento, sulla quale già troneggia con orgoglio la rossa Cupola del Brunelleschi.',
    photoUrl: FIRENZE_ATLAS_URLS.altareCoro,
    photoAlt: 'Dipinto di Dante e la Divina Commedia di Domenico di Michelino con Firenze sullo sfondo',
    gallery: [
      {
        url: FIRENZE_ATLAS_URLS.altareCoro,
        title: 'La Commedia che illumina Firenze (1465)',
        alt: 'Dipinto di Domenico di Michelino raffigurante Dante con Firenze e la Cupola',
        caption: 'Dante Alighieri tra la porta dell’Inferno, il Purgatorio e le mura di Firenze.',
        cropRect: [0.502, 0.506, 0.246, 0.488],
      },
      {
        url: FIRENZE_ATLAS_URLS.cupolaInterna,
        title: 'Vetrate delle Navate Laterali',
        alt: 'Alta monofora policroma delle navate laterali del Duomo',
        caption: 'Monofore a sesto acuto progettate dai maestri del primo Rinascimento.',
        cropRect: [0.840, 0.508, 0.148, 0.486],
      },
    ],
    cameraPos: [-12.5, 3.8, -3.3],
    lookAt: [-19.2, 4.8, -3.3],
    dwellAngles: [
      { cameraPos: [-12.5, 3.8, -3.3], lookAt: [-19.2, 4.8, -3.3], label: 'Dante di Domenico di Michelino' },
      { cameraPos: [-14.2, 4.4, -14.0], lookAt: [-19.5, 11.5, -13.2], label: 'Monofora e Volte della Navata Nord' },
    ],
    approachFromPrev: [
      [-4.5, 3.0, 12.0],
      [-14.2, 3.2, 11.5],
      [-14.2, 3.5, 2.0],
    ],
    dwellSeconds: 16,
  },
  {
    id: 'crociera-tamburo-oculi',
    phase: 'Interno',
    title: 'La Crociera Ottagonale e gli Otto Oculi del Tamburo',
    subtitle: 'L’immenso vuoto luminoso largo quarantacinque metri prima dello slancio della Cupola',
    era: '1367 – 1421',
    masters: 'Neri di Fioravante · Filippo Brunelleschi',
    dimensions: 'Diametro interno 41,7 m (45,5 m est.) · 8 oculi Ø 5 m a Y = 46,5 m',
    source: 'Opera di Santa Maria del Fiore · Rilievi Strutturali',
    teaser: 'La dilatazione spaziale dell’ottagono e gli otto grandi occhi circolari del tamburo.',
    architecture:
      'Al termine della navata lo spazio esplode improvvisamente nell’immenso ottagono della crociera ideato da Neri di Fioravante nel Trecento: quattro arconi trionfali si aprono sulla navata e sulle tre grandi tribune absidali, mentre sopra di essi si eleva il tamburo forato da otto enormi oculi circolari.',
    art:
      'Le vetrate circolari degli oculi del tamburo — autentici capolavori su cartoni di Lorenzo Ghiberti, Donatello, Paolo Uccello e Andrea del Castagno — inondano di luce dorata e azzurra la sommità della crociera prima di lasciare spazio all’imposta della volta affrescata.',
    history:
      'Quando il tamburo fu completato nel 1413 con quasi quarantasei metri di luce libera, nessuno in Europa sapeva come voltare un vuoto tanto smisurato senza armature lignee: fu la sfida che consacrò Filippo Brunelleschi.',
    narrationScript:
      'Usciamo ora dalla navata ed entriamo nello spettacolo spaziale della crociera ottagonale. L’aula si dilata all’improvviso in un grande invaso largo quarantadue metri, scandito da otto possenti pilastri angolari e dalle aperture trionfali verso le tre tribune. In alto, sopra il cornicione in pietra serena, gli otto oculi circolari del tamburo progettati da Donatello, Ghiberti e Paolo Uccello incorniciano di luce il punto da cui spicca il volo la Cupola.',
    photoUrl: FIRENZE_ATLAS_URLS.cupolaInterna,
    photoAlt: 'Oculi circolari del tamburo del Duomo di Firenze con vetrate rinascimentali',
    gallery: [
      {
        url: FIRENZE_ATLAS_URLS.cupolaInterna,
        title: 'Oculi del Tamburo (Ghiberti, Donatello, Uccello)',
        alt: 'Vetrate circolari istoriate del tamburo ottagonale della cupola di Firenze',
        caption: 'Gli oculi da quasi cinque metri che illuminano la base della volta del Brunelleschi.',
        cropRect: [0.504, 0.006, 0.492, 0.488],
      },
    ],
    cameraPos: [0, 3.0, -40.5],
    lookAt: [0, 42.0, -58.2],
    dwellAngles: [
      { cameraPos: [0, 3.0, -40.5], lookAt: [0, 38.0, -58.2], label: 'Sguardo nella Crociera verso il Tamburo' },
      { cameraPos: [-11.5, 4.5, -52.0], lookAt: [14.0, 46.5, -62.0], label: 'Oculi Circolari di Donatello e Ghiberti' },
    ],
    approachFromPrev: [
      [-13.0, 3.4, -8.2],
      [-5.5, 3.0, -8.5],
      [0, 3.0, -24.0],
      [0, 3.0, -34.0],
    ],
    dwellSeconds: 16,
  },
  {
    id: 'giudizio-universale-vasari',
    phase: 'Interno',
    title: 'La Volta Affrescata: il Giudizio Universale di Vasari e Zuccari',
    subtitle: 'Oltre tremilaseicento metri quadrati di pittura sulle otto vele del Brunelleschi',
    era: '1572 – 1579',
    masters: 'Giorgio Vasari · Federico Zuccari',
    dimensions: 'Superficie 3.600 m² · Altezza da 54,5 m a 90 m · 8 vele ogivali',
    source: 'Opera di Santa Maria del Fiore · Restauro Affreschi 1980–1995',
    teaser: 'L’immenso ciclo manierista con Cristo Giudice, i cori angelici, i santi e i regni ultraterreni.',
    architecture:
      'Voluta dal granduca Cosimo I de’ Medici per coronare l’interno bianco della cupola di Brunelleschi, la decorazione abbraccia interamente la superficie curva degli otto spicchi a quinto acuto per oltre tremilaseicento metri quadrati, diventando il più esteso ciclo ad affresco del mondo.',
    art:
      'Iniziato nel 1572 da Giorgio Vasari su iconografia di Vincenzo Borghini e portato a termine nel 1579 da Federico Zuccari, il programma si articola in fasce concentriche: dai ventiquattro Vegliardi sotto l’oculo della lanterna fino al Cristo Giudice tra la Vergine, San Giovanni, i cori celesti e le scene dell’Inferno in basso.',
    history:
      'L’incessante convergenza delle vele verso l’anello luminoso della lanterna trasforma lo sguardo dal pavimento in un vertiginoso moto ascensionale verso il cielo.',
    narrationScript:
      'Alziamo lo sguardo allo zenit dell’ottagono dentro l’immensa calotta interna dipinta da Giorgio Vasari e completata da Federico Zuccari tra il millecinquecentosettantadue e il settantanove. Tremilaseicento metri quadrati di affresco coprono senza interruzione le otto vele a quinto acuto: dai cori di angeli e patriarchi attorno alla luce bianca della lanterna fino al Cristo Giudice e alle visioni concentriche del Paradiso e dell’Inferno.',
    photoUrl: FIRENZE_ATLAS_URLS.cupolaInterna,
    photoAlt: 'Affresco del Giudizio Universale di Giorgio Vasari e Federico Zuccari nella cupola del Duomo di Firenze',
    gallery: [
      {
        url: FIRENZE_ATLAS_URLS.cupolaInterna,
        title: 'Giudizio Universale nella Volta del Duomo',
        alt: 'Cristo Giudice, angeli e santi affrescati sulle vele della cupola di Firenze',
        caption: 'La visione celeste manierista di Giorgio Vasari e Federico Zuccari.',
        cropRect: [0.004, 0.006, 0.492, 0.488],
      },
    ],
    cameraPos: [0, 2.8, -51.5],
    lookAt: [0, 74.0, -58.2],
    dwellAngles: [
      { cameraPos: [0, 2.8, -51.5], lookAt: [0, 76.0, -58.2], label: 'Vele del Giudizio Universale' },
      { cameraPos: [6.0, 28.0, -55.0], lookAt: [-4.0, 72.0, -60.0], label: 'Volo Ravvicinato sugli Affreschi del Vasari' },
      { cameraPos: [0, 46.0, -58.2], lookAt: [0, 88.0, -58.2], label: 'Sotto la Luce della Lanterna' },
    ],
    approachFromPrev: [
      [0, 2.8, -46.5],
    ],
    dwellSeconds: 18,
  },
  {
    id: 'coro-bandinelli-altare-maggiore',
    phase: 'Interno',
    title: 'Il Coro Ottagonale di Baccio Bandinelli e l’Altare Maggiore',
    subtitle: 'Il recinto marmoreo rinascimentale al centro esatto sotto la Cupola',
    era: '1547 – 1572',
    masters: 'Baccio Bandinelli · Giuliano di Baccio d’Agnolo',
    dimensions: 'Recinto ottagonale Ø 16,8 m · 88 pannelli in bassorilievo',
    source: 'Cattedrale di Santa Maria del Fiore · Archivio Scultura',
    teaser: 'La transenna marmorea scolpita a rilievi attorno all’Altare Maggiore sotto il grande crocifisso.',
    architecture:
      'Invece di chiudere l’altare nella tribuna orientale, il progetto cinquecentesco collocò il coro direttamente al centro dell’ottagono sottostante la cupola, replicandone in scala umana la geometria perfetta mediante un recinto ottagonale aperto ad ovest e ad est.',
    art:
      'Baccio Bandinelli e Giuliano di Baccio d’Agnolo scolpirono le balaustre con colonnine ioniche e decine di bassorilievi raffiguranti profeti, apostoli e santi. Al centro sorge l’Altare Maggiore con paliotto scolpito, sei grandi candelabri dorati e il crocifisso.',
    history:
      'Da questo fulcro liturgico, il 26 aprile 1478 esplose la Congiura dei Pazzi durante la messa solenne: Lorenzo il Magnifico riuscì a salvarsi rifugiandosi proprio nella vicina Sagrestia delle Messe.',
    narrationScript:
      'Discendiamo al centro dell’ottagono davanti al Coro marmoreo progettato da Baccio Bandinelli e Giuliano di Baccio d’Agnolo, che riproduce a terra l’esatta geometria ottagonale della cupola soprastante. Varchiamo la soglia occidentale del recinto scolpito per avvicinarci all’Altare Maggiore con il paliotto istoriato, i sei candelabri in bronzo dorato e il crocifisso illuminati dalla luce discendente dall’alto.',
    photoUrl: FIRENZE_ATLAS_URLS.altareCoro,
    photoAlt: 'Coro ottagonale del Bandinelli e Altare Maggiore di Santa Maria del Fiore',
    gallery: [
      {
        url: FIRENZE_ATLAS_URLS.altareCoro,
        title: 'Recinto del Coro del Bandinelli e Altare Maggiore',
        alt: 'Balaustre marmoree con bassorilievi di Bandinelli e paliotto dell’Altare Maggiore',
        caption: 'Il recinto marmoreo ottagonale e l’altare centrale sotto la volta del Brunelleschi.',
        cropRect: [0.004, 0.006, 0.492, 0.486],
      },
    ],
    cameraPos: [0, 2.8, -50.2],
    lookAt: [0, 2.3, -60.0],
    dwellAngles: [
      { cameraPos: [0, 2.8, -50.2], lookAt: [0, 2.2, -60.0], label: 'Ingresso al Coro di Baccio Bandinelli' },
      { cameraPos: [0, 2.6, -54.5], lookAt: [0, 2.2, -60.0], label: 'Altare Maggiore e Candelabri Dorati' },
      { cameraPos: [4.8, 3.55, -53.2], lookAt: [0, 2.3, -59.0], label: 'Bassorilievi e Colonnette Ioniche' },
      { cameraPos: [10.5, 3.5, -52.5], lookAt: [0, 2.4, -58.2], label: 'Balaustre e Rilievi Esterni del Coro' },
    ],
    approachFromPrev: [
      [0, 8.0, -52.0],
      [0, 2.8, -48.5],
    ],
    dwellSeconds: 18,
  },
  {
    id: 'cantorie-tribune-absidali',
    phase: 'Interno',
    title: 'Le Cantorie Rinascimentali e le Tre Tribune Absidali',
    subtitle: 'I cori pensili di Donatello e Luca della Robbia e le quindici cappelle radiali',
    era: '1431 – 1439 · XIV sec. (Tribune)',
    masters: 'Donatello · Luca della Robbia · Giovanni di Lapo Ghini',
    dimensions: '2 Cantorie pensili · 3 Tribune a 5 cappelle radiali ciascuna',
    source: 'Opera di Santa Maria del Fiore · Museo dell’Opera',
    teaser: 'Le balconate scolpite sopra le sagrestie e le tre grandi absidi poligonali a semicerchio.',
    architecture:
      'Intorno alla crociera si aprono tre vaste tribune poligonali — a Nord, Est e Sud — ciascuna divisa in cinque cappelle radiali coperte da volte costolonate e illuminate da slanciate monofore policrome.',
    art:
      'Sopra i due portali delle sagrestie nelle pareti diagonali dell’ottagono spiccano le due celebre Cantorie pensili del primo Rinascimento: quella luminosa e misurata di Luca della Robbia con fanciulli cantori e musici del Salmo 150, e quella impetuosa e danzante di Donatello ravvivata da paste vitree dorate.',
    history:
      'Proprio nella Sagrestia delle Messe dietro questi portali Lorenzo il Magnifico scampò ai pugnali dei Pazzi nel 1478, grazie anche alla prontezza di Poliziano nel serrare i battenti bronzei di Luca della Robbia.',
    narrationScript:
      'Osserviamo ora le pareti diagonali e i tre grandi bracci absidali della crociera. Sopra i due portali delle sagrestie splendono le celebri Cantorie scolpite nel Quattrocento da Luca della Robbia e da Donatello, capolavori di gioia musicale e di vitalità scultorea del primo Rinascimento fiorentino. Tutt’attorno, le tre tribune poligonali si aprono in quindici cappelle radiali illuminate dal blu profondo e dal rubino delle vetrate.',
    photoUrl: FIRENZE_ATLAS_URLS.altareCoro,
    photoAlt: 'Cantoria scolpita in marmo di Luca della Robbia e Donatello',
    gallery: [
      {
        url: FIRENZE_ATLAS_URLS.altareCoro,
        title: 'Cantoria con Putti Cantori e Musici',
        alt: 'Rilievi marmorei della Cantoria del Duomo di Firenze',
        caption: 'Balconata marmorea con festoni e danze scolpite sopra i portali delle sagrestie.',
        cropRect: [0.004, 0.506, 0.492, 0.488],
      },
    ],
    cameraPos: [-9.5, 6.2, -49.5],
    lookAt: [-16.0, 14.2, -73.0],
    dwellAngles: [
      { cameraPos: [-9.5, 6.2, -49.5], lookAt: [-15.2, 14.5, -73.2], label: 'Cantoria Settentrionale sopra la Sagrestia' },
      { cameraPos: [9.5, 6.2, -49.5], lookAt: [15.2, 14.5, -73.2], label: 'Cantoria Meridionale e Portale Bronzeo' },
      { cameraPos: [0, 6.4, -71.5], lookAt: [0, 12.0, -90.0], label: 'Tribuna Orientale e Cinque Cappelle' },
    ],
    approachFromPrev: [
      [0, 3.2, -45.5],
      [-9.5, 4.8, -46.5],
    ],
    dwellSeconds: 18,
  },
  {
    id: 'sorvolo-cupola-brunelleschi-lanterna',
    phase: 'Esterno',
    title: 'La Cupola del Brunelleschi, le Tribune Morte e la Lanterna',
    subtitle: 'Il capolavoro dell’ingegneria rinascimentale: doppia calotta a spina di pesce e palla del Verrocchio',
    era: '1420 – 1436 (Cupola) · 1446–1471 (Lanterna e Palla)',
    masters: 'Filippo Brunelleschi · Andrea del Verrocchio · Baccio d’Agnolo',
    dimensions: 'Altezza totale alla croce 114,5 m · 8 costoloni bianchi · Palla dorata Ø 2,5 m',
    source: 'Opera di Santa Maria del Fiore · Studi sull’Ingegneria di Brunelleschi',
    teaser: 'Sorvolo integrale sopra le otto vele in cotto a spina di pesce, le Tribune Morte e i contrafforti della Lanterna.',
    architecture:
      'Filippo Brunelleschi costruì la cupola più grande in muratura del mondo senza alcuna centina di sostegno, inventando una doppia calotta a sesto di quinto acuto con mattoni disposti a spina di pesce e otto grandi costoloni in marmo bianco di Carrara. Sulle facce diagonali inserì le quattro Tribune Morte classiche a nicchie e colonne binate.',
    art:
      'Alla sommità svetta la Lanterna marmorea di Brunelleschi, contraffortata da otto archi rampanti a cresta e voluta, coronata nel 1471 dalla grande sfera di rame dorato e croce realizzata nella bottega di Andrea del Verrocchio — alla quale partecipò il giovane Leonardo da Vinci.',
    history:
      'Leon Battista Alberti celebrò l’opera scrivendo che questa macchina «ampia da coprire con sua ombra tutti e’ popoli toscani» dimostrava che gli antichi potevano essere non solo imitati, ma superati.',
    narrationScript:
      'Concludiamo la nostra visita con un grande sorvolo panoramico sopra Firenze attorno al miracolo di Filippo Brunelleschi. Dall’alto si legge l’intera macchina rinascimentale: le quattro Tribune Morte classiche sugli angoli del tamburo, il ballatoio di Baccio d’Agnolo, le otto vele in cotto rosso strette dagli otto costoloni bianchi in marmo di Carrara e la splendida Lanterna con i contrafforti a voluta. In cima, a centoquattordici metri e mezzo dal suolo, brilla la grande palla d’oro del Verrocchio dove lavorò anche il giovane Leonardo da Vinci.',
    photoUrl: FIRENZE_ATLAS_URLS.marmiFacciata,
    photoAlt: 'Tegole a spina di pesce in cotto e costoloni in marmo di Carrara della Cupola del Brunelleschi',
    gallery: [
      {
        url: FIRENZE_ATLAS_URLS.marmiFacciata,
        title: 'Tegole in Cotto a Spina di Pesce e Costoloni',
        alt: 'Dettaglio del manto in laterizio rosso e costolone in marmo bianco della Cupola',
        caption: 'I costoloni portanti in marmo di Carrara e il manto in cotto fiorentino.',
        cropRect: [0.504, 0.506, 0.492, 0.488],
      },
      {
        url: FIRENZE_ATLAS_URLS.piazzaPalazzi,
        title: 'Contrafforti a Voluta della Lanterna del Brunelleschi',
        alt: 'Voluta marmorea e cresta della Lanterna di Santa Maria del Fiore',
        caption: 'Le otto creste a voluta che trasferiscono il peso della lanterna sui costoloni.',
        cropRect: [0.535, 0.525, 0.205, 0.455],
      },
      {
        url: FIRENZE_ATLAS_URLS.scultureStatue,
        title: 'Palla d’Oro e Croce del Verrocchio',
        alt: 'Sfera e croce in rame dorato sulla sommità della cupola di Firenze',
        caption: 'L’opera di Andrea del Verrocchio issata a 114,5 metri nel 1471.',
        cropRect: [0.782, 0.012, 0.210, 0.472],
      },
    ],
    cameraPos: [62.0, 96.0, 26.0],
    lookAt: [0, 74.0, -58.2],
    dwellAngles: [
      { cameraPos: [62.0, 96.0, 26.0], lookAt: [0, 72.0, -58.2], label: 'Cupola a Quinto Acuto e Costoloni Bianchi' },
      { cameraPos: [26.0, 108.0, -32.0], lookAt: [0, 98.0, -58.2], label: 'Lanterna del Brunelleschi e Palla del Verrocchio' },
      { cameraPos: [-56.0, 88.0, -28.0], lookAt: [0, 38.0, -58.2], label: 'Tribune Morte e Tre Bracci Absidali' },
      { cameraPos: [58.0, 92.0, 74.0], lookAt: [4.0, 32.0, 14.0], label: 'Complesso Completo: Duomo, Campanile e Battistero' },
    ],
    approachFromPrev: [
      [0, 3.2, 34.0],
      [0, 3.6, 46.5],
      [0, 5.5, 58.0],
      [44.0, 48.0, 68.0],
    ],
    dwellSeconds: 20,
  },
];

export function detectFirenzeViewedLandmark(
  camX: number,
  camY: number,
  camZ: number,
  dirX: number,
  dirY: number,
  dirZ: number
): string {
  if (camY > 45.0) return 'sorvolo-cupola-brunelleschi-lanterna';

  // Inside Baptistery or looking directly toward Baptistery
  const rBapt = Math.hypot(camX, camZ - 92.0);
  if (rBapt <= 16.5 || (camZ > 64.0 && dirZ > 0.35)) {
    return 'piazza-battistero-paradiso';
  }

  // Inside Nave or Side Aisles
  if (camZ >= -35.5 && camZ <= 45.2 && Math.abs(camX) <= 19.5 && camY <= 35.0) {
    if (camX < -9.5 && camZ < 10.0) {
      return 'dante-michelino-navate-laterali';
    }
    return 'navata-uccello-ballatoio';
  }

  // Inside Crossing Octagon & Three Tribunes
  const dxOct = camX;
  const dzOct = camZ - -58.2;
  const rOct = Math.hypot(dxOct, dzOct);
  if (rOct <= 34.0 && camZ < -34.0) {
    if (dirY > 0.56) return 'giudizio-universale-vasari';
    if (dirY > 0.25) return 'crociera-tamburo-oculi';
    if (Math.hypot(dxOct, dzOct) < 16.0 && camY < 10.0) {
      return 'coro-bandinelli-altare-maggiore';
    }
    return 'cantorie-tribune-absidali';
  }

  // Exterior near Campanile di Giotto
  if (camX > 10.0 && Math.hypot(camX - 29.5, camZ - 39.0) < 38.0 && dirX > 0.25) {
    return 'campanile-di-giotto';
  }

  // Exterior near West Facade
  if (camZ > 45.0 && camZ <= 68.0 && Math.abs(camX) <= 25.0 && dirZ < -0.25) {
    return 'facciata-emilio-de-fabris';
  }

  return 'piazza-battistero-paradiso';
}

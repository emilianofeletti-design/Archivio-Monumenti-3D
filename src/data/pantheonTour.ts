import type { TourStop } from './guidedTour';
import { PANTHEON_ATLAS_URLS } from '../scene/pantheon/textures';

export const PANTHEON_TOUR_STOPS: TourStop[] = [
  {
    id: 'piazza-rotonda-fontana',
    phase: 'Esterno',
    title: 'Piazza della Rotonda, Fontana e Obelisco di Ramses II',
    subtitle: 'L’abbraccio barocco di Roma attorno al tempio di tutti gli dèi',
    era: 'XIII sec. a.C. · 1575 · 1711',
    masters: 'Giacomo della Porta · Filippo Barigioni · Papa Clemente XI',
    dimensions: 'Piazza storica · Obelisco 6,34 m · Altezza fontana 14,5 m',
    source: 'Pantheon — Direzione Musei Statali di Roma · Sovrintendenza Capitolina',
    teaser: 'La piazza romana con i sampietrini, la fontana cinquecentesca e l’obelisco faraonico.',
    architecture:
      'Piazza della Rotonda incornicia l’asse settentrionale del Pantheon fin dall’epoca imperiale, quando una vasta piazza porticata ne introduceva l’ingresso. Oggi i palazzi barocchi ocra e terracotta convergono scenograficamente verso il pronao corinzio.',
    art:
      'Al centro emerge la Fontana del Pantheon disegnata da Giacomo della Porta nel 1575 in marmo venato di Porta Santa, scolpita con mascheroni grotteschi e delfini. Nel 1711 fu coronata dall’obelisco Macuteo in granito rosso di Assuan inciso con geroglifici del faraone Ramses II.',
    history:
      'L’obelisco proveniva dal vicino Iseo Campense e fu trasferito qui su volontà di papa Clemente XI Albani, la cui stella araldica splende ancora in bronzo dorato alla sommità della croce.',
    narrationScript:
      'Benvenuti a Roma, in Piazza della Rotonda, davanti al Pantheon, il monumento meglio conservato dell’antichità romana. Dal lastricato in sampietrini di basalto osserviamo la Fontana cinquecentesca di Giacomo della Porta in marmo rosato di Porta Santa, animata da mascheroni e delfini e sormontata dall’antico obelisco egizio in granito rosso di Ramses Secondo. Oltre la piazza si erge intatto, dopo quasi duemila anni, il maestoso tempio voluto dall’imperatore Adriano.',
    photoUrl: PANTHEON_ATLAS_URLS.fontanaSculptures,
    photoAlt: 'Fontana del Pantheon in marmo Porta Santa con mascheroni, delfini, stemma di Clemente XI e Obelisco di Ramses II',
    gallery: [
      {
        url: PANTHEON_ATLAS_URLS.fontanaSculptures,
        title: 'Sculture della Fontana del Pantheon e Obelisco Macuteo',
        alt: 'Mascheroni grotteschi, delfini barocchi, stemma di Clemente XI, scogliera e geroglifici di Ramses II',
        caption: 'Rilievi in marmo Porta Santa, mascheroni a volute, stemma papale e granito rosso di Assuan.',
        cropRect: [0.004, 0.006, 0.492, 0.580],
      },
      {
        url: PANTHEON_ATLAS_URLS.piazzaFountain,
        title: 'Palazzi Barocchi e Coppi di Piazza della Rotonda',
        alt: 'Fontana del Pantheon, obelisco di Ramses II e facciate barocche romane',
        caption: 'Le facciate ocra con persiane verdi e i tetti in coppi attorno alla piazza.',
        cropRect: [0.004, 0.504, 0.492, 0.490],
      },
      {
        url: PANTHEON_ATLAS_URLS.pronaosMasonry,
        title: 'Prospetto del Pronao e Iscrizione di Agrippa',
        alt: 'Architrave del Pantheon con iscrizione latina e colonne in granito',
        caption: 'Il grande frontone triangolare e il fregio dedicatorio di Marco Agrippa.',
        cropRect: [0.004, 0.006, 0.490, 0.488],
      },
    ],
    cameraPos: [0, 4.8, 79],
    lookAt: [0, 12.5, 42],
    dwellAngles: [
      { cameraPos: [10.5, 4.2, 74], lookAt: [0, 6.2, 63.5], label: 'Fontana e Obelisco di Ramses II' },
      { cameraPos: [-11.0, 5.2, 71], lookAt: [0, 13.5, 42], label: 'Prospettiva su Piazza e Pronao' },
      { cameraPos: [0, 4.8, 78], lookAt: [0, 14.5, 40], label: 'Asse Monumentale del Pantheon' },
    ],
    approachFromPrev: [
      [-12, 54, 62],
      [14, 16, 76],
      [8, 6.5, 79],
    ],
    dwellSeconds: 18,
  },
  {
    id: 'pronaos-colonne-agrippa',
    phase: 'Esterno',
    title: 'Pronao Corinzio Ottastilo e Iscrizione di Agrippa',
    subtitle: 'Sedici monoliti egiziani di sessanta tonnellate in granito grigio e rosa',
    era: '118–128 d.C. · Dedica 27 a.C.',
    masters: 'Imperatore Adriano · Maestranze imperiali romane',
    dimensions: 'Larghezza 34,2 m · 16 colonne corinzie (h. 14,15 m)',
    source: 'Pantheon — Ministero della Cultura · Rilievi fotogrammetrici',
    teaser: 'Il portico classico con le sedici colonne monolitiche egizie e la grande epigrafe bronzea.',
    architecture:
      'Il pronao octastilo media il passaggio dallo spazio urbano rettangolare alla rotonda cilindrica: otto colonne anteriori in granito grigio del Mons Claudianus precedono due file di quattro colonne in granito rosa di Assuan, suddividendo il portico in tre navate.',
    art:
      'Sul fregio in marmo pentelico spicca l’iscrizione in lettere bronzee «M·AGRIPPA·L·F·COS·TERTIVM·FECIT». I capitelli corinzi scolpiti a foglie d’acanto e volute sostengono il grande frontone triangolare che un tempo ospitava un’aquila imperiale in bronzo.',
    history:
      'Adriano ricostruì integralmente il Pantheon tra il 118 e il 128 dopo Cristo dopo due devastanti incendi, ma per umiltà istituzionale non vi pose il proprio nome, preservando la memoria del primo costruttore Marco Vipsanio Agrippa.',
    narrationScript:
      'Avviciniamoci al grandioso pronao ottastilo, sorretto da sedici colonne monolitiche alte oltre quattordici metri, estratte nelle cave del deserto egiziano e trasportate via mare fino a Roma. Le otto colonne frontali sono in granito grigio del Mons Claudianus, mentre quelle interne splendono nel caldo granito rosa di Assuan, coronate da raffinati capitelli corinzi in marmo bianco. Sull’architrave campeggia l’epigrafe latina di Marco Agrippa, console per la terza volta.',
    photoUrl: PANTHEON_ATLAS_URLS.pronaosMasonry,
    photoAlt: 'Pronao del Pantheon, iscrizione di Agrippa, graniti egizi e capitello corinzio',
    gallery: [
      {
        url: PANTHEON_ATLAS_URLS.pronaosMasonry,
        title: 'Epigrafe di Agrippa, Graniti e Capitello Corinzio',
        alt: 'Tavola fotografica del fregio di Agrippa, granito grigio e rosa e capitello corinzio',
        caption: 'Iscrizione M·AGRIPPA·L·F·COS·TERTIVM·FECIT e i due graniti egizi delle sedici colonne.',
        cropRect: [0.004, 0.006, 0.490, 0.488],
      },
    ],
    cameraPos: [0, 5.2, 54.5],
    lookAt: [0, 14.5, 42],
    dwellAngles: [
      { cameraPos: [0, 7.2, 56], lookAt: [0, 16.0, 44.5], label: 'Fregio M·AGRIPPA e Frontone' },
      { cameraPos: [-9.5, 4.2, 48.5], lookAt: [2, 10.8, 39], label: 'Foresta delle 16 Colonne Egizie' },
      { cameraPos: [7.5, 3.6, 46.5], lookAt: [-2, 12.2, 42], label: 'Capitelli Corinzi in Marmo Pentelico' },
    ],
    approachFromPrev: [
      [8.5, 5.0, 74.0],
      [9.0, 5.0, 62.0],
      [4.5, 5.2, 56.0],
    ],
    dwellSeconds: 18,
  },
  {
    id: 'porte-bronzee-fornice',
    phase: 'Esterno',
    title: 'Le Porte Bronzee Romane e il Fornice d’Ingresso',
    subtitle: 'Il portale monumentale originale del II secolo dopo Cristo',
    era: 'ca. 125 d.C. · Restauro XVI secolo',
    masters: 'Fonditori imperiali di Roma',
    dimensions: 'Battenti 7,53 m × 4,45 m · Transenna bronzea superiore',
    source: 'Pantheon — Catalogo dei Beni Culturali',
    teaser: 'Sotto il portico fino alle monumentali porte in bronzo antico e alla volta cassettonata.',
    architecture:
      'Il profondo fornice d’ingresso attraversa i sei metri di spessore dell’avancorpo murario mediante una solenne volta a botte cassettonata in marmo bianco, preparando la compressione spaziale prima dell’improvvisa dilatazione della Rotonda.',
    art:
      'I due battenti in bronzo fuso a patina verde-oliva sono scanditi da specchiature incorniciate con borchie emisferiche e sormontati dalla transenna bronzea traforata che lascia filtrare aria e luce. Le pareti laterali erano rivestite di marmi preziosi.',
    history:
      'Queste porte sono tra le pochissime opere in bronzo di dimensioni colossali sopravvissute dall’età imperiale romana, salvatesi persino quando Urbano VIII Barberini fuse nel 1625 le travi bronzee del soffitto del pronao.',
    narrationScript:
      'Attraversiamo la selva di colonne in granito rosa verso l’ingresso del tempio. Davanti a noi si aprono le straordinarie porte bronzee originali del secondo secolo dopo Cristo, alte sette metri e mezzo e pesanti circa venti tonnellate, sormontate dalla grata bronzea geometrica traforata. Varchiamo la soglia sotto la volta marmorea cassettonata del fornice per entrare nel cuore della Rotonda.',
    photoUrl: PANTHEON_ATLAS_URLS.bronzeDoorsOculus,
    photoAlt: 'Porte bronzee monumentali del Pantheon con transenna geometrica',
    gallery: [
      {
        url: PANTHEON_ATLAS_URLS.bronzeDoorsOculus,
        title: 'Porte Bronzee Antiche e Transenna Traforata',
        alt: 'Dettaglio ortografico dei battenti bronzei romani del Pantheon',
        caption: 'Specchiature in bronzo fuso del II secolo con borchie, battenti e grata geometrica.',
        cropRect: [0.004, 0.006, 0.490, 0.488],
      },
      {
        url: PANTHEON_ATLAS_URLS.frescoesDetails,
        title: 'Fornice d’Ingresso e Volta Cassettonata',
        alt: 'Volta a botte marmorea del fornice del Pantheon',
        caption: 'Il solenne vestibolo d’accesso in marmo bianco tra il pronao e la Rotonda.',
        cropRect: [0.088, 0.506, 0.324, 0.488],
      },
    ],
    cameraPos: [0, 3.2, 37.5],
    lookAt: [0, 5.2, 29.5],
    dwellAngles: [
      { cameraPos: [0, 3.2, 37.5], lookAt: [0, 5.4, 30.2], label: 'Portale Bronzeo e Transenna' },
      { cameraPos: [0, 2.8, 32.5], lookAt: [0, 6.2, 24.5], label: 'Soglia del Fornice verso la Rotonda' },
    ],
    approachFromPrev: [
      [0, 3.4, 44.5],
      [0, 3.2, 39.5],
    ],
    dwellSeconds: 16,
  },
  {
    id: 'rotonda-opus-sectile',
    phase: 'Interno',
    title: 'La Rotonda di Adriano e il Pavimento in Opus Sectile',
    subtitle: 'Una sfera perfetta di 43,3 metri inscritta tra marmi imperiali policromi',
    era: '118–128 d.C.',
    masters: 'Architetti della corte di Adriano',
    dimensions: 'Diametro 43,30 m · Altezza 43,30 m · 7 esedre e 8 edicole',
    source: 'Pantheon — Studi di Archeologia Romana',
    teaser: 'L’armonia cosmica della rotonda cilindrica rivestita di marmi da tutto il Mediterraneo.',
    architecture:
      'L’interno rivela la rivoluzione spaziale dell’architettura romana: un cilindro perfetto alto esattamente quanto il proprio raggio (21,65 m), coronato da una cupola emisferica della medesima misura, così da inscrivere una sfera ideale di 43,30 metri.',
    art:
      'Le pareti dell’ordine inferiore e dell’attico risplendono di marmi provenienti da ogni provincia dell’Impero: giallo antico dalla Tunisia, pavonazzetto dall’Anatolia, porfido rosso e granito dall’Egitto, serpentino verde dalla Grecia, che si fondono nella scacchiera del pavimento in opus sectile.',
    history:
      'Lo storico Cassio Dione spiegava il nome «Pantheon» proprio con la forma della sua volta, simile alla volta celeste che abbraccia tutti gli dèi. Qui gli imperatori tenevano udienze solenni al centro simbolico del cosmo.',
    narrationScript:
      'Eccoci all’interno della Rotonda di Adriano: uno spazio che da diciannove secoli lascia senza fiato ogni visitatore. Il diametro e l’altezza coincidono esattamente in quarantatré metri e trenta centimetri, inscrivendo una sfera perfetta. Attorno a noi si dispiegano i marmi policromi dell’intero Impero Romano, dal giallo antico al pavonazzetto fino al porfido rosso imperiale, riflessi nello splendido pavimento originale in opus sectile.',
    photoUrl: PANTHEON_ATLAS_URLS.interiorMarbles,
    photoAlt: 'Ordine inferiore e ordine attico marmoreo della Rotonda del Pantheon',
    gallery: [
      {
        url: PANTHEON_ATLAS_URLS.interiorMarbles,
        title: 'Marmi Policromi, Ordine Attico ed Edicole',
        alt: 'Rivestimenti in giallo antico, pavonazzetto e porfido dell’interno del Pantheon',
        caption: 'Colonne scanalate in giallo antico, fregio in porfido e ordine attico con finestre cieche.',
        cropRect: [0.004, 0.006, 0.490, 0.486],
      },
      {
        url: PANTHEON_ATLAS_URLS.bronzeDoorsOculus,
        title: 'Pavimento Originale in Opus Sectile',
        alt: 'Scacchiera geometrica di quadrati e tondi marmorei del Pantheon',
        caption: 'Alternanza di quadrati e tondi in porfido rosso, giallo antico, pavonazzetto e granito.',
        cropRect: [0.004, 0.506, 0.490, 0.488],
      },
    ],
    cameraPos: [0, 2.5, 16.5],
    lookAt: [0, 11.5, -14],
    dwellAngles: [
      { cameraPos: [0, 2.5, 16.5], lookAt: [0, 12.5, -18], label: 'Prospettiva Integrale della Rotonda' },
      { cameraPos: [-6.5, 3.0, 10.5], lookAt: [12, 8.5, -8], label: 'Ordine Inferiore e Attico Marmoreo' },
      { cameraPos: [5.5, 3.2, 9.5], lookAt: [0, 0.2, 0], label: 'Pavimento Policromo in Opus Sectile' },
    ],
    approachFromPrev: [
      [0, 2.6, 26.5],
      [0, 2.5, 20.0],
    ],
    dwellSeconds: 18,
  },
  {
    id: 'cupola-cassettoni-oculo',
    phase: 'Interno',
    title: 'La Cupola a 140 Cassettoni, l’Oculo e il Fascio Solare',
    subtitle: 'La più grande cupola in calcestruzzo non armato e meridiana cosmica di Roma',
    era: '118–128 d.C.',
    masters: 'Ingegneri imperiali romani',
    dimensions: 'Diametro 43,30 m · Oculo aperto 8,90 m · 140 cassettoni',
    source: 'Pantheon — Archeoastronomia del Fascio Solare',
    teaser: 'I cinque anelli di cassettoni graduati e la colonna di luce viva che ruota come un orologio solare.',
    architecture:
      'La volta emisferica è scavata da cinque ordini concentrici di ventotto cassettoni ciascuno — centoquaranta in totale — profondamente incassati per ridurre il peso della calotta e accentuare la spinta prospettica verso l’alto.',
    art:
      'L’oculo zenitale di 8,9 metri, orlato da una cornice in bronzo dorato, è l’unica fonte di luce naturale della Rotonda. Il fascio solare proietta un disco luminoso mobile che scandisce le ore e le stagioni lungo i cassettoni, l’attico e il pavimento.',
    history:
      'Il 21 aprile — giorno del Natale di Roma — a mezzogiorno solare il fascio di luce dell’oculo colpisce esattamente il portale bronzeo d’ingresso, inondando di luce l’imperatore al suo ingresso nel tempio. Usa lo slider dell’Ora Solare nel pannello in basso per ammirare il moto reale del raggio.',
    narrationScript:
      'Alziamo ora lo sguardo verso il miracolo ingegneristico della cupola: quarantatré metri e trenta di luce libera in calcestruzzo romano non armato, scavata da centoquaranta cassettoni distribuiti su cinque anelli concentrici. Al vertice si apre l’oculo di quasi nove metri di diametro, incorniciato in bronzo dorato e aperto al cielo di Roma. Il fascio solare che ne discende trasforma l’intera Rotonda in una gigantesca meridiana cosmica: il ventuno aprile, giorno del Natale di Roma, il raggio di mezzogiorno illumina esattamente l’arco d’ingresso.',
    photoUrl: PANTHEON_ATLAS_URLS.interiorMarbles,
    photoAlt: 'Cassettoni profondi della cupola del Pantheon',
    gallery: [
      {
        url: PANTHEON_ATLAS_URLS.interiorMarbles,
        title: 'Geometria dei 140 Cassettoni Graduati',
        alt: 'Dettaglio ortografico di un cassettone a quattro rincassi della cupola',
        caption: 'Rincassi prospettici a quattro gradini che alleggeriscono la calotta in opus caementicium.',
        cropRect: [0.004, 0.506, 0.490, 0.488],
      },
      {
        url: PANTHEON_ATLAS_URLS.bronzeDoorsOculus,
        title: 'Cornice Bronzea dell’Oculo e Copertura in Piombo',
        alt: 'Lastre in piombo della cupola e ghiera dorata dell’oculo',
        caption: 'La ghiera bronzea dell’apertura zenitale e le lastre plumbee della calotta esterna.',
        cropRect: [0.504, 0.006, 0.492, 0.488],
      },
    ],
    cameraPos: [0, 2.3, 6.2],
    lookAt: [0, 39.5, -2.0],
    dwellAngles: [
      { cameraPos: [0, 2.3, 6.2], lookAt: [0, 42.5, 0], label: 'Zenit sull’Oculo da 8,9 m' },
      { cameraPos: [-8.0, 4.0, 4.0], lookAt: [4, 34.0, -5], label: 'Cinque Anelli di Cassettoni' },
      { cameraPos: [6.0, 3.0, -4.0], lookAt: [0, 26.0, 2.5], label: 'Fascio Solare nella Rotonda' },
    ],
    approachFromPrev: [
      [0, 2.4, 11.5],
    ],
    dwellSeconds: 20,
  },
  {
    id: 'altare-maggiore-tombe-reali',
    phase: 'Interno',
    title: 'Altare Maggiore (Santa Maria ad Martyres) e Tombe Reali',
    subtitle: 'Dal tempio pagano alla basilica cristiana e al sacrario d’Italia',
    era: '609 d.C. · 1713–1720 · 1878–1900',
    masters: 'Alessandro Specchi · Manfredo Manfredi',
    dimensions: 'Abside meridionale ed esedre Est e Ovest',
    source: 'Capitolo di Santa Maria ad Martyres · Pantheon Roma',
    teaser: 'L’abside dell’Altare Maggiore con l’icona bizantina e le tombe monumentali dei Re d’Italia.',
    architecture:
      'L’abside principale meridionale, opposta all’ingresso, rompe l’anello continuo della trabeazione tramite un grande arco trionfale affiancato da due colonne libere in marmo giallo antico, focalizzando l’asse sacro della basilica.',
    art:
      'Sull’altare in marmi policromi splende la raggiera dorata barocca con angeli marmorei che custodisce la venerata icona della Madonna del Pantheon. Nelle grandi esedre laterali Est e Ovest sorgono i mausolei in bronzo scuro e stemmi sabaudi dorati dei re Vittorio Emanuele II e Umberto I.',
    history:
      'Donato nel 609 dall’imperatore bizantino Foca a papa Bonifacio IV, il Pantheon divenne la basilica di Santa Maria ad Martyres, garantendone la sopravvivenza integra attraverso il Medioevo. Dal 1878 ospita le spoglie dei sovrani dell’Italia unita.',
    narrationScript:
      'Avanziamo verso l’abside meridionale, dove nel seicentonove papa Bonifacio Quarto consacrò il tempio antico a Santa Maria ad Martyres. Sull’Altare Maggiore in marmi policromi, tra sei alti candelabri in bronzo dorato, splende la raggiera barocca con angeli scolpiti attorno all’icona bizantina della Madonna del Pantheon. Nelle due grandi esedre laterali a est e a ovest riposano invece i sovrani d’Italia Vittorio Emanuele Secondo e Umberto Primo.',
    photoUrl: PANTHEON_ATLAS_URLS.altarRaphael,
    photoAlt: 'Altare Maggiore del Pantheon e Tomba Reale di Vittorio Emanuele II',
    gallery: [
      {
        url: PANTHEON_ATLAS_URLS.altarRaphael,
        title: 'Altare Maggiore e Madonna del Pantheon',
        alt: 'Altare Maggiore con raggiera dorata e icona bizantina della Madonna del Pantheon',
        caption: 'La gloria barocca dorata attorno all’icona bizantina nell’abside meridionale.',
        cropRect: [0.004, 0.006, 0.492, 0.488],
      },
      {
        url: PANTHEON_ATLAS_URLS.altarRaphael,
        title: 'Mausoleo Reale di Vittorio Emanuele II',
        alt: 'Sarcofago bronzeo di Vittorio Emanuele II con stemma sabaudo dorato',
        caption: 'Il monumento funebre dei sovrani d’Italia nelle esedre laterali del Pantheon.',
        cropRect: [0.004, 0.506, 0.492, 0.488],
      },
      {
        url: PANTHEON_ATLAS_URLS.frescoesDetails,
        title: 'Crocifisso e Candelabri Liturgici Dorati',
        alt: 'Crocifisso d’altare e candelabri in bronzo dorato',
        caption: 'Arredi liturgici in bronzo dorato e fregio marmoreo classico a ghirlande.',
        cropRect: [0.504, 0.506, 0.492, 0.488],
      },
    ],
    cameraPos: [0, 2.5, -8.5],
    lookAt: [0, 5.2, -22.5],
    dwellAngles: [
      { cameraPos: [0, 2.5, -8.5], lookAt: [0, 5.4, -22.5], label: 'Altare Maggiore e Madonna del Pantheon' },
      { cameraPos: [8.5, 2.6, -2.5], lookAt: [21.5, 4.4, 0], label: 'Esedra Est · Tomba di Vittorio Emanuele II' },
      { cameraPos: [-8.5, 2.6, -2.5], lookAt: [-21.5, 4.4, 0], label: 'Esedra Ovest · Tomba di Umberto I' },
    ],
    approachFromPrev: [
      [0, 2.5, -2.0],
    ],
    dwellSeconds: 18,
  },
  {
    id: 'tomba-raffaello-edicole',
    phase: 'Interno',
    title: 'La Tomba di Raffaello Sanzio e l’Annunciazione di Melozzo',
    subtitle: 'Il tributo del Rinascimento al genio di Urbino nella terza edicola',
    era: '1480 ca. · 1520',
    masters: 'Raffaello Sanzio · Lorenzetto · Pietro Bembo · Melozzo da Forlì',
    dimensions: 'Edicola Nord-Est · Sarcofago antico e statua della Madonna del Sasso',
    source: 'Pantheon Roma · Archivi del Rinascimento Italiano',
    teaser: 'Il sepolcro del divino Raffaello sotto la Madonna del Sasso e gli affreschi delle cappelle.',
    architecture:
      'Gli otto pilastri angolari tra le esedre ospitano altrettante edicole classiche che alternano timpani triangolari e timpani curvilinei su colonnette in porfido rosso e giallo antico, creando un ritmo scultoreo lungo l’intero perimetro.',
    art:
      'Nella terza edicola a sinistra dell’ingresso sorge la Tomba di Raffaello Sanzio: un sarcofago romano in marmo bianco sormontato dalla Madonna del Sasso di Lorenzetto, con l’epitaffio latino dettato da Pietro Bembo. Poco accanto, nella prima cappella, splende l’Annunciazione affrescata da Melozzo da Forlì.',
    history:
      'Raffaello amava profondamente l’armonia del Pantheon, che studiò nei suoi rilievi archeologici di Roma antica. Quando morì a soli trentasette anni nel 1520, l’intera città pianse il pittore che volle riposare per sempre sotto questa cupola perfetta.',
    narrationScript:
      'Ci soffermiamo ora davanti a uno dei luoghi più commoventi della storia dell’arte: la Tomba di Raffaello Sanzio. Il genio del Rinascimento volle essere sepolto proprio qui, nel tempio classico che tanto aveva ammirato. Sotto la dolce statua marmorea della Madonna del Sasso scolpita dal suo allievo Lorenzetto, il sarcofago antico è accompagnato dal celebre distico di Pietro Bembo, accanto alle cappelle decorate dagli affreschi rinascimentali come l’Annunciazione di Melozzo da Forlì.',
    photoUrl: PANTHEON_ATLAS_URLS.altarRaphael,
    photoAlt: 'Tomba di Raffaello Sanzio nel Pantheon con Madonna del Sasso ed epigrafe latina',
    gallery: [
      {
        url: PANTHEON_ATLAS_URLS.altarRaphael,
        title: 'Sepolcro di Raffaello e Madonna del Sasso',
        alt: 'Sarcofago di Raffaello Sanzio e statue marmoree delle edicole',
        caption: 'Il sarcofago romano, la statua di Lorenzetto e la lapide latina di Pietro Bembo.',
        cropRect: [0.504, 0.006, 0.492, 0.488],
      },
      {
        url: PANTHEON_ATLAS_URLS.frescoesDetails,
        title: 'Annunciazione di Melozzo da Forlì',
        alt: 'Affresco rinascimentale dell’Annunciazione nella cappella del Pantheon',
        caption: 'L’affresco quattrocentesco di Melozzo da Forlì in cornice marmorea scolpita.',
        cropRect: [0.088, 0.006, 0.324, 0.488],
      },
    ],
    cameraPos: [10.4, 2.6, 4.4],
    lookAt: [19.8, 4.25, 8.2],
    dwellAngles: [
      { cameraPos: [10.4, 2.6, 4.4], lookAt: [19.8, 4.25, 8.2], label: 'Tomba di Raffaello Sanzio' },
      { cameraPos: [8.8, 2.6, 10.5], lookAt: [15.5, 4.6, 15.5], label: 'Cappella di Melozzo da Forlì' },
    ],
    approachFromPrev: [
      [8.0, 2.5, -2.5],
    ],
    dwellSeconds: 18,
  },
  {
    id: 'vista-aerea-archi-scarico',
    phase: 'Esterno',
    title: 'Tamburo in Laterizio, Archi di Scarico e Gradoni della Cupola',
    subtitle: 'Il segreto strutturale di due millenni: opus latericium e sette anelli a gradoni',
    era: '118–128 d.C. · Copertura in piombo VIII sec.',
    masters: 'Ingegneri di Adriano · Costante II / Gregorio III',
    dimensions: 'Diametro esterno 55,3 m · Pareti spesse 6 m · 7 gradoni concentrici',
    source: 'Pantheon — Ingegneria Strutturale Romana',
    teaser: 'Sorvolo sul tamburo in mattoni con archi di scarico, i sette gradoni e la calotta in piombo.',
    architecture:
      'All’esterno il tamburo cilindrico, spesso sei metri, svela l’ingegnoso scheletro di archi di scarico in mattoni (opus latericium) che convogliano il peso immenso della cupola sugli otto grandi pilastri interni. Sopra il terzo cornicione sette gradoni concentrici contengono le spinte laterali.',
    art:
      'Dal cielo appare nitida la stratificazione di volumi puri: il rettangolo del pronao coperto in coppi romani, il secondo frontone più alto dell’avancorpo e la calotta rivestita di lastre di piombo argentato coronata dall’anello aperto dell’oculo.',
    history:
      'In origine la cupola brillava di tegole in bronzo dorato, asportate nel 663 dall’imperatore Costante II e sostituite nel 735 da papa Gregorio III con le lastre di piombo che ancora oggi proteggono il monumento.',
    narrationScript:
      'Concludiamo la nostra visita con uno spettacolare sorvolo sopra il Pantheon e Piazza della Rotonda. Dall’alto si comprende il segreto della sua eterna stabilità: il possente tamburo in mattoni romani ritmato dagli archi di scarico, i sette gradoni concentrici che contengono la spinta della volta e la calotta rivestita di lastre di piombo che converge attorno all’anello aperto dell’oculo. Un capolavoro immortale che da quasi duemila anni dialoga con il cielo di Roma.',
    photoUrl: PANTHEON_ATLAS_URLS.pronaosMasonry,
    photoAlt: 'Muratura esterna in opus latericium con archi di scarico del tamburo del Pantheon',
    gallery: [
      {
        url: PANTHEON_ATLAS_URLS.pronaosMasonry,
        title: 'Opus Latericium e Archi di Scarico',
        alt: 'Archi di scarico in mattoni romani e cornicione in travertino del Pantheon',
        caption: 'Gli archi di scarico in laterizio distribuiscono il peso della volta sugli otto pilastri.',
        cropRect: [0.504, 0.006, 0.492, 0.488],
      },
      {
        url: PANTHEON_ATLAS_URLS.bronzeDoorsOculus,
        title: 'Calotta Esterna in Lastre di Piombo',
        alt: 'Lastre di piombo della cupola e cornice bronzea dell’oculo',
        caption: 'Le lastre di piombo a giunti rialzati che proteggono la cupola dal 735 d.C.',
        cropRect: [0.504, 0.006, 0.492, 0.488],
      },
    ],
    cameraPos: [44, 48, 52],
    lookAt: [0, 22, 6],
    dwellAngles: [
      { cameraPos: [44, 48, 52], lookAt: [0, 22, 6], label: 'Volumi Puri: Pronao, Avancorpo e Cupola' },
      { cameraPos: [50, 46, -12], lookAt: [0, 22, 0], label: 'Tamburo in Laterizio e Archi di Scarico' },
      { cameraPos: [-46, 52, -36], lookAt: [0, 24, 0], label: 'Sette Gradoni e Calotta in Piombo' },
      { cameraPos: [28, 62, 22], lookAt: [0, 38, 0], label: 'Oculo Zenitale e Sette Gradoni' },
    ],
    approachFromPrev: [
      [0, 3.2, 22],
      [0, 3.6, 36],
      [0, 5.0, 52],
      [26, 26, 64],
    ],
    dwellSeconds: 20,
  },
];

export function detectPantheonViewedLandmark(
  camX: number,
  camY: number,
  camZ: number,
  dirX: number,
  dirY: number,
  dirZ: number
): string {
  if (camY > 36) return 'vista-aerea-archi-scarico';

  const r = Math.hypot(camX, camZ);
  if (r <= 23.0 && camZ < 22.0) {
    if (dirY > 0.48) return 'cupola-cassettoni-oculo';
    if (dirZ < -0.55 && camZ < 2.0) return 'altare-maggiore-tombe-reali';
    if (dirX > 0.45 && camX > 2.0) return 'tomba-raffaello-edicole';
    return 'rotonda-opus-sectile';
  }

  if (camZ >= 22 && camZ <= 42 && Math.abs(camX) <= 18) {
    return 'porte-bronzee-fornice';
  }
  if (camZ > 42 && camZ <= 62) {
    return 'pronaos-colonne-agrippa';
  }
  return 'piazza-rotonda-fontana';
}

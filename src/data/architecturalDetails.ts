import type { CameraFocusTarget } from '../scene/types';

export interface ArchitecturalDetail {
  id: string;
  title: string;
  era: string;
  master: string;
  dimension: string;
  imageUrl: string;
  imageAlt: string;
  cropRect?: [number, number, number, number];
  summary: string;
  craftNote: string;
  cameraFocus: CameraFocusTarget;
}

export const ARCHITECTURAL_DETAILS: ArchitecturalDetail[] = [
  {
    id: 'south-rose',
    title: 'Rosone Sud (Rose du Midi, 1260): Cristo in Maestà e 84 Medaglioni',
    era: '1260 · Dono di San Luigi IX',
    master: 'Pierre de Montreuil · Maestri vetrai parigini',
    dimension: 'Diametro 12,9 m · 4 corone concentriche · 84 medaglioni',
    imageUrl: '/src/assets/images/ortho_south_rose_1796424662646.jpg',
    imageAlt:
      'Rilievo ortografico del Rosone Sud di Notre-Dame de Paris con Cristo in Maestà tra i candelabri d’oro e 84 medaglioni di Apostoli, Martiri, Vergini Sagge e Angeli',
    summary:
      'Al centro dell’oculo troneggia Cristo in Maestà benedicente tra i candelabri d’oro dell’Apocalisse («+ CHRISTUS VINCIT · CHRISTUS REGNAT · IMPERAT +»), circondato da quattro anelli concentrici di 84 medaglioni con i Dodici Apostoli (S. PETRUS, S. PAULUS, S. ANDREAS, S. JACOBUS, S. IOANNES, S. THOMAS…), i Martiri (S. STEPHANUS, S. LAURENTIUS, S. VINCENTIUS, S. DIONYSIUS…), le Vergini Sagge (S. GENOVEFA, S. AGNES, S. CAECILIA, S. CATHARINA…) e i Cori Angelici.',
    craftNote:
      'Dominato dai timbri solari rosso rubino, carminio, ambra dorata e blu zaffiro, il Rosone Sud fu consolidato nel 1861 da Viollet-le-Duc e Alfred Gérente ruotandone la carpenteria lapidea di 15° per garantirne la stabilità statica.',
    cameraFocus: {
      mode: 'explore',
      pos: [4.5, 23.8, -3],
      yaw: -Math.PI / 2,
      pitch: 0.04,
      toastLabel: 'Dettaglio 3D — Rosone Sud (1260): Cristo in Maestà e 84 Medaglioni',
    },
  },
  {
    id: 'south-claire-voie',
    title: 'Claire-voie Sud (1260 / 1861): I 4 Profeti con gli Evangelisti sulle Spalle',
    era: '1260 · Restauro Alfred Gérente 1861',
    master: 'Pierre de Montreuil · Alfred Gérente',
    dimension: 'Galleria vetrata sotto il Rosone Sud · Altezza 4,1 m',
    imageUrl: '/src/assets/images/ortho_south_claire_voie_1796424696525.jpg',
    imageAlt:
      'Rilievo ortografico della Claire-voie Sud di Notre-Dame de Paris con i quattro Profeti Maggiori che portano sulle spalle i quattro Evangelisti affiancati dagli Apostoli',
    summary:
      'Direttamente sotto il Rosone Sud corre la celebre galleria traforata (claire-voie) ispirata al modello di Chartres: nelle quattro lancette centrali i quattro Profeti Maggiori barbuti portano letteralmente sulle proprie spalle i quattro Evangelisti aureolati (ISAIA · S. MATTHAEUS, HIEREMIAS · S. MARCUS, EZECHIEL · S. LUCAS, DANIEL · S. IOANNES), a simboleggiare il Nuovo Testamento fondato sulle profezie dell’Antico.',
    craftNote:
      'Ai lati dei quattro Profeti sfilano gli Apostoli (S. PETRUS, S. PAULUS, S. ANDREAS, S. JACOBUS) sotto edicole gotiche dorate sormontate da oculi quadrilobati, con cartigli epigrafici latini su due righe ai piedi di ciascuna figura.',
    cameraFocus: {
      mode: 'explore',
      pos: [10.5, 14.2, -3],
      yaw: -Math.PI / 2,
      pitch: 0.0,
      toastLabel: 'Dettaglio 3D — Claire-voie Sud: I Profeti che portano gli Evangelisti',
    },
  },
  {
    id: 'north-rose',
    title: 'Rosone Nord (1250): Vergine in Maestà, Profeti, Re e Sommi Sacerdoti',
    era: 'c. 1250 · Gotico Rayonnant',
    master: 'Jean de Chelles · Maestri vetrai dell’Île-de-France',
    dimension: 'Diametro 12,9 m · 16 raggi interni e 32 esterni · 80 medaglioni',
    imageUrl: '/src/assets/images/ortho_north_rose_1796424658354.jpg',
    imageAlt:
      'Rilievo ortografico del Rosone Nord di Notre-Dame de Paris in blu cobalto di Chartres con la Vergine col Bambino e 80 medaglioni dell’Antico Testamento',
    summary:
      'Capolavoro di Jean de Chelles rimasto quasi integralmente con i vetri originali del Duecento, si articola su 16 raggi interni che si biforcano in 32 raggi esterni: attorno alla Vergine col Bambino in Maestà («+ AVE MARIA · GRATIA PLENA · DOMINUS TECUM +») ruotano 16 Profeti (ISAIA, HIEREMIAS, EZECHIEL, DANIEL, MOYSES, ELIAS…), 32 Re di Giuda (REX DAVID, SALOMON, ROBOAM, ABIA, ASA, JOSAPHAT…) e 32 Sommi Sacerdoti e Patriarchi.',
    craftNote:
      'La tavolozza cromatica notturna e contemplativa — dominata dal blu cobalto di Chartres, dal viola ametista e dal rosso rubino — rappresenta l’attesa messianica dell’Antico Testamento che culmina nell’Incarnazione.',
    cameraFocus: {
      mode: 'explore',
      pos: [-4.5, 23.8, -3],
      yaw: Math.PI / 2,
      pitch: 0.04,
      toastLabel: 'Dettaglio 3D — Rosone Nord (1250): Vergine in Maestà e 80 Medaglioni',
    },
  },
  {
    id: 'north-claire-voie',
    title: 'Claire-voie Nord (1250): Re di Giuda e Stemmi di Francia e Castiglia',
    era: 'c. 1250 · Regno di San Luigi IX',
    master: 'Jean de Chelles · Botteghe reali di Parigi',
    dimension: 'Galleria vetrata sotto il Rosone Nord · Altezza 4,1 m',
    imageUrl: '/src/assets/images/ortho_north_claire_voie_1796424694254.jpg',
    imageAlt:
      'Rilievo ortografico della Claire-voie Nord con i Re di Giuda incoronati e gli scudi araldici dei gigli d’oro di Francia e dei castelli d’oro di Bianca di Castiglia',
    summary:
      'Nella galleria vetrata sotto il Rosone Nord sfilano in piedi sotto archi trilobati dorati i Re biblici di Giuda (REX DAVID, SALOMON, ROBOAM, ABIA, ASA, JOSAPHAT) affiancati da San Luigi IX (LUDOVICUS REX) e dalla regina madre Bianca di Castiglia (BLANCA REGINA).',
    craftNote:
      'Nel registro inferiore di ogni lancetta campeggia il celebre fregio araldico reale che alterna lo scudo di Francia (azzurro a tre gigli d’oro) allo scudo di Castiglia (rosso rubino a tre castelli d’oro a tre torri), incorniciato dai cartigli latini in capitali gotiche.',
    cameraFocus: {
      mode: 'explore',
      pos: [-10.5, 14.2, -3],
      yaw: Math.PI / 2,
      pitch: 0.0,
      toastLabel: 'Dettaglio 3D — Claire-voie Nord: Re di Giuda e Stemmi di Francia e Castiglia',
    },
  },
  {
    id: 'west-rose',
    title: 'Rosone Occidentale (c. 1225): Vergine, Profeti, Virtù, Vizi e Zodiaco',
    era: 'c. 1220–1225',
    master: 'Maestri vetrai di Parigi · Restauro Viollet-le-Duc',
    dimension: 'Diametro 9,6 m · 12 raggi interni e 24 lobi esterni',
    imageUrl: '/src/assets/images/ortho_west_rose_1796424658137.jpg',
    imageAlt:
      'Rilievo ortografico del Rosone Occidentale di Notre-Dame de Paris con la Vergine col Bambino, i 12 Profeti Minori, le 12 Virtù e i 12 Segni dello Zodiaco',
    summary:
      'Il più antico dei tre rosoni (Ø 9,6 m), incastonato dietro il Grand Orgue, presenta al centro la Vergine Maria coronata col Bambino («+ SANCTA MARIA · MATER DEI · VIRGO PERPETUA +»), circondata nel primo anello dai 12 Profeti Minori (OSEE, JOEL, AMOS, ABDIAS, JONAS, MICHEAS, NAHUM, HABACUC, SOPHONIAS, AGGEUS, ZACHARIAS, MALACHIAS).',
    craftNote:
      'La corona esterna a 24 comparti racchiude le 12 Virtù vittoriose sui Vizi (FIDES, SPES, CARITAS, PRUDENTIA, IUSTITIA, FORTITUDO…) e i 12 Segni dello Zodiaco (Ariete, Toro, Leone, Bilancia, Pesci: AQUARIUS, PISCES, ARIES, TAURUS, GEMINI, CANCER, LEO, VIRGO, LIBRA, SCORPIUS, SAGITTARIUS, CAPRICORNUS) abbinati ai Lavori dei Mesi.',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 25.5, 48.0],
      yaw: Math.PI,
      pitch: 0.05,
      toastLabel: 'Dettaglio 3D — Rosone Ovest (9,6 m): Vergine, Virtù e Zodiaco',
    },
  },
  {
    id: 'choir-figurative-lancets',
    title: 'Vetrate Figurative del Coro e dell’Abside: S. Dionigi, Vergine e S. Luigi IX',
    era: '1855–1868 · Programma iconografico neogotico',
    master: 'Eugène Viollet-le-Duc · Louis Steinheil · Alfred Gérente',
    dimension: 'Trifore del Cleristorio e dell’Abside · Altezza 11,4 m',
    imageUrl: '/src/assets/images/ortho_choir_lancets_1796424662678.jpg',
    imageAlt:
      'Rilievo ortografico delle vetrate figurative del Coro di Notre-Dame con Cristo in Gloria tra sei angeli nell’oculo superiore e le figure di San Dionigi, della Vergine Maria e di San Luigi IX',
    summary:
      'Nelle campate del Coro, del Transetto e dell’Abside risplendono le vetrate istoriate disegnate da Louis Steinheil sotto la direzione di Viollet-le-Duc: sotto l’oculo a sei lobi con Cristo in Gloria circondato da sei angeli si innalzano San Dionigi primo vescovo di Parigi in pianeta dorata con mitra e pastorale, la Vergine Maria Regina del Cielo col Bambino e Re San Luigi IX con il manto azzurro gigliato e la Corona di Spine.',
    craftNote:
      'Ai piedi delle tre figure monumentali, inquadrate da altissimi baldacchini architettonici dorati su fondo damascato rosso e blu, spiccano i cartigli latini: «S. DYONISIUS EPS·PARISIEN», «MARIA·VIRGO REGINA COELI» e «S. LUDOVICUS REX FRANCORUM».',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 24.5, -25.0],
      yaw: -Math.PI / 2,
      pitch: 0.02,
      toastLabel: 'Dettaglio 3D — Vetrate Figurative del Coro: S. Dionigi, Maria e S. Luigi IX',
    },
  },
  {
    id: 'nave-le-chevallier',
    title: 'Vetrate Non-Figurative della Navata (Jacques Le Chevallier, 1965)',
    era: '1965–1966',
    master: 'Jacques Le Chevallier · Maestri vetrai del XX secolo',
    dimension: 'Bifore del Cleristorio della Navata · Altezza 11,4 m',
    imageUrl: '/src/assets/images/ortho_nave_le_chevallier_1796424697663.jpg',
    imageAlt:
      'Rilievo ortografico della vetrata astratta del 1965 di Jacques Le Chevallier nella Navata di Notre-Dame con bifora a losanghe blu, rosse e oro, rosone a sei lobi e targa JACQUES LE CHEVALLIER MCMLXV',
    summary:
      'Nelle otto campate della Navata centrale brillano le celebri vetrate non-figurative create nel 1965 da Jacques Le Chevallier per sostituire le grisailles bianche settecentesche: due alte lancette gemelle sormontate da una rosa a sei lobi filtrano la luce attraverso una fitta rete di piombi diagonali e losanghe concentriche.',
    craftNote:
      'Realizzate con vero vetro soffiato a mano nei dodici timbri cromatici del Duecento (blu di Chartres, turchese, rosso rubino, oro e smeraldo), presentano lungo l’asse di ogni lancetta un nucleo luminoso giallo-oro e rubino e recano alla base l’iscrizione «JACQUES LE CHEVALLIER · MCMLXV».',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 24.5, 25.0],
      yaw: -Math.PI / 2,
      pitch: 0.02,
      toastLabel: 'Dettaglio 3D — Vetrate della Navata di Jacques Le Chevallier (1965)',
    },
  },
  {
    id: 'closeup-rose-medallions',
    title: 'Macro Medaglioni del Duecento: Cristo, Vergine, Profeti, Re e Grisaille',
    era: '1225–1260 · Vetri originali del XIII secolo',
    master: 'Maestri vetrai di Parigi · Jean de Chelles · Pierre de Montreuil',
    dimension: 'Piombi saldati a mano · Grisaille a pennello ed epigrafia latina',
    imageUrl: '/src/assets/images/closeup_rose_medallions_1796425756606.jpg',
    imageAlt:
      'Macro fotografia ravvicinata dei medaglioni originali del XIII secolo dei rosoni di Notre-Dame con Cristo in Maestà, la Vergine col Bambino, Isaia, San Pietro, Re Davide, il Leone zodiacale e la Virtù FIDES',
    summary:
      'Osservando da vicino i medaglioni dei tre rosoni si distinguono i tratti dipinti a grisaille bruna e giallo d’argento sui volti espressivi, le pieghe dei panneggi, i cartigli in capitali gotiche lombarde («+ CHRISTUS VINCIT · CHRISTUS REGNAT +», «AVE MARIA GRATIA PLENA», «ISAIA PROPHETA», «S. PETRUS», «REX DAVID», «LEO», «FIDES») e le saldature artigianali a stagno dei piombi.',
    craftNote:
      'Nel modello 3D ogni rosone e ogni bifora o trifora è ora completato dal vero traforo lapideo tridimensionale (meneaux, colonnette radiali a 12/24 e 16/32 raggi fuori dall’oculo centrale, anelli modanati e archetti trilobati) e dalla mappa normale dei piombi e delle bolle del vetro soffiato.',
    cameraFocus: {
      mode: 'explore',
      pos: [17.8, 24.5, -3.0],
      yaw: -Math.PI / 2,
      pitch: 0.02,
      toastLabel: 'Dettaglio 3D Ravvicinato — Medaglioni e Trafori Rayonnant del Rosone Sud',
    },
  },
  {
    id: 'statue-vierge-de-paris-beau-dieu',
    title: 'La Vierge de Paris (XIV sec.), Angeli Ceroferari e S. Giovanna d’Arco',
    era: 'Inizio XIV sec. (Vierge du Pilier) · XIII sec. (Anges Céroféraires)',
    master: 'Maestri scultori parigini del Trecento',
    dimension: 'Vierge du Pilier h 1,80 m (pilastro sud-est della crociera)',
    imageUrl: '/src/assets/images/atlas_vierge_de_paris_jeanne_1796451137535.jpg',
    cropRect: [0.020, 0.020, 0.300, 0.960],
    imageAlt:
      'Atlante scultoreo ortografico ad alta definizione de La Vierge de Paris (Vierge du Pilier) con il Bambino e il giglio, dell’Angelo Ceroferario alato e di Santa Giovanna d’Arco in preghiera',
    summary:
      'Contro il pilastro sud-est della crociera del transetto sorge «La Vierge de Paris» (o Vierge du Pilier), capolavoro del Trecento celebre per il dolce sorriso materno, l’elegante hanchement ad S del panneggio gotico a profonde pieghe a V, la corona gigliata sul velo, il Bambino Gesù che regge il globo d’oro e lo stelo di giglio.',
    craftNote:
      'Nel modello 3D la statua, gli Angeli Ceroferari con ali piumate e candelabro e la statua devozionale di Santa Giovanna d’Arco in armatura gotica sono riprodotti con geometria 3D scolpita ad alto rilievo (displacementMap + normalMap Sobel) che restituisce ogni espressione del volto e ogni piega del panneggio.',
    cameraFocus: {
      mode: 'explore',
      pos: [4.2, 2.8, -7.2],
      yaw: -0.42,
      pitch: 0.06,
      toastLabel: 'Dettaglio 3D Ravvicinato — La Vierge de Paris (Vierge du Pilier, XIV sec.)',
    },
  },
  {
    id: 'trumeau-statues-atlas',
    title: 'Sculture dei Trumeaux: Le Beau Dieu, Vierge du Trumeau, S. Marcello e S. Dionigi',
    era: '1210–1250 · Restauro Geoffroy-Dechaume 1855',
    master: 'Maestri scultori di Parigi · Adolphe-Victor Geoffroy-Dechaume',
    dimension: 'Trumeaux dei tre portali occidentali e del Portale del Chiostro (h 2,6–2,9 m)',
    imageUrl: '/src/assets/images/atlas_trumeau_statues_1796451127888.jpg',
    cropRect: [0.010, 0.020, 0.230, 0.960],
    imageAlt:
      'Rilievi scultorei ortografici di Le Beau Dieu benedicente col Libro della Vita, della Vierge du Trumeau che schiaccia il serpente, di San Marcello che trafigge il drago col pastorale e di San Dionigi Cefaloforo che regge la propria testa mitrata',
    summary:
      'Sul trumeau del Portale Centrale svetta «Le Beau Dieu» (Cristo Maestro), dal volto sereno e barbuto, con la mano destra sollevata in benedizione e il Libro della Vita nella sinistra; sul trumeau del Portale della Vergine la Madonna coronata sorride tenendo il Bambino e schiacciando sotto i piedi il serpente dell’Eden.',
    craftNote:
      'Sul trumeau del Portale di Sant’Anna il vescovo San Marcello in mitra e pianeta pieghettata conficca con entrambe le mani il lungo pastorale nelle fauci del drago alato ai suoi piedi, mentre nello stipite del Portale della Vergine San Dionigi Cefaloforo regge contro il petto la propria testa decapitata ancora coronata dalla mitra vescovile.',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 2.85, 67.2],
      yaw: 0,
      pitch: 0.05,
      toastLabel: 'Dettaglio 3D Ravvicinato — Le Beau Dieu sul Trumeau Centrale',
    },
  },
  {
    id: 'buttress-jamb-statues',
    title: 'Statue dei Contrafforti e degli Stipiti: Ecclesia, Synagoga, S. Genoveffa e S. Pietro',
    era: '1220–1240 · Restauro Viollet-le-Duc e Geoffroy-Dechaume',
    master: 'Botteghe reali dell’Île-de-France · Geoffroy-Dechaume',
    dimension: '4 Grandi Nicchie dei Contrafforti e 28 Statue-Colonna degli Stipiti',
    imageUrl: '/src/assets/images/atlas_buttress_jamb_statues_1796451132171.jpg',
    cropRect: [0.020, 0.020, 0.230, 0.960],
    imageAlt:
      'Atlante scultoreo ortografico di Ecclesia coronata con calice e asta crucifera, Synagoga col volto bendato e l’asta spezzata, Santa Genoveffa con le trecce e il cero acceso e San Pietro Apostolo con le chiavi del Regno',
    summary:
      'Nelle quattro grandi nicchie a baldacchino dei contrafforti della facciata ovest si fronteggiano le celebri allegorie scolpite di «Ecclesia» (coronata, con il calice eucaristico nella mano destra e l’asta crucifera nella sinistra) e di «Synagoga» (con il capo chino, la benda sugli occhi che scivola, la lancia spezzata e le Tavole della Legge rovesciate).',
    craftNote:
      'Negli stipiti strombati dei tre portali sfilano Santa Genoveffa patrona di Parigi con le lunghe trecce e il cero acceso tra le mani, San Pietro con le grandi chiavi incrociate del Regno dei Cieli e tutti i Dodici Apostoli avvolti in profondi panneggi tubolari gotici.',
    cameraFocus: {
      mode: 'explore',
      pos: [-7.25, 3.1, 68.8],
      yaw: 0,
      pitch: 0.04,
      toastLabel: 'Dettaglio 3D Ravvicinato — Ecclesia e Synagoga nei Contrafforti della Facciata',
    },
  },
  {
    id: 'west-portals',
    title: 'Timpano del Giudizio Universale e Portali della Vergine e di Sant’Anna',
    era: '1165 (Sant’Anna) · 1210–1240 (Vergine e Giudizio)',
    master: 'Maestri scultori di Parigi · Fabbro Biscornette',
    dimension: 'Timpani scolpiti a 3 registri · 6 voussures · Ferramenta di Biscornette',
    imageUrl: '/src/assets/images/ortho_tympanum_last_judgment_1796425758231.jpg',
    imageAlt:
      'Rilievo ortografico del Timpano del Giudizio Universale di Notre-Dame de Paris con la risurrezione dei morti, la psicostasia di San Michele, Cristo Giudice tra le lance e i chiodi della Passione e le sei voussures angeliche',
    summary:
      'Il timpano centrale scolpito in pietra calcarea luteziana si articola su tre registri: nell’architrave inferiore i morti risorgono dai sarcofagi; nel registro mediano l’arcangelo Michele pesa le anime sulla bilancia mentre i demoni tentano di truccare il piatto; in alto troneggia Cristo Giudice mostrando le piaghe tra due angeli con la lancia e la croce e la Vergine e San Giovanni inginocchiati.',
    craftNote:
      'Nel Portale della Vergine (a sinistra) il timpano celebra l’Arca dell’Alleanza, la Dormitio e l’Incoronazione di Maria; nel Portale di Sant’Anna (a destra) il timpano del 1165 mostra la Vergine in Maestà in trono tra il vescovo Maurice de Sully e re Luigi VII, sopra i battenti in quercia ornati dai capolavori in ferro battuto del fabbro Biscornette.',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 6.2, 69.5],
      yaw: 0,
      pitch: 0.08,
      toastLabel: 'Dettaglio 3D — Timpano del Giudizio Universale e Portali Laterali',
    },
  },
  {
    id: 'kings-gallery-cloture',
    title: 'Galleria dei 28 Re di Giuda (Davide, Salomone, Ezechia, Giosafat) e Clôture',
    era: '1220–1230 (Re di Giuda) · 1300–1351 (Clôture du Chœur)',
    master: 'Maestri del XIII sec. · Geoffroy-Dechaume · Pierre de Chelles · Jean Ravy',
    dimension: '28 Re monumentali (h 3,5 m) a quota 15 m · Altorilievi policromi nel Coro',
    imageUrl: '/src/assets/images/atlas_kings_of_judah_1796451139799.jpg',
    cropRect: [0.020, 0.020, 0.230, 0.960],
    imageAlt:
      'Atlante scultoreo ortografico dei Re di Giuda della Galerie des Rois: Re Davide con arpa e scettro, Re Salomone con cartiglio profetico, Re Ezechia con scettro e globo crucigero e Re Giosafat con fermaglio del mantello',
    summary:
      'Sulla facciata occidentale, a 15 metri d’altezza, sfilano sotto 28 edicole trilobate i 28 Re di Giuda (tra cui Davide con l’arpa e lo scettro, Salomone con il rotolo della Sapienza, Ezechia con il globo crucigero e Giosafat che trattiene il cordone del manto), ciascuno caratterizzato da volti barbuti individuali, corone gigliate traforate e panneggi a pieghe profonde.',
    craftNote:
      'All’interno della cattedrale, lungo il perimetro nord e sud del Coro verso il deambulatorio, corre la straordinaria «Clôture du Chœur» scolpita tra il 1300 e il 1351 da Pierre de Chelles, Jean Ravy e Jean Le Bouteiller con altorilievi policromi e dorati della Vita di Cristo.',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 16.2, 69.2],
      yaw: 0,
      pitch: 0.02,
      toastLabel: 'Dettaglio 3D Ravvicinato — I 28 Re di Giuda della Galerie des Rois',
    },
  },
  {
    id: 'pieta-coustou-louis-vow',
    title: 'Il Voto di Luigi XIII: Pietà di Nicolas Coustou e Statue di Luigi XIII e Luigi XIV',
    era: '1715–1723 (Marmi di Carrara e Angeli in bronzo) · 1993 (Croce Gloriosa)',
    master: 'Nicolas e Guillaume Coustou · Antoine Coysevox · Marc Couturier',
    dimension: 'Pietà in marmo di Carrara (1723) · Re inginocchiati · Croce Gloriosa h 8,6 m',
    imageUrl: '/src/assets/images/atlas_pieta_coustou_kings_1796451142529.jpg',
    cropRect: [0.010, 0.040, 0.350, 0.940],
    imageAlt:
      'Atlante scultoreo ortografico in marmo bianco di Carrara della Pietà di Nicolas Coustou (1723), di Re Luigi XIII inginocchiato di Guillaume Coustou che porge la corona reale e di Re Luigi XIV inginocchiato di Antoine Coysevox',
    summary:
      'Nel fondo dell’abside risplende il monumento del Voto di Luigi XIII: la Pietà scolpita in marmo bianco di Carrara da Nicolas Coustou (1723) raffigura la Vergine col volto rigato di lacrime rivolto al cielo e le braccia aperte mentre accoglie sulle ginocchia il corpo anatomico esanime di Cristo tra un vortice di pieghe barocche.',
    craftNote:
      'Ai due lati del santuario sono inginocchiati su cuscini regali in marmo di Carrara Re Luigi XIII (scolpito da Guillaume Coustou con manto d’ermellino gigliato nell’atto di porgere la propria corona reale) e Re Luigi XIV (scolpito da Antoine Coysevox con grande parrucca a riccioli, cravatta di pizzo e mano sul cuore), sotto la Croce Gloriosa d’oro di Marc Couturier.',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 3.0, -37.2],
      yaw: 0,
      pitch: 0.08,
      toastLabel: 'Dettaglio 3D Ravvicinato — Pietà di Nicolas Coustou e Re Luigi XIII e XIV',
    },
  },
  {
    id: 'altare-bardet-2024',
    title: 'Altare Maggiore in Bronzo (2024), Ambone e Cattedra — Guillaume Bardet',
    era: '2024 (Riapertura e Consacrazione)',
    master: 'Guillaume Bardet · Fonderie Barthélémy Art',
    dimension: 'Altare ellittico in bronzo fuso · Ambone · Cattedra arcivescovile · 6 Candelabri',
    imageUrl: '/src/assets/images/atlas_altar_bardet_liturgical_1796461874402.jpg',
    cropRect: [0.015, 0.250, 0.470, 0.620],
    imageAlt:
      'Atlante ortografico del polo liturgico 2024 di Guillaume Bardet: altare maggiore in bronzo patinato con croce dorata e tovaglia ricamata, ambone con evangelario aperto, cattedra con stemma e candelabri scanalati',
    summary:
      'Al centro del presbiterio sorge il nuovo polo liturgico fuso in bronzo patinato bruno da Guillaume Bardet: l’altare maggiore dalla nobile sagoma svasata a calice, rivestito da una tovaglia di lino ricamato e ornato da una croce latina in oro spazzolato, affiancato dall’ambone scultoreo con l’Evangelario aperto e dalla cattedra arcivescovile con stemma diocesano dorato.',
    craftNote:
      'Nel modello 3D il bronzo martellato dell’altare, i sei candelabri scanalati con bobèche tornita, il crocifisso d’altare in altorilievo e lo stemma sulla cattedra sono ricavati direttamente dalla tavola ortografica ad alta risoluzione con normal map Sobel.',
    cameraFocus: {
      mode: 'explore',
      pos: [-2.6, 2.5, -12.6],
      yaw: -0.52,
      pitch: -0.06,
      toastLabel: 'Dettaglio 3D Ravvicinato — Altare Maggiore in Bronzo di Bardet (2024)',
    },
  },
  {
    id: 'altare-barocco-croce-gloriosa',
    title: 'Maître-Autel Barocco (1723), Croce Gloriosa d’Oro e Candelabri del Santuario',
    era: '1723 (Altare Barocco) · 1993 (Croce Gloriosa)',
    master: 'Robert de Cotte · François Vassé · Marc Couturier',
    dimension: 'Altare in marmo di Carrara e Linguadoca · Croce Gloriosa h 7,2 m · 6 Candelabri',
    imageUrl: '/src/assets/images/atlas_baroque_altar_glory_cross_1796461878262.jpg',
    cropRect: [0.032, 0.354, 0.418, 0.606],
    imageAlt:
      'Atlante ortografico dell’altare barocco del Voto di Luigi XIII in marmo di Carrara e breccia rossa di Linguadoca con cartiglio rocaille in bronzo dorato, della Croce Gloriosa radiante di Marc Couturier e dei grandi candelabri barocchi',
    summary:
      'Sotto la Pietà di Coustou troneggia il fastoso basamento barocco in marmo bianco di Carrara con lesene scanalate, specchiature in marmo rosso venato di Linguadoca, cartiglio centrale rocaille in bronzo dorato con ghirlande d’alloro e volute d’acanto. Sopra si libra la Croce Gloriosa dorata di Marc Couturier con Cristo scolpito, cartiglio INRI, terminali fogliati e raggiera solare.',
    craftNote:
      'Ricostruito con geometria 3D ibrida ad alto rilievo (displacementMap + normalMap Sobel) sul fronte barocco, sul cartiglio dorato, sui sei grandi candelabri da terra e sulla Croce Gloriosa visibile lungo l’intero asse della navata.',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 3.6, -34.8],
      yaw: 0,
      pitch: 0.14,
      toastLabel: 'Dettaglio 3D Ravvicinato — Altare Barocco (1723) e Croce Gloriosa',
    },
  },
  {
    id: 'stalli-coro-grilles-barocche',
    title: 'Stalli del Coro in Quercia Intagliata (1710) e Cancellate in Ferro Battuto Dorato',
    era: '1710–1714 (Boiseries) · XVIII sec. (Grilles du Chœur)',
    master: 'Jean Dugoulon · Louis Marteau · Jean-Baptiste Taupin',
    dimension: '22 m di boiseries su entrambi i lati · Cancellate absidali con gigli dorati',
    imageUrl: '/src/assets/images/atlas_choir_stalls_sanctuary_grilles_1796461878514.jpg',
    cropRect: [0.004, 0.004, 0.992, 0.484],
    imageAlt:
      'Atlante ortografico delle boiseries settecentesche in quercia intagliata degli Stalli del Coro con paraste corinzie e medaglioni ovali, e delle cancellate in ferro battuto nero e oro del santuario',
    summary:
      'Lungo i fianchi nord e sud del presbiterio si estendono per 22 metri gli stalli barocchi in quercia scura intagliata (Stalles du Chœur) scanditi da paraste corinzie scanalate, medaglioni ovali in altorilievo, festoni dorati e banchi inginocchiatoi; dietro la Pietà l’emiciclo absidale è chiuso dalle traforate Grilles du Chœur in ferro forgiato nero con rosoni e lance gigliate in bronzo dorato.',
    craftNote:
      'Entrambi gli apparati sono mappati con rilievo fotografico normale Sobel e ritaglio alpha ad alta precisione sulle volute in ferro battuto, preservando la totale trasparenza verso il deambulatorio e le vetrate absidali.',
    cameraFocus: {
      mode: 'explore',
      pos: [-1.8, 2.8, -24.5],
      yaw: -0.95,
      pitch: -0.02,
      toastLabel: 'Dettaglio 3D Ravvicinato — Stalli del Coro (1710) e Cancellate Absidali',
    },
  },
  {
    id: 'spire-apostles',
    title: 'Statue in Rame della Guglia (S. Tommaso / Viollet-le-Duc, Apostoli, Tetramorfo) e Le Stryge',
    era: '1859–1860 · Restauro 2023–2024',
    master: 'Adolphe-Victor Geoffroy-Dechaume · Eugène Viollet-le-Duc',
    dimension: '12 Apostoli e 4 Simboli degli Evangelisti in rame sbalzato (h 3 m) · 56 Chimere',
    imageUrl: '/src/assets/images/atlas_spire_copper_statues_1796451145296.jpg',
    cropRect: [0.010, 0.020, 0.240, 0.960],
    imageAlt:
      'Atlante scultoreo ortografico di San Tommaso con le fattezze di Viollet-le-Duc e il regolo EVLD in rame patinato verde, degli Apostoli della guglia, della chimera Le Stryge che poggia il mento tra le mani e del Leone alato di San Marco',
    summary:
      'Sui quattro costoloni diagonali alla base della guglia alta 96 metri vegliano i Dodici Apostoli e i quattro simboli alati del Tetramorfo in rame sbalzato a patina verde verdigris modellati da Geoffroy-Dechaume: undici Apostoli guardano Parigi, mentre San Tommaso — scolpito con il volto stesso di Eugène Viollet-le-Duc e il regolo d’architetto inciso «EVLD» — si volta verso l’alto portando la mano alla fronte per contemplare la guglia.',
    craftNote:
      'Sulla balaustra della Galerie des Chimères a 46 metri d’altezza siede invece il celebre «Le Stryge» in pietra calcarea, il demone alato e cornuto che poggia il mento tra i palmi delle mani con la lingua sporgente e lo sguardo ironico rivolto sui tetti di Parigi.',
    cameraFocus: {
      mode: 'explore',
      pos: [7.8, 45.2, 4.8],
      yaw: 0.78,
      pitch: 0.08,
      toastLabel: 'Dettaglio 3D Ravvicinato — San Tommaso (Viollet-le-Duc) e Tetramorfo sulla Guglia',
    },
  },
  {
    id: 'chimeras-gargoyles',
    title: 'Galleria delle Chimere (46 m), Le Stryge e Gargolle Gotiche',
    era: '1844–1864',
    master: 'Eugène Viollet-le-Duc · Victor Pyanet · Geoffroy-Dechaume',
    dimension: 'Quota 46 m · 56 chimere sulle balaustre delle torri',
    imageUrl: '/src/assets/images/detail_chimeras_gargoyles_1796419422350.jpg',
    imageAlt:
      'Dettaglio fotografico di Le Stryge e delle chimere gotiche affacciate sulla balaustra di Notre-Dame verso Parigi',
    summary:
      'Affacciate sulla balaustra a 46 metri tra le due torri, le chimere sono sculture contemplative in pietra calcarea che osservano Parigi — su tutte il celebre Stryge alato che poggia il mento tra le mani.',
    craftNote:
      'A differenza delle chimere puramente scultoree, le vere gargolle sporgono orizzontalmente lungo cornicioni e contrafforti per smaltire lontano dalla pietra l’acqua piovana.',
    cameraFocus: {
      mode: 'explore',
      pos: [-21.4, 47.6, 68.2],
      yaw: 0,
      pitch: -0.06,
      toastLabel: 'Dettaglio 3D Ravvicinato — Le Stryge sulla Galleria delle Chimere (46 m)',
    },
  },
  {
    id: 'flying-buttresses',
    title: 'Archi Rampanti dell’Abside e Pinnacoli',
    era: '1180–1260',
    master: 'Jean Ravy · Maestri del Gotico Classico',
    dimension: 'Luce libera fino a 15 m · Doppio ordine',
    imageUrl: '/src/assets/images/detail_flying_buttresses_1796419422914.jpg',
    imageAlt:
      'Dettaglio fotografico degli archi rampanti e dei pinnacoli gotici che sostengono l’abside orientale di Notre-Dame de Paris',
    summary:
      'Gli arditi archi rampanti esterni trasferiscono le spinte laterali delle volte alte 33 metri ai massicci contrafforti perimetrali, permettendo di aprire immense vetrate nel cleristorio.',
    craftNote:
      'I pinnacoli piramidali scolpiti a gattoni non sono solo ornamentali: il loro peso verticale stabilizza i pilastri esterni contro la spinta orizzontale degli archi.',
    cameraFocus: {
      mode: 'explore',
      pos: [33, 18, -66],
      yaw: 2.38,
      pitch: 0.14,
      toastLabel: 'Dettaglio 3D — Archi Rampanti e Pinnacoli dell’Abside',
    },
  },
  {
    id: 'grand-orgue-louis-xv',
    title: 'Il Grand Orgue di Notre-Dame: Buffet Luigi XV, Horloge, Claire-voies e Trombe en Chamade',
    era: '1733 (Thierry) · 1788 (Clicquot) · 1868 (Cavaillé-Coll) · Restauro 2024',
    master: 'François Thierry · François-Henri Clicquot · Aristide Cavaillé-Coll',
    dimension: 'Quasi 8.000 canne (fino a 32 piedi) · 5 torrette · 5 tastiere e pedaliera',
    imageUrl: '/src/assets/images/atlas_grand_orgue_louis_xv_1796464923936.jpg',
    cropRect: [0.004, 0.006, 0.738, 0.578],
    imageAlt:
      'Atlante ortografico del Grand Orgue Luigi XV di Notre-Dame: boiseries in quercia scolpita con trofei musicali dorati, trafori dorati claire-voies, orologio settecentesco a numeri romani e angeli trombettieri dorati',
    summary:
      'Sulla grande tribuna di controfacciata si erge il Grand Orgue di Notre-Dame, il più grande organo a canne di Francia: il buffet settecentesco in quercia scura scolpita con trofei musicali dorati (lire, trombe e cartigli rocaille) sorregge cinque torrette semicircolari di canne di mostra in stagno lucido, sormontate da trafori acantiformi dorati (claire-voies) e dagli angeli musicanti su urne fiammate, con al centro l’orologio barocco a numeri romani e le diciotto trombe orizzontali en chamade con padiglione svasato.',
    craftNote:
      'Nel modello 3D il buffet Luigi XV, il Positif de dos, le cinque torrette di canne con bocca (labium) e labbro dorato, la consolle Cavaillé-Coll a cinque manuali e i trafori dorati sono ricostruiti con geometria tridimensionale abbinata a rilievo fotografico ad altissima fedeltà con normal map Sobel.',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 14.5, 42.5],
      yaw: Math.PI,
      pitch: 0.14,
      toastLabel: 'Dettaglio 3D Ravvicinato — Il Grand Orgue Luigi XV di Notre-Dame',
    },
  },
  {
    id: 'chandeliers-point-zero',
    title: 'Couronnes de Lumière di Viollet-le-Duc, Battistero (2024) e Point Zéro des Routes de France',
    era: '1860 (Lampadari Corona Lucis) · 1924 (Point Zéro) · 2024 (Battistero Bardet)',
    master: 'Eugène Viollet-le-Duc · Guillaume Bardet',
    dimension: '6 lampadari Ø 3,1 m · Medaglione Point Zéro sul Parvis · Vasca battesimale in bronzo',
    imageUrl: '/src/assets/images/atlas_chandeliers_point_zero_1796464923966.jpg',
    cropRect: [0.506, 0.012, 0.488, 0.976],
    imageAlt:
      'Atlante ortografico del fregio gotico traforato in bronzo dorato dei lampadari Corona Lucis di Viollet-le-Duc e del medaglione ottagonale in bronzo del Point Zéro des Routes de France sul Parvis',
    summary:
      'Lungo l’asse centrale della Navata e del Coro pendono dalle chiavi di volta a 33 metri sei monumentali lampadari circolari «Corona Lucis» disegnati da Viollet-le-Duc in bronzo dorato traforato con archi trilobati, quadrilobi, merlatura a gigli e dodici ceri su bobèches. All’ingresso della navata sorge la nuova vasca battesimale in bronzo di Guillaume Bardet (2024), mentre sul Parvis esterno il medaglione ottagonale in bronzo del Point Zéro segna il chilometro zero di tutte le strade di Francia.',
    craftNote:
      'Sia le fasce gotiche traforate dei sei lampadari sospesi che l’incisione metallica della rosa dei venti del Point Zéro sul sagrato sono mappati da rilievo fotografico ortografico con normal map Sobel e trasparenza calibrata su ogni archetto.',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 2.2, 92.5],
      yaw: Math.PI,
      pitch: -0.42,
      toastLabel: 'Dettaglio 3D — Point Zéro des Routes de France sul Parvis',
    },
  },
  {
    id: 'nave-vaults-organ',
    title: 'Volte Esapartite, Chiavi Dorate e Grand Orgue',
    era: '1163–1220 · Organo 1733 / 1868',
    master: 'François-Henri Clicquot · Aristide Cavaillé-Coll',
    dimension: 'Volte a 33 m · Quasi 8.000 canne d’organo',
    imageUrl: '/src/assets/images/detail_nave_vaults_organ_1796419424869.jpg',
    imageAlt:
      'Dettaglio interno delle volte esapartite in pietra calcarea chiara con chiavi di volta dorate e il Grand Orgue di Notre-Dame',
    summary:
      'La navata centrale sale per 33 metri fino alle volte esapartite con nervature in pietra calcarea luteziana chiara, serrate da chiavi di volta scolpite e dorate, fino al monumentale Grand Orgue in controfacciata.',
    craftNote:
      'Il pavimento a scacchiera in marmo bianco e nero riflette la luce filtrata dai rosoni e dai lampadari in bronzo verso il Coro e la celebre Pietà di Nicolas Coustou sotto la Croce Gloriosa.',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 12.5, 29],
      yaw: Math.PI,
      pitch: 0.24,
      toastLabel: 'Dettaglio 3D — Volte Esapartite, Chiavi Dorate e Grand Orgue',
    },
  },
  {
    id: 'interior-walls-tribunes-capitals',
    title: 'Pareti Interne Restaurate (2024): Tribune Gotiche, Pilastri a Fascio e Capitelli a Crochets',
    era: '1163–1225 · Pulitura e Restauro Integrale 2019–2024',
    master: 'Maestri muratori del XII–XIII sec. · Rebâtir Notre-Dame',
    dimension: 'Tribune voltate a trifora · Pilastri a fascio alti 33 m · Chiavi di volta dorate',
    imageUrl: '/src/assets/images/atlas_interior_tribune_gallery_1796463305534.jpg',
    cropRect: [0.004, 0.004, 0.490, 0.992],
    imageAlt:
      'Atlante ortografico delle pareti interne restaurate di Notre-Dame de Paris: galleria delle tribune con trifore e oculo quadrilobato e arcature cieche gotiche in calcare luteziano biondo',
    summary:
      'La pulitura laser e a impacchi di lattice completata nel 2024 ha restituito l’abbagliante chiarore color miele e crema del calcare luteziano interno: dalle arcature cieche gotiche (arcatures aveugles) lungo le pareti del transetto e delle cappelle, ai capitelli scolpiti a foglie d’acanto e crochets del XII secolo, fino alle profonde tribune voltate con trifore e oculi quadrilobati e ai pilastri a fascio di colonnette della crociera.',
    craftNote:
      'Ogni campata della Navata, del Coro, del Transetto e dell’Abside integra nel modello 3D le tavole fotografiche ortografiche ad altissima fedeltà con normal map Sobel: fasce marcapiano scolpite a pampini di vite, pilastri polistili con anelli (bagues), capitelli fogliati e rosoni floreali dorati in foglia d’oro 24k sulle chiavi di volta a 33 metri.',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 7.8, 18.0],
      yaw: -0.45,
      pitch: 0.24,
      toastLabel: 'Dettaglio 3D — Tribune Gotiche, Pilastri a Fascio e Capitelli Restaurati (2024)',
    },
  },
  {
    id: 'portal-doors-biscornette-interior',
    title: 'Portoni Monumentali in Quercia: Ferramenta di Biscornette e Boiseries Interne',
    era: 'XIII sec. (Ferramenta di Biscornette) · Restauro XIX–XXI sec.',
    master: 'Fabbro Biscornette · Maestri falegnami della Cattedrale',
    dimension: '5 portoni doppi (Facciata Ovest, Transetto Nord/Sud e Porte Rouge)',
    imageUrl: '/src/assets/images/atlas_portal_doors_interior_exterior_1796464146362.jpg',
    cropRect: [0.536, 0.042, 0.420, 0.920],
    imageAlt:
      'Atlante ortografico fronte e retro dei portoni monumentali di Notre-Dame: esterno con ferramenta in ferro battuto di Biscornette e interno in quercia a specchiature gotiche e barre di chiusura',
    summary:
      'I grandi portoni in quercia massiccia di Notre-Dame offrono due volti distinti e complementari: all’esterno le celebri cerniere a volute floreali in ferro forgiato del fabbro Biscornette (XIII sec.) con rosoni sbalzati e battente ad anello; all’interno maestose boiseries gotiche a specchiature trilobate e pieghe di pergamena (plis de serviette) serrate da robuste barre trasversali in ferro battuto, chiavistelli scorrevoli e maniglioni ad anello.',
    craftNote:
      'Ogni anta dei portali occidentali, dei portali del transetto (Portail Saint-Étienne e Portail du Cloître) e della Porte Rouge integra ora entrambe le facce fotografiche con normal map Sobel, modanature lignee perimetrali 3D, ferramenta interna tridimensionale e ghiere interne in pietra calcarea (arrière-voussures).',
    cameraFocus: {
      mode: 'explore',
      pos: [14.5, 2.6, 56.5],
      yaw: Math.PI,
      pitch: 0.02,
      toastLabel: 'Dettaglio 3D — Faccia Interna dei Portoni Monumentali in Quercia',
    },
  },
  {
    id: 'nave-oak-pews',
    title: 'Panche in Quercia Massiccia della Navata (Chêne de France)',
    era: 'Ebanisteria liturgica della Navata · Restauro 2024',
    master: 'Maestri ebanisti di Francia · Quercia massiccia segata di quarto',
    dimension: '32 file di panche lungo la Navata · Schienali gotici e inginocchiatoi',
    imageUrl: '/src/assets/images/atlas_nave_oak_pews_seating_1796464146755.jpg',
    cropRect: [0.038, 0.075, 0.610, 0.855],
    imageAlt:
      'Atlante ortografico delle panche in quercia bionda della Navata di Notre-Dame con schienali scolpiti a trilobi gotici e plis de serviette, fiancate traforate e venatura naturale della quercia',
    summary:
      'Lungo le otto campate della navata centrale si allineano trentadue panche in calda quercia francese color miele, scolpite con pannelli gotici a sesto acuto trilobato e motivi «plis de serviette» sia sul fronte che sul retro dello schienale, sormontate da corrimano sagomati con barra in bronzo patinato e completate da leggii poggia-messale e inginocchiatoi.',
    craftNote:
      'Le fiancate scolpite (jouées de banc) recano su entrambi i lati il traforo cieco trilobato ad altissima definizione con normal map Sobel, mentre sedute sagomate, zoccoli e inginocchiatoi riproducono la venatura setosa della quercia francese segata di quarto.',
    cameraFocus: {
      mode: 'explore',
      pos: [0.8, 1.85, 36.2],
      yaw: -0.45,
      pitch: -0.28,
      toastLabel: 'Dettaglio 3D — Panche in Quercia Massiccia della Navata',
    },
  },
  {
    id: 'transept-tympanums-porte-rouge',
    title: 'Timpani del Transetto (S. Stefano, Teofilo) e La Porte Rouge (1270)',
    era: '1250 (Portail du Cloître) · 1260 (Portail Saint-Étienne) · 1270 (Porte Rouge)',
    master: 'Jean de Chelles · Pierre de Montreuil',
    dimension: 'Timpani a 3 registri del Transetto + Portale dei Canonici sul Muro Nord del Coro',
    imageUrl: '/src/assets/images/atlas_transept_tympanums_porte_rouge_1796452490278.jpg',
    cropRect: [0.670, 0.030, 0.320, 0.890],
    imageAlt:
      'Atlante scultoreo ortografico del Timpano di Santo Stefano (Transetto Sud), del Timpano del Miracolo di Teofilo (Transetto Nord) e de La Porte Rouge sul muro nord del Coro con San Luigi IX e Margherita di Provenza',
    summary:
      'Sulla facciata del Transetto Sud (Portail Saint-Étienne, 1260) il timpano scolpito da Pierre de Montreuil narra su tre registri la predicazione, la lapidazione e la deposizione nel sepolcro del protomartire Santo Stefano sotto Cristo benedicente; sul Transetto Nord (Portail du Cloître, 1250) Jean de Chelles scolpisce l’Infanzia di Cristo e la celebre leggenda medievale del chierico Teofilo salvato dalla Vergine Maria dal patto col diavolo.',
    craftNote:
      'Sul muro esterno nord del Coro si apre «La Porte Rouge» (c. 1270, riservata ai canonici del capitolo): incorniciata da archivolti di pampini e foglie di vite sopra i battenti rosso carminio con ferramenta dorata, mostra nel timpano Cristo e la Vergine incoronati dall’angelo tra Re San Luigi IX e la Regina Margherita di Provenza inginocchiati.',
    cameraFocus: {
      mode: 'explore',
      pos: [-27.5, 3.6, -19.0],
      yaw: -Math.PI / 2,
      pitch: 0.04,
      toastLabel: 'Dettaglio 3D Ravvicinato — La Porte Rouge (1270) sul Muro Nord del Coro',
    },
  },
  {
    id: 'north-choir-reliefs-soubassements',
    title: 'Bassorilievi del Muro Nord del Coro (1320) e Soubassements degli Studenti',
    era: '1220–1260 (Soubassements) · c. 1320 (Bassorilievi del Muro Nord)',
    master: 'Jean de Chelles · Pierre de Montreuil · Jean Ravy',
    dimension: '7 grandi tavole scolpite sul muro nord del Coro + Zoccoli a quadrilobi dei portali',
    imageUrl: '/src/assets/images/atlas_north_choir_bas_reliefs_soubassement_1796452494946.jpg',
    cropRect: [0.510, 0.540, 0.470, 0.440],
    imageAlt:
      'Atlante scultoreo ortografico dei bassorilievi trecenteschi del muro esterno nord del Coro (Dormitio, Assunzione in mandorla, Incoronazione della Vergine e Teofilo) e dei soubassements con la Vita degli Studenti dell’Università di Parigi, le Virtù, i Vizi e i Mesi',
    summary:
      'Incastonati nelle campate esterne del muro nord del Coro tra i pilastri degli archi rampanti, i grandi bassorilievi trecenteschi (c. 1320) sotto archi trilobati a edicola raffigurano la Dormitio Virginis circondata dagli Apostoli, il corteo funebre, l’Assunzione di Maria in mandorla sorretta dagli angeli, il Trionfo celeste e i miracoli mariani.',
    craftNote:
      'Alla base dei portali del Transetto Sud e de La Porte Rouge corrono i celebri soubassements scolpiti nel 1258–1260 con le scene de «La Vie des Étudiants de l’Université de Paris» (il maestro in cattedra che insegna agli scolari seduti sui banchi con i codici aperti), mentre gli zoccoli dei tre portali occidentali recano i medaglioni quadrilobati delle Virtù, dei Vizi, dei Lavori dei Mesi e dello Zodiaco.',
    cameraFocus: {
      mode: 'explore',
      pos: [28.8, 1.8, -3.0],
      yaw: Math.PI / 2,
      pitch: -0.04,
      toastLabel: 'Dettaglio 3D — Timpano di S. Stefano e Soubassements degli Studenti (Transetto Sud)',
    },
  },
  {
    id: 'rayonnant-gables-balustrades-masonry',
    title: 'Ghimberghe Rayonnant Traforate, Arcature Cieche, Balaustre a Quadrilobi e Pierre de Lutèce',
    era: '1220–1265 · Restauro Viollet-le-Duc 1845–1864',
    master: 'Jean de Chelles · Pierre de Montreuil · Eugène Viollet-le-Duc',
    dimension: 'Ghimberghe del Transetto (l 14,8 m) · Balaustre traforate · Fregi a fogliami',
    imageUrl: '/src/assets/images/atlas_gothic_gables_blind_tracery_1796452499199.jpg',
    cropRect: [0.670, 0.030, 0.310, 0.840],
    imageAlt:
      'Atlante ortografico delle ghimberghe gotiche Rayonnant con gattoni fogliati e rosoni ciechi traforati, delle arcature cieche a quadrilobi sui contrafforti e del grande frontone del Transetto di Pierre de Montreuil',
    summary:
      'Le mura esterne di Notre-Dame — edificate in blocchi squadrati di calcare luteziano fossilifero («Pierre de Lutèce») — sono coronate dalle grandi ghimberghe triangolari (gâbles ajourés) scolpite con gattoni di foglie arricciate (crochets), pinnacoli a fleuron e rosoni ciechi traforati a sei e otto petali, che toccano il vertice nei due frontoni di 14,8 metri del Transetto.',
    craftNote:
      'I quattro contrafforti monumentali della facciata ovest e i fianchi dei portali del transetto sono impreziositi da arcature cieche Rayonnant (arcatures aveugles) con colonnette, archi acuti trilobati e quadrilobi traforati, raccordate da cornicioni ad altorilievo di pampini di vite e dalle balaustre lapidee traforate a quadrilobi.',
    cameraFocus: {
      mode: 'explore',
      pos: [33.5, 36.0, -3.0],
      yaw: Math.PI / 2,
      pitch: 0.04,
      toastLabel: 'Dettaglio 3D — Ghimberga Monumentale Rayonnant e Balaustra a Quadrilobi del Transetto',
    },
  },
  {
    id: 'roof-lead-cresting-lucarnes',
    title: 'Copertura in Piombo (Tables de Plomb), Crête de Faîtage e Lucarnes',
    era: 'XIII sec. · 1860 (Viollet-le-Duc) · Ricostruzione 2023–2024',
    master: 'Eugène Viollet-le-Duc · Philippe Villeneuve · Maestri Couvreurs-Ornemanistes',
    dimension: 'Tables de plomb fuso su sabbia · Crête alta 1,3 m · 16 Lucarnes in piombo',
    imageUrl: '/src/assets/images/atlas_gothic_gables_blind_tracery_1796452499199.jpg',
    cropRect: [0.670, 0.030, 0.310, 0.840],
    imageAlt:
      'Atlante ortografico della crête de faîtage in piombo sbalzato con gigli e fogliami gotici dorati di Viollet-le-Duc e delle tables de plomb fuso su sabbia a giunti cilindrici (ourlets)',
    summary:
      'Sopra la celebre carpenteria in quercia («La Forêt»), i tetti della Navata, del Coro, del Transetto e dell’Abside sono rivestiti con migliaia di grandi lastre in piombo fuso su sabbia (tables de plomb) unite da listelli cilindrici verticali (ourlets) impermeabili e da grondaie perimetrali (chéneaux).',
    craftNote:
      'Lungo tutto il colmo della copertura corre la monumentale «Crête de faîtage» progettata da Viollet-le-Duc nel 1860 e restituita all’identico nel 2024: una fronda continua in piombo sbalzato su armatura in ferro con archetti trilobati, tralci di edera, punte a giglio dorate e le grandi lucarnes di comble con gattoni e gugliette (épis).',
    cameraFocus: {
      mode: 'explore',
      pos: [16.5, 46.5, 22.0],
      yaw: 1.52,
      pitch: -0.14,
      toastLabel: 'Dettaglio 3D Ravvicinato — Tables de Plomb, Crête de Faîtage e Lucarnes',
    },
  },
  {
    id: 'croix-chevet-coq-dore-2024',
    title: 'La Croix du Chevet (12 m), la Guglia in Piombo Sbalzato e il Gallo Dorato 2024',
    era: '1859–1860 · Restauro e Ricostruzione 2023–2024',
    master: 'Eugène Viollet-le-Duc · Philippe Villeneuve',
    dimension: 'Croix du Chevet h 12 m · Guglia h 96 m con scaglie di piombo · Coq doré 2024',
    imageUrl: '/src/assets/images/detail_spire_apostles_1796419423886.jpg',
    imageAlt:
      'La grande guglia gotica in piombo sbalzato e quercia di Viollet-le-Duc, con gli Apostoli in rame patinato alla base, i rosoni traforati e la silhouette della Croix du Chevet sull’abside orientale',
    summary:
      'Sulla punta orientale della copertura absidale svetta la monumentale «Croix du Chevet» (alta 12 metri sul suo grande zoccolo ottagonale in piombo sbalzato a colonnette e foglie d’acanto, con raggiera solare e punte gigliate in oro zecchino), miracolosamente sopravvissuta all’incendio del 2019 e ricollocata nel 2024.',
    craftNote:
      'I due ordini traforati della Guglia (96 m) sono rivestiti in piombo sbalzato con archi trilobati e rosoni mentre l’ago ottagonale è coperto di scaglie di piombo embricate (écailles de plomb), culminando sopra la Corona di Spine nel nuovo Gallo Reliquiario d’oro 2024 dalle ali a forma di fiamma di fenice disegnato da Philippe Villeneuve.',
    cameraFocus: {
      mode: 'explore',
      pos: [14.0, 49.0, -40.0],
      yaw: 1.57,
      pitch: -0.05,
      toastLabel: 'Dettaglio 3D Ravvicinato — La Croix du Chevet sull’Abside Orientale',
    },
  },
];

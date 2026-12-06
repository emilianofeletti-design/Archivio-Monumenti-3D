export type TourPhase = 'Esterno' | 'Interno';

export interface TourGalleryPhoto {
  url: string;
  alt: string;
  title: string;
  caption: string;
  cropRect?: [number, number, number, number];
}

export interface TourDwellAngle {
  cameraPos: [number, number, number];
  lookAt: [number, number, number];
  label: string;
}

export interface TourStop {
  id: string;
  phase: TourPhase;
  title: string;
  subtitle: string;
  era: string;
  masters: string;
  dimensions: string;
  source: string;
  teaser: string;
  architecture: string;
  art: string;
  history: string;
  narrationScript: string;
  photoUrl?: string;
  photoAlt?: string;
  gallery: TourGalleryPhoto[];
  cameraPos: [number, number, number];
  lookAt: [number, number, number];
  dwellAngles: TourDwellAngle[];
  /**
   * Verified obstacle-free intermediate corridor waypoints from the PREVIOUS stop
   * to THIS stop (so camera transitions never clip through walls, doors, or piers).
   */
  approachFromPrev: Array<[number, number, number]>;
  dwellSeconds: number;
}

export const GUIDED_TOUR_STOPS: TourStop[] = [
  {
    id: 'parvis-facciata',
    phase: 'Esterno',
    title: 'Parvis e Facciata Occidentale Armonica',
    subtitle: 'Il capolavoro dell’equilibrio gotico sull’Île de la Cité',
    era: '1163–1250 · Restauro 2019–2024',
    masters: 'Vescovo Maurice de Sully · Maestri muratori di Parigi',
    dimensions: 'Lunghezza 128 m · Facciata 41 m · Torri 69 m',
    source: 'Cathédrale Notre-Dame de Paris · Rebâtir Notre-Dame',
    teaser: 'Prospetto monumentale tripartito nato dal programma edilizio di Maurice de Sully.',
    architecture:
      'La facciata occidentale, concepita intorno al 1200, traduce la teologia medievale in pura geometria armonica: tre ordini orizzontali — portali strombati, Galleria dei Re col Rosone e Grande Galleria traforata — si intrecciano con tre fasce verticali scandite da quattro massicci contrafforti e coronate dalle due torri gemelle alte 69 metri.',
    art:
      'Edificata in blocchi squadrati di calcare luteziano fossilifero («Pierre de Lutèce») delle cave di Parigi, la facciata è impreziosita su contrafforti e fianchi da arcature cieche Rayonnant a quadrilobi, cornicioni scolpiti a pampini di vite e balaustre traforate a quadrilobi. Al centro del sagrato, il medaglione ottagonale in bronzo del Point Zéro segna il chilometro zero di tutte le strade nazionali di Francia.',
    history:
      'La prima pietra fu posata nel 1163 su iniziativa del vescovo Maurice de Sully alla presenza di papa Alessandro III, sul sito della basilica paleocristiana di Santo Stefano. Dopo il devastante incendio del 15 aprile 2019, cinque anni di cantiere monumentale hanno restituito Notre-Dame al mondo nel dicembre 2024.',
    narrationScript:
      'Benvenuti a Notre-Dame de Paris. Osserviamo dal sagrato la celebre facciata occidentale armonica, progettata intorno al milleduecento come una perfetta griglia geometrica di tre ordini orizzontali e tre fasce verticali, coronata dalle torri gemelle alte sessantanove metri. Costruita in bionda pietra calcarea luteziana estratta dalle cave parigine, la facciata unisce forza strutturale e raffinatezza scultorea nelle arcature cieche a quadrilobi, nei cornicioni a foglie di vite e nelle balaustre traforate. Iniziata nel millecentosessantatré sotto il vescovo Maurice de Sully, la cattedrale ha ritrovato tutto il suo splendore con la riapertura del dicembre duemilaventiquattro.',
    photoUrl: '/src/assets/images/atlas_gothic_gables_blind_tracery_1796452499199.jpg',
    photoAlt: 'Ghimberghe Rayonnant traforate, arcature cieche a quadrilobi e frontone monumentale',
    gallery: [
      {
        url: '/src/assets/images/atlas_gothic_gables_blind_tracery_1796452499199.jpg',
        title: 'Ghimberghe Rayonnant e Arcature Cieche',
        alt: 'Rilievo ortografico delle ghimberghe gotiche Rayonnant e arcature cieche a quadrilobi',
        caption: 'Frontoni traforati con gattoni fogliati, rosoni ciechi e arcature trilobate sui contrafforti.',
        cropRect: [0.020, 0.050, 0.300, 0.800],
      },
      {
        url: '/src/assets/images/atlas_balustrades_friezes_masonry_1796452498820.jpg',
        title: 'Pierre de Lutèce, Cornicioni e Balaustre',
        alt: 'Dettagli della pietra calcarea luteziana, fregi a fogliami di vite e balaustre a quadrilobi',
        caption: 'Apparecchio lapideo in Pierre de Lutèce, fregi fogliati e balaustre gotiche traforate.',
        cropRect: [0.005, 0.024, 0.990, 0.292],
      },
      {
        url: '/src/assets/images/atlas_chandeliers_point_zero_1796464923966.jpg',
        title: 'Point Zéro des Routes de France e Couronnes de Lumière',
        alt: 'Medaglione ottagonale in bronzo del Point Zéro sul Parvis e fregio dorato dei lampadari gotici',
        caption: 'La rosa dei venti in bronzo del Point Zéro sul sagrato e i lampadari gotici di Viollet-le-Duc.',
        cropRect: [0.506, 0.012, 0.488, 0.976],
      },
      {
        url: '/src/assets/images/detail_west_portals_1796419420923.jpg',
        title: 'Prospetto dei Portali e Galleria Inferiore',
        alt: 'Vista ravvicinata dei tre portali occidentali nella facciata armonica',
        caption: 'I tre grandi portali strombati alla base dell’equilibrio tripartito della facciata ovest.',
      },
    ],
    cameraPos: [0, 7.5, 114],
    lookAt: [0, 26, 63],
    dwellAngles: [
      { cameraPos: [-24, 10, 102], lookAt: [-3, 27, 63], label: 'Scorcio nord-ovest sulle torri e contrafforti' },
      { cameraPos: [0, 4.6, 89], lookAt: [0, 23, 63], label: 'Prospettiva dal sagrato e Point Zéro' },
      { cameraPos: [22, 16, 94], lookAt: [3, 34, 62], label: 'Inquadratura verso la Galleria traforata e le torri' },
      { cameraPos: [0, 7.5, 114], lookAt: [0, 26, 63], label: 'Vista frontale armonica completa' },
    ],
    approachFromPrev: [[0, 22, 128]],
    dwellSeconds: 28,
  },
  {
    id: 'portali-biscornette',
    phase: 'Esterno',
    title: 'I Tre Portali Scolpiti, Trumeaux e Ferramenta di Biscornette',
    subtitle: 'Giudizio Universale, Vergine, Sant’Anna, Ecclesia e Synagoga',
    era: '1165–1240 · Restauro Geoffroy-Dechaume 1855',
    masters: 'Botteghe scultoree di Parigi · Fabbro Biscornette · Geoffroy-Dechaume',
    dimensions: '3 portali strombati · 6 ghiere angeliche centrali · Soubassements a quadrilobi',
    source: 'Cathédrale Notre-Dame de Paris · Archives Nationales',
    teaser: 'Bibbia di pietra scolpita sui tre portali d’ingresso con cerniere forgiate a volute.',
    architecture:
      'I tre portali strombati — della Vergine a nord, del Giudizio Universale al centro e di Sant’Anna a sud — sono sormontati da ghimberghe triangolari a gattoni fogliati, poggiano su zoccoli scolpiti (soubassements) con medaglioni quadrilobati di Virtù, Vizi, Lavori dei Mesi e Zodiaco, e sono fiancheggiati sulle quattro nicchie dei contrafforti da Santo Stefano, Ecclesia, Synagoga e San Dionigi.',
    art:
      'Al centro, il Timpano del Giudizio Universale narra su tre registri la risurrezione dai sepolcri, la pesatura delle anime da parte di San Michele Arcangelo e Cristo Giudice in trono fra le piaghe e gli strumenti della Passione, sopra il celebre «Beau Dieu» benedicente sul trumeau fiancheggiato dai 12 Apostoli. A sinistra nel Portale della Vergine emergono la Madonna che schiaccia il serpente e San Dionigi Cefaloforo con la propria testa mitrata; a destra nel Portale di Sant’Anna San Marcello trafigge il drago col pastorale sotto il timpano del 1165 con Maurice de Sully e re Luigi VII.',
    history:
      'Sui battenti in quercia dei portali laterali rifulgono le leggendarie cerniere in ferro battuto a tralci floreali forgiate nel XIII secolo dal fabbro Biscornette, tanto raffinate da alimentare la leggenda popolare di un patto prodigioso.',
    narrationScript:
      'Avviciniamoci ai tre portali occidentali, una vera Bibbia di pietra per i fedeli del Medioevo. Al centro il Portale del Giudizio Universale mostra la risurrezione dei morti, l’Arcangelo Michele che pesa le anime e Cristo Giudice in trono sopra la statua del Beau Dieu benedicente, affiancato dai dodici Apostoli e dalle grandi figure allegoriche di Ecclesia coronata e Synagoga bendata nei contrafforti. A sinistra, nel Portale della Vergine, spiccano l’Incoronazione di Maria, San Dionigi che regge la propria testa mitrata e Santa Genoveffa col cero acceso; a destra, nel Portale di Sant’Anna, San Marcello trafigge il drago sotto rilievi del millecentosessantacinque. Ammirate infine sui portoni in quercia gli arabeschi in ferro battuto del fabbro Biscornette e gli zoccoli con i medaglioni delle Virtù, dei Vizi e dei Mesi.',
    photoUrl: '/src/assets/images/ortho_tympanum_last_judgment_1796425758231.jpg',
    photoAlt: 'Rilievo ortografico del Timpano del Giudizio Universale sopra il Beau Dieu',
    gallery: [
      {
        url: '/src/assets/images/ortho_tympanum_last_judgment_1796425758231.jpg',
        title: 'Timpano del Giudizio Universale',
        alt: 'Timpano del Giudizio Universale a tre registri con Cristo Giudice e San Michele',
        caption: 'Risurrezione, psicostasia di San Michele, Cristo Giudice e sei ghiere angeliche.',
      },
      {
        url: '/src/assets/images/ortho_tympanum_virgin_st_anne_1796425761201.jpg',
        title: 'Timpani della Vergine e di Sant’Anna',
        alt: 'Rilievi dei timpani del Portale della Vergine e del Portale di Sant’Anna con ferri di Biscornette',
        caption: 'Arca dell’Alleanza, Incoronazione di Maria (sx) e Vergine in Maestà del 1165 (dx).',
        cropRect: [0.010, 0.020, 0.980, 0.620],
      },
      {
        url: '/src/assets/images/atlas_trumeau_statues_1796451127888.jpg',
        title: 'Trumeaux: Beau Dieu, Vergine, S. Marcello e S. Dionigi',
        alt: 'Dettagli scultorei del Beau Dieu, Vierge du Trumeau, San Marcello e San Dionigi Cefaloforo',
        caption: 'Panneggi gotici scolpiti ad alto rilievo dei trumeaux e degli stipiti occidentali.',
        cropRect: [0.010, 0.020, 0.230, 0.960],
      },
      {
        url: '/src/assets/images/atlas_portal_doors_interior_exterior_1796464146362.jpg',
        title: 'Portoni in Quercia: Ferramenta Biscornette e Faccia Interna',
        alt: 'Rilievo ortografico fronte e retro dei portoni in quercia con ferramenta di Biscornette e specchiature gotiche interne',
        caption: 'Le cerniere forgiate di Biscornette all’esterno e le specchiature gotiche con barre in ferro all’interno.',
        cropRect: [0.043, 0.042, 0.417, 0.922],
      },
      {
        url: '/src/assets/images/atlas_buttress_jamb_statues_1796451132171.jpg',
        title: 'Ecclesia, Synagoga, S. Genoveffa e S. Pietro',
        alt: 'Statue dei contrafforti e stipiti: Ecclesia, Synagoga, Santa Genoveffa e San Pietro',
        caption: 'Le figure simboliche nei contrafforti e i patroni di Parigi negli stipiti strombati.',
        cropRect: [0.020, 0.020, 0.230, 0.960],
      },
    ],
    cameraPos: [0, 4.4, 77.5],
    lookAt: [0, 6.2, 63.5],
    dwellAngles: [
      { cameraPos: [-8.2, 3.3, 69.8], lookAt: [-7.5, 4.4, 64.0], label: 'Portale della Vergine, San Dionigi ed Ecclesia' },
      { cameraPos: [0, 3.1, 68.5], lookAt: [0, 3.4, 63.6], label: 'Le Beau Dieu sul trumeau centrale' },
      { cameraPos: [0, 7.2, 70.8], lookAt: [0, 7.6, 63.6], label: 'Timpano del Giudizio Universale e ghimberga' },
      { cameraPos: [8.2, 3.3, 69.8], lookAt: [7.8, 4.5, 64.0], label: 'Portale di Sant’Anna, San Marcello e ferramenta Biscornette' },
    ],
    approachFromPrev: [[0, 5.6, 94]],
    dwellSeconds: 34,
  },
  {
    id: 'galleria-re-rosone-ovest',
    phase: 'Esterno',
    title: 'Galleria dei 28 Re di Giuda e Rosone Occidentale',
    subtitle: 'Gli antenati di Cristo e l’aureola di pietra di 9,6 metri',
    era: '1220–1230 · Restauro Viollet-le-Duc',
    masters: 'Maestri vetrai e scultori dell’Île-de-France · Geoffroy-Dechaume',
    dimensions: '28 statue (h 3,5 m) a quota 15 m · Rosone Ovest diametro 9,6 m',
    source: 'Cathédrale Notre-Dame de Paris · Musée de Cluny',
    teaser: 'Fregio reale dei 28 antenati di Cristo sormontato dal rosone più antico della cattedrale.',
    architecture:
      'A quindici metri d’altezza, la Galleria dei Re corre come una fascia orizzontale continua di ventotto edicole ad arco trilobato che unifica i portali alla massa delle torri. Immediatamente sopra si apre il Rosone Occidentale, il primo dei tre grandi rosoni di Notre-Dame, con un diametro di 9,6 metri a dodici raggi interni che si sdoppiano in ventiquattro lobi esterni.',
    art:
      'Sulla balaustra davanti al rosone troneggia la statua della Vergine col Bambino affiancata da due angeli ceroferari: dal sagrato, la raggiera lapidea incornicia il capo di Maria come una colossale aureola celeste. Nel vetro policromo del rosone, attorno alla Vergine in Maestà («+ SANCTA MARIA · MATER DEI · VIRGO PERPETUA +»), ruotano i 12 Profeti Minori, le 12 Virtù vittoriose sui Vizi e i 12 Segni dello Zodiaco abbinati ai Lavori dei Mesi.',
    history:
      'Nel 1793 i rivoluzionari scambiarono i Re di Giuda per i re di Francia e ne decapitarono tutte le ventotto statue. Nel 1977, durante lavori in rue de la Chaussée-d’Antin, ventuno teste originali del XIII secolo furono miracolosamente ritrovate e sono oggi custodite al Musée de Cluny.',
    narrationScript:
      'Saliamo lo sguardo al secondo ordine della facciata, dove sfilano i ventotto Re di Giuda della Galleria dei Re, alti tre metri e mezzo ciascuno. Tra questi riconosciamo Re Davide con l’arpa e lo scettro, Salomone col rotolo della Sapienza, Ezechia col globo crucigero e Giosafat. Decapitati nel millesettecentonovantatré durante la Rivoluzione, ventuno dei loro volti originali furono ritrovati per miracolo a Parigi nel millenovecentosettantasette. Sopra la galleria risplende il Rosone Occidentale del milleduecentoventicinque, con un diametro di nove metri e sessanta, la cui raggiera di pietra forma una luminosa aureola dietro le statue della Vergine col Bambino e dei due angeli. All’interno del rosone sono raffigurati i dodici Profeti Minori, le Virtù che trionfano sui Vizi, lo Zodiaco e i Lavori dei Mesi.',
    photoUrl: '/src/assets/images/ortho_west_rose_1796424658137.jpg',
    photoAlt: 'Rilievo ortografico del Rosone Occidentale con la Vergine in Maestà, le Virtù e lo Zodiaco',
    gallery: [
      {
        url: '/src/assets/images/atlas_kings_of_judah_1796451139799.jpg',
        title: 'I Re di Giuda: Davide, Salomone, Ezechia, Giosafat',
        alt: 'Atlante scultoreo dei Re di Giuda della Galerie des Rois con attributi reali',
        caption: 'Ritratti ravvicinati delle statue alte 3,5 metri nelle nicchie ad arco trilobato.',
        cropRect: [0.020, 0.020, 0.230, 0.960],
      },
      {
        url: '/src/assets/images/ortho_west_rose_1796424658137.jpg',
        title: 'Rosone Occidentale (c. 1225 · Ø 9,6 m)',
        alt: 'Rilievo ortografico completo del Rosone Occidentale con iscrizioni latine',
        caption: 'Vergine in Maestà al centro tra i 12 Profeti, le 12 Virtù e i 12 Segni dello Zodiaco.',
      },
      {
        url: '/src/assets/images/stained_glass_west_rose_1796423429529.jpg',
        title: 'I Colori Originali del Rosone Ovest',
        alt: 'Vetrata del Rosone Occidentale illuminata con i timbri blu e rubino',
        caption: 'La raggiera a 12 e 24 lobi che incorona visivamente la Vergine sul parapetto.',
      },
      {
        url: '/src/assets/images/statue_galerie_des_rois_cloture_1796425765353.jpg',
        title: 'Scultura Reale e Corona Gigliata',
        alt: 'Dettaglio della scultura reale dei Re di Giuda e della Clôture du Chœur',
        caption: 'Lavorazione delle corone traforate, barbe scolpite e fermagli dei mantelli.',
        cropRect: [0.010, 0.020, 0.480, 0.960],
      },
    ],
    cameraPos: [0, 23.5, 86.5],
    lookAt: [0, 22.8, 63.2],
    dwellAngles: [
      { cameraPos: [-14.5, 16.8, 74.5], lookAt: [-4.0, 16.4, 63.5], label: 'Galleria dei Re lato nord (Davide e Salomone)' },
      { cameraPos: [14.5, 16.8, 74.5], lookAt: [4.0, 16.4, 63.5], label: 'Galleria dei Re lato sud (Ezechia e Giosafat)' },
      { cameraPos: [0, 24.2, 75.5], lookAt: [0, 23.8, 63.4], label: 'Rosone Occidentale e Vergine con gli Angeli' },
      { cameraPos: [-10.0, 32.5, 82.0], lookAt: [0, 33.5, 62.0], label: 'Grande Galleria traforata e base delle torri' },
    ],
    approachFromPrev: [[0, 14.5, 84]],
    dwellSeconds: 32,
  },
  {
    id: 'navata-volte-esapartite',
    phase: 'Interno',
    title: 'Navata Centrale, Volte Esapartite (33 m) e Vetrate di Le Chevallier',
    subtitle: 'Ingresso dal portale centrale nella foresta verticale di luce',
    era: '1163–1225 · Vetrate Navata 1965 · Pulitura 2024',
    masters: 'Maestri del Gotico Classico · Jacques Le Chevallier',
    dimensions: 'Altezza volte 33 m · Larghezza navata 12,5 m · 5 navate totali',
    source: 'Cathédrale Notre-Dame de Paris · Rebâtir Notre-Dame',
    teaser: 'Cinque navate, volte esapartite alte 33 m e vetrate policrome del 1965 di Jacques Le Chevallier.',
    architecture:
      'Varcando la soglia del portale centrale si dispiega uno spazio a cinque navate coperto da volte a crociera esapartite alte 33 metri: ogni campata doppia è suddivisa in sei vele nervate serrate da chiavi di volta dorate e scaricata su imponenti colonne cilindriche monolitiche, profonde tribune al secondo ordine e alti finestroni a bifora del cleristorio.',
    art:
      'La pulitura laser e a impacchi di lattice eseguita tra il 2019 e il 2024 ha restituito il caldo chiarore biondo originario della pietra calcarea luteziana, acceso dalle ventiquattro vetrate astratte a mosaico di vetro soffiato create nel 1965 da Jacques Le Chevallier («JACQUES LE CHEVALLIER · MCMLXV») sui dodici timbri cromatici medievali, in dialogo cromatico col pavimento a scacchiera in marmo bianco e nero.',
    history:
      'Iniziata dal coro nel 1163 e completata nella navata intorno al 1225, questa aula maestosa accolse l’incoronazione imperiale di Napoleone nel 1804, il Te Deum della Liberazione di Parigi nel 1944 e la solenne cerimonia di riapertura del 7 dicembre 2024.',
    narrationScript:
      'Varchiamo insieme il portale del Giudizio Universale per entrare nella navata centrale. Attorno a noi si apre una delle architetture più ardite del Gotico classico: cinque navate scandite da colonne monolitiche, ampie tribune e volte a crociera esapartite che raggiungono i trentatré metri d’altezza con chiavi di volta dorate. Grazie al meticoloso restauro terminato nel duemilaventiquattro, la pietra calcarea bionda ha ritrovato la sua luminosità originaria, esaltata in alto dalle celebri vetrate astratte del millenovecentosessantacinque di Jacques Le Chevallier, composte con vetro soffiato nei toni puri del Duecento per riflettere luce e colore sulle pareti e sul pavimento a scacchiera.',
    photoUrl: '/src/assets/images/ortho_nave_le_chevallier_1796424697663.jpg',
    photoAlt: 'Rilievo ortografico della vetrata del 1965 di Jacques Le Chevallier nella Navata',
    gallery: [
      {
        url: '/src/assets/images/atlas_interior_tribune_gallery_1796463305534.jpg',
        title: 'Tribune Gotiche Voltate e Arcature Cieche (Restauro 2024)',
        alt: 'Rilievo ortografico della galleria delle tribune con trifore e oculo quadrilobato e delle arcature cieche interne',
        caption: 'Le tribune superiori a tre colonnette con oculo quadrilobato e le arcature cieche in pietra bionda.',
        cropRect: [0.004, 0.004, 0.490, 0.992],
      },
      {
        url: '/src/assets/images/atlas_interior_vaults_pier_ribs_1796463305780.jpg',
        title: 'Pilastri a Fascio di Colonnette e Chiavi di Volta Dorate',
        alt: 'Pilastri polistili gotici con nervature e chiave di volta scolpita con rosone floreale in foglia d’oro 24k',
        caption: 'I faisceaux de colonnettes della crociera e i medaglioni floreali dorati a 33 metri d’altezza.',
        cropRect: [0.515, 0.062, 0.468, 0.876],
      },
      {
        url: '/src/assets/images/atlas_interior_limestone_capitals_1796463304689.jpg',
        title: 'Pietra Luteziana 2024, Capitelli a Crochets e Fregi Fogliamentati',
        alt: 'Calcare luteziano biondo restaurato nel 2024, capitelli gotici del XII secolo e marcapiano a foglie di vite',
        caption: 'Apparecchio lapideo pulito a laser, capitelli a crochets d’acanto e cornici marcapiano.',
        cropRect: [0.044, 0.612, 0.445, 0.338],
      },
      {
        url: '/src/assets/images/atlas_nave_oak_pews_seating_1796464146755.jpg',
        title: 'Panche in Quercia Massiccia della Navata (Chêne de France)',
        alt: 'Rilievo ortografico delle panche in quercia della navata con schienali scolpiti a trilobi gotici e fiancate intagliate',
        caption: 'Quercia francese bionda con schienali a plis de serviette, fiancate trilobate, barra in bronzo e inginocchiatoi.',
        cropRect: [0.038, 0.075, 0.610, 0.855],
      },
      {
        url: '/src/assets/images/ortho_nave_le_chevallier_1796424697663.jpg',
        title: 'Vetrata della Navata di Jacques Le Chevallier (1965)',
        alt: 'Rilievo ortografico della bifora astratta di Jacques Le Chevallier con rosone a sei lobi',
        caption: 'Bifora a losanghe blu, rubino e oro con firma JACQUES LE CHEVALLIER MCMLXV.',
      },
    ],
    cameraPos: [0, 3.3, 45.5],
    lookAt: [0, 14.5, -16],
    dwellAngles: [
      { cameraPos: [-1.4, 3.2, 38.0], lookAt: [6.2, 23.0, 25.0], label: 'Vetrate di Le Chevallier sul cleristorio sud' },
      { cameraPos: [0, 2.9, 24.0], lookAt: [0, 31.8, 14.0], label: 'Volte esapartite a 33 metri e chiavi dorate' },
      { cameraPos: [1.4, 3.2, 18.0], lookAt: [-6.2, 23.0, 25.0], label: 'Cleristorio nord e colonne monolitiche' },
      { cameraPos: [0, 3.3, 36.0], lookAt: [0, 12.0, -18.0], label: 'Asse longitudinale verso la Crociera e il Coro' },
    ],
    approachFromPrev: [
      [1.65, 9.5, 82.0],
      [1.65, 3.4, 76.0],
      [1.65, 2.7, 68.5],
      [1.65, 2.7, 63.0],
      [0.4, 2.8, 57.8],
      [0, 3.1, 52.0],
    ],
    dwellSeconds: 32,
  },
  {
    id: 'grand-orgue',
    phase: 'Interno',
    title: 'Il Grand Orgue di Notre-Dame',
    subtitle: 'Il più grande organo a canne di Francia: quasi 8.000 canne e 5 tastiere',
    era: '1733 · 1788 · 1868 · Restauro 2020–2024',
    masters: 'François Thierry · François-Henri Clicquot · Aristide Cavaillé-Coll',
    dimensions: 'Quasi 8.000 canne (fino a 32 piedi) · 115 registri · 5 tastiere e pedaliera',
    source: 'Cathédrale Notre-Dame de Paris · Rebâtir Notre-Dame',
    teaser: 'Cassa monumentale Luigi XV in quercia dorata, cinque torrette, trombe en chamade e Positif de dos.',
    architecture:
      'Sospeso su una tribuna lapidea direttamente davanti al Rosone Occidentale, il monumentale buffet in quercia scolpita di epoca Luigi XV si articola in cinque torrette semicircolari di canne di mostra — con le imponenti canne gravi da 32 piedi ai lati esterni — collegate da quattro campate a doppio ordine e dal Positif de dos sporgente sulla balaustra.',
    art:
      'Oltre alle migliaia di canne verticali in lega di stagno lucido e ai trafori dorati (claire-voies) coronati da vasi fiammati e dall’orologio settecentesco centrale, brillano le trombe ad ancia disposte orizzontalmente «en chamade» che proiettano la propria voce squillante lungo tutti i centoventotto metri della cattedrale.',
    history:
      'Costruito da François Thierry nel 1733, arricchito da Clicquot nel 1788 e reso celeberrimo capolavoro sinfonico da Aristide Cavaillé-Coll nel 1868, lo strumento fu risparmiato dalle fiamme del 2019: tutte le quasi ottomila canne vennero smontate, ripulite dalle polveri di piombo e riarmonizzate per sei mesi nel 2024.',
    narrationScript:
      'Volgiamo ora lo sguardo verso la controfacciata occidentale per ammirare il Grand Orgue di Notre-Dame, il più vasto organo a canne di Francia. Incastonato sotto il Rosone Ovest, il suo grandioso buffet Luigi Quindicesimo in quercia scolpita e dorata ospita quasi ottomila canne, centoquindici registri e cinque tastiere, incluse le spettacolari trombe orizzontali en chamade che proiettano il suono attraverso tutta la navata e il Positif de dos avanzato sulla tribuna. Creato nel Settecento da Thierry e Clicquot e trasformato in strumento sinfonico da Aristide Cavaillé-Coll nel milleottocentosessantotto, fu interamente smontato, ripulito e riaccordato canna per canna fino al risveglio liturgico del dicembre duemilaventiquattro.',
    photoUrl: '/src/assets/images/atlas_grand_orgue_louis_xv_1796464923936.jpg',
    photoAlt: 'Buffet Luigi XV, trafori dorati claire-voies, orologio settecentesco e angeli dorati del Grand Orgue',
    gallery: [
      {
        url: '/src/assets/images/atlas_grand_orgue_louis_xv_1796464923936.jpg',
        title: 'Buffet Luigi XV, Horloge, Claire-voies e Angeli Dorati',
        alt: 'Rilievo ortografico delle boiseries del Grand Orgue, trafori acantiformi dorati, orologio barocco e angeli musicanti',
        caption: 'Boiseries intagliate con trofei musicali dorati, claire-voies traforate, orologio a numeri romani e coronamenti.',
        cropRect: [0.004, 0.006, 0.738, 0.578],
      },
      {
        url: '/src/assets/images/detail_nave_vaults_organ_1796419424869.jpg',
        title: 'Il Grand Orgue e il Buffet Luigi XV',
        alt: 'Il Grand Orgue a cinque torrette con le trombe en chamade sotto il Rosone Ovest',
        caption: 'Cinque torrette di canne in stagno, Positif de dos e trombe orizzontali en chamade.',
      },
      {
        url: '/src/assets/images/ortho_west_rose_1796424658137.jpg',
        title: 'Il Rosone Occidentale sopra l’Organo',
        alt: 'Rosone Occidentale visibile sopra le torrette del Grand Orgue',
        caption: 'La corona di luce del 1225 che illumina dall’alto la tribuna dell’organo.',
      },
    ],
    cameraPos: [0, 6.2, 34.5],
    lookAt: [0, 17.8, 60.0],
    dwellAngles: [
      { cameraPos: [-3.8, 7.2, 42.0], lookAt: [0.5, 18.5, 60.0], label: 'Torrette da 32 piedi e Positif de dos lato nord' },
      { cameraPos: [0, 9.6, 45.0], lookAt: [0, 22.0, 62.5], label: 'Trombe en chamade, orologio e Rosone Ovest' },
      { cameraPos: [3.8, 7.2, 42.0], lookAt: [-0.5, 18.5, 60.0], label: 'Dettagli dorati del buffet lato sud' },
      { cameraPos: [0, 5.4, 35.0], lookAt: [0, 16.5, 60.0], label: 'Prospettiva completa dalla navata centrale' },
    ],
    approachFromPrev: [[0, 4.8, 39.5]],
    dwellSeconds: 30,
  },
  {
    id: 'crociera-rosone-sud',
    phase: 'Interno',
    title: 'Crociera del Transetto: Rosoni Sud (1260) e Nord (1250) con Claire-voie',
    subtitle: 'Trionfo del Gotico Rayonnant di Jean de Chelles e Pierre de Montreuil',
    era: '1250 (Nord) · 1260 (Sud) · Restauro XIX–XXI sec.',
    masters: 'Jean de Chelles · Pierre de Montreuil · Alfred Gérente',
    dimensions: 'Diametro 12,9 m ciascuno · 84 medaglioni (Sud) e 80 (Nord) + Claire-voie',
    source: 'Cathédrale Notre-Dame de Paris · Corpus Vitrearum',
    teaser: 'I due immensi rosoni di 12,9 m con le gallerie vetrate di Profeti, Evangelisti e Re di Giuda.',
    architecture:
      'Alla metà del Duecento, Jean de Chelles nel braccio nord e Pierre de Montreuil in quello sud rivoluzionarono l’architettura aprendo pareti quasi interamente vetrate: ciascun rosone di 12,9 metri di diametro poggia su una galleria traforata inferiore (claire-voie) lunga 13 metri e alta 4,1 metri, alleggerita da pennacchi a quadrilobo.',
    art:
      'A sud, il Rosone del 1260 («Rose du Midi», dono di San Luigi IX) glorifica Cristo in Maestà tra i candelabri dell’Apocalisse («+ CHRISTUS VINCIT · CHRISTUS REGNAT · IMPERAT +») circondato da 84 medaglioni di Apostoli, Martiri, Vergini Sagge e Angeli, sopra la claire-voie dove i quattro Profeti Maggiori portano letteralmente sulle spalle i quattro Evangelisti (ISAIA · S. MATTHAEUS, HIEREMIAS · S. MARCUS, EZECHIEL · S. LUCAS, DANIEL · S. IOANNES). Di fronte a nord, il Rosone del 1250 in blu cobalto di Chartres esalta la Vergine col Bambino («+ AVE MARIA · GRATIA PLENA · DOMINUS TECUM +») tra 80 medaglioni dell’Antico Testamento, sopra la claire-voie con i Re di Giuda e gli stemmi araldici dei gigli d’oro di Francia e dei castelli di Bianca di Castiglia.',
    history:
      'Sopravvissuti miracolosamente illesi al crollo della guglia a pochi metri di distanza nel 2019, i due rosoni del transetto conservano il più prezioso ciclo di vetrate gotiche parigine del XIII secolo.',
    narrationScript:
      'Eccoci alla crociera del transetto, il cuore luminoso di Notre-Dame, dove si fronteggiano due capolavori assoluti del Gotico Rayonnant dal diametro di dodici metri e novanta. Sul lato sud brillano i colori solari rubino e ambra del Rosone del milleduecentosessanta di Pierre de Montreuil: al centro Cristo in Maestà fra i candelabri d’oro con l’iscrizione Christus Vincit, circondato da ottantaquattro medaglioni di Apostoli, Martiri e Vergini Sagge, mentre nella galleria vetrata sottostante i quattro Profeti Maggiori reggono sulle proprie spalle i quattro Evangelisti, simbolo del Nuovo Testamento fondato sull’Antico. Sul lato opposto a nord si accende il blu cobalto di Chartres del Rosone di Jean de Chelles del milleduecentocinquanta, dedicato alla Vergine col Bambino tra ottanta medaglioni di Profeti, Re e Patriarchi, sopra le lancette coi gigli di Francia e i castelli d’oro di Bianca di Castiglia.',
    photoUrl: '/src/assets/images/ortho_south_rose_1796424662646.jpg',
    photoAlt: 'Rilievo ortografico del Rosone Sud con Cristo in Maestà e 84 medaglioni',
    gallery: [
      {
        url: '/src/assets/images/ortho_south_rose_1796424662646.jpg',
        title: 'Rosone Sud (1260 · Ø 12,9 m)',
        alt: 'Rilievo ortografico del Rosone Sud con Cristo in Maestà e 84 medaglioni',
        caption: 'Cristo in Maestà («+ CHRISTUS VINCIT +») tra Apostoli, Martiri, Vergini e Angeli.',
      },
      {
        url: '/src/assets/images/ortho_south_claire_voie_1796424696525.jpg',
        title: 'Claire-voie Sud: Profeti con Evangelisti sulle Spalle',
        alt: 'Galleria vetrata sotto il Rosone Sud con Isaia, Geremia, Ezechiele e Daniele',
        caption: 'Isaia, Geremia, Ezechiele e Daniele sostengono Matteo, Marco, Luca e Giovanni.',
      },
      {
        url: '/src/assets/images/ortho_north_rose_1796424658354.jpg',
        title: 'Rosone Nord (1250 · Blu di Chartres)',
        alt: 'Rilievo ortografico del Rosone Nord con la Vergine col Bambino e 80 medaglioni',
        caption: 'La Vergine in Maestà («+ AVE MARIA · GRATIA PLENA +») fra 80 medaglioni biblici.',
      },
      {
        url: '/src/assets/images/ortho_north_claire_voie_1796424694254.jpg',
        title: 'Claire-voie Nord: Re di Giuda e Araldica Reale',
        alt: 'Galleria vetrata sotto il Rosone Nord con Re di Giuda e scudi di Francia e Castiglia',
        caption: 'Re Davide e Salomone con gli scudi dei gigli di Francia e dei castelli di Castiglia.',
      },
      {
        url: '/src/assets/images/closeup_rose_medallions_1796425756606.jpg',
        title: 'Macro Medaglioni e Grisaille del Duecento',
        alt: 'Fotografia ravvicinata dei medaglioni del XIII secolo con epigrafia latina',
        caption: 'Volti dipinti a grisaille, saldature a stagno e iscrizioni in capitali gotiche.',
      },
    ],
    cameraPos: [0, 7.2, -3.0],
    lookAt: [24.0, 20.5, -3.0],
    dwellAngles: [
      { cameraPos: [8.5, 18.0, -3.0], lookAt: [24.0, 21.5, -3.0], label: 'Primo piano su Rosone Sud e Claire-voie' },
      { cameraPos: [-8.5, 18.0, -3.0], lookAt: [-24.0, 21.5, -3.0], label: 'Primo piano su Rosone Nord e Claire-voie' },
      { cameraPos: [0, 4.4, -3.0], lookAt: [0, 32.2, -3.0], label: 'Volta della crociera a 33 m e riflessi policromi' },
      { cameraPos: [0, 7.2, -3.0], lookAt: [24.0, 20.5, -3.0], label: 'Panoramica dell’intera crociera del transetto' },
    ],
    approachFromPrev: [
      [0, 4.2, 18.0],
      [0, 5.2, 4.0],
    ],
    dwellSeconds: 38,
  },
  {
    id: 'altare-bardet-coro',
    phase: 'Interno',
    title: 'La Vierge de Paris, Altare Maggiore (2024) e Clôture du Chœur',
    subtitle: 'La Vergine del Pilastro (XIV sec.), l’arredo di Bardet e i rilievi policromi del Coro',
    era: 'XIV sec. (Vierge e Clôture) · 1855 (Vetrate Coro) · 2024 (Altare Bardet)',
    masters: 'Pierre de Chelles · Jean Ravy · Louis Steinheil · Guillaume Bardet',
    dimensions: 'Vierge de Paris h 1,80 m · Clôture du Chœur 1300–1351 · Altare in bronzo 2024',
    source: 'Diocesi di Parigi · Cathédrale Notre-Dame de Paris',
    teaser: 'La Vierge du Pilier trecentesca, l’altare in bronzo del 2024, la recinzione policroma e le vetrate del Coro.',
    architecture:
      'Presso il pilastro sud-est della crociera sorge su una colonna gotica «La Vierge de Paris» (Vierge du Pilier), cuore spirituale di Parigi; al centro del presbiterio si staglia il nuovo polo liturgico in bronzo patinato fuso nel 2024 da Guillaume Bardet — altare maggiore, ambone e cattedra arcivescovile — racchiuso dagli stalli lignei intagliati e dalla celebre «Clôture du Chœur» trecentesca.',
    art:
      'Scolpita agli inizi del Trecento con l’elegante hanchement gotico a S e profonde pieghe a V, la Vierge de Paris sorride reggendo il Bambino col globo d’oro e il giglio reale, affiancata dagli Angeli Ceroferari e da Santa Giovanna d’Arco in preghiera. Lungo il perimetro del coro brillano gli altorilievi policromi e dorati della Clôture du Chœur (1300–1351, di Pierre de Chelles, Jean Ravy e Jean Le Bouteiller), mentre nelle alte trifore risplendono le vetrate figurative di Louis Steinheil con San Dionigi, la Vergine Regina del Cielo e San Luigi IX.',
    history:
      'Sopravvissuta intatta accanto alle travi crollate della guglia il 15 aprile 2019, la Vierge de Paris ha accolto il rientro trionfale dei fedeli il 7 dicembre 2024 alla vigilia della consacrazione del nuovo altare.',
    narrationScript:
      'Entriamo nel cuore sacro della cattedrale. Contro il pilastro sud-est veglia La Vierge de Paris, celebre statua del Trecento nota anche come Vierge du Pilier, rimasta miracolosamente illesa a pochi passi dal crollo della guglia nel duemiladiciannove: notate il dolce sorriso, la sinuosa posa gotica ad esse e il Bambino che regge il globo d’oro. Davanti a noi spicca il nuovo arredo liturgico in bronzo scuro realizzato nel duemilaventiquattro da Guillaume Bardet, con l’altare maggiore, l’ambone e la cattedra, fiancheggiato dagli stalli lignei, dagli altorilievi policromi e dorati della Clôture du Chœur del Trecento e, in alto nel cleristorio, dalle vetrate di San Dionigi, della Vergine e di San Luigi Nono.',
    photoUrl: '/src/assets/images/atlas_vierge_de_paris_jeanne_1796451137535.jpg',
    photoAlt: 'La Vierge de Paris (Vierge du Pilier), l’Angelo Ceroferario e Santa Giovanna d’Arco',
    gallery: [
      {
        url: '/src/assets/images/atlas_altar_bardet_liturgical_1796461874402.jpg',
        title: 'Altare Maggiore in Bronzo (2024), Ambone e Cattedra — Guillaume Bardet',
        alt: 'Rilievo fotografico dell’altare maggiore in bronzo patinato, ambone con evangelario, cattedra, candelabri e crocifisso',
        caption: 'Il polo liturgico fuso in bronzo scuro nel 2024: altare a calice con tovaglia ricamata, ambone, cattedra e candelabri dorati.',
        cropRect: [0.015, 0.250, 0.470, 0.620],
      },
      {
        url: '/src/assets/images/atlas_choir_stalls_sanctuary_grilles_1796461878514.jpg',
        title: 'Stalli del Coro in Quercia (1710) e Grilles du Chœur',
        alt: 'Boiseries intagliate degli stalli del Coro e cancellate in ferro battuto dorato con gigli',
        caption: 'Le boiseries barocche di Dugoulon con medaglioni ovali e le cancellate in ferro battuto con gigli dorati.',
        cropRect: [0.004, 0.004, 0.992, 0.484],
      },
      {
        url: '/src/assets/images/atlas_vierge_de_paris_jeanne_1796451137535.jpg',
        title: 'La Vierge de Paris, Angelo Ceroferario e Giovanna d’Arco',
        alt: 'Atlante scultoreo de La Vierge de Paris, Angelo Ceroferario e Santa Giovanna d’Arco',
        caption: 'Hanchement gotico, corona gigliata e sculture devozionali della crociera e del coro.',
        cropRect: [0.020, 0.020, 0.300, 0.960],
      },
      {
        url: '/src/assets/images/statue_galerie_des_rois_cloture_1796425765353.jpg',
        title: 'La Clôture du Chœur (1300–1351)',
        alt: 'Altorilievi policromi e dorati della recinzione del Coro',
        caption: 'Rilievi narrativi policromi e dorati della Vita e delle Apparizioni di Cristo.',
        cropRect: [0.510, 0.080, 0.480, 0.900],
      },
      {
        url: '/src/assets/images/ortho_choir_lancets_1796424662678.jpg',
        title: 'Vetrate Figurative del Coro (Steinheil)',
        alt: 'Rilievo ortografico delle vetrate del Coro con San Dionigi, Maria e San Luigi IX',
        caption: 'Cristo in Gloria nell’oculo sopra San Dionigi, Maria Regina Coeli e San Luigi IX.',
      },
    ],
    cameraPos: [0, 3.1, -8.5],
    lookAt: [1.5, 2.2, -14.5],
    dwellAngles: [
      { cameraPos: [3.2, 2.6, -7.8], lookAt: [5.8, 2.5, -10.2], label: 'Primo piano su La Vierge de Paris (XIV sec.)' },
      { cameraPos: [-3.2, 3.4, -12.2], lookAt: [0.4, 2.1, -16.5], label: 'Altare Maggiore in bronzo di Bardet e Ambone (2024)' },
      { cameraPos: [0, 5.2, -13.5], lookAt: [5.8, 19.5, -26.0], label: 'Clôture du Chœur e vetrate figurative di Steinheil' },
      { cameraPos: [0, 3.6, -13.0], lookAt: [0, 4.0, -26.0], label: 'Asse del Coro verso gli stalli e il santuario' },
    ],
    approachFromPrev: [[0, 4.2, -5.5]],
    dwellSeconds: 34,
  },
  {
    id: 'pieta-croce-gloriosa',
    phase: 'Interno',
    title: 'La Pietà di Nicolas Coustou, il Voto di Luigi XIII e la Croce Gloriosa',
    subtitle: 'I Re di Francia inginocchiati, i 6 Angeli della Passione e la raggiera d’oro',
    era: '1715–1723 (Marmi e Bronzi) · 1993 (Croce Gloriosa)',
    masters: 'Nicolas e Guillaume Coustou · Antoine Coysevox · Marc Couturier',
    dimensions: 'Croce Gloriosa h 8,6 m · Gruppo marmoreo di Carrara · 6 Angeli in bronzo',
    source: 'Cathédrale Notre-Dame de Paris · Diocesi di Parigi',
    teaser: 'La Pietà in marmo di Carrara affiancata da Luigi XIII e Luigi XIV sotto la Croce Gloriosa.',
    architecture:
      'Al culmine dell’asse prospettico, l’emiciclo absidale a cinque campate radiali concentra la luce delle grandi finestre istoriate sul complesso barocco del Voto di Luigi XIII, incorniciato sui sei pilastri del santuario dai sei Angeli della Passione in bronzo scuro con i simboli del sacrificio di Cristo.',
    art:
      'Scolpita in marmo bianco di Carrara da Nicolas Coustou (1723) sopra uno zoccolo con specchiature in marmo rosso di Linguadoca, la Pietà mostra la Vergine col volto rivolto al cielo e le braccia aperte sul corpo di Cristo deposto. Ai suoi fianchi pregano in ginocchio Luigi XIII (opera di Guillaume Coustou, nell’atto di offrire la propria corona su un cuscino d’ermellino) e Luigi XIV (di Antoine Coysevox, con la mano sul cuore), sovrastati dalla monumentale Croce Gloriosa dorata di Marc Couturier.',
    history:
      'Commissionato da Luigi XIV per sciogliere il voto pronunciato dal padre Luigi XIII nel 1638, il complesso divenne nella notte del 15 aprile 2019 il simbolo universale della salvezza di Notre-Dame quando la Croce d’oro e la Pietà apparvero intatte attraverso il fumo.',
    narrationScript:
      'Al termine della prospettiva dell’abside risplende il maestoso complesso del Voto di Luigi Tredicesimo. Al centro, la Pietà scolpita in marmo bianco di Carrara nel millesettecentoventitré da Nicolas Coustou raffigura la Vergine col volto rigato di dolore rivolto al cielo mentre accoglie sulle ginocchia il corpo di Cristo. Ai lati sono inginocchiati i due sovrani di Francia: a sinistra Re Luigi Tredicesimo, scolpito da Guillaume Coustou nell’atto di offrire la propria corona d’oro alla Madonna; a destra il Re Sole Luigi Quattordicesimo, ritratto da Antoine Coysevox con la mano sul cuore. Sui pilastri circostanti vegliano sei Angeli in bronzo con gli strumenti della Passione, mentre in alto brilla la Croce Gloriosa dorata di Marc Couturier, divenuta nel duemiladiciannove l’immagine simbolo della sopravvivenza di Notre-Dame.',
    photoUrl: '/src/assets/images/atlas_pieta_coustou_kings_1796451142529.jpg',
    photoAlt: 'Il Voto di Luigi XIII: Pietà di Nicolas Coustou, Luigi XIII e Luigi XIV in marmo di Carrara',
    gallery: [
      {
        url: '/src/assets/images/atlas_baroque_altar_glory_cross_1796461878262.jpg',
        title: 'Altare Barocco (1723), Croce Gloriosa d’Oro e Candelabri',
        alt: 'Altare barocco in marmo rosso di Linguadoca con cartiglio in bronzo dorato, Croce Gloriosa radiante e candelabri',
        caption: 'Basamento in marmo di Carrara e Linguadoca con cartiglio rocaille dorato, Croce Gloriosa di Couturier e candelabri barocchi.',
        cropRect: [0.498, 0.042, 0.352, 0.922],
      },
      {
        url: '/src/assets/images/atlas_pieta_coustou_kings_1796451142529.jpg',
        title: 'Pietà di Coustou, Luigi XIII e Luigi XIV',
        alt: 'Atlante scultoreo ortografico della Pietà di Nicolas Coustou e dei re inginocchiati',
        caption: 'Il gruppo marmoreo di Carrara del Voto di Luigi XIII con mantelli d’ermellino e corona.',
        cropRect: [0.010, 0.040, 0.350, 0.940],
      },
      {
        url: '/src/assets/images/statue_pieta_coustou_louis_1796425766455.jpg',
        title: 'Vista d’Insieme del Santuario e delle Cancellate dell’Abside',
        alt: 'Prospettiva barocca della Pietà di Coustou tra Luigi XIII e Luigi XIV sotto la Croce Gloriosa',
        caption: 'La scenografia barocca incorniciata dalle cancellate in ferro battuto e dalle vetrate absidali.',
      },
      {
        url: '/src/assets/images/atlas_choir_stalls_sanctuary_grilles_1796461878514.jpg',
        title: 'Cancellate del Santuario e Boiseries Barocche',
        alt: 'Cancellate settecentesche in ferro battuto dorato e stalli lignei intagliati del Coro',
        caption: 'Lance in ferro forgiato con gigli dorati e rosoni d’acanto che delimitano l’emiciclo absidale.',
        cropRect: [0.004, 0.518, 0.992, 0.478],
      },
    ],
    cameraPos: [0, 3.4, -33.2],
    lookAt: [0, 5.2, -42.2],
    dwellAngles: [
      { cameraPos: [-3.2, 2.9, -35.8], lookAt: [0.8, 3.2, -41.5], label: 'Luigi XIII che offre la corona e Pietà di Coustou' },
      { cameraPos: [3.2, 2.9, -35.8], lookAt: [-0.8, 3.2, -41.5], label: 'Luigi XIV di Coysevox e Angeli della Passione' },
      { cameraPos: [0, 4.6, -32.2], lookAt: [0, 14.2, -44.0], label: 'La Croce Gloriosa dorata sotto le vetrate dell’abside' },
      { cameraPos: [0, 3.4, -33.2], lookAt: [0, 5.2, -42.2], label: 'Vista d’insieme del Voto di Luigi XIII' },
    ],
    approachFromPrev: [
      [0, 4.2, -13.0],
      [0, 4.2, -21.0],
      [0, 3.6, -28.0],
    ],
    dwellSeconds: 34,
  },
  {
    id: 'abside-archi-rampanti',
    phase: 'Esterno',
    title: 'Transetto Sud (Portail Saint-Étienne) e Archi Rampanti dell’Abside',
    subtitle: 'Uscita dal Portale di Santo Stefano verso il chevet e la Senna',
    era: '1180–1260 · Giardino 1844',
    masters: 'Pierre de Montreuil · Jean Ravy · Maestri del Gotico Classico',
    dimensions: 'Archi rampanti fino a 15 m di luce · Frontone Transetto l 14,8 m',
    source: 'Cathédrale Notre-Dame de Paris · Ville de Paris',
    teaser: 'Il Portale di Santo Stefano, i soubassements degli Studenti e gli archi rampanti record dell’abside.',
    architecture:
      'Uscendo fisicamente dal Portale Sud del Transetto (Portail Saint-Étienne) appare la maestosa facciata Rayonnant di Pierre de Montreuil con la grande ghimberga traforata di 14,8 metri, i rosoni ciechi e il doppio ordine di arditi archi rampanti dell’abside progettati con una luce record di quasi 15 metri per scavalcare il doppio deambulatorio.',
    art:
      'Sul timpano del Portail Saint-Étienne si leggono su tre registri la predicazione, la lapidazione e la sepoltura di Santo Stefano, mentre lungo gli zoccoli (soubassements) corrono le rarissime scene della «Vie des Étudiants de l’Université de Paris» nel XIII secolo. Attorno al chevet e ai contrafforti si susseguono pinnacoli a gattoni, gargolle di gronda, balaustre a quadrilobi e cornicioni a fogliami affacciati su Square Jean-XXIII.',
    history:
      'Adottati intorno al 1180 e perfezionati nel Trecento da Jean Ravy, questi archi rampanti costituirono la grande rivoluzione ingegneristica che permise di svuotare le pareti delle cattedrali gotiche in favore della luce.',
    narrationScript:
      'Usciamo ora all’aperto attraverso il Portale Sud del Transetto, il Portail Saint-Étienne firmato da Pierre de Montreuil nel milleduecentosessanta. Sul timpano è scolpito il martirio di Santo Stefano, mentre alla base degli stipiti i celebri rilievi raccontano la vita quotidiana degli studenti dell’Università di Parigi nel Duecento, tra banchi, codici e lezioni. Allontanandoci verso i giardini di Square Jean-Ventitré si rivela lo spettacolo ingegneristico dell’abside orientale: gli archi rampanti di Jean Ravy, con una luce libera record di quasi quindici metri, scavalcano in un unico slancio il doppio deambulatorio per scaricare il peso delle volte sui contrafforti esterni coronati da pinnacoli a gattoni.',
    photoUrl: '/src/assets/images/detail_flying_buttresses_1796419422914.jpg',
    photoAlt: 'Archi rampanti gotici e pinnacoli dell’abside orientale di Notre-Dame de Paris',
    gallery: [
      {
        url: '/src/assets/images/detail_flying_buttresses_1796419422914.jpg',
        title: 'Archi Rampanti e Pinnacoli del Chevet',
        alt: 'Archi rampanti dell’abside orientale di Notre-Dame',
        caption: 'Doppio ordine di archi rampanti fino a 15 metri di luce libera sul chevet.',
      },
      {
        url: '/src/assets/images/atlas_transept_tympanums_porte_rouge_1796452490278.jpg',
        title: 'Timpano di Santo Stefano (Portail Saint-Étienne)',
        alt: 'Timpano scolpito del Portale Sud del Transetto con le storie di Santo Stefano',
        caption: 'Predicazione, lapidazione e deposizione di Santo Stefano sotto Cristo benedicente.',
        cropRect: [0.010, 0.030, 0.310, 0.890],
      },
      {
        url: '/src/assets/images/atlas_north_choir_bas_reliefs_soubassement_1796452494946.jpg',
        title: 'Soubassements della Vita degli Studenti (1258)',
        alt: 'Rilievi alla base del transetto sud dedicati agli studenti dell’Università di Parigi',
        caption: 'Il maestro in cattedra e gli scolari medievali negli zoccoli del Portale Sud.',
        cropRect: [0.510, 0.540, 0.470, 0.440],
      },
      {
        url: '/src/assets/images/atlas_gothic_gables_blind_tracery_1796452499199.jpg',
        title: 'Grande Frontone Rayonnant del Transetto (14,8 m)',
        alt: 'Ghimberga traforata di Pierre de Montreuil con rosone cieco centrale',
        caption: 'Trafori gotici, gattoni fogliati e balaustre a quadrilobi della testata sud.',
        cropRect: [0.670, 0.030, 0.310, 0.840],
      },
    ],
    cameraPos: [38, 17, -68],
    lookAt: [0, 21, -40],
    dwellAngles: [
      { cameraPos: [34, 6.5, -5.5], lookAt: [24.2, 6.5, -3.0], label: 'Portail Saint-Étienne e rilievi degli Studenti' },
      { cameraPos: [36, 26, -10], lookAt: [24.0, 32, -3.0], label: 'Ghimberga monumentale traforata di Pierre de Montreuil' },
      { cameraPos: [18, 18, -82], lookAt: [0, 19, -42], label: 'Simmetria radiale del chevet e degli archi rampanti' },
      { cameraPos: [38, 17, -68], lookAt: [0, 21, -40], label: 'Panoramica dell’abside da Square Jean-XXIII' },
    ],
    approachFromPrev: [
      [0, 4.2, -22.0],
      [0, 4.2, -12.0],
      [0, 3.0, -3.0],
      [14.0, 2.8, -3.0],
      [24.0, 2.7, -3.0],
      [33.0, 3.2, -3.0],
      [42.0, 12.0, -34.0],
    ],
    dwellSeconds: 34,
  },
  {
    id: 'muro-nord-porte-rouge',
    phase: 'Esterno',
    title: 'Muro Nord del Coro: La Porte Rouge, Bassorilievi (1320) e Portail du Cloître',
    subtitle: 'I tesori scolpiti del lato nord tra il Chiostro e la Senna',
    era: '1250 (Portail du Cloître) · 1270 (Porte Rouge) · c. 1320 (Bassorilievi)',
    masters: 'Jean de Chelles · Pierre de Montreuil · Jean Ravy',
    dimensions: '7 tavole scolpite sul muro nord · Portale dei Canonici · Frontone Nord 14,8 m',
    source: 'Cathédrale Notre-Dame de Paris · Monument Historique',
    teaser: 'I sette grandi bassorilievi mariani del 1320, la Porte Rouge di San Luigi IX e il Miracolo di Teofilo.',
    architecture:
      'Lungo il fianco settentrionale esterno del Coro e sul braccio nord del Transetto, il perimetro delle cappelle è scandito da ghimberghe Rayonnant, contrafforti a pinnacoli, cornicioni fogliati e balaustre a quadrilobi che proteggono un vero museo scultoreo a cielo aperto affacciato sull’antico quartiere dei canonici.',
    art:
      'Tra i contrafforti nord del Coro si susseguono i sette grandi bassorilievi trecenteschi (c. 1320) dedicati alla Dormitio Virginis, al corteo funebre, all’Assunzione in mandorla sorretta dagli angeli e al Trionfo di Maria. Accanto si apre «La Porte Rouge» (1270), riconoscibile dai battenti rosso carminio con ferramenta dorata e dagli archivolti a pampini di vite, nel cui timpano re San Luigi IX e Margherita di Provenza pregano in ginocchio sotto l’Incoronazione della Vergine. Poco oltre, il Portail du Cloître (1250) di Jean de Chelles narra la leggenda del chierico Teofilo salvato da Maria.',
    history:
      'Riservata ai canonici del capitolo per accedere dal chiostro al coro, La Porte Rouge conserva l’autentica raffigurazione duecentesca della coppia reale francese di San Luigi IX e Margherita.',
    narrationScript:
      'Aggiriamo l’abside verso il lato nord, spesso meno conosciuto ma ricchissimo di capolavori scultorei. Lungo le mura esterne del Coro, incastonati tra i contrafforti sotto delicate arcate trilobate, ammiriamo i sette grandi bassorilievi trecenteschi dedicati alla Dormizione, al Corteo funebre e all’Assunzione in cielo della Vergine Maria. Subito accanto si apre La Porte Rouge del milleduecentosettanta, antico ingresso riservato ai canonici: sopra i battenti rosso carminio, il timpano scolpito mostra Cristo e la Vergine incoronati dall’angelo tra Re San Luigi Nono e la Regina Margherita di Provenza inginocchiati. Proseguendo verso la testata del Transetto Nord incontriamo il Portail du Cloître di Jean de Chelles, famoso per il timpano col Miracolo di Teofilo.',
    photoUrl: '/src/assets/images/atlas_north_choir_bas_reliefs_soubassement_1796452494946.jpg',
    photoAlt: 'Bassorilievi trecenteschi del Muro Nord del Coro di Notre-Dame',
    gallery: [
      {
        url: '/src/assets/images/atlas_north_choir_bas_reliefs_soubassement_1796452494946.jpg',
        title: 'Bassorilievi del Muro Nord del Coro (c. 1320)',
        alt: 'Sette tavole scolpite della Dormitio e Assunzione di Maria lungo il muro nord del coro',
        caption: 'Dormitio Virginis, Assunzione in mandorla e Trionfo celeste tra i contrafforti.',
        cropRect: [0.010, 0.020, 0.980, 0.490],
      },
      {
        url: '/src/assets/images/atlas_transept_tympanums_porte_rouge_1796452490278.jpg',
        title: 'La Porte Rouge (1270) e Portail du Cloître (1250)',
        alt: 'Dettaglio de La Porte Rouge con San Luigi IX e del Timpano di Teofilo al Transetto Nord',
        caption: 'Battenti carminio, archivolti a vite, San Luigi IX e il Miracolo di Teofilo.',
        cropRect: [0.340, 0.030, 0.650, 0.890],
      },
      {
        url: '/src/assets/images/atlas_balustrades_friezes_masonry_1796452498820.jpg',
        title: 'Balaustre, Fregi a Fogliami e Conci Luteziani',
        alt: 'Cornicioni scolpiti e balaustre a quadrilobi lungo le mura perimetrali',
        caption: 'La raffinata modanatura Rayonnant delle cappelle laterali nord.',
        cropRect: [0.005, 0.350, 0.990, 0.304],
      },
    ],
    cameraPos: [-32.0, 6.2, -19.5],
    lookAt: [-21.0, 5.8, -20.5],
    dwellAngles: [
      { cameraPos: [-30.0, 5.2, -32.0], lookAt: [-21.0, 5.2, -28.0], label: 'I sette bassorilievi mariani del 1320 sul Coro' },
      { cameraPos: [-28.5, 3.8, -19.0], lookAt: [-21.5, 3.6, -19.0], label: 'La Porte Rouge dei Canonici (1270)' },
      { cameraPos: [-36.0, 7.6, -3.0], lookAt: [-24.2, 7.2, -3.0], label: 'Portail du Cloître e Miracolo di Teofilo (Transetto Nord)' },
      { cameraPos: [-32.0, 15.0, -14.0], lookAt: [-22.0, 18.0, -12.0], label: 'Ghimberghe e contrafforti nord del Transetto' },
    ],
    approachFromPrev: [
      [10.0, 16.0, -84.0],
      [-28.0, 14.0, -68.0],
      [-34.0, 8.0, -36.0],
    ],
    dwellSeconds: 36,
  },
  {
    id: 'tetti-piombo-croix-chevet',
    phase: 'Esterno',
    title: 'Coperture in Piombo, Crête de Faîtage, Lucarnes e Croix du Chevet',
    subtitle: 'Le 1.300 querce della «Forêt», le tables de plomb e la croce sull’abside',
    era: 'XIII sec. · 1860 (Viollet-le-Duc) · Ricostruzione 2023–2024',
    masters: 'Eugène Viollet-le-Duc · Philippe Villeneuve · Maestri Couvreurs-Ornemanistes',
    dimensions: 'Tables de plomb fuso su sabbia · Crête alta 1,3 m · 16 Lucarnes · Croix du Chevet h 12 m',
    source: 'Établissement public Rebâtir Notre-Dame de Paris',
    teaser: 'Il manto di piombo ricostruito all’identico sopra la «Forêt» con crête dorata e Croix du Chevet.',
    architecture:
      'Sopra la spettacolare carpenteria in quercia massiccia soprannominata «La Forêt», le falde inclinate di Navata, Coro, Transetto e Abside sono protette da migliaia di grandi lastre in piombo fuso su sabbia («tables de plomb») unite da listelli cilindrici verticali («ourlets») e bordate da grondaie perimetrali («chéneaux»).',
    art:
      'Lungo tutta la linea di colmo svetta la celebre «Crête de faîtage» progettata nel 1860 da Viollet-le-Duc: un merletto continuo alto 1,3 metri in piombo sbalzato con archetti trilobati, foglie d’edera, fiori e punte a giglio dorate, accompagnato dalle sedici grandi «lucarnes» gotiche a gugliette (épis) e dalla monumentale «Croix du Chevet» alta 12 metri sulla punta orientale dell’abside con raggiera solare in oro zecchino.',
    history:
      'Distrutta dalle fiamme del 15 aprile 2019 insieme alla «Forêt», l’intera copertura è stata ricostruita nel 2023–2024 con le tecniche medievali dell’ascia da carpentiere e della fusione su sabbia, ricollocando l’originale Croix du Chevet sopravvissuta all’incendio.',
    narrationScript:
      'Saliamo ora sopra le coperture di Notre-Dame, ricostruite tra il duemilaventitré e il duemilaventiquattro esattamente com’erano prima dell’incendio. Sotto questo manto argentato riposa La Forêt, l’antica carpenteria in legno di quercia ricreata con asce tradizionali medievali. La copertura è composta da migliaia di lastre di piombo fuso su sabbia, chiamate tables de plomb, giuntate da listelli cilindrici impermeabili e scandite da sedici lucarnes gotiche. Lungo tutto il colmo corre la preziosa crête de faîtage disegnata da Viollet-le-Duc, un traforo di piombo sbalzato a foglie e gigli dorati, che culmina sull’abside nella monumentale Croix du Chevet alta dodici metri con la sua raggiera d’oro.',
    photoUrl: '/src/assets/images/detail_spire_apostles_1796419423886.jpg',
    photoAlt: 'Crête de faîtage dorata e tables de plomb della copertura di Notre-Dame',
    gallery: [
      {
        url: '/src/assets/images/detail_spire_apostles_1796419423886.jpg',
        title: 'Tables de Plomb, Crête de Faîtage e Lucarnes',
        alt: 'Lastre di piombo fuso su sabbia e cresta di colmo a gigli dorati',
        caption: 'Giunti cilindrici (ourlets) e merletto continuo in piombo sbalzato a punte d’oro.',
      },
      {
        url: '/src/assets/images/atlas_gothic_gables_blind_tracery_1796452499199.jpg',
        title: 'Ghimberghe e Pinnacoli sopra i Tetti in Piombo',
        alt: 'Corone di ghimberghe e archi rampanti attorno alla copertura in piombo',
        caption: 'Dialogo tra il coronamento lapideo e i pinnacoli in piombo dell’abside.',
        cropRect: [0.020, 0.050, 0.300, 0.800],
      },
      {
        url: '/src/assets/images/atlas_spire_copper_statues_1796451145296.jpg',
        title: 'Maestria degli Ornemanistes del Piombo e del Rame',
        alt: 'Dettaglio delle sculture e dei trafori lavorati a sbalzo a mano',
        caption: 'Lavorazione a sbalzo su forme di legno delle decorazioni a fogliami e statue.',
        cropRect: [0.740, 0.020, 0.250, 0.960],
      },
    ],
    cameraPos: [16.0, 49.0, -36.0],
    lookAt: [0, 44.0, -22.0],
    dwellAngles: [
      { cameraPos: [14.0, 50.0, -44.0], lookAt: [0, 47.0, -41.0], label: 'La Croix du Chevet (12 m) sopra l’emiciclo dell’abside' },
      { cameraPos: [18.0, 47.5, -14.0], lookAt: [0, 42.5, -14.0], label: 'Crête de faîtage, lucarnes e tables de plomb del Coro' },
      { cameraPos: [18.0, 48.0, 18.0], lookAt: [0, 42.5, 18.0], label: 'Copertura della Navata, ourlets e grondaie' },
      { cameraPos: [16.0, 49.0, -36.0], lookAt: [0, 44.0, -22.0], label: 'Vista d’insieme delle coperture in piombo' },
    ],
    approachFromPrev: [
      [-34.0, 24.0, -24.0],
      [-32.0, 44.0, -34.0],
      [-14.0, 52.0, -48.0],
      [8.0, 52.0, -46.0],
    ],
    dwellSeconds: 32,
  },
  {
    id: 'guglia-apostoli',
    phase: 'Esterno',
    title: 'La Guglia (Flèche, 96 m), i Dodici Apostoli e il Gallo Dorato 2024',
    subtitle: 'Il capolavoro di Viollet-le-Duc rinato nel cielo di Parigi',
    era: '1859 · Ricostruzione 2023–2024',
    masters: 'Eugène Viollet-le-Duc · Adolphe-Victor Geoffroy-Dechaume · Philippe Villeneuve',
    dimensions: 'Altezza 96 m · 500 t di quercia · 250 t di piombo · 16 statue in rame sbalzato',
    source: 'Établissement public Rebâtir Notre-Dame de Paris',
    teaser: 'Guglia ottagonale traforata coronata dal Gallo d’oro 2024 e custodita dagli Apostoli in rame.',
    architecture:
      'Innalzata sopra l’incrocio tra navata e transetto, la Flèche svetta a 96 metri su un’audace carpenteria in quercia rivestita di piombo sbalzato con due gallerie ottagonali traforate a ghimberghe e rosoni, culminando nell’alta cuspide rivestita a scaglie di piombo embricate (écailles de plomb) e coronata dalla Corona di Spine, dalla croce e dal nuovo Gallo d’oro.',
    art:
      'Lungo i quattro spigoli della base discendono i 12 Apostoli e i 4 simboli alati del Tetramorfo in rame patinato verde modellati da Geoffroy-Dechaume: undici guardano la città, mentre San Tommaso — scolpito con i tratti di Viollet-le-Duc e il regolo «EVLD» — volge lo sguardo verso l’alto ammirando la propria guglia. In cima brilla il nuovo Gallo-Reliquiario d’oro 24 carati (2024) dalle ali a forma di fiamme di fenice, disegnato da Philippe Villeneuve.',
    history:
      'Smontata per dissesti nel 1786 la guglia medievale, Viollet-le-Duc eresse questa freccia neogotica nel 1859. Dopo il crollo tragico del 15 aprile 2019, la sua rinascita nel cuore di Parigi nel 2024 è diventata l’emblema mondiale della ricostruzione.',
    narrationScript:
      'Al centro esatto della crociera svetta fino a novantasei metri la celebre Guglia di Viollet-le-Duc, ricostruita all’identico in quercia e piombo nel duemilaventiquattro. Alla sua base vegliano sedici statue in rame patinato verde: i quattro simboli alati degli Evangelisti e i dodici Apostoli. Osservate San Tommaso, patrono degli architetti: ha il volto stesso di Eugène Viollet-le-Duc e regge un regolo con le sue iniziali, unico a voltarsi indietro per contemplare la guglia. Salendo oltre i due ordini ottagonali traforati e le scaglie embricate in piombo, raggiungiamo la vetta con la Corona di Spine, la croce e il nuovo Gallo d’oro del duemilaventiquattro disegnato da Philippe Villeneuve con ali di fiamma come una fenice.',
    photoUrl: '/src/assets/images/detail_spire_apostles_1796419423886.jpg',
    photoAlt: 'Trafori in piombo sbalzato, Apostoli in rame e Gallo d’oro della Guglia di Viollet-le-Duc',
    gallery: [
      {
        url: '/src/assets/images/detail_spire_apostles_1796419423886.jpg',
        title: 'La Guglia (96 m), Apostoli e Gallo d’Oro 2024',
        alt: 'Ordini traforati della Flèche, Apostoli in rame e Gallo d’oro sulla vetta',
        caption: 'I due piani ottagonali aperti della guglia coronati dal nuovo Coq doré 2024.',
      },
      {
        url: '/src/assets/images/atlas_spire_copper_statues_1796451145296.jpg',
        title: 'San Tommaso (Viollet-le-Duc), Apostoli e Tetramorfo',
        alt: 'Statue in rame verde della guglia con San Tommaso e i simboli degli Evangelisti',
        caption: 'San Tommaso col regolo EVLD, gli Apostoli e i quattro esseri alati del Tetramorfo.',
        cropRect: [0.010, 0.020, 0.240, 0.960],
      },
      {
        url: '/src/assets/images/detail_flying_buttresses_1796419422914.jpg',
        title: 'Scorcio Aereo su Archi Rampanti e Coperture',
        alt: 'Vista d’insieme degli archi rampanti e della Flèche di Notre-Dame',
        caption: 'Dialogo strutturale tra gli archi rampanti e la flèche centrale.',
      },
    ],
    cameraPos: [22.0, 62.0, 18.0],
    lookAt: [0, 62.0, -3.0],
    dwellAngles: [
      { cameraPos: [11.5, 47.5, 7.5], lookAt: [1.5, 46.5, -1.5], label: 'San Tommaso (Viollet-le-Duc) e gli Apostoli in rame' },
      { cameraPos: [-18.0, 66.0, 12.0], lookAt: [0, 64.0, -3.0], label: 'Trafori in piombo sbalzato e scaglie ottagonali' },
      { cameraPos: [12.0, 91.5, 12.0], lookAt: [0, 93.0, -3.0], label: 'La vetta a 96 m col Gallo d’oro 2024 ad ali di fiamma' },
      { cameraPos: [22.0, 62.0, 18.0], lookAt: [0, 62.0, -3.0], label: 'Profilo slanciato della Flèche sul cielo di Parigi' },
    ],
    approachFromPrev: [
      [22.0, 55.0, -18.0],
      [26.0, 62.0, 8.0],
    ],
    dwellSeconds: 34,
  },
  {
    id: 'galleria-chimere',
    phase: 'Esterno',
    title: 'Galleria delle Chimere (46 m) e Panorama sull’Île de la Cité e la Senna',
    subtitle: 'Le Stryge, la campana Emmanuel e lo sguardo eterno su Parigi UNESCO',
    era: 'XII–XXI secolo · Chimere 1844–1864 · UNESCO 1991',
    masters: 'Eugène Viollet-le-Duc · Victor Pyanet · Patrimonio Mondiale UNESCO',
    dimensions: 'Quota balaustra 46 m · 56 chimere · Campana Emmanuel 13 t · 2 rami della Senna',
    source: 'Centre des Monuments Nationaux · UNESCO · Notre-Dame de Paris',
    teaser: 'Le Stryge affacciato sulle torri a 46 m, poi volo panoramico sulla nave di pietra e la Senna.',
    architecture:
      'A 46 metri d’altezza, sopra la Grande Galleria a colonnette traforate, la balaustra in pietra della Galleria delle Chimere abbraccia le due torri campanarie (la torre sud custodisce il grande bourdon Emmanuel da 13 tonnellate del 1681). Allontanandoci in quota si abbraccia l’intera pianta a croce latina adagiata come un vascello sull’Île de la Cité.',
    art:
      'Tra le 56 chimere ottocentesche domina il celebre «Le Stryge», creatura alata e cornuta che poggia il mento tra i palmi delle mani contemplando i tetti e i ponti di Parigi; a differenza delle vere gargolle di scarico idrico, le chimere sono sculture contemplative nate sotto l’influsso del romanzo «Notre-Dame de Paris» di Victor Hugo (1831).',
    history:
      'Da oltre ottocentosessant’anni Notre-Dame è il fulcro spirituale, artistico e civile di Parigi. Concluso il tour guidato, puoi continuare a esplorare liberamente ogni angolo dell’interno e dell’esterno in 3D.',
    narrationScript:
      'Concludiamo il nostro viaggio a quarantasei metri d’altezza sulla Galleria delle Chimere. Affacciato alla balaustra tra le torri campanarie — dove nella torre sud risuona lo storico bourdon Emmanuel da tredici tonnellate — siede il celebre Stryge, il demone alato ideato da Viollet-le-Duc nell’Ottocento che poggia il mento tra le mani osservando Parigi, ispirato dal romanzo di Victor Hugo. Ora ci allontaniamo in volo panoramico sopra i due rami della Senna e i suoi ponti storici per abbracciare un’ultima volta l’intera cattedrale, cuore millenario dell’Île de la Cité. Il tour guidato è terminato: potete ora esplorare liberamente ogni dettaglio di Notre-Dame.',
    photoUrl: '/src/assets/images/detail_chimeras_gargoyles_1796419422350.jpg',
    photoAlt: 'Le Stryge e le chimere gotiche affacciate sulla balaustra a 46 metri',
    gallery: [
      {
        url: '/src/assets/images/detail_chimeras_gargoyles_1796419422350.jpg',
        title: 'Le Stryge sulla Galleria delle Chimere (46 m)',
        alt: 'Le Stryge affacciato sulla balaustra delle torri verso i tetti di Parigi',
        caption: 'Il celebre Stryge alato e cornuto che contempla Parigi tra le due torri.',
      },
      {
        url: '/src/assets/images/atlas_spire_copper_statues_1796451145296.jpg',
        title: 'Dettaglio Scultoreo di Le Stryge',
        alt: 'Rilievo ravvicinato di Le Stryge e delle sculture sommitali',
        caption: 'Ali nervate, corna ricurve e sguardo ironico sulla città da 46 metri di quota.',
        cropRect: [0.500, 0.020, 0.240, 0.960],
      },
      {
        url: '/src/assets/images/detail_spire_apostles_1796419423886.jpg',
        title: 'La Nave di Pietra e Tetti in Piombo visti dall’Alto',
        alt: 'Le coperture in piombo e la cresta dorata nel panorama sull’Île de la Cité',
        caption: 'L’intera croce latina di Notre-Dame tra Rive Gauche, Rive Droite e Senna.',
      },
    ],
    cameraPos: [-24.5, 48.5, 73.5],
    lookAt: [-16.0, 47.0, 64.5],
    dwellAngles: [
      { cameraPos: [-24.5, 48.5, 73.5], lookAt: [-16.0, 47.0, 64.5], label: 'Primo piano su Le Stryge e le chimere della torre nord' },
      { cameraPos: [22.0, 50.0, 78.0], lookAt: [14.0, 48.0, 62.0], label: 'Torre campanaria sud della campana Emmanuel' },
      { cameraPos: [52.0, 58.0, 96.0], lookAt: [0, 28.0, 12.0], label: 'Volo panoramico verso i ponti sulla Senna' },
      { cameraPos: [84.0, 66.0, 84.0], lookAt: [0, 26.0, 0], label: 'Panorama UNESCO sull’Île de la Cité e Parigi' },
    ],
    approachFromPrev: [
      [28.0, 56.0, 44.0],
      [28.0, 53.0, 70.0],
      [8.0, 51.0, 78.0],
      [-14.0, 49.5, 76.5],
    ],
    dwellSeconds: 32,
  },
];

/**
 * Contextual gaze/proximity detector for free exploration:
 * determines which of the architectural landmarks the visitor is currently viewing.
 */
export function detectViewedLandmark(
  x: number,
  y: number,
  z: number,
  dirX: number,
  dirY: number,
  dirZ: number
): TourStop {
  const inside =
    (Math.abs(x) <= 22.5 && z >= -40 && z <= 62.2 && y < 33.5) ||
    (z < -40 && Math.hypot(x, z + 40) <= 22.0 && y < 33.5);

  let bestStop = GUIDED_TOUR_STOPS[0];
  let bestScore = -Infinity;

  for (let i = 0; i < GUIDED_TOUR_STOPS.length; i++) {
    const stop = GUIDED_TOUR_STOPS[i];
    const stopIsInside = stop.phase === 'Interno';
    // Strongly prefer stops matching whether the user is currently inside or outside
    const phaseBonus = stopIsInside === inside ? 3.2 : -2.5;

    const tx = stop.lookAt[0] - x;
    const ty = stop.lookAt[1] - y;
    const tz = stop.lookAt[2] - z;
    const dist = Math.hypot(tx, ty, tz) || 1;
    const dot = (tx * dirX + ty * dirY + tz * dirZ) / dist;

    // Combine gaze alignment with proximity to both the stop's viewpoint and subject
    const camDist = Math.hypot(
      stop.cameraPos[0] - x,
      stop.cameraPos[1] - y,
      stop.cameraPos[2] - z
    );
    const proxScore = 1 / (1 + camDist * 0.025) + 1 / (1 + dist * 0.022);
    const score = phaseBonus + dot * 2.1 + proxScore * 1.45;

    if (score > bestScore) {
      bestScore = score;
      bestStop = stop;
    }
  }

  return bestStop;
}

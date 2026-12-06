import type { ArchitecturalDetail } from './architecturalDetails';
import { PANTHEON_ATLAS_URLS } from '../scene/pantheon/textures';

export const PANTHEON_DETAILS: ArchitecturalDetail[] = [
  {
    id: 'pronaos-agrippa',
    title: 'Pronao Corinzio Ottastilo e Iscrizione di Marco Agrippa',
    era: '118–128 d.C. · Dedica originale 27 a.C.',
    master: 'Imperatore Adriano · Apollodoro di Damasco (attr.)',
    dimension: 'Larghezza 34,2 m · 16 colonne alte 14,15 m',
    imageUrl: PANTHEON_ATLAS_URLS.pronaosMasonry,
    cropRect: [0.004, 0.006, 0.490, 0.488],
    imageAlt:
      'Tavola ortografica del Pronao del Pantheon con iscrizione M·AGRIPPA·L·F·COS·TERTIVM·FECIT, laterizi romani, graniti egizi e capitello corinzio',
    summary:
      'Il prospetto classico del Pantheon conserva sul fregio in marmo pentelico la celebre epigrafe in lettere bronzee «M·AGRIPPA·L·F·COS·TERTIVM·FECIT» («Marco Agrippa, figlio di Lucio, console per la terza volta, costruì»), voluta da Adriano in omaggio al fondatore del tempio originario del 27 a.C.',
    craftNote:
      'Le sedici colonne monolitiche del pronao pesano circa 60 tonnellate ciascuna e furono trasportate dall’Egitto: le otto anteriori sono in granito grigio del Mons Claudianus, mentre le otto posteriori in granito rosa di Assuan, coronate da capitelli corinzi in marmo bianco.',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 7.2, 62],
      yaw: 0,
      pitch: 0.16,
      toastLabel: 'Dettaglio 3D — Pronao Corinzio e Iscrizione di Agrippa',
    },
  },
  {
    id: 'bronze-doors-oculus',
    title: 'Porte Bronzee Romane del II Secolo e Transenna Traforata',
    era: 'ca. 125 d.C. · Restauro Pio IV (1563)',
    master: 'Fonditori imperiali dell’età di Adriano',
    dimension: 'Altezza 7,53 m · Larghezza 4,45 m · Bronzo fuso',
    imageUrl: PANTHEON_ATLAS_URLS.bronzeDoorsOculus,
    cropRect: [0.004, 0.006, 0.490, 0.488],
    imageAlt:
      'Porte bronzee antiche del Pantheon, lastre di piombo della cupola, pavimento in opus sectile e sampietrini',
    summary:
      'Le monumentali porte a doppio battente che immettono nella Rotonda rappresentano il più antico e meglio conservato portale in bronzo dell’antichità romana ancora in situ, complete di borchie emisferiche, battenti ad anello e grata geometrica superiore (transenna).',
    craftNote:
      'Nonostante il peso di circa 20 tonnellate, i due battenti ruotano su perni bronzei perfettamente bilanciati all’interno del fornice rivestito in marmo bianco.',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 3.6, 36.2],
      yaw: 0,
      pitch: 0.1,
      toastLabel: 'Dettaglio 3D — Porte Bronzee Romane e Fornice',
    },
  },
  {
    id: 'dome-coffers-oculus',
    title: 'Cupola Emisferica a 140 Cassettoni e Oculo Zenitale',
    era: '118–128 d.C.',
    master: 'Ingegneri imperiali di Adriano',
    dimension: 'Diametro 43,30 m · Oculo 8,90 m · 5 ordini × 28 cassettoni',
    imageUrl: PANTHEON_ATLAS_URLS.interiorMarbles,
    cropRect: [0.004, 0.506, 0.490, 0.488],
    imageAlt:
      'Interno marmoreo del Pantheon, ordine attico, cassettoni graduati della cupola ed edicole corinzie',
    summary:
      'La più grande cupola in calcestruzzo romano non armato della storia inscrive una sfera perfetta di 43,3 metri di diametro. Cinque anelli concentrici di 28 cassettoni (140 in totale) alleggeriscono la calotta e guidano lo sguardo verso l’oculo aperto di 8,9 metri.',
    craftNote:
      'Gli ingegneri romani graduarono la densità degli inerti dal travertino e tufo alla base fino alla leggerissima pietra pomice vulcanica attorno all’anello bronzeo dell’oculo.',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 2.2, 5.5],
      yaw: 0,
      pitch: 1.02,
      toastLabel: 'Dettaglio 3D — Cupola a 140 Cassettoni e Oculo',
    },
  },
  {
    id: 'opus-sectile-floor',
    title: 'Pavimento Policromo Imperiale in Opus Sectile',
    era: 'II secolo d.C. · Restauro 1873',
    master: 'Marmorari imperiali di Roma',
    dimension: 'Superficie 1.470 m² · Pendenza convessa drenante',
    imageUrl: PANTHEON_ATLAS_URLS.bronzeDoorsOculus,
    cropRect: [0.004, 0.506, 0.490, 0.488],
    imageAlt: 'Pavimento geometrico originale del Pantheon in porfido rosso, giallo antico e pavonazzetto',
    summary:
      'Il pavimento della Rotonda conserva lo schema geometrico originale dell’età adrianea: una scacchiera di grandi quadrati alternati a dischi (tondi) in porfido rosso egiziano, marmo giallo antico di Numidia, pavonazzetto frigio e granito grigio.',
    craftNote:
      'La pavimentazione è leggermente convessa al centro e dotata di ventidue fori di scolo che smaltiscono l’acqua piovana caduta attraverso l’oculo aperto.',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 3.4, 10.5],
      yaw: 0,
      pitch: -0.45,
      toastLabel: 'Dettaglio 3D — Pavimento Policromo in Opus Sectile',
    },
  },
  {
    id: 'high-altar-santa-maria',
    title: 'Altare Maggiore — Basilica di Santa Maria ad Martyres',
    era: '609 d.C. (consacrazione) · Sistemazione 1713–1720',
    master: 'Alessandro Specchi · Icona bizantina del VII secolo',
    dimension: 'Abside meridionale · Gloria dorata e altare in marmi policromi',
    imageUrl: PANTHEON_ATLAS_URLS.altarRaphael,
    cropRect: [0.004, 0.006, 0.492, 0.488],
    imageAlt:
      'Altare Maggiore del Pantheon con icona della Madonna del Pantheon, Tomba di Raffaello, Tomba Reale e statue classiche',
    summary:
      'Nel 609 papa Bonifacio IV consacrò il tempio romano a Santa Maria ad Martyres, salvandolo dalle spoliazioni medievali. Nell’abside meridionale l’Altare Maggiore custodisce la copia dell’icona bizantina della Madonna col Bambino entro una raggiera barocca dorata sorretta da angeli marmorei.',
    craftNote:
      'Il presbiterio è incorniciato da due colossali colonne scanalate in marmo giallo antico e illuminato da sei alti candelabri in bronzo dorato.',
    cameraFocus: {
      mode: 'explore',
      pos: [0, 2.5, -10.2],
      yaw: 0,
      pitch: 0.14,
      toastLabel: 'Dettaglio 3D — Altare Maggiore di Santa Maria ad Martyres',
    },
  },
  {
    id: 'raphael-tomb',
    title: 'Tomba di Raffaello Sanzio e Madonna del Sasso',
    era: '1520 · Epigrafe di Pietro Bembo',
    master: 'Lorenzetto (Lorenzo Lotti) · Raffaello da Urbino',
    dimension: 'Terza edicola a sinistra · Sarcofago antico in marmo bianco',
    imageUrl: PANTHEON_ATLAS_URLS.altarRaphael,
    cropRect: [0.504, 0.006, 0.492, 0.488],
    imageAlt: 'Tomba di Raffaello Sanzio con sarcofago romano, statua della Madonna del Sasso ed epigrafe latina',
    summary:
      'Per sua espressa volontà, Raffaello Sanzio fu sepolto nel Pantheon il 6 aprile 1520. Sotto la statua marmorea della Madonna del Sasso scolpita dal discepolo Lorenzetto, un sarcofago romano accoglie le spoglie del maestro accanto all’epitaffio di Pietro Bembo: «Qui giace Raffaello: da lui, quando visse, la natura temette d’esser vinta, ora che è morto, teme di morire».',
    craftNote:
      'Le otto edicole che ritmano i pilastri della Rotonda alternano timpani triangolari e curvilinei su colonnette in porfido rosso e giallo antico.',
    cameraFocus: {
      mode: 'explore',
      pos: [11.2, 2.3, 4.8],
      yaw: -1.16,
      pitch: 0.12,
      toastLabel: 'Dettaglio 3D — Tomba di Raffaello Sanzio (1520)',
    },
  },
  {
    id: 'royal-tombs-melozzo',
    title: 'Tombe dei Re d’Italia e Annunciazione di Melozzo da Forlì',
    era: '1480 ca. (affresco) · 1878–1900 (tombe reali)',
    master: 'Melozzo da Forlì · Manfredo Manfredi · Giuseppe Sacconi',
    dimension: 'Esedre Est e Ovest · Bronzo scuro e marmi policromi',
    imageUrl: PANTHEON_ATLAS_URLS.frescoesDetails,
    cropRect: [0.088, 0.006, 0.324, 0.488],
    imageAlt:
      'Affresco rinascimentale dell’Annunciazione di Melozzo da Forlì, fregio a ghirlande, volta del fornice e candelabri dorati',
    summary:
      'Dall’Unità d’Italia il Pantheon è il sacrario dei sovrani di Casa Savoia: nell’esedra orientale riposa Vittorio Emanuele II («Padre della Patria»), in quella occidentale Umberto I e la regina Margherita. Le cappelle laterali custodiscono preziosi affreschi rinascimentali tra cui l’Annunciazione di Melozzo da Forlì.',
    craftNote:
      'La continuità tra antichità romana, Rinascimento e storia nazionale rende la Rotonda un unicum vivente lungo quasi due millenni.',
    cameraFocus: {
      mode: 'explore',
      pos: [10.5, 2.4, 0],
      yaw: -Math.PI / 2,
      pitch: 0.1,
      toastLabel: 'Dettaglio 3D — Tomba di Vittorio Emanuele II e Cappelle',
    },
  },
  {
    id: 'piazza-fountain-obelisk',
    title: 'Piazza della Rotonda, Fontana del Pantheon e Obelisco di Ramses II',
    era: 'XIII sec. a.C. (Obelisco) · 1575 (Fontana) · 1711 (Innalzamento)',
    master: 'Giacomo della Porta · Filippo Barigioni',
    dimension: 'Obelisco 6,34 m in granito rosso · Altezza totale 14,5 m',
    imageUrl: PANTHEON_ATLAS_URLS.fontanaSculptures,
    cropRect: [0.004, 0.006, 0.492, 0.580],
    imageAlt:
      'Tavola scultorea della Fontana del Pantheon in marmo Porta Santa con mascheroni, delfini, stemma di Clemente XI, scogliera, geroglifici di Ramses II e stella papale',
    summary:
      'Al centro di Piazza della Rotonda sorge la fontana in marmo rosato di Porta Santa disegnata nel 1575 da Giacomo della Porta, ornata da mascheroni grotteschi e delfini. Nel 1711 papa Clemente XI vi fece innalzare l’antico obelisco egizio di Ramses II proveniente dal vicino tempio di Iside al Campo Marzio.',
    craftNote:
      'Le facciate ocra e terracotta con persiane verdi dei palazzi barocchi circostanti e i sampietrini in basalto vulcanico creano una delle scenografie urbane più celebri di Roma.',
    cameraFocus: {
      mode: 'explore',
      pos: [12.5, 4.2, 74],
      yaw: 0.72,
      pitch: 0.08,
      toastLabel: 'Dettaglio 3D — Fontana del Pantheon e Obelisco di Ramses II',
    },
  },
];

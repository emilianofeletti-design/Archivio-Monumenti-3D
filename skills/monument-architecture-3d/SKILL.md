# Skill: Architettura 3D & Prevenzione Difetti Geometrici (Scala 1:1)

Questa skill raccoglie tutte le regole strutturali e le soluzioni ai problemi geometrici emersi durante la creazione e il perfezionamento di **Notre-Dame de Paris**, **Pantheon di Roma**, **Santa Maria del Fiore (Firenze)** e **Sainte-Chapelle de Paris**. Consultare e rispettare ogni punto prima di generare o modificare un nuovo monumento 3D.

---

## 1. Coperture, Tetti e Raccordi Esterni (Zero "Oggetti Volanti" o Sovrapposizioni)

- **Problema noto (Notre-Dame & Firenze):** Tetti di palazzi, logge o campanili creati con piramidi ruotate di `45°` (`CylinderGeometry(..., 4)` senza riallineamento o scala non uniforme X/Z) producono **rombi sporgenti nel vuoto** ai lati degli edifici; inoltre, coperture di navata e crociera appoggiate in superficie generano z-fighting o sovrapposizioni irregolari.
- **Soluzione standard:**
  - Costruire tutti i tetti rettangolari tramite veri **tetti a padiglione o doppia falda** (`createHippedRoofGeometry` / `ExtrudeGeometry` o falde inclinate calcolate matematicamente su larghezza e profondità reali dell'edificio sottostante), mai con coni/piramidi `CylinderGeometry(..., 4)` scalati asimmetricamente o ruotati a `45°`.
  - Nei punti di innesto tra navata, transetto, cappelle e tamburo, far penetrare leggermente il corpo interno della copertura dentro la muratura perimetrale e coronare il colmo con un profilo continuo in pietra/marmo/piombo, saldando a tenuta stagna lucarnes, *crête de faîtage* e croce absidale (*Croix du Chevet*, dotata di collider dedicato).
  - **Sporte delle falde vs ghimberghe/pinnacoli:** Nei prospetti gotici con ghimberghe sporgenti sopra le finestre, tenere la gronda del tetto (`rHW`) leggermente arretrata rispetto al filo esterno di ghimberghe e pinnacoli per evitare che la falda tagli le punte scolpite.
  - **Absidi poligonali e coni di copertura:** Quando l'abside ha `N` facce su una frazione di cerchio (es. 7 facce su un decagono con passo `π/5`), usare lo **stesso poligono regolare** (`seg = 10`, rotazione `π/10`, `circumradius = apotema / cos(π/10)`) sia per i piani e i basamenti sia per il cono del tetto e i costoloni radiali della semicupola, allineando 1:1 Cappella Inferiore, Superiore e contrafforti radiali.
  - Verificare sempre i tetti **in vista aerea a 360°** prima di chiudere il lavoro.

---

## 2. Sigillatura Volte, Esedre e Aperture Zenitali (Zero Cielo dalle Fessure)

- **Problema noto (Notre-Dame, Pantheon, Firenze):**
  - Nei punti di passaggio tra navata, controfacciata (es. sopra il *Grand Orgue*), esedre interne o tamburo, piccoli disallineamenti in altezza lasciano filtrare il cielo esterno dall'interno.
  - Al contrario, l'uso di cilindri pieni per chiudere il bordo tra calotta interna ed esterna sotto una lanterna (es. Lanterna del Brunelleschi) **tappa l'oculo zenitale**, trasformando la luce del cielo in un tappo grigio piatto.
- **Soluzione standard:**
  - Chiudere tutte le campate con volte reali estruse (`buildVaultedCeilingBay`) che superino leggermente la mezzeria dei pilastri, completare le semicupole absidali con **costoloni radiali e chiave di volta dorata**, e inserire **anelli orizzontali di sigillo** tra imposta dei muri e base del tamburo (`drumBaseSeal`).
  - Controllare al millimetro l'attacco verticale tra architravi/portali e muri superiori/rosoni (`wallSpandrel` deve sovrapporsi leggermente alla cima dell'architrave, mai lasciare fessure orizzontali).
  - Per qualsiasi **oculo o lanterna** visitabile dal basso, usare **esclusivamente collarini cavi** (`ExtrudeGeometry` con `Shape.holes` circolari o ottagonali) sia per il raccordo tra calotte che per lo stilobate della lanterna, così lo sguardo verso l'alto attraversi liberamente il vano finestrato superiore.
  - Il cielo esterno deve risultare visibile **solo** attraverso oculi, finestre vetrate e rosoni progettati.

---

## 3. Fedeltà Storica e Proporzioni di Altari, Tombe ed Elementi Liturgici

- **Problema noto:**
  - *Pantheon:* Tomba di Raffaello con proporzioni schiacciate e iscrizione di Pietro Bembo mal allineata.
  - *Firenze:* Palla del Verrocchio posizionata erroneamente sopra l'Altare Maggiore invece che esclusivamente sulla sommità della Lanterna.
- **Soluzione standard:**
  - Verificare sempre la collocazione storica reale di ogni arredo prima di instanziarlo:
    - Sull'Altare Maggiore di una cattedrale: gradino/predella, paliotto frontale e tergale, mensa sagomata, tabernacolo, 6 candelieri torniti (`LatheGeometry`) con fiamme e **Crocifisso liturgico** proporzionato.
    - Nelle tombe/edicole parietali (es. Tomba di Raffaello): mantenere proporzioni 1:1 di nicchia centrata, statua a tutto tondo, sarcofago su mensole sporgenti e lapidi adiacenti sulle lesene corrette.

---

## 4. Completezza degli Interni Secondari, Cappelle e Finiture Esterne

- **Problema noto (Firenze):**
  - Concentrare la ricchezza artistica sulla cupola principale lasciando spoglie le 15 cappelle radiali delle Tribune o l'interno di edifici secondari visitabili (Battistero).
  - Realizzare finestre esterne con semplici cornici rettangolari senza i coronamenti gotici e le statue apicali previsti dall'architettura reale.
- **Soluzione standard:**
  - Ogni cappella absidale/laterale e ogni edificio secondario accessibile deve ricevere **zoccolatura marmorea**, lesene/costoloni, affreschi o pale d'altare incorniciate sulle pareti e sulle lunette, altare arredato e illuminazione calda dedicata (`interiorLights` modulata nei preset giorno/tramonto/notte).
  - Tutte le finestre gotiche esterne devono essere generate da un modulo completo che includa stipiti, colonnette, ghimberga sporgente, pinnacoli laterali e **statua volumetrica 3D** in sommità; analogamente, le statue sui pilastri interni e in abside devono avere sia mensola inferiore sia baldacchino superiore, partendo dal primo pilastro libero oltre la controfacciata.
  - **Torri campanarie e balaustre realmente traforate:** Nelle celle campanarie (es. grande trifora del Campanile di Giotto) evitare pareti piene con finta finestra applicata; modellare **vani realmente cavi** con sguinci, colonnette e una **campana in bronzo 3D sospesa** visibile dal basso. Analogamente, sostituire i parapetti pieni con **balaustre traforate** (colonnine tornite o archetti trilobati aperti).

---

## 5. Collisioni, Torrette Scalari, Logge, Piantina 2D e Punti Luce

- **Overlap obbligatorio tra zone di collisione interne (mai "zone morte"):** Quando `isInsideMonumentInterior()` suddivide l'edificio in più volumi adiacenti (es. *Navata -> Crociera/Ottagono -> Altare/Coro -> Absidi/Cappelle*, oppure *Cappella Inferiore -> Scala a Chiocciola -> Cappella Superiore*), i rispettivi intervalli `x/y/z` devono **sovrapporsi di almeno 1,5–2,5 m** lungo ogni arco o soglia di passaggio. Anche una fessura non coperta di 1 metro tra due test fa scattare il respingimento esterno bloccando l'utente davanti a muri invisibili.
- **Limiti globali dipendenti dalla quota (`isAerial`):** Nei monumenti con piazze/cortili recintati, espandere automaticamente i limiti globali `pos.x` e `pos.z` quando `pos.y` supera l'altezza delle coperture principali (`isAerial = pos.y > roofMaxY`), così che nessun punto panoramico aereo del tour o passaggio a `Esplorazione` venga mai compresso bruscamente verso terra.
- **Clamp verticale negli edifici secondari coperti:** Per qualsiasi edificio secondario chiuso da cupola o volta (es. Battistero), applicare sempre un **tetto massimo alla quota `Y` in esplorazione interna** così la camera libera non trapassi mai il mosaico o la lanterna salendo sul tetto.
- **Collider completi sull'arredo urbano, cancellate e guglie:** Inserire sempre collider dedicati per palazzi perimetrali, padiglioni d'ingresso, cancellate/griglie di corte (mantenendo aperti i varchi centrali), bacini delle fontane, dissuasori, croci absidali (*Croix du Chevet*), guglie/flèches allineate alle coordinate esatte di builder e minimap, e recinti dei cori; mantenere i waypoint del tour **all'esterno o lungo gli assi aperti** delle balaustre.
- **Torrette scalari esterne e salita assistita:** Posizionare il centro della torretta fuori dalla parete perimetrale (`|X| = halfW + turretRadius`) in modo che il bordo interno risulti tangente al muro senza invadere navata o vetrate. Implementare `getSpiralStairTargetY()` per far salire/scendere automaticamente il visitatore camminando sui gradini elicoidali e condividere `TURRET_CENTER_X/Z` tra geometria, `collision.ts`, `Engine`, `Tour` e `Minimap`. Nei tour automatici, far salire la curva `approachFromPrev` **all'interno del cilindro cavo della torretta** fino alla quota della soglia superiore prima di uscire nel vano porta, evitando di attraversare l'architrave tra i due piani.
- **Piantina 2D rigorosamente isotropica 1:1:** In ogni `*Minimap.tsx`, definire un unico fattore di scala **`const MAP_SCALE`** identico per `X` e `Z` (`mx = cx + wx * MAP_SCALE`, `my = cy + (wz - z0) * MAP_SCALE`). Disegnare ottagoni regolari con raggi uguali (`rx === ry`), raccordare absidi esattamente alla semilarghezza (`halfW * MAP_SCALE`), calcolare l'angolo del cono visivo senza distorsioni (`Math.atan2(telemetry.dirZ, telemetry.dirX)`), allineare `teleportFromMinimap` ai limiti reali e garantire spazio pulito nell'header accanto a eventuali selettori di piano (`Inf. / Sup.`).
- **Contrasto luce giorno/tramonto/notte:** Nei monumenti con grandi vetrate, rosoni o oculi emissivi, mantenere nel preset **Notte** valori di `emissiveIntensity` calibrati entro **`<= 0.55`** (`~0.40–0.52` vs `~1.15–1.40` di giorno/tramonto) per valorizzare luci calde interne, candele e fari esterni sulle facciate senza saturare o appiattire la scena notturna. Calibrare le `PointLight` interne considerando il decadimento fisico su volte alte (`> 30 m`).
---

## 9. Regole Architettoniche Gotiche e Cattedrali a Pianta Cruciforme (Lezioni dai 10 Giri di Audit 3D su Chartres)

1. **Estradosso a Sesto Acuto per le Volte (`buildVaultedBayZ`)**:
   - L'estradosso (profilo superiore esterno) di una volta a crociera estrusa non deve **mai** essere un rettangolo piatto (`±(hw + 0.45), archH + 0.55`), altrimenti gli angoli superiori della volta sfondano le falde inclinate del tetto in rame (`copperRoofMat`) e coprono gli oculi/rosoni del cleristorio esterno (`X = ±8.84`). L'estradosso deve seguire una curva ogivale parallela all'intradosso con spessore costante (`thick = 0.26 m`).
2. **Tripli Portali Strombati e Visibilità 12/12 delle Statue-Colonna (`createWallWithPointedArch` + `createPointedArchVoussures`)**:
   - Tutti i portali (sia il centrale aperto sia i laterali con porte lignee chiuse) devono essere scavati con `createWallWithPointedArch` così che i timpani scolpiti siedano dentro una vera strombatura 3D (mai appoggiati davanti o sepolti dentro un `BoxGeometry` pieno).
   - Le ghiere concentriche degli archivolti (`createPointedArchVoussures`) devono partire dall'imposta (`springY`) verso l'alto, mentre sotto l'imposta gli stipiti a gradoni restano arretrati rispetto alle **Statue-Colonna** (`Z = WEST_FACADE_Z + 1.18 .. 1.38`), garantendo visibilità `12/12` dal sagrato.
3. **Campate Basse delle Torri Occidentali Aperte sulle Navate Laterali**:
   - Nelle cattedrali gotiche le torri occidentali fiancheggiano il nartece sopra le navate laterali: il piano terra interno (`Y = 0 .. 15.0 m`, `|X| = 8.6 .. 15.8`) deve essere cavo e aperto verso le navate laterali, mentre nella prima campata fiancheggiata dalle torri (`b === 0`) non vanno mai collocate vetrate di cleristorio contro la muratura interna dei campanili.
4. **Differenziazione Storica tra Torri Asimmetriche (`Clocher Vieux` vs `Clocher Neuf`)**:
   - Quando un monumento presenta torri di epoche diverse (es. Romanico-Gotico a sud e Gotico Flamboyant a nord), i fusti quadrati devono riflettere fedelmente la fotografia di riferimento per numero di piani, monofore/bifore, quota d'imposta dell'ottagono (`45 m` vs `51 m`), lucarne con aperture campanarie scure e costoloni lapidei 3D (`arêtes` con crochet) lungo gli 8 spigoli dei coni ottagonali.
5. **Vera Volta a 4 Vie all'Incrocio del Transetto (`buildFourWayCrossingVault`)**:
   - All'incrocio tra navata e transetto non si deve mai estrudere una volta a botte lungo `Z`, perché le sue pareti laterali (`Y = 27.5 .. 37.4 m`) taglierebbero a metà la vista dei Rosoni Nord e Sud del transetto. La volta d'incrocio deve essere aperta su tutti e 4 i lati cardinali (`±X, ±Z`) fino a `Y = 37.0 m`.
6. **Archi di Continuità tra Navate Laterali, Transetto e Doppio Deambulatorio**:
   - Le pareti occidentali (`Z = +10.0`) e orientali (`Z = -8.0`) dei bracci del transetto devono avere aperture ad arco acuto (`createWallWithPointedArch`) in corrispondenza delle navate laterali (`|X| = 8.2 .. 16.2`) e del doppio deambulatorio del coro (`|X| = 8.2 .. 14.8` e `14.8 .. 22.2`), creando un corridoio percorribile continuo da ovest a est.
7. **Separazione tra Linee dei Pilastri/Archi Rampanti e Centri delle Campate del Coro**:
   - I pilastri del coro e gli archi rampanti esterni (`choirPierZs`) devono trovarsi sulle divisioni tra campate, mai sugli stessi `Z` dei centri delle campate (`choirBayCentersZ`), così che le vetrate celebri (es. *Notre-Dame de la Belle Verrière*) e le edicole della *Clôture du Chœur* non siano mai impallate da pilastri o contrafforti.
8. **Soffitto del Deambulatorio Absidale a Settore Anulare Semicircolare**:
   - Il soffitto delle navate anulari del chevet semicircolare (`Y = 15.0 m`) non deve mai essere un cilindro pieno (`CylinderGeometry`), altrimenti la metà anteriore del cilindro taglia orizzontalmente a metà altezza (`15 m`) il coro centrale alto `37 m`. Va sempre modellato come **settore anulare semicircolare** (`R_inner = 8.3 m .. R_outer = 22.4 m`, solo per `Z <= CHEVET_CENTER_Z`).

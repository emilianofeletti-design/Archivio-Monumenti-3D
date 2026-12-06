# Skill: Atlanti Fotografici, UV Mapping, Vetrate & Sculture 3D

Questa skill codifica tutte le soluzioni tecniche per l'uso corretto degli atlanti fotografici ortografici, l'eliminazione di artefatti neri/bordi spuri, il mapping su cupole e la resa tridimensionale delle sculture.

---

## 1. Eliminazione Totale di Residui Neri su Vetrate, Rosoni, Oculi e Nicchie

- **Problema noto (Notre-Dame & Firenze):**
  - Gli atlanti fotografici isolano spesso rosoni, oculi, finestre ad arco acuto, croci e statue su sfondo studio grigio-nero (`#1c1c1c`–`#282828`).
  - Usando `PlaneGeometry` rettangolari o crop UV con margine eccessivo, negli angoli o attorno al perimetro appaiono fastidiosi **blocchi/residui neri**.
  - Impostando `keyOutDarkHoles: true` su vetrate piombate si rischia di bucare anche i piombi e i dettagli scuri interni al vetro!
- **Soluzione standard (obbligatoria):**
  1. **Geometrie sagomate reali, mai rettangoli per aperture curve:**
     - Rosoni e oculi: usare `THREE.CircleGeometry` dimensionata leggermente *dentro* la cornice marmorea `TorusGeometry`.
     - Lancette gotiche a sesto acuto: usare `ShapeGeometry` ad arco acuto (`createPointedLancetGlassGeometry`) con UV normalizzate nell'intervallo sicuro `[0.02 .. 0.98]`.
  2. **Crop UV chirurgico dentro il soggetto (esclusi bordi, scritte, cornicioni e fasce scure):**
     - Verificare visivamente ogni atlante prima di confermare `[sx, sy, sw, sh]`: escludere sempre cornicioni chiari sopra l'ardesia, capitelli/colonne in basso nelle foto di volte, davanzali di finestre sopra le zoccolature, fasce orizzontali scure tra registri vetrati e targhette/didascalie incise ai piedi delle statue (le sculture devono terminare esatte ai piedi per poggiare sul piedistallo 3D).
     - Impostare `keyOutDarkHoles: false` sulle vetrate istoriate piombate per preservare i piombi.
  3. **Mai duplicare corpi compositi nei pinnacoli:**
     - Se una tavola dell'atlante mostra un'intera guglia con statua apicale, e la guglia principale è già costruita in 3D procedurale, ritagliare nel `createSculptureReliefMaterial` del pinnacolo **esclusivamente la statua/croce sommitale**, non l'intera torre.
  4. **Nicchie scultoree reali invece di pannelli scuri:**
     - Dietro statue su campanili, portali o facciate (es. Profeti del Campanile di Giotto), costruire nicchie architettoniche chiare (recesso in `Pietra Serena`, cornice e ghimberga in `Marmo di Carrara`), mai fondi piatti scuri estratti dall'atlante.

---

## 2. Affreschi su Cupole e Volte Curve (Rettificazione Polare-Rettangolare)

- **Problema noto (Firenze — Cupola di Vasari e Zuccari):**
  - Applicare un ritaglio rettangolare di una fotografia grandangolare/polare della cupola (scattata dal basso verso la lanterna) su una calotta ottagonale o emisferica, per giunta con `repeatX > 1` e `flipY = false`, schiaccia le figure orizzontalmente trasformando gli affreschi in **strisce radiali arancioni** e capovolgendo i registri.
- **Soluzione standard:**
  - Ogni fotografia zenithale/polare destinata a una cupola va **rettificata in canvas** (`createSeamlessVasariDomeMaterial`):
    - Individuare il centro ottico di fuga `(cx, cy)` della lanterna nella foto e gli angoli `theta` dei costoloni che delimitano una o due vele adiacenti.
    - Campionare bilinearmente `(cx + r * sin(theta), cy + r * cos(theta))` variando `r` con precisione tra il cornicione esterno (`v = 0`) e il bordo esatto dell'anello della lanterna (`rInnerForTheta` per evitare stiramenti o anelli grigi all'apice `v = 1`), salvando un atlante ad alta risoluzione (`>= 1536×768`) dove ogni vela occupa una banda precisa (es. `u: 0..0.5` vela centrale, `u: 0.5..1.0` vela laterale) con continuità orizzontale tra gli 8 spicchi ottagonali.
    - Configurare la texture con **`repeatX = 1, repeatY = 1, flipY = true`** e `emissive` neutro (`0xffffff` a bassa intensità `~0.25–0.30`) per non alterare blu, ori e incarnati degli affreschi.

---

## 3. Statue e Sculture a Tutto Tondo Veramente 3D (`sculpted3D.ts`)

- **Problema noto (Notre-Dame, Pantheon, Firenze & Sainte-Chapelle):**
  - Sagome bidimensionali o piani alpha-testati appaiono sottili come cartone se osservati di lato e lasciano aloni neri lungo i bordi di scontorno.
  - Inoltre, ricostruire il retro delle statue *a tutto tondo* (cortili, contrafforti, pinnacoli, cori, piazze) unicamente dal bordo del ritaglio frontale fa perdere i dettagli iconografici posteriori reali (es. il mantello azzurro con gigli d'oro di San Luigi IX visto dalle spalle, armature dorsali, ali viste da dietro, code/criniere dei leoni, mitre e infule posteriori).
- **Soluzione standard (Multi-Angolo / Foto 180° dal Retro):**
  - Tutte le statue e i coronamenti traforati devono essere generati come **mesh volumetriche chiuse 3D** (`createVolumetricSculptureMesh`) con:
    - Rimozione rigorosa sia dello sfondo scuro sia di eventuali sfondi chiari/crema da studio (`backdropTone: 'light'` per evitare residui su dorature, bronzi o calcare chiaro), calibrando anche `isStrictInteriorBg` così che **tutti gli occhielli e trafori chiusi** (es. riccioli delle creste in ferro battuto, spazi tra braccia e ali) vengano forati puliti;
    - **Atlanti fotografici dedicati del retro (180° posteriore) per ogni statua isolata a 360°:**
      1. Generare un atlante studio ortografico dedicato (`*_back_*.jpg`, usando l'atlante frontale come riferimento stilistico/cromatico e mantenendo lo stesso `backdropTone`, zero volti visibili dietro la testa) che mostri ciascuna scultura da **180° esattamente alle spalle**, rispettando l'esatta posizione sinistra-destra di attributi asimmetrici (es. modellino della cappella, stendardo, pastorale, spada);
      2. Precaricare tutti gli atlanti posteriori insieme a quelli principali (`PRELOAD_*_URLS` / `preloadAtlasUrls`) e misurare al pixel `[sx, sy, sw, sh]` escludendo qualsiasi divisore, piedistallo o didascalia;
      3. Collegare la vista posteriore al materiale frontale con **`attachSculptureBackAtlas(frontMat, url, crop, materialKind, resolution?, backdropTone?)`** (che attiva `attachSculptureBackPhoto` e popola `frontMat.userData.sculptureBackUrl`). `sculpted3D.ts` proietta la foto posteriore in parità orizzontale esatta (`tBack = 1 - t` tra i contorni reali `topY..botY` riga per riga), sfuma progressivamente il margine laterale (~6.5%) nei colori perimetrali del fronte, genera la **normal map posteriore via filtro di Sobel** dalla luminanza reale e scolpisce direttamente la profondità fisica `zB` sul guscio posteriore;
    - **Divieto di `mirrorBackTexture: true` su figure umane, angeli e animali (leoni/Marzocco):** L'opzione `mirrorBackTexture: true` va riservata *solo* a creste metalliche, croci o elementi traforati bifacciali. Su tutte le sculture figurative o direzionali impostare sempre `{ draperyBack: true, mirrorBackTexture: false }` per evitare che un volto o muso specchiato compaia dietro la nuca!
    - **Fallback cromatico (`paintHarmonizedBackTextures` senza `backPhoto`):** Da usare *esclusivamente* su rilievi o statue incassate in nicchie murarie/edicole chiuse sul retro (portali, facciate a muro, edicole d'altare), dove campiona i toni reali del soggetto con *radial chromatic bleed* e pieghe morbide in modo comunque privo di zone grigie o piatte;
    - Controllo sistematico della resa anche di profilo e a 180° esatti dal retro.

---

## 4. Memoria WebGL, Normal Map e Verifica Asset su Disco

- Registrare sempre ogni `Texture` e `Material` creati negli helper `trackTex` / `trackMat` e invocarne il `dispose()` completo all'uscita dal monumento (inclusi i `backMap` / `backNormalMap` collegati via `attachSculptureBackAtlas`).
- Precaricare tutte le URL degli atlanti — sia frontali sia posteriori (`*_back_*.jpg`) — tramite `preloadAtlasUrls` prima dell'ingresso in scena per evitare flash grigi o texture mancanti al primo frame.
- Prima di concludere qualsiasi modifica, verificare programmaticamente che **ogni percorso `/src/assets/images/...`** citato in texture, tour o schede dettagli esista realmente su disco (`0` collegamenti rotti).
---

## 8. Texture Procedurali Senza Sky-Bleed per Guglie Coniche e Costoloni 3D (Lezione da Chartres)

1. **Zero Sky-Bleed sui Coni delle Guglie (`ConeGeometry`)**:
   - I ritagli fotografici rettangolari di guglie contro il cielo contengono inevitabilmente triangoli di cielo chiaro agli angoli superiori; se mappati direttamente su un `ConeGeometry`, producono bande bianche/azzurre irreali sulla pietra della guglia.
   - Per guglie rivestite di scaglie litiche (*imbricated fish-scales* del `Clocher Vieux`) o trafori gotici (*Flamboyant tracery* del `Clocher Neuf`), generare texture `CanvasTexture` seamless 100% stone-only ad alto rilievo con normal map Sobel + bump map dedicate (`createImbricatedScalesTextures`, `createFlamboyantTraceryTextures`) e aggiungere **8 costoloni lapidei 3D (`arêtes`)** con `crochet` lungo gli spigoli dell'ottagono.

---

## 9. Atlanti Ortografici Dedicati per i Muri Esterni, Foto Multi-Angolo e Normalizzazione UV Metrica 1:1 (Lezione da Chartres)

1. **Mai ritagliare murature da quadranti con archi rampanti, ruote o finestre**:
   - Il materiale di muratura continua (`ashlarMat`) non deve mai provenire da un ritaglio che includa archi curvi, raggi o cornici architettoniche, altrimenti la ripetizione `RepeatWrapping` stamperà pattern geometrici curvi anomali su tutte le pareti.
   - Generare sempre un **atlante ortografico piatto dedicato ai paramenti murari esterni** (`*_exterior_masonry_*.jpg`) con un quadrante 100% piatto di conci lapidei reali (es. pietra di Berchères/Beauce a corsi orizzontali senza archi né finestre) e un quadrante dedicato ai fregi scolpiti (cornici a modiglioni e archetti trilobati `carvedFriezeMat`).
2. **Tavole Fotografiche Multi-Angolo dei Muri Esterni**:
   - Reperire o generare sempre tavole fotografiche multi-angolazione dedicate ai **muri esterni** (facciata/torri, fianchi delle navate laterali, claristorio e chevet/abside) per ricostruire fedelmente in 3D tutti i dettagli d'ordine: zoccoli modanati a glacis, gocciolatoi sotto le finestre, lesene colonnari, marcapiani a modiglioni scolpiti, balaustre traforate di gronda, edicole cieche sui contrafforti e doccioni lapidei (*gargouilles*) aggettanti.
3. **Normalizzazione UV in Metri Reali (`worldMeterUV = true`) tra `BoxGeometry` ed `ExtrudeGeometry`**:
   - Poiché `BoxGeometry` mappa di default `[0..1]` sull'intera faccia indipendentemente dalle dimensioni in metri `(w, h, d)` mentre `ExtrudeGeometry` usa coordinate in metri reali, applicare sempre `scaleBoxWorldUVs(geo, w, h, d, density)` e `scaleExtrudeUVs(geo, density)` con la stessa densità metrica (`0.22` ripetizioni/metro) così che i corsi di pietra abbiano altezza identica (~38 cm) su ogni muro, contrafforte, torre e abside.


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

- **Problema noto (Notre-Dame, Pantheon & Sainte-Chapelle):**
  - Sagome bidimensionali o piani alpha-testati appaiono sottili come cartone se osservati di lato e lasciano aloni neri lungo i bordi di scontorno.
  - Inoltre, applicare al guscio posteriore un materiale uniforme in pietra o colore grigio-tortora piatto rende il **retro delle statue** innaturale quando osservato in orbita o da dietro nel cortile/santuario.
- **Soluzione standard:**
  - Tutte le statue e i coronamenti traforati (interne, portali, contrafforti, creste metalliche, guglie, fontane, finestre, campanili) devono essere generate come **mesh volumetriche chiuse 3D** (`createVolumetricSculptureMesh`) con:
    - Rimozione rigorosa sia dello sfondo scuro sia di eventuali sfondi chiari/crema da studio (`backdropTone: 'light'` per evitare residui su dorature, bronzi o calcare chiaro), calibrando anche `isStrictInteriorBg` così che **tutti gli occhielli e trafori chiusi** (es. riccioli delle creste in ferro battuto, spazi tra braccia e ali) vengano forati puliti;
    - Mappa di profondità anatomica frontale e **pieghe posteriori scolpite (`draperyBack`)**;
    - **Divieto di `mirrorBackTexture: true` su figure umane, angeli e animali (leoni/Marzocco):** L'opzione `mirrorBackTexture: true` va riservata *solo* a creste metalliche, croci o elementi traforati bifacciali. Su tutte le sculture figurative o direzionali impostare sempre `{ draperyBack: true, mirrorBackTexture: false }` per evitare che un volto o muso specchiato compaia dietro la nuca!
    - **Armonizzazione cromatica 360° del retro (`paintHarmonizedBackTextures`):** generare proceduralmente `backMap` e `backNormal` campionando i toni reali del soggetto estratto tramite `bgMask`, applicando *radial chromatic bleed* sui margini della silhouette, ombreggiatura verticale naturale su mantelli/capigliature/vesti/criniere e nervature verticali morbide sulla normal map, così che il retro delle statue risulti sempre materico e coerente con fronte e profilo (zero retro grigio/piatto né volti duplicati);
    - Controllo sistematico della resa anche di profilo e dal retro.

---

## 4. Memoria WebGL, Normal Map e Verifica Asset su Disco

- Registrare sempre ogni `Texture` e `Material` creati negli helper `trackTex` / `trackMat` e invocarne il `dispose()` completo all'uscita dal monumento.
- Precaricare tutte le URL degli atlanti (`preloadAtlasUrls`) prima dell'ingresso in scena per evitare flash grigi o texture mancanti al primo frame.
- Prima di concludere qualsiasi modifica, verificare programmaticamente che **ogni percorso `/src/assets/images/...`** citato in texture, tour o schede dettagli esista realmente su disco (`0` collegamenti rotti).

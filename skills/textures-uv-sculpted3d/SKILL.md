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
  2. **Crop UV chirurgico dentro il soggetto:**
     - Le coordinate `[sx, sy, sw, sh]` devono cadere **interamente dentro** l'area vetrata/marmorea (lasciando fuori lo sfondo scuro dell'atlante) e impostando `keyOutDarkHoles: false` sulle vetrate istoriate piombate.
  3. **Nicchie scultoree reali invece di pannelli scuri:**
     - Dietro statue su campanili, portali o facciate (es. Profeti del Campanile di Giotto), costruire nicchie architettoniche chiare (recesso in `Pietra Serena`, cornice e ghimberga in `Marmo di Carrara`), mai fondi piatti scuri estratti dall'atlante.

---

## 2. Affreschi su Cupole e Volte Curve (Rettificazione Polare-Rettangolare)

- **Problema noto (Firenze — Cupola di Vasari e Zuccari):**
  - Applicare un ritaglio rettangolare di una fotografia grandangolare/polare della cupola (scattata dal basso verso la lanterna) su una calotta ottagonale o emisferica, per giunta con `repeatX > 1` e `flipY = false`, schiaccia le figure orizzontalmente trasformando gli affreschi in **strisce radiali arancioni** e capovolgendo i registri.
- **Soluzione standard:**
  - Ogni fotografia zenithale/polare destinata a una cupola va **rettificata in canvas** (`createSeamlessVasariDomeMaterial`):
    - Individuare il centro ottico di fuga `(cx, cy)` della lanterna nella foto e gli angoli `theta` dei costoloni che delimitano una o due vele adiacenti.
    - Campionare bilinearmente `(cx + r * sin(theta), cy + r * cos(theta))` variando `r` dal cornicione esterno (`v = 0`) all'anello della lanterna (`v = 1`), salvando un atlante ad alta risoluzione (`>= 1536×768`) dove ogni vela occupa una banda precisa (es. `u: 0..0.5` vela centrale, `u: 0.5..1.0` vela laterale).
    - Configurare la texture con **`repeatX = 1, repeatY = 1, flipY = true`** e `emissive` neutro (`0xffffff` a bassa intensità `~0.25–0.30`) per non alterare blu, ori e incarnati degli affreschi.

---

## 3. Statue e Sculture a Tutto Tondo Veramente 3D (`sculpted3D.ts`)

- **Problema noto (Notre-Dame & Pantheon):**
  - Sagome bidimensionali o piani alpha-testati appaiono sottili come cartone se osservati di lato e lasciano aloni neri lungo i bordi di scontorno.
- **Soluzione standard:**
  - Tutte le statue (interne, portali, contrafforti, guglie, fontane, finestre, campanili) devono essere generate come **mesh volumetriche chiuse 3D** (`createVolumetricSculptureMesh`) con:
    - Rimozione rigorosa dei pixel di sfondo scuro lungo l'alpha mask + lieve erosione di bordo anti-alone;
    - Mappa di profondità anatomica frontale e **pieghe posteriori scolpite (`draperyBack`)**, evitando piani piatti sul retro;
    - Controllo sistematico della resa anche di profilo e dal retro.

---

## 4. Memoria WebGL, Normal Map e Preload

- Registrare sempre ogni `Texture` e `Material` creati negli helper `trackTex` / `trackMat` e invocarne il `dispose()` completo all'uscita dal monumento.
- Precaricare tutte le URL degli atlanti (`preloadAtlasUrls`) prima dell'ingresso in scena per evitare flash grigi o texture mancanti al primo frame.

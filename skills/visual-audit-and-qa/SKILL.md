# Skill: Protocollo di Audit Visivo a 5 Giri & QA Automatica

Questa skill definisce il protocollo sistematico di ispezione visiva in **5 giri completi** (da eseguire su ogni nuovo monumento o modifica strutturale importante) e l'esecuzione del verificatore automatico d'integrità prima del rilascio.

---

## 1. I 5 Giri Obbligatori di Ispezione (Multi-Angolo e Multi-Stato)

Non limitarsi mai a un solo screenshot frontale. Eseguire tutti e 5 i passaggi in orbita, in esplorazione a piedi, con il tour guidato e nei tre preset luminosi:

### Giro 1 — Sorvolo Aereo a 360° (Coperture, Colmi, Pinnacoli, Contesto Urbano)
- **Tetti perimetrali:** Zero tetti a rombo sporgenti (`CylinderGeometry(..., 4)` ruotati a `45°`); tutti i padiglioni devono derivare da `createHippedRoofGeometry`.
- **Giunzioni di colmo:** Verificare l'attacco tra navata, transetto, cappelle radiali, lucarnes, *crête de faîtage* e croci absidali (*Croix du Chevet*) senza compenetrazioni né fessure.
- **Gronda vs Ghimberghe:** La gronda dei tetti inclinati non deve mai tagliare le punte dei pinnacoli o delle ghimberghe esterne.
- **Semicupole e Absidi:** I costoloni radiali delle coperture absidali devono allinearsi 1:1 ai vertici del poligono sottostante (`circumradius = apotema / cos(π/N)`).

#### Giro 2 — Prospetti Esterni, Celle Campanarie & Statue 360°
- **Fronte, Profilo e Retro 180° di ogni statua:** Girare attorno a *tutte* le statue isolate (cortili, contrafforti, pinnacoli, fontane, altari, organi, sagrati). Nessuna statua isolata deve avere un retro piatto grigio uniforme né **`mirrorBackTexture: true`** su soggetti figurativi/animali (rischio volto dietro la nuca): ogni statua a tutto tondo visibile a 360° deve collegare una **foto 180° posteriore reale** tramite `attachSculptureBackAtlas` (proiettata con parità `tBack = 1 - t`, normal map Sobel e rilievo `zB` in `sculpted3D.ts`), riservando `paintHarmonizedBackTextures` senza `backPhoto` solo alle statue incassate in nicchie murarie.
- **Celle campanarie e balaustre:** Verificare che le bifore/trifore delle torri (es. Campanile di Giotto) siano realmente cave con campane 3D visibili dall'esterno, e che i parapetti/balaustre siano traforati a colonnette/trilobi (mai lastre piene).
- **Finestre e Nicchie:** Controllare che vetrate, rosoni e oculi usino geometrie sagomate senza angoli/residui neri dell'atlante e che le nicchie dietro le statue abbiano fondi lapidei chiari.

### Giro 3 — Interni Primari, Cupole Affrescate & Arredi Liturgici
- **Zero cielo da fessure:** Guardare in alto in controfacciata, nelle esedre, all'imposta dei tamburi e nei collegamenti tra archi e volte. Il cielo esterno deve apparire *solo* da oculi e vetrate previste.
- **Oculi e Lanterne aperti:** Guardando verso lo zenit sotto cupole e lanterne, verificare che i collarini siano cavi (`ExtrudeGeometry` con `Shape.holes`) e che si veda il vano superiore/cielo (nessun disco grigio piatto al centro).
- **Affreschi su volte curve:** Verificare la leggibilità orizzontale lungo tutte le vele e al bordo della lanterna (`rInnerForTheta`), senza strisce radiali né capovolgimenti.
- **Altari, Cori e Tombe:** Controllare coerenza storica di arredi, altezza da terra, proporzioni delle lapidi e presenza di candelabri, crocifisso e paliotto.

### Giro 4 — Interni Secondari, Scale a Chiocciola & Preset Giorno / Tramonto / Notte
- **Cappelle radiali e edifici secondari (es. Battistero, Cappella Inferiore):** Verificare zoccolature, affreschi, pale d'altare, illuminazione dedicata e **clamp verticale** in esplorazione interna per non sfondare mai il soffitto verso il tetto.
- **Scale a chiocciola e Logge:** Verificare l'allineamento tangente esterno della torretta scalare, l'ascesa/discesa automatica fluida sui gradini (`getSpiralStairTargetY`) e la libera percorribilità laterale di logge/terrazze.
- **Bilanciamento Giorno / Tramonto / Notte:** Controllare di notte che luci interne ed esterne siano attive e che i parametri emissivi notturni di vetrate e rosoni non superino **`<= 0.55`** (`~0.40–0.52`) per preservare contrasto e profondità sui prospetti illuminati dai fari.

### Giro 5 — Collisioni, Tour Guidato, Piantina 2D & Gallerie Fotografiche
- **Passaggio continuo tra zone:** Camminare a piedi dall'esterno attraverso portali, navata, crociera, altare/coro e cappelle laterali verificando zero "muri invisibili" (sovrapposizione minima `>= 1,5 m` tra zone in `collision.ts`), limiti aerei `isAerial` sbloccati sopra i tetti, e collider su fontane, cancellate, padiglioni, palazzi, croci absidali, guglie e recinti del coro.
- **Waypoints e Spline del Tour (`CatmullRomCurve3`):** Avviare il tour completo (avanti, la curva continua `tourDwellPosCurve` tra tutti i `dwellAngles` di ogni tappa, indietro e chiusura anello) e verificare matematicamente contro `resolve*Collision` che nessuna curva attraversi muri, cupole, architravi delle scale, pilastri, torri o recinti (`0` collisioni).
- **Minimap 2D:** Verificare la **scala rigorosamente isotropica 1:1 (`MAP_SCALE` uguale su X e Z)** (nessuno schiacciamento geometrico su ottagoni, absidi o cono camera), l'assenza di collisioni grafiche nell'header (`Inf. / Sup.`) e il click-teleport su tutta la pianta inclusa l'abside (`isInsideChapelPlan`).
- **Gallerie Foto & Dettagli (`CroppedAtlasImage`):** Aprire ogni tappa e ogni scheda del cassetto dettagli verificando che nessuna foto (`url:` né `imageUrl:`) mostri interi collage multi-pannello o bande testuali spuri (ogni `atlas_*.jpg` o `ATLAS_URLS.*`, esclusa `coverPlate`, deve avere `cropRect` mirato).

---

## 2. Controllo Automatico Obbligatorio (Script QA)

Prima del controllo finale di compilazione/lint, eseguire sempre:

```bash
python3 skills/scripts/verify_monument_integrity.py
```

Lo script verifica automaticamente:
1. Che **tutti** i percorsi `/src/assets/images/...` referenziati in `src/` esistano realmente su disco (`0` collegamenti rotti).
2. Che tutti i `cropRect: [sx, sy, sw, sh]` siano validi e contenuti nell'intervallo `[0..1]`.
3. L'eventuale presenza nei file `*Tour.ts` e `*Details.ts` di riferimenti `atlas_*` / `ATLAS_URLS.*` (su `url:` o `imageUrl:`) privi di `cropRect`.
4. Che nessun builder usi `CylinderGeometry(..., 4)` ruotato a `45°` al posto di un vero tetto a padiglione, né attivi `mirrorBackTexture: true` su statue figurative, né manchi `dispose()` negli Engine 3D.
5. Che i file `textures.ts` delle opere con statue a tutto tondo colleghino gli atlanti 180° posteriori via `attachSculptureBackAtlas` con rettangoli di ritaglio validi `[sx, sy, sw, sh]` nell'intervallo `[0..1]` e che ogni `*_back_*.jpg` sia incluso nei precaricamenti.
6. Che le impostazioni `night` negli Engine 3D mantengano gli emissivi delle vetrate calibrati (`<= 0.55`) e che ogni `*Minimap.tsx` adotti una scala 1:1 isotropica X/Z.

Dopo lo script QA e la verifica spline `CatmullRomCurve3` vs `resolve*Collision`, co-eseguire sempre **`compile_applet`** e **`lint_applet` (`tsc --noEmit`)**.

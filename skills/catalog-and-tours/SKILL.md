# Skill: Catalogo Auto-Aggiornante, Tour Guidati & Checklist Pre-Rilascio

Questa skill definisce il flusso operativo standard per aggiungere nuovi monumenti o aggiornare strutture esistenti, mantenendo sincronizzati automaticamente landing page, conteggi, tour e qualità visiva.

---

## 1. Regola Single-Source-of-Truth per la Landing Page

- **Problema noto:** Valori scritti a mano nella landing page (`Edizione 03`, `31 tappe guidate`, `48 tavole`, liste fisse di città o link `#notre-dame` codificati nei componenti) diventano immediatamente obsoleti a ogni nuovo monumento o aggiornamento.
- **Architettura obbligatoria (`src/data/monuments.ts` + `src/components/LandingPage.tsx`):**
  - `MONUMENTS_CATALOG` importa direttamente gli array reali `*TOUR_STOPS` e `*DETAILS` di ogni opera attiva per calcolare live `tourStopsCount` e `detailPlatesCount`.
  - Ogni scheda in `MONUMENTS_CATALOG` dichiara esplicitamente:
    - `shortTitle`, `featured` (per evidenziare il rilascio più recente o aggiornato), `structures` (lista dei corpi 3D inclusi: cupola, campanile, battistero, cappelle, ecc.).
  - `getCatalogSnapshot()` deriva automaticamente:
    - `editionCode`, `availableCount`, `upcomingCount`, `citiesSummary`, `totalTourStops`, `totalDetailPlates`, `totalStructuresCount`, `featuredMonument`.
  - `LandingPage.tsx` non deve **mai** contenere nomi di monumenti, città o conteggi fissi nel JSX: legge esclusivamente da `getCatalogSnapshot()`.
  - Aggiornare anche `<title>` e `<meta name="description">` in `index.html` quando si introduce un nuovo monumento principale.

---

## 2. Sequenza Obbligatoria per Aggiungere un Nuovo Monumento 3D

1. **Ricerca & Atlanti (Fronte + Retro 180°):** Definire le dimensioni metriche reali `1:1`, preparare gli atlanti ortografici frontali senza bordi spuri ai margini dei soggetti e **generare un atlante dedicato del retro (`*_back_*.jpg`) per tutte le statue isolate visibili a 360°** (usando il fronte come riferimento per materiali, vesti e attributi).
2. **Motore Scena (`src/scene/<nome>/`):**
   - `textures.ts`: materiali PBR, polar unwarping per eventuali cupole, precaricamento di tutti gli atlanti (inclusi i `*_back_*.jpg`), collegamento delle foto posteriori sulle statue a tutto tondo via `attachSculptureBackAtlas`, e `dispose()` completo.
   - `*Builder.ts`: architettura primaria, interni/cappelle complete, contesto urbano, statue 3D volumetriche, aperture vetrate sagomate.
   - `*Engine.ts`: camera `explore` + `orbit`, collisioni, `interiorLights` per giorno/tramonto/notte, luci solari/oculi.
3. **Tour, Dettagli, Foto Ritagliate e Piantina (`src/data/` & `src/components/`):**
   - `*Tour.ts`: tappe esterno/interno con `approachFromPrev` verificati matematicamente lungo l'intera `THREE.CatmullRomCurve3(..., 'centripetal', 0.35)` contro `resolve*Collision()` (avanti, tra tutti i `dwellAngles`, indietro e chiusura anello `ultima -> 0`), affinché nessuna transizione attraversi muri, architravi scalari, porte, recinti o colonne!
   - **Gallerie Fotografiche & Schede Dettagli senza collage multi-pannello:** Ogni voce `TourGalleryPhoto` (`url:`) o `ArchitecturalDetail` (`imageUrl:`) che punta a un atlante composito (`atlas_*.jpg` / `ATLAS_URLS.*`, esclusa la `coverPlate` intera) deve specificare `cropRect: [sx, sy, sw, sh]` verificato visivamente (tagliando via anche eventuali bande testuali/didascalie) affinché `CroppedAtlasImage` estragga e inquadri il singolo soggetto (`object-contain` per ritagli stretti/panoramici, `object-cover object-top` per statue verticali, `object-cover` per scene orizzontali).
   - `*Details.ts`: schede fotografiche con target camera precisi e controllati.
   - Piantina 2D interattiva sincronizzata con il sistema di coordinate `1:1` a **scala rigorosamente isotropica (`MAP_SCALE` identico X/Z)** e limiti poligonali fedeli (`isInsideChapelPlan`).
4. **Registrazione Catalogo:** Aggiornare `MONUMENTS_CATALOG` in `src/data/monuments.ts` (impostando `status: 'available'`, `featured: true` sul nuovo rilascio e `structures`) e collegare l'esperienza in `src/App.tsx`. La landing page si aggiornerà automaticamente.

---

## 3. Giro di Ispezione 360° Obbligatorio Prima della Consegna

Prima di considerare completato un monumento nuovo o una modifica profonda, verificare sistematicamente tutti i seguenti punti:

1. **Vista aerea (360° dall'alto):** Nessun tetto sporgente a rombo, nessun oggetto volante, giunzioni sigillate tra navata, crociera e cappelle, limiti di collisione espansi in quota (`isAerial`).
2. **Coperture dall'interno:** Guardando verso l'alto in navata, navate laterali, esedre e tribune non deve mai vedersi il cielo da fessure; gli oculi e le lanterne devono risultare aperti verso la luce.
3. **Volte e Cupole affrescate:** Verificare che gli affreschi curvi mostrino figure integre e orizzontalmente leggibili lungo tutte le vele (zero strisce radiali, zero capovolgimenti) e che eventuali semicupole absidali abbiano costoloni radiali allineati ai lati del poligono.
4. **Cappelle laterali, livelli sovrapposti, torri ed edifici secondari:** Ogni abside, cappella e battistero accessibile deve avere affreschi, retablo/altare completo, illuminazione propria, clamp verticale in esplorazione, torri campanarie/trifore cave con campane 3D visibili, balaustre traforate e scale a chiocciola tangenti all'esterno con salita assistita.
5. **Finestre, Crop UV e Gallerie Foto:** Controllare direttamente sugli atlanti che i crop UV 3D e i `cropRect` delle gallerie (`url:`) e dei dettagli (`imageUrl:`) escludano bordi di ardesia/cornicioni, bande testuali, didascalie e griglie multi-pannello; verificare zero riferimenti `/src/assets/images/...` mancanti su disco e trafori puliti su creste e ghimberghe.
6. **Statue 3D a 360° (Fronte, Profilo e Retro 180° Reale):** Controllare ogni statua davanti, di profilo e alle spalle per verificare volumi chiusi, **`mirrorBackTexture: false`** su ogni figura/animale/angelo, l'effettivo collegamento di una **foto 180° posteriore (`attachSculptureBackAtlas`)** su tutte le sculture isolate visibili a 360° (es. cortili, navate, tetti, contrafforti, piazze — verificando mantelli, capigliature, ali, armature, corone e code da dietro), baldacchini completi e nessuna duplicazione tra pinnacoli e guglie sottostanti.
7. **Altari, Tombe ed Epigrafi:** Controllare correttezza iconografica, altezza da terra e leggibilità.
8. **Preset Giorno / Tramonto / Notte:** Verificare che nessuna luce interna resti spenta di notte, che i fari valorizzino le facciate e che `emissiveIntensity` di vetrate/rosoni notturni non superi **`0.55`** (`~0.40–0.52`), offrendo un contrasto ricco e naturale rispetto al cielo scuro.
9. **Collisioni, Balconi, Piantina 2D e Tour Guidato:** Controllare collider di piazza (palazzi, padiglioni, cancellate, fontane, dissuasori, croci/guglie), percorribilità di terrazze/logge, sovrapposizione delle zone interne (`>= 1,5 m`), scale a chiocciola assistite, scala isotropica `1:1` (`MAP_SCALE`) della piantina 2D, zero collisioni lungo l'intera spline del tour guidato (`0` deviazioni) e coerenza numerica negli script vocali (`narrationScript`).
10. **Build & Type-check:** Eseguire sempre `python3 skills/scripts/verify_monument_integrity.py`, la simulazione spline `CatmullRomCurve3` vs `resolve*Collision`, e co-eseguire `compile_applet` e `lint_applet` (`tsc --noEmit`) a fine turno.

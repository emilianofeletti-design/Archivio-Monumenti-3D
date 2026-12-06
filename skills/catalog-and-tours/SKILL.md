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

1. **Ricerca & Atlanti:** Definire le dimensioni metriche reali `1:1` e preparare gli atlanti ortografici senza bordi spuri ai margini dei soggetti.
2. **Motore Scena (`src/scene/<nome>/`):**
   - `textures.ts`: materiali PBR, polar unwarping per eventuali cupole, `dispose()` completo.
   - `*Builder.ts`: architettura primaria, interni/cappelle complete, contesto urbano, statue 3D volumetriche, aperture vetrate sagomate.
   - `*Engine.ts`: camera `explore` + `orbit`, collisioni, `interiorLights` per giorno/tramonto/notte, luci solari/oculi.
3. **Tour, Dettagli e Piantina (`src/data/` & `src/components/`):**
   - `*Tour.ts`: tappe esterno/interno con `approachFromPrev` verificati affinché la camera non attraversi mai muri, porte o colonne durante le transizioni automatiche!
   - `*Details.ts`: schede fotografiche con target camera precisi e controllati.
   - Piantina 2D interattiva sincronizzata con il sistema di coordinate `1:1`.
4. **Registrazione Catalogo:** Aggiornare `MONUMENTS_CATALOG` in `src/data/monuments.ts` (impostando `status: 'available'`, `featured: true` sul nuovo rilascio e `structures`) e collegare l'esperienza in `src/App.tsx`. La landing page si aggiornerà automaticamente.

---

## 3. Giro di Ispezione 360° Obbligatorio Prima della Consegna

Prima di considerare completato un monumento nuovo o una modifica profonda, verificare sistematicamente tutti i seguenti punti:

1. **Vista aerea (360° dall'alto):** Nessun tetto sporgente a rombo, nessun oggetto volante, giunzioni sigillate tra navata, crociera e cappelle.
2. **Coperture dall'interno:** Guardando verso l'alto in navata, navate laterali, esedre e tribune non deve mai vedersi il cielo da fessure; gli oculi e le lanterne devono risultare aperti verso la luce.
3. **Volte e Cupole affrescate:** Verificare che gli affreschi curvi mostrino figure integre e orizzontalmente leggibili lungo tutte le vele (zero strisce radiali, zero capovolgimenti).
4. **Cappelle laterali ed edifici secondari:** Ogni abside, cappella e battistero accessibile deve avere affreschi, altare completo e illuminazione propria.
5. **Finestre e Nicchie esterne:** Verificare assenza totale di residui/angoli neri sulle vetrate e presenza delle ghimberghe con statue 3D ove previste.
6. **Statue 3D da ogni angolo:** Controllare fronte, profilo e retro per verificare volumi chiusi senza bordi neri o piani sottili.
7. **Altari, Tombe ed Epigrafi:** Controllare correttezza iconografica, altezza da terra e leggibilità.
8. **Preset Giorno / Tramonto / Notte:** Verificare che nessuna luce interna resti spenta di notte o bruci i bianchi di giorno.
9. **Verifica Tour Guidato:** Controllare che `cameraPos` e `approachFromPrev` non entrino dentro murature o statue.
10. **Build & Type-check:** Eseguire sempre `compile_applet` e `lint_applet` (`tsc --noEmit`) insieme a fine turno.

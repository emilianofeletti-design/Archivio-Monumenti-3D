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

### Giro 2 — Prospetti Esterni, Celle Campanarie & Statue 360°
- **Fronte, Profilo e Retro di ogni statua:** Girare attorno a *tutte* le statue isolate (cortili, contrafforti, pinnacoli, fontane, altari). Nessuna statua deve avere un retro piatto grigio o tortora uniforme (`sculpted3D.ts` deve generare `backMap` e `backNormalMap` armonizzate tramite `paintHarmonizedBackTextures`).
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
- **Bilanciamento Giorno / Tramonto / Notte:** Controllare di notte che luci interne ed esterne siano attive e che `glassEmissive` / `oculusEmissive` siano modulati (`~0.40–0.50` di notte) per preservare contrasto e profondità.

### Giro 5 — Collisioni, Tour Guidato, Piantina 2D & Gallerie Fotografiche
- **Passaggio continuo tra zone:** Camminare a piedi dall'esterno attraverso portali, navata, crociera, altare/coro e cappelle laterali verificando zero "muri invisibili" (sovrapposizione minima `>= 1,5 m` tra zone in `collision.ts`) e assenza di compenetrazioni con fontane, colonnette, palazzi della piazza o recinti del coro.
- **Waypoints del Tour (`approachFromPrev`):** Avviare il tour completo e verificare che nessuna transizione automatica attraversi muri, balaustre o colonne, e che le tappe intorno ai cori (es. Bandinelli) rispettino l'apertura dei varchi.
- **Minimap 2D:** Verificare la **scala uniforme X/Y** (nessuno schiacciamento geometrico) e il click-teleport su tutta la pianta, inclusi i settori poligonali delle absidi (`isInsideChapelPlan`).
- **Gallerie Foto & Dettagli (`CroppedAtlasImage`):** Aprire ogni tappa e ogni scheda del cassetto dettagli verificando che nessuna foto mostri interi collage multi-pannello o bande testuali spuri (ogni `atlas_*.jpg` deve avere `cropRect` mirato).

---

## 2. Controllo Automatico Obbligatorio (Script QA)

Prima del controllo finale di compilazione/lint, eseguire sempre:

```bash
python3 skills/scripts/verify_monument_integrity.py
```

Lo script verifica automaticamente:
1. Che **tutti** i percorsi `/src/assets/images/...` referenziati in `src/` esistano realmente su disco (`0` collegamenti rotti).
2. Che tutti i `cropRect: [sx, sy, sw, sh]` siano validi e contenuti nell'intervallo `[0..1]`.
3. L'eventuale presenza nei file `*Tour.ts` / `*Details.ts` di riferimenti `atlas_*` privi di `cropRect` (segnalando i pannelli multi-immagine non ancora ritagliati).
4. Che nessun builder usi `CylinderGeometry(..., 4)` ruotato a `45°` al posto di un vero tetto a padiglione o presenti blocchi `dispose()` mancanti negli Engine 3D.

Dopo lo script QA, co-eseguire sempre **`compile_applet`** e **`lint_applet` (`tsc --noEmit`)**.

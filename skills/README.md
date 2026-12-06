# Sistema di Skills — Archivio Monumenti 3D

Questa cartella costituisce il **sistema operativo di riferimento** per progettare, generare e verificare nuovi monumenti 3D in scala `1:1` (es. *Cattedrale di Chartres*, *Abbazia di Westminster*, *San Pietro*) e per rifinire quelli esistenti (**Notre-Dame de Paris**, **Pantheon di Roma**, **Santa Maria del Fiore a Firenze**, **Sainte-Chapelle de Paris**) garantendo fedeltà crescente e zero regressioni.

---

## Ordine di Consultazione Obbligatorio

Prima di iniziare qualsiasi nuovo monumento o intervento architetturale su scena, texture, tour o UI, leggere nell'ordine esatto:

1. **`monument-architecture-3d/SKILL.md`**
   - Coperture a padiglione reali (`createHippedRoofGeometry`), sigillatura colmi/lucarnes/croci, semicupole absidali poligonali allineate `1:1`, oculi e lanterne cavi (`ExtrudeGeometry` con fori), celle campanarie cave con campane 3D, balaustre traforate, torrette scalari tangenti con salita assistita, clamp verticali sugli edifici secondari, collider di piazza/recinti, overlap collisioni `>= 1,5 m`, minimap `X/Y` uniforme e modulazione luci giorno/tramonto/notte.
2. **`textures-uv-sculpted3d/SKILL.md`**
   - Ritagli UV chirurgici senza bordi spuri né didascalie, vetrate/rosoni sagomati senza residui neri, rettificazione polare-rettangolare delle cupole affrescate (`rInnerForTheta`), scontorno su sfondo chiaro o scuro con trafori chiusi, **statue 3D volumetriche con retro armonizzato a 360°** (`paintHarmonizedBackTextures`), ciclo `dispose()` WebGL e controllo file su disco.
3. **`catalog-and-tours/SKILL.md`**
   - Catalogo auto-aggiornante (`getCatalogSnapshot()`), sequenza completa di creazione di un nuovo monumento, waypoints `approachFromPrev` privi di urti e **ritaglio fotografico per singolo dettaglio (`CroppedAtlasImage` + `cropRect`)** su tutte le gallerie dei tour e schede architettoniche.
4. **`visual-audit-and-qa/SKILL.md`**
   - Protocollo strutturato di **ispezione in 5 giri completi** (aereo 360°, esterni/statue 360°, interni/cupole/altari, cappelle secondarie/notte, collisioni/tour/minimap/foto) e lancio del verificatore automatico `skills/scripts/verify_monument_integrity.py`.
5. **`KNOWN_ISSUES_LOG.md`**
   - Registro vivente di tutti i difetti reali risolti finora e delle relative soluzioni ingegneristiche (**da aggiornare ogni volta che si scopre e risolve un nuovo problema**).

---

## Gate Finale Obbligatorio Prima di Ogni Consegna

```bash
python3 skills/scripts/verify_monument_integrity.py
```

Eseguire poi sempre in parallelo **`compile_applet`** e **`lint_applet` (`tsc --noEmit`)**. Un monumento è considerato completo solo con `0` errori di integrità, `0` errori TypeScript e tutti e 5 i giri di audit superati.

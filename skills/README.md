# Skills di Progetto — Archivio Monumenti 3D

Questa cartella conserva le linee guida operative, gli standard tecnici e lo storico delle correzioni reali raccolte durante lo sviluppo di **Notre-Dame de Paris**, **Pantheon di Roma** e **Santa Maria del Fiore (Firenze)**.

Prima di progettare un nuovo monumento (es. *Sainte-Chapelle*, *Cattedrale di Chartres* o opere successive) oppure di rifinire una scena esistente, consultare in ordine:

1. **`monument-architecture-3d/SKILL.md`** — Coperture senza oggetti volanti, sigillatura delle volte, oculi/lanterne cavi, correttezza liturgica, completezza degli interni secondari e delle statue su ghimberghe esterne.
2. **`textures-uv-sculpted3d/SKILL.md`** — Ritaglio chirurgico degli atlanti senza residui neri, geometrie vetrate sagomate, rettificazione polare degli affreschi su cupole, sculture 3D a tutto tondo e `dispose()` WebGL.
3. **`catalog-and-tours/SKILL.md`** — Landing page auto-aggiornante via `getCatalogSnapshot()`, integrazione end-to-end dei nuovi monumenti e checklist obbligatoria del giro di ispezione a 360°.
4. **`KNOWN_ISSUES_LOG.md`** — Registro vivente dei problemi individuati finora e delle relative soluzioni applicate (da aggiornare a ogni nuova correzione).

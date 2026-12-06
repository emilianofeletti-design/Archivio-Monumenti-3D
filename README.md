# Archivio Monumenti 3D

Collezione interattiva di ricostruzioni architettoniche in **scala reale 1:1** navigabili direttamente nel browser tramite WebGL/Three.js (**Notre-Dame de Paris**, **Sainte-Chapelle de Paris**, **Santa Maria del Fiore a Firenze** e **Pantheon di Roma**), con esplorazione libera, orbita 360°, 3 condizioni di luce, sculture volumetriche a tutto tondo, tour guidati con voce narrante italiana, schede fotografiche ritagliate per singolo dettaglio e piantine interattive.

L'applicazione è **100% statica lato client** (landing page e metriche auto-aggiornanti dal catalogo centralizzato) e utilizza esclusivamente risorse gratuite senza server, database o API a pagamento.

## Sistema di Skills e Qualità 3D (`skills/`)

Il repository include in [`skills/README.md`](skills/README.md) un sistema strutturato di **skills operative di progetto**:
- `monument-architecture-3d/SKILL.md` — regole geometriche 1:1, coperture a padiglione, volte sigillate, torri cave, collisioni e luci;
- `textures-uv-sculpted3d/SKILL.md` — UV mapping senza artefatti, cupole affrescate rettificate, sculture 3D con retro armonizzato a 360° e memoria WebGL;
- `catalog-and-tours/SKILL.md` — catalogo auto-aggiornante, tour guidati senza urti e ritaglio fotografico `CroppedAtlasImage`;
- `visual-audit-and-qa/SKILL.md` + `skills/scripts/verify_monument_integrity.py` — protocollo di ispezione visiva a **5 giri completi** e controllo automatico di asset, ritagli e pulizia 3D;
- `KNOWN_ISSUES_LOG.md` — registro storico vivente dei difetti risolti per rendere ogni nuova generazione (es. *Chartres* o *Westminster*) sempre più fedele fin dal primo tentativo.

## Sviluppo locale

```bash
npm install
npm run dev
```

## Build di produzione

```bash
npm run build
npm run preview
```

## Pubblicazione gratuita su GitHub Pages

1. Crea un repository pubblico su GitHub e carica questo progetto sul branch `main`.
2. Apri **Settings → Pages** nel repository su GitHub.
3. Sotto **Build and deployment → Source**, seleziona **GitHub Actions**.
4. Al primo push su `main` (oppure manualmente dalla scheda **Actions → Deploy to GitHub Pages → Run workflow**), il sito verrà compilato e pubblicato automaticamente all'indirizzo `https://<tuo-utente>.github.io/<nome-repo>/`.

# Archivio Monumenti 3D

Collezione interattiva di ricostruzioni architettoniche in **scala reale 1:1** navigabili direttamente nel browser tramite WebGL/Three.js (tra cui **Santa Maria del Fiore a Firenze**, **Pantheon di Roma** e **Notre-Dame de Paris**), con esplorazione libera, orbita 360°, 3 condizioni di luce, tour guidati con voce narrante italiana, schede fotografiche e piantine interattive.

L'applicazione è **100% statica lato client** e utilizza esclusivamente risorse gratuite senza server, database o API a pagamento.

## Skills e standard di qualità 3D (`skills/`)

Il repository include in [`skills/README.md`](skills/README.md) le **skills operative di progetto** con tutte le regole geometriche, di UV mapping/scultura 3D, checklist pre-rilascio a 360° e il registro storico delle soluzioni ai difetti riscontrati (`skills/KNOWN_ISSUES_LOG.md`), per garantire che ogni nuova struttura (es. *Sainte-Chapelle* o *Chartres*) nasca priva degli errori già risolti in precedenza.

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

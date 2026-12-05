# Archivio Monumenti 3D

Collezione interattiva di ricostruzioni architettoniche in **scala reale 1:1** navigabili direttamente nel browser tramite WebGL/Three.js, inaugurata con la **Cattedrale di Notre-Dame de Paris** (esplorazione libera, orbita 360°, 3 condizioni di luce, tour guidato in 13 tappe con voce narrante italiana, schede fotografiche e piantina interattiva).

L'applicazione è **100% statica lato client** e utilizza esclusivamente risorse gratuite senza server, database o API a pagamento.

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

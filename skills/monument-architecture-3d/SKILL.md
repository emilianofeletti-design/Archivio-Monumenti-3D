# Skill: Architettura 3D & Prevenzione Difetti Geometrici (Scala 1:1)

Questa skill raccoglie tutte le regole strutturali e le soluzioni ai problemi geometrici emersi durante la creazione di **Notre-Dame de Paris**, **Pantheon di Roma** e **Santa Maria del Fiore (Firenze)**. Consultare e rispettare ogni punto prima di generare o modificare un nuovo monumento 3D.

---

## 1. Coperture, Tetti e Raccordi Esterni (Zero "Oggetti Volanti" o Sovrapposizioni)

- **Problema noto (Notre-Dame & Firenze):** Tetti di palazzi, logge o campanili creati con piramidi ruotate di `45°` (`CylinderGeometry(..., 4)` senza riallineamento o scala non uniforme X/Z) producono **rombi sporgenti nel vuoto** ai lati degli edifici; inoltre, coperture di navata e crociera appoggiate in superficie generano z-fighting o sovrapposizioni irregolari.
- **Soluzione standard:**
  - Costruire tutti i tetti rettangolari tramite veri **tetti a padiglione o doppia falda** (`ExtrudeGeometry` o falde inclinate calcolate matematicamente su larghezza e profondità reali dell'edificio sottostante), mai con coni/piramidi scalati asimmetricamente a `45°`.
  - Nei punti di innesto tra navata, transetto, cappelle e tamburo, far penetrare leggermente il corpo interno della copertura dentro la muratura perimetrale e coronare il colmo con un profilo continuo in pietra/marmo/piombo.
  - Verificare sempre i tetti **in vista aerea a 360°** prima di chiudere il lavoro.

---

## 2. Sigillatura Volte, Esedre e Aperture Zenitali (Zero Cielo dalle Fessure)

- **Problema noto (Notre-Dame, Pantheon, Firenze):**
  - Nei punti di passaggio tra navata, controfacciata (es. sopra il *Grand Orgue*), esedre interne o tamburo, piccoli disallineamenti in altezza lasciano filtrare il cielo esterno dall'interno.
  - Al contrario, l'uso di cilindri pieni per chiudere il bordo tra calotta interna ed esterna sotto una lanterna (es. Lanterna del Brunelleschi) **tappa l'oculo zenitale**, trasformando la luce del cielo in un tappo grigio piatto.
- **Soluzione standard:**
  - Chiudere tutte le campate con volte reali estruse (`buildVaultedCeilingBay`) che superino leggermente la mezzeria dei pilastri, e inserire **anelli orizzontali di sigillo** tra imposta dei muri e base del tamburo (`drumBaseSeal`).
  - Per qualsiasi **oculo o lanterna** visitabile dal basso, usare **esclusivamente collarini cavi** (`ExtrudeGeometry` con `Shape.holes` circolari o ottagonali) sia per il raccordo tra calotte che per lo stilobate della lanterna, così lo sguardo verso l'alto attraversi liberamente il vano finestrato superiore.
  - Il cielo esterno deve risultare visibile **solo** attraverso oculi, finestre vetrate e rosoni progettati.

---

## 3. Fedeltà Storica e Proporzioni di Altari, Tombe ed Elementi Liturgici

- **Problema noto:**
  - *Pantheon:* Tomba di Raffaello con proporzioni schiacciate e iscrizione di Pietro Bembo mal allineata.
  - *Firenze:* Palla del Verrocchio posizionata erroneamente sopra l'Altare Maggiore invece che esclusivamente sulla sommità della Lanterna.
- **Soluzione standard:**
  - Verificare sempre la collocazione storica reale di ogni arredo prima di instanziarlo:
    - Sull'Altare Maggiore di una cattedrale: gradino/predella, paliotto frontale e tergale, mensa sagomata, tabernacolo, 6 candelieri torniti (`LatheGeometry`) con fiamme e **Crocifisso liturgico** proporzionato.
    - Nelle tombe/edicole parietali (es. Tomba di Raffaello): mantenere proporzioni 1:1 di nicchia centrata, statua a tutto tondo, sarcofago su mensole sporgenti e lapidi adiacenti sulle lesene corrette.

---

## 4. Completezza degli Interni Secondari, Cappelle e Finiture Esterne

- **Problema noto (Firenze):**
  - Concentrare la ricchezza artistica sulla cupola principale lasciando spoglie le 15 cappelle radiali delle Tribune o l'interno di edifici secondari visitabili (Battistero).
  - Realizzare finestre esterne con semplici cornici rettangolari senza i coronamenti gotici e le statue apicali previsti dall'architettura reale.
- **Soluzione standard:**
  - Ogni cappella absidale/laterale e ogni edificio secondario accessibile deve ricevere **zoccolatura marmorea**, lesene/costoloni, affreschi o pale d'altare incorniciate sulle pareti e sulle lunette, altare arredato e illuminazione calda dedicata (`interiorLights` modulata nei preset giorno/tramonto/notte).
  - Tutte le finestre gotiche esterne devono essere generate da un modulo completo che includa stipiti, colonnette, ghimberga sporgente, pinnacoli laterali e **statua volumetrica 3D** in sommità.

---

## 5. Collisioni, Piantina 2D e Punti Luce

- Controllare che tutti i varchi cerimoniali (portali facciata, accesso al Coro, ingresso Battistero/Edifici secondari) siano aperti nel motore di collisione (`collision.ts`) e corrispondano esattamente alla piantina interattiva 2D.
- Calibrare le `PointLight` interne tenendo conto del decadimento fisico di Three.js: luci troppo deboli sotto volte alte (`> 30 m`) lasciano gli affreschi spenti; integrare sempre luce zenitale dalla Lanterna/Oculo e fare in modo che `Engine` moduli tutte le `interiorLights` (incluse quelle di edifici secondari in `piazza`) tra giorno, tramonto e notte.

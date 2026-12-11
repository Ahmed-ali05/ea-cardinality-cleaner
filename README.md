<p align="center">
  <img src="docs/images/banner.svg" alt="EA Cardinality Cleaner: diagrammi ER leggibili in un clic" width="100%">
</p>

<p align="center">
  <a href="https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/ea-cardinality-cleaner.xml"><b>⬇️ Scarica</b></a>
  &nbsp;·&nbsp; <a href="#installazione">Installazione</a>
  &nbsp;·&nbsp; <a href="docs/usage.it.md">Aiuto</a>
  &nbsp;·&nbsp; <a href="docs/usage.en.md">English</a>
</p>

Script per Enterprise Architect: nasconde nomi, ruoli e stereotipi delle relazioni e lascia solo le **cardinalità**.

<p align="center">
  <img src="docs/images/prima-dopo.svg" alt="A sinistra un diagramma ER con nomi, ruoli e stereotipi su ogni relazione; a destra lo stesso diagramma con le sole cardinalità 1, 0..* e 1..*" width="100%">
</p>

## Come si usa

<p align="center">
  <img src="docs/images/come-si-usa.svg" alt="Tre passi: clic destro sullo sfondo del diagramma, poi Specialize › Scripts › Pulisci diagramma, e il riepilogo appare in Script Output" width="100%">
</p>

Clic destro → **Specialize → Scripts** → comando. Posizioni delle linee e colori restano invariati; il riepilogo è in **Script Output**.

## Comandi

Cosa viene pulito dipende da dove fai clic destro.

<p align="center">
  <img src="docs/images/comandi.svg" alt="Panoramica dei quattro comandi: Pulisci diagramma dallo sfondo, Pulisci relazione da una relazione, Pulisci relazioni tabelle dalle tabelle selezionate, Pulisci pacchetto da un pacchetto" width="100%">
</p>

| Clic destro su | Comando |
| --- | --- |
| [sfondo del diagramma](#tutto-il-diagramma) | **Pulisci diagramma** |
| [una relazione](#una-sola-relazione) | **Pulisci relazione** |
| [una delle tabelle selezionate](#le-relazioni-di-alcune-tabelle) | **Pulisci relazioni tabelle** |
| [un pacchetto](#tutti-i-diagrammi-di-un-pacchetto) | **Pulisci pacchetto** |

Ogni comando ha il suo [Annulla pulizia](#annullare-una-pulizia).

### Tutto il diagramma

<p align="center">
  <img src="docs/images/comando-diagramma.svg" alt="Clic destro su uno spazio vuoto del diagramma e Pulisci diagramma: tutte e tre le relazioni restano con le sole cardinalità" width="100%">
</p>

Clic destro in uno spazio vuoto, o sul diagramma nel Project Browser.

### Una sola relazione

<p align="center">
  <img src="docs/images/comando-relazione.svg" alt="Clic destro sulla relazione tra Cliente e Ordine e Pulisci relazione: solo quella relazione viene pulita, le altre due restano con le etichette" width="100%">
</p>

### Le relazioni di alcune tabelle

<p align="center">
  <img src="docs/images/comando-tabelle.svg" alt="Cliente e Ordine selezionati, clic destro su Ordine e Pulisci relazioni tabelle: vengono pulite le relazioni Cliente-Ordine e Ordine-Riga_ordine, resta invariata Prodotto-Riga_ordine" width="100%">
</p>

Seleziona le tabelle (Ctrl+clic o riquadro) e fai clic destro su una. Pulisce ogni relazione che tocca almeno una tabella selezionata.

### Tutti i diagrammi di un pacchetto

<p align="center">
  <img src="docs/images/comando-pacchetto.svg" alt="Clic destro sul pacchetto Ordini nel Project Browser e Pulisci pacchetto: vengono puliti Schema logico, Schema fisico e Versione 1 nel sotto-pacchetto Archivio" width="100%">
</p>

Include i sotto-pacchetti.

### Annullare una pulizia

<p align="center">
  <img src="docs/images/annulla-pulizia.svg" alt="A sinistra un diagramma pulito, con clic destro sullo sfondo e Annulla pulizia diagramma; a destra lo stesso diagramma con nomi, ruoli e stereotipi di nuovo visibili su tutte e tre le relazioni" width="100%">
</p>

Ctrl+Z non annulla gli script. Fai clic destro nello stesso punto e scegli **Annulla pulizia …**: le etichette tornano com'erano prima della prima pulizia, anche dopo aver chiuso EA. Vale per le pulizie fatte dalla versione 0.5.

## Installazione

Serve Enterprise Architect su Windows, edizione Corporate, Unified o Ultimate.

<p align="center">
  <img src="docs/images/installazione.svg" alt="Quattro passi: scarica ea-cardinality-cleaner.xml, apri Settings › Model › Transfer › Import Reference Data, scegli il file nella scheda Import File, seleziona Automation Scripts e premi Import" width="100%">
</p>

1. Scarica **[ea-cardinality-cleaner.xml](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/ea-cardinality-cleaner.xml)** (italiano) o [ea-cardinality-cleaner-en.xml](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/ea-cardinality-cleaner-en.xml) (inglese).
2. In EA apri **Settings → Model → Transfer → Import Reference Data** (prima della 16: **Configure**).
3. **Import File → Select File** e scegli il file.
4. Seleziona **Automation Scripts** e premi **Import**.

I comandi sono subito nei menu. Per aggiornare o cambiare lingua importa il nuovo file: sostituisce il precedente.

<details>
<summary>Installazione manuale</summary>

In **Specialize → Tools → Script Library** crea quattro gruppi di tipo **Diagram**, **Link**, **Element** e **Package**. In ognuno aggiungi uno script JScript con il contenuto di [pulisci-diagramma.js](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/pulisci-diagramma.js) e, per annullare, un secondo con [annulla-pulizia.js](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/annulla-pulizia.js). In inglese: [cardinality-cleaner-en.js](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/cardinality-cleaner-en.js) e [undo-cleaning-en.js](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/undo-cleaning-en.js).

</details>

---

<sub>Illustrazioni, non screenshot di EA. Il comando per le tabelle e l'annullamento non sono ancora stati provati in EA. · [Aiuto](docs/usage.it.md) · [Licenza MIT](LICENSE)</sub>

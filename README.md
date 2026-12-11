<p align="center">
  <img src="docs/images/banner.svg" alt="EA Cardinality Cleaner: diagrammi ER leggibili in un clic" width="100%">
</p>

<p align="center">
  <a href="https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/ea-cardinality-cleaner.xml"><b>⬇️ Scarica il file di installazione</b></a>
  &nbsp;·&nbsp; <a href="#installazione">Installazione</a>
  &nbsp;·&nbsp; <a href="docs/usage.it.md">Aiuto</a>
  &nbsp;·&nbsp; <a href="docs/usage.en.md">English</a>
</p>

In Enterprise Architect le relazioni tra tabelle si riempiono di etichette: nomi dei vincoli, ruoli, stereotipi `«FK»`. Il diagramma diventa difficile da leggere proprio dove conta. **EA Cardinality Cleaner nasconde tutte quelle etichette e lascia visibili solo le cardinalità**, con un clic destro.

<p align="center">
  <img src="docs/images/prima-dopo.svg" alt="A sinistra un diagramma ER con nomi, ruoli e stereotipi su ogni relazione; a destra lo stesso diagramma con le sole cardinalità 1, 0..* e 1..*" width="100%">
</p>

## Come si usa

<p align="center">
  <img src="docs/images/come-si-usa.svg" alt="Tre passi: clic destro sullo sfondo del diagramma, poi Specialize › Scripts › Pulisci diagramma, e il riepilogo appare in Script Output" width="100%">
</p>

Il menu è sempre **clic destro → Specialize → Scripts → nome del comando**. Le cardinalità, le posizioni delle linee e i colori restano come sono, e non ci sono finestre da confermare. Il riepilogo, con l'ambito usato, compare in **Script Output**.

## Quattro comandi, un solo file

Non serve scegliere lo script giusto: **cosa viene pulito dipende da dove fai clic destro**. Il menu è sempre lo stesso, **Specialize → Scripts**, e lì trovi il comando adatto a quel punto.

<p align="center">
  <img src="docs/images/comandi.svg" alt="Panoramica dei quattro comandi: Pulisci diagramma dallo sfondo, Pulisci relazione da una relazione, Pulisci relazioni tabelle dalle tabelle selezionate, Pulisci pacchetto da un pacchetto" width="100%">
</p>

| Vuoi pulire… | Clic destro su | Comando |
| --- | --- | --- |
| [tutto il diagramma](#tutto-il-diagramma) | sfondo del diagramma | **Pulisci diagramma** |
| [una sola relazione](#una-sola-relazione) | quella relazione | **Pulisci relazione** |
| [le relazioni di alcune tabelle](#le-relazioni-di-alcune-tabelle) | una delle tabelle selezionate | **Pulisci relazioni tabelle** |
| [tutti i diagrammi di un pacchetto](#tutti-i-diagrammi-di-un-pacchetto) | il pacchetto nel Project Browser | **Pulisci pacchetto** |

Accanto a ogni comando c'è il suo **Annulla pulizia**, che rimette le etichette com'erano: vedi [Annullare una pulizia](#annullare-una-pulizia).

In rosso le etichette che restano, in verde le relazioni pulite.

### Tutto il diagramma

<p align="center">
  <img src="docs/images/comando-diagramma.svg" alt="Clic destro su uno spazio vuoto del diagramma e Pulisci diagramma: tutte e tre le relazioni restano con le sole cardinalità" width="100%">
</p>

Il caso più comune: hai finito il diagramma e vuoi renderlo leggibile. Fai clic destro **in uno spazio vuoto** (se fai clic su una tabella o su una linea il menu propone un altro comando). Funziona anche dal Project Browser, con clic destro sul diagramma, senza aprirlo.

### Una sola relazione

<p align="center">
  <img src="docs/images/comando-relazione.svg" alt="Clic destro sulla relazione tra Cliente e Ordine e Pulisci relazione: solo quella relazione viene pulita, le altre due restano con le etichette" width="100%">
</p>

Utile quando hai appena aggiunto una relazione e non vuoi toccare il resto, per esempio etichette che hai lasciato visibili apposta.

### Le relazioni di alcune tabelle

<p align="center">
  <img src="docs/images/comando-tabelle.svg" alt="Cliente e Ordine selezionati, clic destro su Ordine e Pulisci relazioni tabelle: vengono pulite le relazioni Cliente-Ordine e Ordine-Riga_ordine, resta invariata Prodotto-Riga_ordine" width="100%">
</p>

EA permette di selezionare una sola relazione alla volta: per pulirne diverse insieme, seleziona le tabelle che collegano (**Ctrl+clic** o trascinando un riquadro) e fai clic destro su una di esse. Viene pulita ogni relazione che tocca **almeno una** tabella selezionata, anche se l'altra estremità non è selezionata: nell'esempio `Ordine → Riga_ordine` viene pulita anche se `Riga_ordine` non è tra le tabelle scelte.

### Tutti i diagrammi di un pacchetto

<p align="center">
  <img src="docs/images/comando-pacchetto.svg" alt="Clic destro sul pacchetto Ordini nel Project Browser e Pulisci pacchetto: vengono puliti Schema logico, Schema fisico e Versione 1 nel sotto-pacchetto Archivio" width="100%">
</p>

Per sistemare un intero modello in una volta, anche prima di consegnarlo. Vengono puliti anche i diagrammi dei sotto-pacchetti; se uno dà errore viene saltato e gli altri vengono puliti comunque. I diagrammi aperti in altre schede si aggiornano quando li riapri.

### Annullare una pulizia

<p align="center">
  <img src="docs/images/annulla-pulizia.svg" alt="A sinistra un diagramma pulito, con clic destro sullo sfondo e Annulla pulizia diagramma; a destra lo stesso diagramma con nomi, ruoli e stereotipi di nuovo visibili su tutte e tre le relazioni" width="100%">
</p>

In Enterprise Architect **Ctrl+Z non annulla le modifiche fatte da uno script**. Per questo, prima di pulire una relazione, lo script si annota quali etichette erano visibili. Per tornare indietro fai clic destro **nello stesso punto** e scegli il comando **Annulla pulizia** del menu:

| Per annullare… | Clic destro su | Comando |
| --- | --- | --- |
| tutto il diagramma | sfondo del diagramma | **Annulla pulizia diagramma** |
| una sola relazione | quella relazione | **Annulla pulizia relazione** |
| le relazioni di alcune tabelle | una delle tabelle selezionate | **Annulla pulizia tabelle** |
| tutti i diagrammi di un pacchetto | il pacchetto nel Project Browser | **Annulla pulizia pacchetto** |

Le etichette tornano com'erano **prima della prima pulizia**, anche se nel frattempo hai pulito più volte. Se dopo la pulizia hai spostato linee o etichette, le posizioni nuove restano. Puoi anche annullare una parte sola: per esempio pulire tutto il diagramma e poi rimettere le etichette di una sola relazione.

Le annotazioni sono salvate nel modello, quindi l'annullamento funziona anche dopo aver chiuso EA. Le trovi tra i **Tagged Values** della relazione, con il nome `CardinalityCleaner:` seguito dal numero del diagramma; l'annullamento le cancella. Non modificarle a mano. Funziona solo per le pulizie fatte dalla versione 0.5 in poi.

> [!NOTE]
> Se in un diagramma le etichette sono nascoste in blocco (impostazione generale del diagramma), i comandi per relazione e tabelle si fermano, perché toglierla mostrerebbe anche le etichette delle altre relazioni. In quel caso usa **Pulisci diagramma**. In ogni caso il riepilogo in **Script Output** dice cosa è stato pulito.

## Installazione

Serve Enterprise Architect su **Windows**, edizione **Corporate, Unified o Ultimate**. Lo script usa il motore **JScript** e non richiede altro.

<p align="center">
  <img src="docs/images/installazione.svg" alt="Quattro passi: scarica ea-cardinality-cleaner.xml, apri Settings › Model › Transfer › Import Reference Data, scegli il file nella scheda Import File, seleziona Automation Scripts e premi Import" width="100%">
</p>

1. Scarica il file della lingua che preferisci:
   - **[ea-cardinality-cleaner.xml](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/ea-cardinality-cleaner.xml)**: comandi e messaggi in **italiano**;
   - **[ea-cardinality-cleaner-en.xml](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/ea-cardinality-cleaner-en.xml)**: comandi e messaggi in **inglese** (per esempio `Clean diagram`, `Undo diagram cleaning`).
2. In EA apri **Settings → Model → Transfer → Import Reference Data** (nelle versioni precedenti alla 16 il menu è **Configure** invece di **Settings**).
3. Nella scheda **Import File** premi **Select File** e scegli il file scaricato.
4. Seleziona **Automation Scripts** e premi **Import**.

In **Specialize → Tools → Script Library** compaiono i quattro gruppi `Cardinality Cleaner - …`, già configurati, ognuno con il comando di pulizia e il suo **Annulla pulizia**. I comandi sono subito nei menu.

**Aggiornare o cambiare lingua:** importa allo stesso modo il file della nuova versione o dell'altra lingua; sostituisce gli script esistenti, senza doppioni. Le pulizie fatte in una lingua si possono annullare anche dall'altra. La versione installata compare in ogni riga di **Script Output**.

**Aggiornamento automatico (facoltativo):** se usi la scheda **Shared File** invece di **Import File** e scegli un file in una cartella condivisa (per esempio una cartella di rete), EA lo reimporta da solo quando il file cambia.

Se avevi già creato a mano il gruppo `Tabelle` con la versione 0.3, eliminalo dopo l'import, così non vedi il comando due volte.

<details>
<summary>Installazione manuale, senza import</summary>

1. Scarica **[pulisci-diagramma.js](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/pulisci-diagramma.js)** e, se vuoi anche l'annullamento, **[annulla-pulizia.js](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/annulla-pulizia.js)** (in inglese: [cardinality-cleaner-en.js](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/cardinality-cleaner-en.js) e [undo-cleaning-en.js](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/undo-cleaning-en.js)). Poi apri **Specialize → Tools → Script Library**.
2. Crea i gruppi che ti servono, ognuno con uno script **JScript**:

   | Gruppo | Tipo (Group Type) | Script |
   | --- | --- | --- |
   | `Tabelle` | **Diagram** | Pulisci diagramma |
   | `Relazioni` | **Link** | Pulisci relazione |
   | `Tabelle selezionate` | **Element** | Pulisci relazioni tabelle |
   | `Pacchetti` | **Package** | Pulisci pacchetto |

3. In ogni script incolla tutto il contenuto del file, al posto del codice predefinito, e salva. È lo stesso file per tutti e quattro.
4. Per l'annullamento aggiungi in ogni gruppo un secondo script JScript (per esempio `Annulla pulizia diagramma`) e incollaci `annulla-pulizia.js`.

</details>

## Domande frequenti

Non trovi il comando, alcune relazioni non cambiano o l'import non mostra Automation Scripts? Le soluzioni sono nella pagina **[Aiuto](docs/usage.it.md)**.

---

<sub>Le immagini di questa pagina sono illustrazioni, non screenshot di Enterprise Architect. I test automatici usano un ambiente EA simulato; i comandi per diagramma, relazione e pacchetto e l'installazione con il file XML sono stati provati in Enterprise Architect; il comando per le tabelle e l'annullamento vanno ancora verificati dal vivo. · [Licenza MIT](LICENSE)</sub>

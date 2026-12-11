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

Cosa viene pulito dipende da dove fai clic destro.

<p align="center">
  <img src="docs/images/comandi.svg" alt="Quattro comandi: Pulisci diagramma dallo sfondo, Pulisci relazione da una relazione, Pulisci relazioni tabelle dalle tabelle selezionate, Pulisci pacchetto da un pacchetto" width="100%">
</p>

| Clic destro su | Comando | Cosa pulisce |
| --- | --- | --- |
| sfondo del diagramma | **Pulisci diagramma** | tutte le relazioni visibili del diagramma |
| una relazione | **Pulisci relazione** | solo quella relazione |
| una delle tabelle selezionate | **Pulisci relazioni tabelle** | le relazioni collegate ad almeno una delle tabelle selezionate |
| un pacchetto nel Project Browser | **Pulisci pacchetto** | tutti i diagrammi del pacchetto e dei sotto-pacchetti |

> [!TIP]
> EA permette di selezionare una sola relazione alla volta. Per pulirne diverse, seleziona le tabelle che collegano (Ctrl+clic o trascinando un riquadro) e fai clic destro su una di esse.

## Installazione

Serve Enterprise Architect su **Windows**, edizione **Corporate, Unified o Ultimate**. Lo script usa il motore **JScript** e non richiede altro.

<p align="center">
  <img src="docs/images/installazione.svg" alt="Quattro passi: scarica ea-cardinality-cleaner.xml, apri Settings › Model › Transfer › Import Reference Data, scegli il file nella scheda Import File, seleziona Automation Scripts e premi Import" width="100%">
</p>

1. Scarica **[ea-cardinality-cleaner.xml](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/ea-cardinality-cleaner.xml)**.
2. In EA apri **Settings → Model → Transfer → Import Reference Data** (nelle versioni precedenti alla 16 il menu è **Configure** invece di **Settings**).
3. Nella scheda **Import File** premi **Select File** e scegli il file scaricato.
4. Seleziona **Automation Scripts** e premi **Import**.

In **Specialize → Tools → Script Library** compaiono i quattro gruppi `Cardinality Cleaner - …`, già configurati, e i comandi sono subito nei menu.

**Aggiornare:** importa allo stesso modo il file della nuova versione; sostituisce gli script esistenti. La versione installata compare in ogni riga di **Script Output**.

**Aggiornamento automatico (facoltativo):** se usi la scheda **Shared File** invece di **Import File** e scegli un file in una cartella condivisa (per esempio una cartella di rete), EA lo reimporta da solo quando il file cambia.

Se avevi già creato a mano il gruppo `Tabelle` con la versione 0.3, eliminalo dopo l'import, così non vedi il comando due volte.

<details>
<summary>Installazione manuale, senza import</summary>

1. Scarica **[pulisci-diagramma.js](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/pulisci-diagramma.js)** e apri **Specialize → Tools → Script Library**.
2. Crea i gruppi che ti servono, ognuno con uno script **JScript**:

   | Gruppo | Tipo (Group Type) | Script |
   | --- | --- | --- |
   | `Tabelle` | **Diagram** | Pulisci diagramma |
   | `Relazioni` | **Link** | Pulisci relazione |
   | `Tabelle selezionate` | **Element** | Pulisci relazioni tabelle |
   | `Pacchetti` | **Package** | Pulisci pacchetto |

3. In ogni script incolla tutto il contenuto del file, al posto del codice predefinito, e salva. È lo stesso file per tutti e quattro.

</details>

## Domande frequenti

Non trovi il comando, alcune relazioni non cambiano o l'import non mostra Automation Scripts? Le soluzioni sono nella pagina **[Aiuto](docs/usage.it.md)**.

---

<sub>Le immagini di questa pagina sono illustrazioni, non screenshot di Enterprise Architect. I test automatici usano un ambiente EA simulato; la pulizia dell'intero diagramma è stata usata in Enterprise Architect, mentre i comandi per relazione, tabelle e pacchetto vanno ancora verificati dal vivo. · [Licenza MIT](LICENSE)</sub>

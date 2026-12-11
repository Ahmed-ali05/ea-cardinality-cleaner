# EA Cardinality Cleaner

Nasconde le etichette delle relazioni tra tabelle in Enterprise Architect e lascia visibili le cardinalità.

**[Scarica il file di installazione](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/ea-cardinality-cleaner.xml)** · [English](docs/usage.en.md)

## Cosa serve

Enterprise Architect su **Windows**, edizione **Corporate, Unified o Ultimate**. Lo script usa il motore **JScript** e non richiede installazioni aggiuntive.

## Comandi

Lo stesso file offre quattro comandi. Cosa viene pulito dipende da dove fai clic destro:

| Clic destro su | Comando | Cosa pulisce |
| --- | --- | --- |
| sfondo del diagramma | **Pulisci diagramma** | tutte le relazioni visibili del diagramma |
| una relazione | **Pulisci relazione** | solo quella relazione |
| una delle tabelle selezionate | **Pulisci relazioni tabelle** | le relazioni collegate ad almeno una delle tabelle selezionate |
| un pacchetto nel Project Browser | **Pulisci pacchetto** | tutti i diagrammi del pacchetto e dei sotto-pacchetti |

Il menu è sempre **Specialize → Scripts → nome del comando**. Conserva le cardinalità, le posizioni delle linee e i colori, e non apre finestre da confermare. Il riepilogo, con l'ambito usato, è in **Script Output**.

EA permette di selezionare una sola relazione alla volta: per pulirne diverse, seleziona le tabelle che collegano (Ctrl+clic o trascinando un riquadro) e fai clic destro su una di esse.

## Installazione

1. Scarica **[ea-cardinality-cleaner.xml](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/ea-cardinality-cleaner.xml)**.
2. In EA apri **Settings → Model → Transfer → Import Reference Data** (nelle versioni precedenti alla 16 il menu è **Configure** invece di **Settings**).
3. Nella scheda **Import File** premi **Select File** e scegli il file scaricato.
4. Seleziona **Automation Scripts** e premi **Import**.

In **Specialize → Tools → Script Library** compaiono i quattro gruppi `Cardinality Cleaner - …`, già configurati. I comandi sono subito nei menu.

**Aggiornare:** importa allo stesso modo il file della nuova versione; sostituisce gli script esistenti. La versione installata compare in ogni riga di **Script Output**.

**Aggiornamento automatico (facoltativo):** se usi la scheda **Shared File** invece di **Import File** e scegli un file in una cartella condivisa (per esempio quella del corso), EA lo reimporta da solo quando il file cambia.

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

[Aiuto](docs/usage.it.md) · [Licenza MIT](LICENSE)

I test automatici usano un ambiente EA simulato. La pulizia dell'intero diagramma è stata usata in Enterprise Architect; i comandi per relazione, tabelle e pacchetto vanno ancora verificati dal vivo.

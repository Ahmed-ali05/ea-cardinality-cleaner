# EA Cardinality Cleaner

Nasconde le etichette delle relazioni tra tabelle in Enterprise Architect e lascia visibili le cardinalità.

**[Scarica lo script](https://github.com/Ahmed-ali05/ea-cardinality-cleaner/releases/latest/download/pulisci-diagramma.js)** · [English](docs/usage.en.md)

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

1. Apri **Specialize → Tools → Script Library**.
2. Crea i gruppi che ti servono, con questo tipo e questo script **JScript**:

   | Gruppo | Tipo (Group Type) | Script |
   | --- | --- | --- |
   | `Tabelle` | **Diagram** | Pulisci diagramma |
   | `Relazioni` | **Link** | Pulisci relazione |
   | `Tabelle selezionate` | **Element** | Pulisci relazioni tabelle |
   | `Pacchetti` | **Package** | Pulisci pacchetto |

3. In ogni script incolla **tutto il contenuto del file scaricato**, al posto del codice predefinito, e salva. È lo stesso file per tutti e quattro.

Basta il primo gruppo per l'uso di sempre; gli altri sono facoltativi. Per aggiornare, incolla la nuova versione in ogni script: la versione installata compare in ogni riga di **Script Output**.

[Aiuto](docs/usage.it.md) · [Licenza MIT](LICENSE)

I test automatici usano un ambiente EA simulato. La pulizia dell'intero diagramma è stata usata in Enterprise Architect; i comandi per relazione, tabelle e pacchetto vanno ancora verificati dal vivo.

# Aiuto

[Installazione e uso](../README.md) · [English](usage.en.md)

## Non trovo Scripts nel menu

La voce si trova in **clic destro sullo sfondo del diagramma → Specialize → Scripts**.

Se manca, apri la Script Library e fai **clic destro sul gruppo → Group Properties**. Imposta **Group Type = Diagram**.

Puoi anche lasciare il diagramma aperto e avviare il comando dalla Script Library con **clic destro su Pulisci diagramma → Run Script**.

## Import Reference Data non mostra Automation Scripts

Controlla di aver scelto il file `ea-cardinality-cleaner.xml` della release. Se l'import non è disponibile nella tua edizione o il modello è in sola lettura, usa l'installazione manuale descritta nel [README](../README.md).

## La pulizia non modifica alcune relazioni

Apri **Script Output** per leggere il riepilogo e gli errori. Controlla che il diagramma sia modificabile e che tu abbia i permessi necessari.

Una relazione non leggibile o non aggiornabile viene saltata; le altre vengono elaborate. Se EA impedisce di disattivare la soppressione generale delle etichette del diagramma, la pulizia si interrompe perché anche le cardinalità resterebbero nascoste.

Se la vista non mostra le modifiche, riapri il diagramma. Notazioni e shape script personalizzati possono gestire le etichette diversamente.

## Il comando pulisce più o meno del previsto

In **Script Output** l'ambito indica cosa è stato pulito. Controlla che lo script sia nel gruppo del tipo giusto (Diagram, Link, Element o Package): l'ambito dipende da dove fai clic destro, non dal nome dello script.

Per le tabelle, vengono pulite le relazioni collegate ad almeno una tabella selezionata, anche se l'altra estremità non è selezionata.

Se le etichette sono nascoste in tutto il diagramma, i comandi per relazione e tabelle si fermano: toglierle mostrerebbe anche le etichette delle altre relazioni. Esegui prima **Pulisci diagramma**.

Con **Pulisci pacchetto**, un diagramma che dà errore viene saltato e gli altri vengono puliti. Gli altri diagrammi aperti in schede si aggiornano quando li riapri.

## Cosa viene modificato

Solo la visualizzazione delle etichette nei diagrammi dell'ambito scelto. I valori delle cardinalità, le relazioni nascoste, le posizioni delle linee e gli altri stili vengono conservati.

Lo script salva il diagramma prima di modificare le etichette e si avvia solo quando lo esegui. Per ogni relazione che modifica aggiunge alla relazione un Tagged Value `CardinalityCleaner:<numero del diagramma>` con le impostazioni originali delle etichette: serve ai comandi **Annulla pulizia**, che lo cancellano dopo aver rimesso le etichette.

## Annulla pulizia non rimette le etichette

Ctrl+Z non annulla le modifiche degli script: usa il comando **Annulla pulizia** dello stesso gruppo, con clic destro nello stesso punto in cui avevi pulito.

Se **Script Output** dice "senza pulizia da annullare", quella relazione non ha annotazioni: è stata pulita con una versione precedente alla 0.5, l'annullamento è già stato fatto, o il Tagged Value è stato cancellato. In quel caso le etichette vanno rimesse a mano.

Se avevi pulito tutto il diagramma e annulli una sola relazione, l'impostazione generale che nascondeva le etichette in tutto il diagramma resta tolta. Per rimetterla usa **Annulla pulizia diagramma**.

[Dettagli tecnici](development.md)

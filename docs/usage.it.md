# Aiuto

[README](../README.md) · [English](usage.en.md)

**Non trovo Scripts nel menu.** Clic destro sullo sfondo del diagramma → **Specialize → Scripts**. Se manca, nella Script Library apri **Group Properties** del gruppo e controlla il **Group Type**. In alternativa: diagramma aperto, clic destro sullo script → **Run Script**.

**L'import non mostra Automation Scripts.** Usa il file XML della release. Se il modello è in sola lettura o l'import non c'è, usa l'installazione manuale.

**Vedo i comandi due volte.** Elimina il gruppo `Tabelle` creato a mano con la versione 0.3.

**Alcune relazioni non cambiano.** Leggi **Script Output** e controlla i permessi. Le relazioni con errori vengono saltate. Se non cambia nulla a video, riapri il diagramma; notazioni e shape script personalizzati possono comportarsi diversamente.

**Relazione e tabelle si fermano.** Il diagramma nasconde tutte le etichette in blocco: usa prima **Pulisci diagramma**.

**Annulla dice "senza pulizia da annullare".** La relazione è stata pulita prima della 0.5, è già stata ripristinata, o il Tagged Value `CardinalityCleaner:…` è stato cancellato. Rimetti le etichette a mano.

**Cosa viene modificato.** Solo la visibilità delle etichette. Cardinalità, linee e stili restano. Per poter annullare, ogni relazione pulita riceve un Tagged Value `CardinalityCleaner:<diagramma>`, cancellato dall'annullamento.

[Dettagli tecnici](development.md)

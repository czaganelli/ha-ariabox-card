# Ariabox Compact Card 1.2.3

## 1.2.3 — candidata al rilascio
- Uniformati colori del testo e spessore del bordo indipendentemente dallo stato diagnostico; ordine fisso dei cinque comandi HVAC e delle quattro velocità standard, con comandi non supportati disabilitati.
- Colori uniformi per modalità HVAC e ventilazione attive in tutti i layout e driver.
- Pulsante ON verde e OFF grigio, basato sullo stato effettivo del climate, indipendente dal compressore.
- Allineata la pressione Samsung alla colonna centrale del layout Ariabox; stato compressore nella terza colonna in assenza delle ventole.
- Corretto il collegamento al sensore di bassa pressione.
- Funzionamento della precedente interfaccia Samsung confermato dall’utente; modifica grafica ancora da collaudare.

### Compatibilità e modifiche cumulative da 1.2.1
- Profilo Samsung con selezione del climate e del prefisso dell’unità esterna, associazione dei sensori energetici, pressioni, compressore e diagnostica. Selezione esplicita dell’unità esterna necessaria; funzionamento della prima versione Samsung confermato dall’utente.
- Accesso ai dettagli e allo storico nativo HA dai valori climate, compressore, pressioni, diagnostica e singoli sensori delle ventole. I totali calcolati senza entità propria restano non cliccabili.
- Potenza istantanea con due decimali ed energia totale arrotondata all’intero, in tutti i layout; valori originali dei sensori invariati.


## Verifica
Sintassi JavaScript verificata. Collaudo finale HA da eseguire.

## Aggiornamento
Installare tramite HACS dopo la pubblicazione del tag 1.2.3, quindi ricaricare il browser. Nessuna modifica YAML richiesta per le configurazioni esistenti.

# Ariabox Card

![ARIABOX](logo.svg)

Card Lovelace per controllo e monitoraggio climatico con interfaccia comune per Ariabox attuale, Legacy, Modbus nativo e Samsung. Versione pubblicata: **1.3.3**.

## Sbrinamento in corso — 1.3.2

Nei layout mini, compatto ed esteso la riga sotto i pulsanti mostra **Riscaldamento · Normale · Sbrinamento** durante lo sbrinamento. Senza Scheduler mostra **Riscaldamento · Sbrinamento**. L’indicazione segue il sensore del registro 32018 della singola Ariabox e scompare quando il dato torna a zero o diventa indisponibile. La data dell’ultimo sbrinamento resta nel dettaglio.

## Ventole — 1.3.1

In mini, compatta ed estesa la card somma le potenze disponibili. Per esempio, con 120 W, un valore non disponibile e 80 W, mostra **200 W · Parziale · 2/3**. Una lettura di 0 W è valida. Il totale del sensore Home Assistant resta invariato.

Con Ariabox Modbus 0.6.1, il dettaglio riporta la descrizione dell’allarme DDMP e i cinque episodi più recenti. Gli orari indicano quando il driver ha rilevato l’allarme, il comando di reset e il rientro. Il reset può riavviare il motore. Prima di confermare verificare che la causa sia stata risolta.

## Aggiornamenti della dashboard — 1.3.0

Le card aperte insieme condividono il caricamento del registro delle entità. La scheda riutilizza le associazioni durante ogni aggiornamento e lascia i controlli al loro posto quando cambia un sensore estraneo. Le modifiche allo Scheduler, alle forzature e alle temperature continuano ad aggiornare i dati visualizzati.

Dopo l’aggiornamento ricarica la dashboard. Puoi mantenere le card e la configurazione esistenti.

## Motivo di accensione — 1.2.27

Per il motivo di accensione aggiornare anche [Ariabox Smart Scheduler alla 0.2.16](https://github.com/czaganelli/ha-ariabox-smart-scheduler/releases/tag/0.2.16). Dopo il riavvio di Home Assistant ricaricare la pagina.

Nella riga sotto i pulsanti delle modalità, la card mostra **Riscaldamento · Mantenimento**, **Riscaldamento · Anticipo**, **Riscaldamento · Normale** oppure **Riscaldamento · Manuale**. La dicitura identifica la gestione dello Scheduler. Il compressore può essere temporaneamente fermo anche con la macchina accesa.

A macchina spenta con protezione abilitata restano **Stby** e la soglia. Il motivo di accensione richiede la versione dello Smart Scheduler con partenze individuali. Con le versioni precedenti la card conserva l’indicazione della modalità disponibile.

## Temperatura sotto Stby — 1.2.26

Quando il mantenimento è attivo, la card mostra sotto **Stby** la soglia
impostata nello Smart Scheduler per il gruppo dell’unità, ad esempio
**10,5 °C**. Il valore può essere inferiore al setpoint minimo della macchina.
Se lo Scheduler non comunica una temperatura valida, resta visibile solo **Stby**.
La funzione è disponibile nei layout Mini, Compact ed Esteso senza modifiche allo YAML.

## Stby per notte, weekend e chiusure — 1.2.25

La scritta **Stby** resta sulla stessa riga immediatamente prima
di ON/OFF, ma ora identifica il mantenimento invernale quando
il calendario lavorativo è spento (notte e weekend), oltre a
ferie e festività. Richiede Smart Scheduler 0.2.12+ per la nuova
logica; i comandi e il layout della Card non cambiano.
Il tooltip del pulsante ON/OFF riporta «Stby mantenimento» e
l'eventuale motivo dell'assenza dell'indicatore. 

## Nuovo indicatore Stby — 1.2.24

La scritta **Stby** sostituisce «Mantenimento» e resta prima di ON/OFF
in tutti i layout. È visualizzata esclusivamente quando lo Scheduler indica
la protezione vacanze per quella precisa entità, indipendentemente da Current
o Legacy. Con Smart Scheduler 0.2.11+ la Card legge anche l'attributo
`mantenimento_dettaglio` per ricavare il motivo dell'eventuale disattivazione,
visibile passando il puntatore sul pulsante ON/OFF. Se non c'è alcuna
associazione allo Scheduler, non viene indicato uno stato inventato.

Da collaudare sulle unità Legacy e Current con Smart Scheduler 0.2.11.

## Mantenimento Current e Legacy — 1.2.23

Con Smart Scheduler 0.2.10+, la Card visualizza **Mantenimento**
immediatamente prima di ON/OFF in tutti i layout quando il proprio
`entity_id` compare in `mantenimento_unita` del sensore di riepilogo.
Lo Scheduler stabilisce questa condizione per macchina indipendentemente
dal driver Current/Legacy; la Card non la ricostruisce più da vari campi
della configurazione. Il controllo precedente resta disponibile come
compatibilità per Smart Scheduler 0.2.9.

L'indicatore descrive la modalità vacanze attiva, anche quando
l'isteresi mantiene temporaneamente spenta la singola Ariabox.
Non sono modificati pulsanti, comandi, entità o sensori.

## Indicatore vacanze: Mantenimento — 1.2.22

Nella riga superiore dei layout Mini, Compact ed Esteso appare
**Mantenimento** immediatamente prima del pulsante ON/OFF quando
lo Smart Scheduler è attivo, è in stagione invernale, una chiusura
è attiva, la protezione vacanze è abilitata per il gruppo,
il gruppo non è disabilitato o in Solo monitoraggio e non esiste
una forzatura manuale per l'unità.
La scritta scompare al termine di tali condizioni e non dipende
dalla sola corrispondenza del setpoint con la temperatura vacanze.
La modifica è solo visuale: nessun comando Modbus o scheduler è alterato.

## Comandi manuali compatti — 1.2.21

Accanto all'ON/OFF il controllo individuale è identificato come
**Man.**. Durante la forzatura il tempo residuo appare nel formato
`h:mm` (es. `1:35`) e il pulsante **Termina** compare accanto
al timer. In caso di durata senza scadenza il timer mostra `∞`.
La riga descrittiva separata è rimossa; quando non è attiva
alcuna forzatura, premere **Man.** per selezionare la durata.

## Forzatura manuale individuale — 1.2.20

Il pulsante **Manuale** è visibile accanto all'ON/OFF quando
l'Ariabox appartiene a un gruppo dello Smart Scheduler 0.2.9+.
La card offre le durate **1, 2, 4, 8 ore** oppure **Senza
scadenza** e usa il setpoint attuale della macchina.

Dopo l'accensione mostra **MANUALE** e il tempo rimanente;
**Termina** restituisce la singola macchina allo Scheduler.
Le altre Ariabox del gruppo continuano la programmazione.
Il conteggio alla rovescia è visualizzato in base alla scadenza
salvata dallo Scheduler: può aggiornarsi alla successiva
notifica di Home Assistant.

Durante una chiusura o festività, se la macchina è in **Stby**, apri **Man.**,
verifica il setpoint, scegli la durata e premi **Accendi**. Il comando riguarda
solo quella macchina. Se necessario puoi alzare il setpoint dopo l’avvio.
Alla scadenza o con **Termina** la macchina torna sotto il controllo dello
Scheduler al ciclo successivo.

L’avvio in chiusura richiede **Smart Scheduler 0.4.1** o successivo e
l’autorizzazione per la singola macchina in Stby. La card mostra il motivo del blocco se la funzione
non è disponibile. Restano validi il blocco energetico e **Solo monitoraggio**.
In assenza del sensore di riepilogo dello Scheduler il pulsante non compare.

## Funzionalità
- Layout Mini, Compact ed Estesa.
- Accensione/spegnimento, setpoint, modalità HVAC e ventilazione del climate.
- Diagnostica compressore, pressioni, consumi istantanei e totali secondo le entità disponibili.
- Sbrinamento: indicatore **Sì/No** al posto di 0/1 e, per le Ariabox attuali con driver Modbus 0.5.21+, data e ora dell'ultimo sbrinamento osservato; salvate dal driver e recuperate dopo i riavvii.
- Monitoraggio ventole, giri, consumi, allarmi e reset manuale con conferma; nessuna regolazione diretta dei motori aggiuntivi.
- Individuazione automatica delle entità tramite registro e unique ID; mapping manuale opzionale.
- Riconoscimento Legacy e alias YAML; diagnostica compressore assente nascosta.
- **Legacy:** piccolo pulsante **R** accanto alla pressione in Compact ed Estesa, con conferma prima di inviare `switch.turn_on` allo switch reset pressione del relativo climatizzatore. Non modifica artificialmente la lettura del sensore.
- Profilo Samsung con associazione unità esterna.
- ON verde, OFF grigio, colori del tema, hover leggero, aggiornamento incrementale DOM.
- Indicatore Attesa di conferma vicino a ON/OFF, timeout 30 secondi.
- Potenza con due decimali, energia senza decimali; dettagli entità HA al clic.
- Logo adattato al colore del testo del tema.

## Installazione
Aggiungere https://github.com/czaganelli/ha-ariabox-card come repository personalizzato Dashboard nel gestore disponibile. Installare la release, ricaricare il browser e verificare la risorsa JavaScript module `/hacsfiles/ha-ariabox-card/ariabox-card.js`.

## Esempi di configurazione Lovelace

**Ariabox attuale — Compact**, da inserire nell'editor YAML di una card:

```yaml
type: custom:ariabox-card
entity: climate.ariabox_01
layout: compact
```

**Ariabox Legacy — Mini** (se il riconoscimento automatico non individua il modello):

```yaml
type: custom:ariabox-card
entity: climate.ariabox_legacy
driver: legacy
layout: mini
```

**Samsung — Compact**, con unità esterna associata:

```yaml
type: custom:ariabox-card
entity: climate.1
driver: samsung
outdoor_unit: outdoor_unit_11_01_00
layout: compact
```

Sostituire gli `entity_id` e l'identificatore dell'unità esterna con quelli della propria installazione. La card supporta anche `layout: extended`.

### Utilizzo con il driver 0.5.5

Le nuove entità Modbus generiche della [versione 0.5.5](https://github.com/czaganelli/ha-ariabox/releases/tag/0.5.5) sono normali sensori, sensori binari e switch Home Assistant. Possono essere visualizzati in una card Entità standard; la Ariabox Card continua invece a richiedere un'entità `climate` compatibile. Le periferiche aggiuntive non creano automaticamente un nuovo `climate`.

Per associare la diagnostica manualmente a un climate esistente si può utilizzare il mapping `entities:`, con chiavi supportate come `30014`, `32016`, `fan_1_3`, `fan_1_10`, `fan_1_17`, `fan_1_31`, `fan_1_reset`, `fan_total_power`. Verificare sempre le entità effettive prima di inserirle.

## Diagnostica e limiti
Verde: codice allarme zero; rosso: non zero; grigio: dato mancante. Non costituisce certificazione del funzionamento. Comandi non supportati disabilitati. Le funzionalità pubblicate sono state provate dall'utente su più impianti Home Assistant reali.

## Progetti collegati
[Ariabox Modbus](https://github.com/czaganelli/ha-ariabox) · [Smart Scheduler](https://github.com/czaganelli/ha-ariabox-smart-scheduler) · [Changelog](CHANGELOG.md)

## Collaudo continuo
Le nuove funzionalità vengono provate dall'utente su più impianti Home Assistant. Le anomalie riscontrate vengono segnalate per la correzione nelle versioni successive. Il collaudo non implica l'assenza di difetti o la compatibilità universale.

## Obiettivo del progetto
Sviluppare una soluzione riutilizzabile su impianti differenti, evitando configurazioni specifiche di un singolo sito. Privilegiare entità standard Home Assistant, parametri configurabili, compatibilità retroattiva e diagnostica. L'estensione a nuovi modelli e profili generici è un obiettivo di sviluppo, non una garanzia di compatibilità con qualsiasi dispositivo.

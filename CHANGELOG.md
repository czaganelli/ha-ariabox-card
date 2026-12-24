# Changelog

Storico cumulativo delle release pubblicate, dalla più recente. Le funzionalità pianificate non sono considerate pubblicate. Aggiornare questo stesso file a ogni release.

## 1.3.3 — 2026-12-24

- Con **Smart Scheduler 0.4.1** puoi premere **Man. → Accendi** sulla singola Ariabox in Stby anche durante una chiusura o festività. Puoi scegliere la durata e controllare il setpoint prima di avviare la macchina.
- Il pulsante rimane disabilitato se lo Scheduler non autorizza la forzatura. La card mostra il motivo del blocco. Le altre Ariabox e i calendari restano invariati.
- Aggiorna entrambi i componenti, riavvia Home Assistant e ricarica la dashboard.

## 1.3.2 — 2026-12-23

- Durante lo sbrinamento della singola macchina compare **Riscaldamento · Normale · Sbrinamento** nei layout mini, compatto ed esteso. Senza Scheduler compare **Riscaldamento · Sbrinamento**.
- La dicitura segue il sensore attuale del registro 32018 e scompare al termine del ciclo o se il dato diventa indisponibile. La data dell’ultimo sbrinamento resta nel dettaglio. Le Legacy prive di sensore mantengono la dicitura abituale.
- Ricaricare la dashboard dopo l’aggiornamento.

## 1.3.1 — 2026-12-23

- Tutti i layout mostrano la somma delle potenze disponibili e il numero di ventole che hanno risposto. Le letture di 0 W restano valide. Il sensore totale di Home Assistant rimane invariato.
- Con Ariabox Modbus 0.6.1 il dettaglio mostra il tipo di allarme DDMP e i cinque episodi più recenti con orari, eventuale comando di reset e rientro.
- La conferma del reset avverte che il motore può riavviarsi. Dopo l’aggiornamento ricaricare la dashboard.

## 1.3.0 — 2026-12-22

- Le card aperte insieme condividono la richiesta in corso al registro delle entità sulla stessa connessione. Una lettura successiva può rilevare modifiche al registro.
- Ogni card cerca una sola volta il riepilogo dello Scheduler per aggiornamento. Riutilizza gli identificativi dei sensori durante il disegno ed evita di modificare la pagina quando i dati visualizzati restano invariati.
- Layout, indicazione Stby, comandi manuali e motivi di accensione restano disponibili. Dopo l’aggiornamento ricaricare la dashboard.

## 1.2.27 — 2026-12-22

- Motivo di accensione sotto i pulsanti delle modalità in Mini, Compact ed Esteso per Current e Legacy. Distinzione tra mantenimento, anticipo, funzionamento normale e forzatura manuale dello Scheduler.
- Mantenuta la soglia sotto Stby e la compatibilità con gli Scheduler precedenti.
- Per il motivo di accensione aggiornare anche [Ariabox Smart Scheduler alla 0.2.16](https://github.com/czaganelli/ha-ariabox-smart-scheduler/releases/tag/0.2.16). Dopo il riavvio di Home Assistant ricaricare la pagina.

## 1.2.26 — 2026-12-22

- Sotto **Stby** compare la temperatura di mantenimento del gruppo con un decimale in tutti i layout.
- Se il valore manca o non è valido, resta visibile solo **Stby**. I comandi e le soglie del climatizzatore restano invariati.
- Dopo l’aggiornamento della card, ricaricare la pagina di Home Assistant. Non serve modificare lo YAML.

## 1.2.25 — 2026-12-19

- L'indicatore **Stby** ora descrive il mantenimento invernale durante la notte, il weekend e le chiusure, non più soltanto la modalità vacanze.
- Aggiornati i tooltip dell'indicatore e del pulsante ON/OFF per mostrare «Stby mantenimento» e il motivo diagnostico restituito dallo Smart Scheduler 0.2.12.
- Posizione, layout Mini/Compact/Estesa e comandi restano invariati; nessuna modifica a Modbus, entità o statistiche.
- Da collaudare con Ariabox Current e Legacy prima del rilascio.

## 1.2.24 — 2026-12-19

- Sostituito l'indicatore «Mantenimento» con **«Stby»** immediatamente prima di ON/OFF in Mini, Compact ed Estesa.
- Lettura dello stato per unità fornito dallo Smart Scheduler 0.2.11, con dettaglio del motivo quando la modalità vacanze non è attiva. Compatibilità mantenuta con i sensori della 0.2.10.
- Risoluzione dello Scheduler migliorata quando più integrazioni gestiscono gruppi contenenti la stessa entità.
- Tooltip del pulsante ON/OFF arricchito con lo stato diagnostico di Stby (es. «protezione vacanze disabilitata»), utile per distinguere anomalie delle Legacy da impostazioni di gruppo.
- Spazio riservato al testo breve «Stby» per evitare che venga compresso nelle card compatte.
- Nessun cambiamento ai comandi climate/Modbus, agli entity_id o allo storico. Collaudo sulle Legacy ancora necessario.

## 1.2.23 — 2026-12-19

- **Mantenimento sulle Ariabox Current e Legacy:** la Card legge il nuovo elenco `mantenimento_unita` pubblicato dallo Smart Scheduler 0.2.10+, senza dipendere dal modello dell'integrazione.
- Il testo compare prima di ON/OFF soltanto quando lo Scheduler indica che la protezione vacanze è attiva per quella specifica entità climate.
- Compatibilità mantenuta con Smart Scheduler 0.2.9 tramite la precedente logica di lettura.
- Nessun cambiamento a pulsanti, comandi climate/Modbus, entità o statistiche.
- Da verificare in Home Assistant sui dispositivi Legacy e Current.

## 1.2.22 — 2026-12-19

- **Mantenimento** mostrato subito a sinistra del pulsante ON/OFF nei tre layout quando la protezione vacanze dello Smart Scheduler è effettivamente applicabile alla macchina.
- Rilevamento tramite stato attivo Scheduler, chiusura, stagione inverno, impostazioni gruppo e assenza di forzatura manuale; niente falsi positivi basati sulla sola temperatura.
- Nessuna modifica ai comandi delle macchine, ai sensori, alla gestione manuale o allo storico.
- Collaudo visuale in Home Assistant ancora da eseguire.

## 1.2.21 — 2026-12-19

- **Forzatura manuale più compatta:** pulsante `Man.` accanto all'ON/OFF al posto della scritta Manuale.
- Durante la forzatura, il tempo residuo viene mostrato solo nel formato `h:mm` (esempio `1:35`); per una durata indefinita compare il simbolo `∞`.
- **Termina** è affiancato al tempo residuo sulla stessa riga, senza una seconda riga descrittiva.
- Le cinque durate (1, 2, 4, 8 ore, senza scadenza) e l'integrazione Smart Scheduler 0.2.9 restano invariate.
- Nessun cambiamento ai comandi climate, ai sensori o alle statistiche.

[Release](https://github.com/czaganelli/ha-ariabox-card/releases/tag/1.2.21)

## 1.2.20 — 2026-12-19

- Pulsante **Manuale** accanto all'ON/OFF della Ariabox Card, disponibile nei layout Compact ed Estesa quando lo Scheduler riconosce la macchina.
- Scelta rapida **1, 2, 4, 8 ore** o **Senza scadenza**, avvio e terminazione tramite i servizi `ariabox_scheduler.manual_start` / `manual_stop`.
- Indicatore MANUALE con scadenza o durata indefinita, pulsante Termina, messaggi di errore in caso di blocco del comando.
- La card non modifica direttamente il controllo di gruppo: il coordinamento avviene nello Smart Scheduler 0.2.9.
- Nessun cambiamento a registri, climate, sensori, statistiche o comandi ordinari.
- Necessario collaudo operativo con una sola unità.

[Release](https://github.com/czaganelli/ha-ariabox-card/releases/tag/1.2.20)

## 1.2.19 — 2026-12-16

- Nella sezione diagnostica delle **Ariabox attuali**, lo stato **Sbrinamento** mostra **Sì/No** invece di 1/0, senza cambiare il sensore Modbus originale.
- Nuova riga **Ultimo sbrinamento** con data e ora locali (formato italiano), se disponibile il sensore timestamp `last_defrost` introdotto con Ariabox Modbus **0.5.21**.
- Il timestamp è registrato dall'integrazione al verificarsi di un evento 0→1 e persiste ai riavvii. Non si inventano ore da valori 0/1; finché manca una registrazione viene visualizzato «—».
- Ariabox Legacy e Samsung rimangono invariati; nessuna modifica a layout e comandi di controllo.

[Release](https://github.com/czaganelli/ha-ariabox-card/releases/tag/1.2.19)

## 1.2.18 — 2026-12-15

- **Reset pressione Legacy:** pulsante compatto «R» affiancato al valore della pressione nei layout Compact ed Estesa, solo per Ariabox Legacy e solo quando l'entità `pressure_reset` è disponibile.
- Il pulsante risolve automaticamente `switch.reset_pressione_ariabox_XX` o l'entità registrata tramite unique ID; richiede una conferma e invia una sola chiamata `switch.turn_on`. Il valore letto dal sensore pressione resta la fonte di verità; nessun azzeramento fittizio nella card.
- Nessun pulsante su Ariabox attuali, Samsung o altri driver; il layout Mini (che non visualizza la pressione) resta invariato. Nessuna modifica alle azioni di reset delle ventole.
- Migliorata la compatibilità del riconoscimento pressione/reset Legacy e la sincronizzazione incrementale dei pulsanti. Stato e stile da collaudare nel browser.

[Release](https://github.com/czaganelli/ha-ariabox-card/releases/tag/1.2.18)

## 1.2.17 — 2026-12-08

Supporto Ariabox Legacy automatico o driver: legacy. Riconoscimento unique ID legacy e alias YAML per allarmi e reset ventole. Nasconde diagnostica compressore non disponibile; pressione aria e consumi. Layout e logo invariati. Compatibilità hardware da collaudare.

[Release](https://github.com/czaganelli/ha-ariabox-card/releases/tag/1.2.17)

## 1.2.16 — 2026-12-04

## 1.2.16
- Indicatore Attesa di conferma su una sola riga accanto a ON/OFF; timeout invariato a 30 secondi.
- Sintassi verificata; resa su card strette da collaudare.

[Release](https://github.com/czaganelli/ha-ariabox-card/releases/tag/1.2.16)

## 1.2.15 — 2026-12-04

## 1.2.15
- Indicatore Attesa di conferma a sinistra del pulsante ON/OFF.
- Timeout di conferma di temperatura, modalità, accensione e ventola aumentato a 30 secondi.
- Sintassi verificata; collaudo grafico da eseguire.

[Release](https://github.com/czaganelli/ha-ariabox-card/releases/tag/1.2.15)

## 1.2.14 — 2026-12-04

## 1.2.14
- Aggiornamento incrementale del DOM: conserva i pulsanti durante gli aggiornamenti dei sensori, evitando di riavviare l'effetto hover.
- Colori, layout e transizione invariati. Sintassi verificata; collaudo browser necessario.

[Release](https://github.com/czaganelli/ha-ariabox-card/releases/tag/1.2.14)

## 1.2.13 — 2026-12-04

- Effetto hover sui comandi: tonalità leggera del colore della funzione, luminosità sui pulsanti attivi, esclusi i disabilitati.

Sintassi JavaScript verificata. Collaudo grafico da eseguire.

[Release](https://github.com/czaganelli/ha-ariabox-card/releases/tag/1.2.13)

## 1.2.12 — 2026-12-04

Note di release non disponibili.

[Release](https://github.com/czaganelli/ha-ariabox-card/releases/tag/1.2.12)

## 1.2.11 — 2026-12-04

Note di release non disponibili.

[Release](https://github.com/czaganelli/ha-ariabox-card/releases/tag/1.2.11)

## 1.2.10 — 2026-12-04

Note di release non disponibili.

[Release](https://github.com/czaganelli/ha-ariabox-card/releases/tag/1.2.10)

## 1.2.9 — 2026-12-04

Note di release non disponibili.

[Release](https://github.com/czaganelli/ha-ariabox-card/releases/tag/1.2.9)

## 1.2.8 — 2026-12-04

Note di release non disponibili.

[Release](https://github.com/czaganelli/ha-ariabox-card/releases/tag/1.2.8)

## 1.2.7 — 2026-12-04

Note di release non disponibili.

[Release](https://github.com/czaganelli/ha-ariabox-card/releases/tag/1.2.7)

## 1.2.6 — 2026-12-04

Note di release non disponibili.

[Release](https://github.com/czaganelli/ha-ariabox-card/releases/tag/1.2.6)

## 1.2.5 — 2026-12-04

Note di release non disponibili.

[Release](https://github.com/czaganelli/ha-ariabox-card/releases/tag/1.2.5)

## 1.2.2 — 2026-12-04

Note di release non disponibili.

[Release](https://github.com/czaganelli/ha-ariabox-card/releases/tag/1.2.2)

## 1.2.1 — 2026-12-03

Note di release non disponibili.

[Release](https://github.com/czaganelli/ha-ariabox-card/releases/tag/1.2.1)

## 1.2.0 — 2026-12-03

Note di release non disponibili.

[Release](https://github.com/czaganelli/ha-ariabox-card/releases/tag/1.2.0)

## v1.1.0 — 2026-12-01

Note di release non disponibili.

[Release](https://github.com/czaganelli/ha-ariabox-card/releases/tag/v1.1.0)

## Storico precedente (testo originale conservato)

## 1.2.16
- Indicatore Attesa di conferma su una sola riga accanto a ON/OFF; timeout invariato a 30 secondi.
- Sintassi verificata; resa su card strette da collaudare.

## 1.2.15
- Indicatore Attesa di conferma a sinistra del pulsante ON/OFF.
- Timeout di conferma di temperatura, modalità, accensione e ventola aumentato a 30 secondi.
- Sintassi verificata; collaudo grafico da eseguire.

## 1.2.14
- Aggiornamento incrementale del DOM: conserva i pulsanti durante gli aggiornamenti dei sensori, evitando di riavviare l'effetto hover.
- Colori, layout e transizione invariati. Sintassi verificata; collaudo browser necessario.

## 1.2.13 — candidata al rilascio
- Effetto hover sui comandi: tonalità leggera del colore della funzione, luminosità sui pulsanti attivi, esclusi i disabilitati.

## 1.2.12 — candidata al rilascio
- Modalità HVAC e ON/OFF aggiornati visivamente al clic, come la velocità ventola e il setpoint.
- Attesa di conferma visibile; ripristino dello stato reale e messaggio dopo 15 secondi o errore.
- Layout invariato; sintassi verificata, test runtime necessario.

## 1.2.11 — candidata al rilascio
- Evitata la ricostruzione della card durante la pressione dei pulsanti.
- Velocità ventola evidenziata subito, con conferma da Home Assistant e ripristino dopo 15 secondi se non confermata o in caso di errore.
- Layout invariato. Sintassi verificata, test runtime da eseguire.

## 1.2.10 — candidata al rilascio
- Etichetta Samsung abbreviata da Stato compressore a Stato, senza modifiche ai valori o ai caratteri.

## 1.2.9 — candidata al rilascio
- Pressione alta/bassa sulla stessa riga, unità comune solo alla fine quando identica.
- Ripristinata la dimensione del carattere dei valori diagnostici; nessuna riduzione automatica.
- Sintassi JavaScript verificata; collaudo grafico ancora necessario.

# Changelog

## 1.2.7 — candidata al rilascio
- Compact: 8 colonne su 12 nelle plance Sezioni, circa -33% in larghezza; altezza sostanzialmente invariata.
- Sintassi JS verificata; collaudo grafico da eseguire.
- Le card esistenti possono richiedere ridimensionamento manuale.

## 1.2.6 — candidata al rilascio
- Maschera logo con dimensioni esplicite e proprietà CSS separate.
- Logo nel README tramite URL assoluto e link Marketplace.
- Anteprima nel selettore card abilitata; collaudo grafico da eseguire.
- Nessuna chiave icona non documentata in hacs.json.

## 1.2.5 — candidata al rilascio
- Logo ARIABOX comune incorporato nella card e nel README, con A stilizzata e scritta originale sottostante, fondo trasparente e colore del tema.
- Verifica sintattica JavaScript superata; collaudo grafico da eseguire.
- Icona catalogo HACS non verificata.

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

## 1.2.1 — 2026-12-03
- Layout Mini, Compact ed Estesa selezionabili tramite tre pulsanti persistenti nel configuratore grafico; il menu non viene più ricreato a ogni aggiornamento di Home Assistant.
- Potenza istantanea ed energia totale sempre visibili, anche a macchina spenta, sopra il compressore e con la stessa formattazione dei sensori diagnostici.
- Accesso ai dettagli dei sensori energetici tramite clic; conversione W/Wh in kW/kWh e indicazione dei dati mancanti.
- Rilevamento delle entità tramite registro dell’integrazione Ariabox e nomi dei sensori della configurazione Modbus nativa; selezione manuale di potenza, energia e pressione.
- Pulsanti diretti per le velocità di ventilazione supportate, indicatore ON/OFF e bordo verde quando il climate è acceso (non indica necessariamente compressore in funzione).
- Rimossa la temperatura T1 duplicata dalla diagnostica; mantenuta la temperatura ambiente del climate.
- Compatibilità con la precedente opzione `compact`.
- Installazione confermata dall’utente su Home Assistant il 3 dicembre 2026. Non ancora verificato il funzionamento di tutte le combinazioni di entità e layout; logo originale e gauge opzionale non inclusi nel tag 1.2.1.

## 1.1.1
- Indicatore di conferma a sinistra del setpoint.

## 1.1.0
- Temperature con una cifra decimale, setpoint ottimistico, debounce e conferma.

## 1.0.0
- Versione iniziale della card compatta.

Logo verticale originale: maschera CSS con `--primary-text-color`, senza riquadro di sfondo. Verifica sintattica JS superata; resa grafica da collaudare.

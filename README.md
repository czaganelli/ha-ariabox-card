# Ariabox Compact Card 1.2.6

![ARIABOX](https://raw.githubusercontent.com/czaganelli/ha-ariabox-card/main/logo.svg)

[![Apri Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=czaganelli&repository=ha-ariabox-card&category=plugin)

Card Lovelace per Ariabox, Modbus nativo e Samsung, con interfaccia comune e layout Mini, Compact ed Estesa.

## Installazione
Nel Marketplace (categoria Dashboard) aggiungere `czaganelli/ha-ariabox-card` come repository personalizzato Dashboard. Installare la release 1.2.6 quando pubblicata e ricaricare il browser. Risorsa JavaScript module: `/hacsfiles/ha-ariabox-card/ariabox-card.js`.

```yaml
type: custom:ariabox-card
entity: climate.ariabox_01
layout: compact
```

La scheda usa il registro entità e gli unique_id dell'integrazione per individuare i sensori. Se necessario si possono specificare manualmente gli ID con `entities:` (chiavi stringa: `30014`, `32016`, `fan_1_3`, `fan_1_10`, `fan_1_17`, `fan_1_31`, `fan_1_reset`, `fan_total_power`, ecc.). Il verde indica codici allarme zero, non una certificazione di funzionamento; non zero è rosso, dati mancanti grigio. Non invia comandi di velocità ai motori aggiuntivi. Reset manuale con conferma. La selezione ventilazione riguarda esclusivamente il climate.


## Interfaccia comune
ON verde, OFF grigio, testo nel colore del tema, pressione nella colonna centrale, modalità HVAC in ordine Automatico, Caldo, Freddo, Deumidificazione, Ventilazione. Comandi non supportati disabilitati. Potenza con due decimali ed energia senza decimali. I valori associati a entità aprono i dettagli HA. La configurazione `compact` precedente resta compatibile.

## Profilo Samsung 
Selezionare Samsung nel configuratore e scegliere l’unità esterna associata al climate. Esempio:
```yaml
type: custom:ariabox-card
entity: climate.1
driver: samsung
outdoor_unit: outdoor_unit_11_01_00
layout: compact
```
Il prefisso associa i sensori Samsung; verificare la corrispondenza fisica tra climate e unità esterna. I sensori energetici possono essere selezionati manualmente. Il primo profilo Samsung è stato provato dall’utente; il nuovo allineamento grafico resta da collaudare.

## Collaudo
Sintassi JavaScript verificata. Collaudo finale Home Assistant da eseguire. Gauge opzionale non incluso. Logo incorporato nella card; icona catalogo HACS non verificata.

Logo verticale originale: maschera CSS con `--primary-text-color`, senza riquadro di sfondo. Verifica sintattica JS superata; resa grafica da collaudare.

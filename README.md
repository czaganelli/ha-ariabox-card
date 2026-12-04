# Ariabox Compact Card v1.1.1

Scheda Lovelace per integrazione Ariabox Modbus 0.3.0. Pubblicare questi file nella radice di un repository pubblico `ha-ariabox-card` e creare release v1.1.1. In HACS aggiungere repository personalizzato categoria Dashboard, scaricare e ricaricare il browser. Se necessario aggiungere risorsa JavaScript module `/hacsfiles/ha-ariabox-card/ariabox-card.js`.

```yaml
type: custom:ariabox-card
entity: climate.ariabox_01
compact: true
```

La scheda usa il registro entità e gli unique_id dell'integrazione per individuare i sensori. Se necessario si possono specificare manualmente gli ID con `entities:` (chiavi stringa: `30014`, `32016`, `fan_1_3`, `fan_1_10`, `fan_1_17`, `fan_1_31`, `fan_1_reset`, `fan_total_power`, ecc.). Il verde indica codici allarme zero, non una certificazione di funzionamento; non zero è rosso, dati mancanti grigio. Non invia comandi di velocità ai motori aggiuntivi. Reset manuale con conferma. La selezione ventilazione riguarda esclusivamente il climate.

Test: sintassi JavaScript verificata con Node; non testata in Home Assistant reale. Il rilevamento automatico richiede accesso al registro entità. Eventuali entità residue dopo riduzione ventole possono essere visualizzate come non disponibili.

## v1.1.1
Indicatore Attesa di conferma a sinistra del setpoint, senza riga aggiuntiva. Logica dei comandi invariata. Layout non collaudato su Home Assistant.


## Profilo Samsung (versione in sviluppo)
Selezionare Samsung nel configuratore e scegliere l’unità esterna associata al climate. Esempio:
```yaml
type: custom:ariabox-card
entity: climate.1
driver: samsung
outdoor_unit: outdoor_unit_11_01_00
layout: compact
```
Il prefisso associa i sensori Samsung; verificare la corrispondenza fisica tra climate e unità esterna. I sensori energetici possono essere selezionati manualmente. Il profilo non è ancora collaudato su Home Assistant.

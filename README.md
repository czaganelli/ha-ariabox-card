# Ariabox Card

![ARIABOX](logo.svg)

Card Lovelace per controllo e monitoraggio climatico con interfaccia comune per Ariabox attuale, Legacy, Modbus nativo e Samsung. Release documentata: **1.2.17**.

## Funzionalità
- Layout Mini, Compact ed Estesa.
- Accensione/spegnimento, setpoint, modalità HVAC e ventilazione del climate.
- Diagnostica compressore, pressioni, consumi istantanei e totali secondo le entità disponibili.
- Monitoraggio ventole, giri, consumi, allarmi e reset manuale con conferma; nessuna regolazione diretta dei motori aggiuntivi.
- Individuazione automatica delle entità tramite registro e unique ID; mapping manuale opzionale.
- Riconoscimento Legacy e alias YAML; diagnostica compressore assente nascosta.
- Profilo Samsung con associazione unità esterna.
- ON verde, OFF grigio, colori del tema, hover leggero, aggiornamento incrementale DOM.
- Indicatore Attesa di conferma vicino a ON/OFF, timeout 30 secondi.
- Potenza con due decimali, energia senza decimali; dettagli entità HA al clic.
- Logo adattato al colore del testo del tema.

## Installazione
Aggiungere https://github.com/czaganelli/ha-ariabox-card come repository personalizzato Dashboard nel gestore disponibile. Installare la release, ricaricare il browser e verificare la risorsa JavaScript module `/hacsfiles/ha-ariabox-card/ariabox-card.js`.

## Esempi
```yaml
type: custom:ariabox-card
entity: climate.ariabox_01
layout: compact
```

Per Legacy si può aggiungere `driver: legacy`. Per Samsung:
```yaml
type: custom:ariabox-card
entity: climate.1
driver: samsung
outdoor_unit: outdoor_unit_11_01_00
layout: compact
```

Verificare l'associazione fisica dell'unità esterna. Il mapping `entities:` permette di indicare manualmente gli ID dei sensori, con chiavi come `30014`, `32016`, `fan_1_3`, `fan_1_10`, `fan_1_17`, `fan_1_31`, `fan_1_reset`, `fan_total_power`.

## Diagnostica e limiti
Verde: codice allarme zero; rosso: non zero; grigio: dato mancante. Non costituisce certificazione del funzionamento. Comandi non supportati disabilitati. Le funzionalità pubblicate sono state provate dall'utente su più impianti Home Assistant reali.

## Progetti collegati
[Ariabox Modbus](https://github.com/czaganelli/ha-ariabox) · [Smart Scheduler](https://github.com/czaganelli/ha-ariabox-smart-scheduler) · [Changelog](CHANGELOG.md)

## Collaudo continuo
Le nuove funzionalità vengono provate dall'utente su più impianti Home Assistant. Le anomalie riscontrate vengono segnalate per la correzione nelle versioni successive. Il collaudo non implica l'assenza di difetti o la compatibilità universale.

## Obiettivo del progetto
Sviluppare una soluzione riutilizzabile su impianti differenti, evitando configurazioni specifiche di un singolo sito. Privilegiare entità standard Home Assistant, parametri configurabili, compatibilità retroattiva e diagnostica. L'estensione a nuovi modelli e profili generici è un obiettivo di sviluppo, non una garanzia di compatibilità con qualsiasi dispositivo.

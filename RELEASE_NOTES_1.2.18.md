# Ariabox Card 1.2.18 — Pulsante reset pressione Legacy

## Novità
- Nei layout **Compact** ed **Estesa**, sulle sole Ariabox Legacy, compare un piccolo pulsante **R** immediatamente accanto al valore **Pressione**.
- Il pulsante risolve lo switch `pressure_reset` tramite unique ID dell'integrazione o l'alias storico `switch.reset_pressione_ariabox_XX`.
- Dopo la conferma dell'utente invia una sola chiamata `switch.turn_on`, sfruttando il reset della pressione già presente nel driver Ariabox Modbus.
- Disabilitato se l'entità di reset è assente, sconosciuta o non disponibile. Non mostra valori azzerati artificialmente: la pressione resta quella letta dal dispositivo.
- Nessun cambiamento ai comandi delle ventole, alle altre card e al layout Mini.

## Compatibilità
- Progettato per il driver Legacy Ariabox Modbus 0.5.18 e successivi.
- Per vedere il pulsante, aggiornare la card, quindi ricaricare il browser cancellando la cache JS se necessario.
- Testare il reset sul dispositivo reale; il pulsante invia un comando fisico e non garantisce automaticamente la lettura 0 se la centralina non lo applica.

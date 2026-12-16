# Ariabox Card 1.2.19 — Sbrinamento

- Lo stato **Sbrinamento** mostra **Sì** quando il registro 32018 vale 1 e **No** quando vale 0. Per letture assenti o non valide mostra «—».
- Sulle Ariabox attuali, aggiunta **Ultimo sbrinamento** nella diagnostica: data e ora locali del sensore `last_defrost` del driver Ariabox Modbus 0.5.21.
- Il timestamp è osservato e memorizzato dall'integrazione e persiste ai riavvii, ma non è una data letta dal controller: eventi più brevi dell'intervallo di polling potrebbero non essere registrati.
- Nessun cambiamento alle Ariabox Legacy, Samsung, Mini, comandi climate, reset pressione, entity ID o storico dei vecchi sensori.
- Per visualizzare l'ultima data e ora, aggiornare **prima il driver 0.5.21** e poi la **card 1.2.19**.

**Collaudo**: verificare su una macchina attuale che il registro 32018 passi da 0 a 1 e che la data dell'ultimo sbrinamento venga aggiornata.

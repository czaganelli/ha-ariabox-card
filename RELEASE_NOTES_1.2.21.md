# Ariabox Card 1.2.21 — Forzatura manuale compatta

- Il pulsante di forzatura si chiama **Man.**, vicino al comando ON/OFF, nei layout supportati.
- Quando una forzatura è attiva, appare soltanto il tempo residuo nel formato **h:mm** (es. `1:35`) e il pulsante **Termina** immediatamente a fianco.
- Se la forzatura non ha scadenza, appare **∞**.
- Rimosso il testo descrittivo aggiuntivo dalla riga del timer.
- Rimangono disponibili 1, 2, 4, 8 ore e fino a disattivazione; servizi e logica Smart Scheduler **0.2.9** invariati.

**Collaudo:** aggiorna la Card 1.2.21 tramite HACS, ricarica la dashboard senza cache e verifica il pulsante Man., il timer h:mm e Termina. Non è necessario aggiornare Smart Scheduler per questa modifica puramente grafica.



# Spamschutz fuer das Kontaktformular

## Ausgangslage

Das Kontaktformular hat bereits serverseitiges Rate-Limiting in der Datenbank:
- Max 5 Anfragen pro Sender-E-Mail an denselben Designer pro Stunde
- Max 10 Anfragen pro Sender-E-Mail insgesamt pro Stunde

Was fehlt: Ein clientseitiger Schutz gegen automatisierte Bot-Anfragen, damit Spam gar nicht erst die Datenbank erreicht.

## Loesung: Honeypot-Feld + Zeitpruefung

Zwei bewaehrte, benutzerfreundliche Anti-Bot-Massnahmen (kein nerviges CAPTCHA noetig):

### 1. Honeypot-Feld
Ein unsichtbares Formularfeld, das fuer echte Benutzer nicht sichtbar ist. Bots fuellen es automatisch aus -- wenn es einen Wert hat, wird die Anfrage abgelehnt.

### 2. Zeitpruefung (Submission Timing)
Ein Mensch braucht mindestens ein paar Sekunden, um ein Formular auszufuellen. Wenn das Formular in unter 3 Sekunden abgeschickt wird, ist es hoechstwahrscheinlich ein Bot.

## Aenderungen

### Datei: `src/components/profile/ContactForm.tsx`

- Ein verstecktes Honeypot-Input-Feld hinzufuegen (z.B. `website`), das per CSS unsichtbar gemacht wird (`position: absolute; left: -9999px`)
- Einen Zeitstempel beim Laden des Formulars speichern
- Vor dem Absenden pruefen:
  - Honeypot-Feld muss leer sein
  - Mindestens 3 Sekunden seit Laden des Formulars vergangen
- Bei Verdacht auf Bot: Fake-Erfolgsmeldung anzeigen (damit der Bot denkt, es hat funktioniert), aber nichts an die Datenbank senden

## Technische Details

```text
Formular geladen
      |
      v
Zeitstempel gespeichert (useRef)
      |
      v
Benutzer fuellt Formular aus
      |
      v
Submit geklickt
      |
      +-- Honeypot-Feld ausgefuellt? --> Fake-Erfolg (kein DB-Insert)
      |
      +-- Weniger als 3 Sekunden? --> Fake-Erfolg (kein DB-Insert)
      |
      +-- Alles OK --> Normaler Submit an Datenbank
```

- Das Honeypot-Feld wird NICHT ins Zod-Schema aufgenommen (es wird separat via `useRef` geprueft)
- Die Zeitpruefung nutzt ebenfalls `useRef` mit `Date.now()`
- Keine zusaetzlichen Abhaengigkeiten noetig
- Kein CAPTCHA, keine externe Services -- komplett kostenfrei und datenschutzfreundlich


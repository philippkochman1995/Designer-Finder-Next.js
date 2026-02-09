

# E-Mail-Benachrichtigung bei neuen Kontaktanfragen

## Problem

Wenn jemand ueber das Kontaktformular eine Anfrage an einen Designer sendet, wird diese nur in der Datenbank gespeichert. Der Designer sieht sie erst, wenn er sich ins Dashboard einloggt. Es gibt keine E-Mail-Benachrichtigung.

## Loesung

Eine neue Backend-Funktion erstellen, die nach erfolgreicher Speicherung der Kontaktanfrage eine E-Mail an den Designer sendet.

## Ablauf

```text
Besucher fuellt Kontaktformular aus
        |
        v
Anfrage wird in DB gespeichert (contact_requests)
        |
        v
Edge Function "notify-contact-request" wird aufgerufen
        |
        v
Designer-E-Mail aus profiles-Tabelle laden (via service role)
        |
        v
E-Mail an Designer senden (via Resend API)
```

## Aenderungen

### 1. Neue Edge Function: `supabase/functions/notify-contact-request/index.ts`

- Empfaengt: `contactRequestId` (die ID der gerade erstellten Anfrage)
- Laedt die Kontaktanfrage-Details aus der DB (mit Service Role Key, da keine Auth noetig)
- Laedt die Designer-E-Mail ueber die `profiles`-Tabelle (Join ueber `designer_profiles.user_id`)
- Sendet eine huebsche HTML-E-Mail an den Designer mit:
  - Name des Absenders
  - E-Mail des Absenders
  - Nachricht/Projektbeschreibung
  - Link zum Dashboard
- Verwendet `RESEND_API_KEY` (bereits konfiguriert) und sendet von `noreply@designer-finder.com`
- Kein JWT erforderlich (wird ueber config.toml auf `verify_jwt = false` gesetzt), aber ein einfacher API-Key-Check (Supabase Anon Key) wird durchgefuehrt

### 2. Config: `supabase/config.toml`

- Eintrag fuer die neue Funktion hinzufuegen: `[functions.notify-contact-request]` mit `verify_jwt = false`

### 3. Kontaktformular anpassen: `src/components/profile/ContactForm.tsx`

- Nach erfolgreichem Insert in `contact_requests`: die neue Edge Function aufrufen
- Der Aufruf erfolgt als "fire-and-forget" (kein Fehler wird dem Besucher angezeigt, falls die E-Mail fehlschlaegt -- die Anfrage ist ja bereits gespeichert)
- Die zurueckgegebene `id` der Kontaktanfrage wird an die Edge Function uebergeben

## Technische Details

- Die E-Mail wird auf Deutsch verfasst und im gleichen Design wie die bestehenden E-Mails (Bestaetigungs-E-Mail, Verifizierungs-Benachrichtigung) gestaltet
- Die Edge Function nutzt den Service Role Key, um die Designer-E-Mail aus der `profiles`-Tabelle zu lesen (da diese per RLS geschuetzt ist)
- Kein neues Secret noetig -- `RESEND_API_KEY` ist bereits vorhanden
- Fehler beim E-Mail-Versand werden geloggt, blockieren aber nicht die Erfolgsantwort an den Besucher

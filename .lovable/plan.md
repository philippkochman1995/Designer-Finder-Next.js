

## Problem

Die Edge Function `notify-new-profile` nutzt als Absender `noreply@designerfinder.at` — diese Domain ist in Resend nicht verifiziert. Deshalb wird die Admin-Benachrichtigung bei Profil-Einreichungen blockiert (HTTP 403).

Zum Vergleich: `register-designer` nutzt `noreply@designer-finder.com` und funktioniert einwandfrei.

## Fix

**Datei:** `supabase/functions/notify-new-profile/index.ts`

- Absender-Adresse von `noreply@designerfinder.at` auf `noreply@designer-finder.com` ändern (die verifizierte Domain)

**Zusätzlich prüfen und korrigieren:** Alle anderen Edge Functions, die `designerfinder.at` als Absender nutzen:
- `notify-verification-request` 
- `notify-contact-request`
- `send-password-reset`
- `send-confirmation-email`

→ Alle auf `designer-finder.com` vereinheitlichen.

## Technisches Detail

Einzeilige Änderung pro Datei: `from: "Designer Finder <noreply@designerfinder.at>"` → `from: "Designer Finder <noreply@designer-finder.com>"`


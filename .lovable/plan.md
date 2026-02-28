

## Analyse

Zwei zusammenhängende Ursachen:

### Problem 1: Registrierung hängt
In `Register.tsx` wird `signOut()` (Zeile 85) VOR dem Aufruf von `send-confirmation-email` (Zeile 88) ausgeführt. Die Edge Function erwartet aber einen authentifizierten User (Zeile 42-48). Ohne gültigen Auth-Token schlägt der Aufruf fehl oder hängt. Zusätzlich fehlt `send-confirmation-email` in `config.toml`, was weitere Probleme verursacht.

### Problem 2: Login ohne E-Mail-Bestätigung
Die Auth-Logs zeigen `"immediate_login_after_signup": true` — das bedeutet, **Auto-Confirm ist aktiviert**. Supabase setzt `email_confirmed_at` sofort beim Signup. Dadurch greift die Prüfung im AuthContext (`!email_confirmed_at`) nicht, weil das Feld bereits befüllt ist.

## Lösung

### 1. Auto-Confirm deaktivieren
Über die Auth-Konfiguration Auto-Confirm abschalten. Damit bleibt `email_confirmed_at` null bis der User den Link in der E-Mail klickt.

### 2. Register.tsx — Reihenfolge korrigieren
`send-confirmation-email` VOR `signOut()` aufrufen, damit der Auth-Token noch gültig ist.

```text
Vorher:  signUp → register_as_designer → signOut → send-email (FEHLT AUTH!)
Nachher: signUp → register_as_designer → send-email → signOut
```

### 3. config.toml — Function registrieren
`send-confirmation-email` in `config.toml` eintragen, damit die Edge Function korrekt deployed wird.

### 4. AuthContext — Prüfung bleibt bestehen
Die bestehende `email_confirmed_at`-Prüfung im AuthContext funktioniert korrekt, sobald Auto-Confirm deaktiviert ist.


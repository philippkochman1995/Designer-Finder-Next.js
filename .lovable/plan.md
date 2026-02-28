

## Analyse

Die `send-confirmation-email` Edge Function hat zwei Bugs:
1. `supabase.auth.getClaims()` existiert nicht im Supabase JS Client — die Authentifizierung schlägt fehl
2. Die `confirmationUrl` enthält keinen Token — der Link kann die E-Mail nicht bestätigen

Zusätzlich wurde der Aufruf der Funktion in `Register.tsx` entfernt.

## Lösung

### 1. Edge Function reparieren (`send-confirmation-email/index.ts`)

- **Auth**: `getClaims()` durch `getUser()` ersetzen (mit dem Token aus dem Authorization-Header)
- **Confirmation-Link**: Admin-Client mit Service-Role-Key nutzen, um via `admin.generateLink({ type: 'signup', email })` einen echten Bestätigungslink mit Token zu generieren
- **E-Mail-Mismatch-Check**: Anhand des authentifizierten Users prüfen statt über nicht-existierende Claims
- Resend-Versand bleibt unverändert

### 2. Register.tsx — Aufruf wieder einfügen

Den `send-confirmation-email`-Aufruf VOR `signOut()` wieder einfügen, damit der Auth-Token noch gültig ist:

```text
signUp → register_as_designer → send-confirmation-email → signOut
```

### 3. Hinweis

Da Auto-Confirm deaktiviert ist, schickt auch das Auth-System eine Standard-Bestätigungsmail. Der User bekommt also zwei E-Mails. Falls das stört, kann man später auf den Auth-Email-Hook umsteigen, um die Standard-Mail zu unterdrücken.

## Technische Details

```text
Edge Function Fix:
  getClaims(token)  →  getUser() (mit Bearer-Token)
  confirmationUrl aus Body  →  admin.generateLink({ type: 'signup', email, options: { redirectTo } })
  
Admin-Client: createClient(url, SERVICE_ROLE_KEY) für generateLink
User-Client: createClient(url, anonKey, { Authorization }) für getUser
```


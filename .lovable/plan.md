

## Plan: Sicherheitstests schreiben und durchführen

Nach einer gründlichen Analyse des gesamten Systems sind mir folgende Sicherheitsbereiche aufgefallen, die getestet werden sollten. Zusätzlich gibt es konkrete Schwachstellen, die behoben werden müssen.

---

### Gefundene Sicherheitsprobleme

1. **`create-checkout` und `customer-portal` nutzen `getUser()` statt `getClaims()`** — dasselbe Problem, das gerade in `check-subscription` behoben wurde. Diese beiden Funktionen werden mit dem gleichen Session-Fehler abstürzen.

2. **`send-confirmation-email` nutzt `getUser()` statt `getClaims()`** — gleiches Problem.

3. **`notify-contact-request` hat keine Authentifizierung** — jeder kann mit einer beliebigen `contactRequestId` E-Mails an Designer auslösen. Sollte zumindest prüfen, ob der Contact Request gerade erst erstellt wurde.

4. **Leaked Password Protection ist deaktiviert** — sollte aktiviert werden.

5. **`send-password-reset` hat keine Rate-Limiting-Prüfung** — ein Angreifer könnte massenweise Password-Reset-E-Mails auslösen.

---

### Tests (Edge Function Deno Tests)

#### Datei: `supabase/functions/check-subscription/index_test.ts`
- Test: Anfrage ohne Auth-Header → 500 mit Fehlermeldung
- Test: Anfrage mit ungültigem Token → Fehler
- Test: OPTIONS-Request → 200 (CORS Preflight)

#### Datei: `supabase/functions/create-checkout/index_test.ts`
- Test: Anfrage ohne Auth-Header → Fehler
- Test: Anfrage ohne `priceId` → Fehler
- Test: OPTIONS-Request → 200

#### Datei: `supabase/functions/register-designer/index_test.ts`
- Test: Anfrage ohne E-Mail → 400
- Test: Anfrage mit schwachem Passwort → 400
- Test: Anfrage mit ungültiger E-Mail → 400
- Test: SQL-Injection in E-Mail-Feld → 400
- Test: OPTIONS-Request → 200

#### Datei: `supabase/functions/verify-turnstile/index_test.ts`
- Test: Anfrage ohne Token → 400
- Test: OPTIONS-Request → 200

#### Datei: `supabase/functions/send-password-reset/index_test.ts`
- Test: Anfrage ohne E-Mail/URL → 500
- Test: Anfrage mit nicht erlaubter URL → 500 (URL-Whitelist)
- Test: Anfrage mit XSS in E-Mail → Prüfung

#### Datei: `supabase/functions/notify-contact-request/index_test.ts`
- Test: Anfrage ohne `contactRequestId` → 500
- Test: Anfrage mit nicht existierender ID → 500

#### Datei: `supabase/functions/cleanup-analytics/index_test.ts`
- Test: Anfrage ohne Auth-Header → 401
- Test: OPTIONS-Request → 200

#### Datei: `supabase/functions/send-weekly-stats/index_test.ts`
- Test: Anfrage ohne Auth-Header → 401
- Test: OPTIONS-Request → 200

---

### Bugfixes (gleichzeitig)

1. **`create-checkout/index.ts`**: `getUser(token)` → `getClaims(token)` (wie bei `check-subscription`)
2. **`customer-portal/index.ts`**: `getUser(token)` → `getClaims(token)`
3. **`send-confirmation-email/index.ts`**: `getUser()` → `getClaims(token)`

---

### Betroffene Dateien
- 8 neue Testdateien unter `supabase/functions/*/index_test.ts`
- 3 Edge Functions mit Auth-Fix: `create-checkout`, `customer-portal`, `send-confirmation-email`


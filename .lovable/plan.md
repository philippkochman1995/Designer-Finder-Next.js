

## Ursache

Das Problem hat eine klare Ursache: `supabase.auth.signUp()` im Frontend löst automatisch Lovable's eingebauten Auth-Hook aus (`user_confirmation_requested` → `email-hook`). Dieser sendet die **erste** E-Mail. Danach ruft der Code `send-confirmation-email` auf, das via `admin.generateLink({ type: 'signup' })` ein **zweites** Confirmation-Event triggert → wieder der Hook → **Endlosschleife + doppelte Mails**.

## Lösung: Alles in einer Backend-Funktion

Eine neue Edge Function `register-designer` übernimmt den gesamten Registrierungsprozess serverseitig. Der entscheidende Trick: `admin.createUser()` löst den Auth-Email-Hook **nicht** aus — damit kommt nur die Resend-Mail.

```text
Vorher (Frontend, 3 Schritte, kaputt):
  signUp() → Hook feuert! → register_as_designer → send-confirmation-email → Hook feuert nochmal!

Nachher (Backend, 1 Aufruf):
  register-designer Edge Function:
    1. admin.createUser({ email, password, email_confirm: false })
       → Kein Hook, kein Auto-Confirm
       → handle_new_user Trigger erstellt profile + customer role
    2. Service-Role: designer role + designer_profiles einfügen
    3. admin.generateLink({ type: 'signup', email }) → Token-URL
    4. Resend sendet die einzige E-Mail
    5. Response → Frontend zeigt Bestätigungsscreen
```

### Änderungen

**1. Neue Edge Function `register-designer/index.ts`**
- Akzeptiert `{ email, password }` (kein Auth nötig — ist ja Registrierung)
- Nutzt `admin.createUser()` statt Client-Side `signUp()`
- Fügt Designer-Role + Designer-Profil via Service-Role-Key ein
- Generiert Bestätigungslink via `admin.generateLink()`
- Sendet E-Mail via Resend (bestehendes HTML-Template übernehmen)
- Gibt `{ success: true }` zurück

**2. `src/pages/Register.tsx` vereinfachen**
- Die 4 Schritte (signUp → rpc → edge function → signOut) werden durch einen einzigen `supabase.functions.invoke('register-designer')` Aufruf ersetzt
- Kein `signUp()`, kein `signOut()`, kein `register_as_designer` RPC im Frontend
- Fehlerbehandlung für "already registered" bleibt

**3. `supabase/config.toml`**
- `register-designer` eintragen mit `verify_jwt = false`

**4. `send-confirmation-email` Edge Function**
- Bleibt bestehen, wird aber nicht mehr aufgerufen (kann später entfernt werden)

### Sicherheit

- Die Edge Function validiert E-Mail-Format und Passwort-Stärke serverseitig
- Rate-Limiting kann später via Turnstile ergänzt werden (besteht laut Memory bereits)
- `admin.createUser()` gibt einen klaren Fehler bei bereits existierenden E-Mails


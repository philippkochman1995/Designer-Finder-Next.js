
# Plan: "Passwort vergessen" Funktion

## Übersicht

Wir implementieren einen kompletten Passwort-Reset Flow:
1. Link auf der Login-Seite
2. Formular zum Anfordern des Reset-Links
3. Edge Function zum Senden der E-Mail via Resend
4. Seite zum Setzen eines neuen Passworts

```text
┌─────────────┐    ┌──────────────────┐    ┌─────────────────┐    ┌──────────────────┐
│   Login     │───▶│ Passwort         │───▶│ E-Mail mit      │───▶│ Neues Passwort   │
│   Seite     │    │ vergessen Form   │    │ Reset-Link      │    │ setzen           │
└─────────────┘    └──────────────────┘    └─────────────────┘    └──────────────────┘
```

## Neue Dateien

### 1. Edge Function: `send-password-reset/index.ts`

Sendet die Reset-E-Mail via Resend (gleicher Stil wie Bestätigungs-E-Mail):

```typescript
// Erhält: { email, resetUrl }
// Sendet: E-Mail mit Reset-Link
// Verwendet: RESEND_API_KEY (bereits konfiguriert)
```

### 2. Seite: `ForgotPassword.tsx`

Formular zur Eingabe der E-Mail-Adresse:
- E-Mail-Feld mit Validierung
- Ruft Supabase `resetPasswordForEmail()` auf
- Ruft Edge Function für Custom E-Mail auf
- Zeigt Erfolgsmeldung

### 3. Seite: `ResetPassword.tsx`

Formular zum Setzen des neuen Passworts:
- Zwei Passwort-Felder (Passwort + Bestätigung)
- Validierung (min. 6 Zeichen, müssen übereinstimmen)
- Ruft `updateUser({ password })` auf
- Redirect zum Dashboard nach Erfolg

## Änderungen an bestehenden Dateien

### `Login.tsx`

Link hinzufügen nach dem Passwort-Feld:

```typescript
// Nach dem Passwort-Input, vor CardFooter:
<Link 
  to="/passwort-vergessen" 
  className="text-sm text-primary hover:underline"
>
  Passwort vergessen?
</Link>
```

### `App.tsx`

Neue Routes registrieren:

```typescript
<Route path="/passwort-vergessen" element={<ForgotPassword />} />
<Route path="/passwort-zuruecksetzen" element={<ResetPassword />} />
```

## Technischer Ablauf

```text
1. User klickt "Passwort vergessen?" auf Login-Seite
   └─▶ Navigiert zu /passwort-vergessen

2. User gibt E-Mail ein und klickt "Link senden"
   └─▶ supabase.auth.resetPasswordForEmail(email, { redirectTo })
   └─▶ Edge Function sendet Custom E-Mail via Resend

3. User erhält E-Mail mit Link
   └─▶ Link enthält Token: /passwort-zuruecksetzen?token=...

4. User klickt Link und landet auf Reset-Seite
   └─▶ Supabase verarbeitet Token automatisch (setzt Session)

5. User gibt neues Passwort ein
   └─▶ supabase.auth.updateUser({ password })
   └─▶ Redirect zum Dashboard
```

## E-Mail Design

Gleiches Design wie die Bestätigungs-E-Mail:
- Designer Finder Header
- Personalisierte Anrede
- Erklärender Text
- Prominenter CTA-Button
- Fallback-Link als Text
- Footer mit Hinweis

## Dateien-Übersicht

| Datei | Aktion |
|-------|--------|
| `src/pages/ForgotPassword.tsx` | Neu erstellen |
| `src/pages/ResetPassword.tsx` | Neu erstellen |
| `src/pages/Login.tsx` | Link hinzufügen |
| `src/App.tsx` | Routes hinzufügen |
| `supabase/functions/send-password-reset/index.ts` | Neu erstellen |

## Sicherheit

- Rate Limiting durch Supabase Auth integriert
- Token läuft nach 1 Stunde ab (Supabase Default)
- Keine Hinweise ob E-Mail existiert (Schutz vor Enumeration)

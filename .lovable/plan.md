
# Plan: Resend E-Mail-Bestätigung einrichten

## Überblick
Einrichtung von Resend als professionellen E-Mail-Provider für die Registrierungsbestätigungen mit deiner eigenen Domain.

**Konfiguration:**
- Absender: `noreply@designer-finder.com`
- API-Key: Wird sicher als Secret gespeichert

---

## Schritt 1: API-Key als Secret speichern

Der `RESEND_API_KEY` wird sicher im Backend gespeichert, damit die Edge Function darauf zugreifen kann.

---

## Schritt 2: Edge Function erstellen

Neue Datei: `supabase/functions/send-confirmation-email/index.ts`

Die Function wird:
- E-Mail-Adresse, Benutzername und Bestätigungs-URL empfangen
- Eine professionell gestaltete HTML-E-Mail via Resend API senden
- CORS-Header für Frontend-Aufrufe unterstützen
- Fehlerbehandlung implementieren

```text
┌─────────────────┐     ┌─────────────────────────┐     ┌─────────┐
│   Register.tsx  │────▶│ send-confirmation-email │────▶│ Resend  │
│   (Frontend)    │     │    (Edge Function)      │     │   API   │
└─────────────────┘     └─────────────────────────┘     └─────────┘
```

---

## Schritt 3: E-Mail-Template

Die Bestätigungs-E-Mail enthält:
- Persönliche Anrede mit dem Namen des Benutzers
- Klarer Call-to-Action Button
- Fallback-Link als Text
- Professionelles Design passend zu Designer Finder

---

## Schritt 4: Register.tsx anpassen

Nach erfolgreicher Registrierung wird die Edge Function aufgerufen:

| Schritt | Aktion |
|---------|--------|
| 1 | `supabase.auth.signUp()` erstellt User |
| 2 | `supabase.rpc('register_as_designer')` setzt Designer-Rolle |
| 3 | `supabase.functions.invoke('send-confirmation-email')` sendet E-Mail |
| 4 | Bestätigungsbildschirm wird angezeigt |

---

## Schritt 5: Bestätigungsseite erstellen

Neue Seite: `src/pages/ConfirmEmail.tsx`

Diese Seite:
- Empfängt den Token aus der E-Mail via URL-Parameter
- Verifiziert den Benutzer über Supabase Auth
- Zeigt Erfolgs- oder Fehlermeldung an
- Leitet zum Login/Dashboard weiter

Route: `/confirm-email`

---

## Dateien

| Datei | Aktion |
|-------|--------|
| `supabase/functions/send-confirmation-email/index.ts` | Neu erstellen |
| `supabase/config.toml` | Function-Konfiguration hinzufügen |
| `src/pages/Register.tsx` | Edge Function aufrufen |
| `src/pages/ConfirmEmail.tsx` | Neu erstellen |
| `src/App.tsx` | Route für ConfirmEmail hinzufügen |

---

## Technische Details

**Edge Function - Kernlogik:**
```typescript
// CORS + Resend API Integration
const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

await resend.emails.send({
  from: "Designer Finder <noreply@designer-finder.com>",
  to: [email],
  subject: "Bestätige deine E-Mail-Adresse",
  html: `...professionelles Template...`
});
```

**Frontend-Aufruf:**
```typescript
await supabase.functions.invoke('send-confirmation-email', {
  body: { 
    email: data.email,
    name: data.displayName,
    confirmationUrl: `${window.location.origin}/confirm-email`
  }
});
```

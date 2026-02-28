Ziel: Endlos-Loading entfernen und weiterhin nur die Mail aus der Backend-Funktion versenden (keine automatische Plattform-Mail).  
  
Das Problem tritt nur in der Live Ansicht, und nicht in der Preview auf. 

1. Registrierung stabilisieren (Frontend)

- `src/pages/Register.tsx` um einen harten Request-Timeout (z. B. 15–20s via `Promise.race`) erweitern.
- Bei Timeout: `isLoading` sofort zurücksetzen + klare Fehlermeldung mit Retry-Hinweis.
- `error.message` aus `supabase.functions.invoke` direkt anzeigen (nicht nur generisch), damit echte Ursache sichtbar ist.
- Erfolgszustand nur bei `result.success === true`; bei `emailSent === false` eigene Warnmeldung statt stiller Erfolg.

2. Wiederholte Registrierungsversuche robust machen (Backend)

- `supabase/functions/register-designer/index.ts` so erweitern:
  - Wenn E-Mail bereits existiert und **nicht bestätigt**: keinen harten Abbruch, sondern neuen Bestätigungslink erzeugen und erneut per Resend senden.
  - Nur bei bereits bestätigtem Konto: sauberer „E-Mail bereits registriert“-Fehler.
- Response-Struktur vereinheitlichen (`success`, `emailSent`, `code`, `message`) für eindeutiges Frontend-Handling.

3. Transport-/Zustellungsdiagnose einbauen

- In `register-designer` strukturierte Logs ergänzen (Schrittmarker: createUser, generateLink, resend-send, resend-id).
- Resend-Response-ID immer zurückgeben (für Nachverfolgung bei fehlender Zustellung, z. B. Hotmail).
- Optional: `from`-Adresse zentral als Konstante + Validierung, damit keine inkonsistenten Absender genutzt werden.

4. Live/Preview konsistent machen

- Prüfen, dass Live denselben Registrierungsflow wie Preview nutzt (keine Altlogik mit `signUp` + separater Mail-Funktion).
- Falls Live noch Altstand hat: Änderungen veröffentlichen, danach nur noch den neuen `register-designer`-Pfad verwenden.

5. Verifikation (End-to-End)

- Testmatrix mit 3 Fällen:
  - Neue E-Mail (erwartet: sofort Erfolgsscreen + 1 Mail)
  - Bereits unbestätigte E-Mail (erwartet: kein Hänger, Mail wird neu gesendet)
  - Bereits bestätigte E-Mail (erwartet: klare „bereits registriert“-Meldung)
- Tests jeweils in Preview und Live durchführen, speziell mit `philippkochman@hotmail.com`.
- Danach final prüfen: kein Endlos-Spinner, kein doppelter Versand, nur Backend-Mailflow aktiv.

Technische Details

- Betroffene Dateien:
  - `src/pages/Register.tsx`
  - `supabase/functions/register-designer/index.ts`
- Keine neuen Tabellen/Migrationen nötig.
- Keine zusätzlichen Secrets nötig (vorhandene Secrets reichen).
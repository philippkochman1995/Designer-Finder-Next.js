

## Profil-Freigabe-System (Admin-Approval)

### Konzept

Aktuell werden Profile automatisch sichtbar, sobald alle Pflichtfelder ausgefüllt sind. Neu: Profile bleiben unsichtbar, bis der Admin sie manuell freigibt. Der Designer reicht sein Profil "zur Prüfung ein", der Admin bekommt eine E-Mail mit Profilvorschau und Approve/Decline-Buttons.

### Datenbank-Änderungen

**1. Neue Spalte `approval_status` in `designer_profiles`**
- Typ: `text`, Default `'draft'`
- Werte: `draft` (noch nie eingereicht), `pending` (wartet auf Prüfung), `approved` (freigegeben), `rejected` (abgelehnt)
- Zusätzlich `admin_notes text` für optionale Begründung bei Ablehnung

**2. Sichtbarkeits-Trigger anpassen**
- `check_profile_completeness()` wird erweitert: `is_visible` ist nur `true`, wenn alle Pflichtfelder UND `approval_status = 'approved'`
- Trigger auch auf `approval_status`-Änderungen reagieren lassen

### Edge Function: `notify-new-profile`

- Wird aufgerufen, wenn Designer auf "Zur Prüfung einreichen" klickt
- Setzt `approval_status = 'pending'`
- Sendet E-Mail an ADMIN_EMAIL via Resend mit:
  - Name, Profession, Tagline, Bio, Stadt, Website
  - Profilbild (öffentliche URL aus `avatars`-Bucket)
  - Portfolio-Vorschau (erste 3 Bilder, öffentliche URLs)
  - **Approve-Button**: Link zu einer Edge Function `approve-profile?token=...&action=approve`
  - **Decline-Button**: Link zu `approve-profile?token=...&action=reject`

### Edge Function: `approve-profile`

- GET-Endpunkt mit signiertem Token (HMAC mit SUPABASE_SERVICE_ROLE_KEY)
- Token enthält: `designer_id`, `action` (approve/reject), `expires`
- Bei `approve`: setzt `approval_status = 'approved'`, Visibility-Trigger macht Profil sichtbar
- Bei `reject`: setzt `approval_status = 'rejected'`
- Gibt eine einfache HTML-Bestätigungsseite zurück ("Profil freigegeben" / "Profil abgelehnt")

### UI-Änderungen im Dashboard

**1. ProfileEditor – Sichtbarkeits-Card anpassen (Zeilen 514-545)**

Statt nur "sichtbar/nicht sichtbar" vier Zustände:

- **`draft`**: "Profil ist noch nicht eingereicht" + Button "Zur Prüfung einreichen" (nur aktiv wenn Profil vollständig)
- **`pending`**: "Dein Profil wird geprüft – dies dauert in der Regel 1-2 Werktage." (kein Button, Info-Hinweis)
- **`approved`**: "Profil ist freigegeben und sichtbar" (grüner Status)
- **`rejected`**: "Profil wurde nicht freigegeben" + Admin-Notiz + Button "Erneut einreichen"

**2. ProfileCompleteness anpassen**

Zeigt weiterhin fehlende Felder, aber der Text ändert sich: statt "nicht sichtbar" → "Vervollständige alle Felder, um dein Profil zur Prüfung einzureichen"

**3. DashboardLayout Header-Badge anpassen**

Neuer Badge-Zustand für `pending` ("In Prüfung") neben dem bestehenden Sichtbarkeits-Badge.

### Dateien

| Datei | Aktion |
|---|---|
| Migration SQL | Neue Spalte + Trigger-Update |
| `supabase/functions/notify-new-profile/index.ts` | Neu |
| `supabase/functions/approve-profile/index.ts` | Neu |
| `src/pages/dashboard/ProfileEditor.tsx` | Sichtbarkeits-Card erweitern |
| `src/hooks/useProfileCompleteness.ts` | Text anpassen |
| `src/components/dashboard/ProfileCompleteness.tsx` | Text anpassen |
| `src/components/dashboard/DashboardLayout.tsx` | Badge-Zustand für "pending" |
| `src/contexts/AuthContext.tsx` | `approval_status` in DesignerProfile-Interface |


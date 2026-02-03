
# Plan: Dokument-Verifizierungssystem für Designer-Nachweise

## Überblick

Implementierung eines Nachweis-Upload-Systems für drei Kategorien:
1. **Berufserfahrung** - Nachweis der Selbstständigkeit
2. **Student:in** - Nachweis eines laufenden Studiums
3. **Preisträger:in** - Nachweis gewonnener Preise

Die Dokumente werden hochgeladen und zur Prüfung eingereicht. Nach Admin-Genehmigung werden die entsprechenden Felder freigeschaltet.

---

## Datenbank-Änderungen

### Neue Tabelle: `verification_requests`

| Spalte | Typ | Beschreibung |
|--------|-----|--------------|
| id | uuid | Primary Key |
| designer_id | uuid | FK zu designer_profiles |
| type | enum | 'experience' / 'student' / 'award_winner' |
| document_url | text | URL zum hochgeladenen Dokument |
| status | enum | 'pending' / 'approved' / 'rejected' |
| submitted_at | timestamp | Einreichungsdatum |
| reviewed_at | timestamp | Prüfdatum (nullable) |
| admin_notes | text | Notizen vom Admin (nullable) |

### Neuer Enum: `verification_type`
- 'experience'
- 'student'
- 'award_winner'

### Neuer Enum: `verification_status`
- 'pending'
- 'approved'
- 'rejected'

### Neue Spalte in `designer_profiles`
- `experience_verified` (boolean, default false) - Berufserfahrung bestätigt

### RLS Policies für `verification_requests`
- Designer können eigene Requests erstellen und lesen
- Designer können nichts ändern/löschen (nur Admin)

---

## Storage Bucket

### Neuer Bucket: `verification-documents`
- **Nicht öffentlich** (sensible Dokumente)
- RLS: Nur der Owner kann hochladen/lesen
- Admin-Zugriff über Service Role

---

## Änderungen an der Anzeige

### DesignerCard anpassen

```text
Vorher:  "5+ Jahre Erfahrung"
Nachher: Nur wenn experience_verified = true UND years_experience gesetzt
         Sonst: gar nichts anzeigen (kein "k.A.")
```

---

## Dashboard UI: Verifizierungs-Uploads

### Drei Upload-Cards in "Zusätzliche Angaben"

```text
┌─────────────────────────────────────────────────────────┐
│  📋 Berufserfahrung verifizieren                       │
├─────────────────────────────────────────────────────────┤
│  Zeige Kund:innen deine Berufserfahrung und werde     │
│  häufiger gefunden, indem du diese von Designer       │
│  Finder verifizieren lässt.                            │
│                                                         │
│  Lade ein Dokument hoch, aus dem hervorgeht, seit     │
│  wann du selbstständig bist (z.B. Gewerbeschein,      │
│  Firmenbuchauszug, SVS-Bescheid).                      │
│                                                         │
│  [Upload-Zone oder Status-Anzeige]                     │
│                                                         │
│  Status: ⏳ Wird geprüft / ✓ Verifiziert / ✗ Abgelehnt│
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│  🎓 Student:in verifizieren                            │
├─────────────────────────────────────────────────────────┤
│  Zeige Kund:innen, dass du Student:in bist, und       │
│  werde häufiger gefunden.                              │
│                                                         │
│  Lade ein Dokument hoch, aus dem hervorgeht, dass     │
│  du ein aktuell laufendes Studium in deiner Branche   │
│  hast.                                                  │
│                                                         │
│  [Upload-Zone oder Status-Anzeige]                     │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│  🏆 Preisträger:in verifizieren                        │
├─────────────────────────────────────────────────────────┤
│  Zeige Kund:innen, dass du Preisträger:in bist, und   │
│  werde häufiger gefunden.                              │
│                                                         │
│  Lade ein Dokument hoch, aus dem hervorgeht, dass     │
│  du einen Preis in deiner Branche gewonnen hast.       │
│                                                         │
│  [Upload-Zone oder Status-Anzeige]                     │
└─────────────────────────────────────────────────────────┘
```

---

## Admin-Benachrichtigung

### Edge Function: `notify-verification-request`

Bei jedem neuen Upload wird eine E-Mail an dich gesendet:

```text
Betreff: Neue Verifizierungsanfrage von [Designer-Name]

Hallo Admin,

[Designer-Name] hat eine neue Verifizierungsanfrage eingereicht.

Typ: Berufserfahrung / Student / Preisträger
Designer: [Name] ([E-Mail])
Eingereicht am: [Datum]

Dokument ansehen: [Link zum Dokument]

→ Anfrage prüfen im Admin-Dashboard

Mit freundlichen Grüßen,
Designer Finder System
```

**Hinweis:** Für den Download des Dokuments wird ein signierter URL generiert, da der Bucket privat ist.

---

## Admin-Workflow

1. Du erhältst E-Mail mit Details und signiertem Dokument-Link
2. Du prüfst das Dokument
3. Bei Berufserfahrung: Du liest die Jahre aus dem Dokument ab
4. Du gehst in das Backend-Dashboard und aktualisierst:
   - `verification_requests.status` auf 'approved' oder 'rejected'
   - Bei Erfahrung: `designer_profiles.years_experience` manuell setzen
5. Ein Trigger aktualisiert automatisch `is_student`, `is_award_winner` oder `experience_verified`

---

## Dateien

| Datei | Aktion | Beschreibung |
|-------|--------|--------------|
| `supabase/migrations/xxx.sql` | Neu | Tabelle, Enums, Bucket, Policies, Trigger |
| `src/components/dashboard/VerificationUploadCard.tsx` | Neu | Upload-Komponente für Nachweise |
| `src/hooks/useDocumentUpload.ts` | Neu | Hook für Dokument-Uploads (PDF, JPG, PNG) |
| `src/hooks/useVerificationRequests.ts` | Neu | Hook zum Laden/Erstellen von Requests |
| `src/pages/dashboard/ProfileEditor.tsx` | Ändern | Neue Verifizierungs-Sektion einbauen |
| `src/components/designers/DesignerCard.tsx` | Ändern | Jahre Erfahrung nur bei Verifizierung |
| `supabase/functions/notify-verification-request/index.ts` | Neu | E-Mail an Admin |

---

## Ablauf für Designer

1. Designer geht zu Dashboard → Profil bearbeiten
2. Scrollt zu "Verifizierungen" Sektion
3. Klickt auf z.B. "Berufserfahrung verifizieren"
4. Lädt Dokument hoch (PDF/Bild)
5. Klickt "Zur Prüfung einreichen"
6. Status wechselt zu "Wird geprüft"
7. Admin erhält E-Mail mit Link
8. Admin prüft Dokument und liest Jahre Erfahrung aus dem Dokument ab
9. Admin genehmigt/lehnt ab und trägt ggf. years_experience ein
10. Designer erhält optional E-Mail über Ergebnis
11. Bei Genehmigung: Badge/Erfahrung wird auf Profil angezeigt

---

## Zusammenfassung

1. **Datenbank**: Neue Tabelle `verification_requests`, neuer Bucket `verification-documents`, neue Spalte `experience_verified`
2. **Frontend**: 3 Upload-Cards für Nachweise mit Status-Anzeige
3. **Backend**: Edge Function für Admin-Benachrichtigung per E-Mail
4. **Anzeige**: Jahre Erfahrung nur sichtbar wenn verifiziert (Admin trägt Wert ein)
5. **Admin-Workflow**: E-Mail-Benachrichtigung + manuelles Backend-Update

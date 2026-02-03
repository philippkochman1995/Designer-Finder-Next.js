

# Plan: Entkopplung der Verifizierungs-Anzeige von verification_requests

## Problem

Aktuell zeigt die `VerificationUploadCard` den Status (`approved`/`pending`/`rejected`) basierend auf der `verification_requests`-Tabelle. Wenn ein Request nach 90 Tagen automatisch gelöscht wird, verschwindet für den Designer die Info, dass die Verifizierung erfolgreich war – obwohl das Flag in `designer_profiles` noch gesetzt ist.

## Lösung

Die Logik wird so geändert, dass der **primäre Verifizierungsstatus aus `designer_profiles`** kommt, und `verification_requests` nur für den laufenden Prozess (pending/rejected) verwendet wird.

```text
┌────────────────────────────────────────────────────────────┐
│  Logik für Anzeige pro Verifizierungstyp                  │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  BERUFSERFAHRUNG:                                         │
│  ├─ designer_profiles.experience_verified = true          │
│  │   → "Verifiziert" anzeigen (grünes Badge)             │
│  │   → Kein Upload-Bereich                                │
│  │                                                        │
│  └─ experience_verified = false                           │
│      ├─ Request mit status='pending' existiert            │
│      │   → "Wird geprüft" anzeigen                        │
│      ├─ Request mit status='rejected' existiert           │
│      │   → "Abgelehnt" + Upload-Bereich (erneut senden)  │
│      └─ Kein Request vorhanden                            │
│          → Upload-Bereich anzeigen                        │
│                                                            │
│  Analog für STUDENT und AWARD_WINNER                      │
└────────────────────────────────────────────────────────────┘
```

## Änderungen

### 1. VerificationUploadCard erweitern

Neue Props:
- `isVerified: boolean` – Ob das Profil-Flag bereits true ist (aus designer_profiles)

Logik-Änderung:
```typescript
// Vorher:
const isApproved = currentStatus === 'approved';

// Nachher:
const isApproved = isVerified; // Primär aus designer_profiles
const isPending = !isVerified && currentStatus === 'pending';
const isRejected = !isVerified && currentStatus === 'rejected';
const canUpload = !isVerified && (!currentStatus || currentStatus === 'rejected');
```

### 2. ProfileEditor.tsx anpassen

Zusätzliche Props an jede Card übergeben:
```typescript
<VerificationUploadCard
  type="experience"
  isVerified={fullDesignerProfile.experience_verified}
  currentStatus={experienceRequest?.status}
  // ... rest
/>

<VerificationUploadCard
  type="student"
  isVerified={fullDesignerProfile.is_student}
  currentStatus={studentRequest?.status}
  // ...
/>

<VerificationUploadCard
  type="award_winner"
  isVerified={fullDesignerProfile.is_award_winner}
  currentStatus={awardRequest?.status}
  // ...
/>
```

### 3. Erfolgstext für Berufserfahrung anpassen

Wenn `experience_verified = true` und `years_experience` vorhanden:
```text
"Deine Verifizierung wurde bestätigt: [X Jahre Erfahrung]"
```

## Vorteile

1. **Korrekte Anzeige** – Designer sehen "Verifiziert" auch nach Löschen des Requests
2. **Keine Datenverluste** – Die eigentliche Verifizierung bleibt in `designer_profiles`
3. **Saubere Trennung** – Request-Tabelle ist nur für den Workflow, nicht für Status-Anzeige

## Dateien

| Datei | Änderung |
|-------|----------|
| `src/components/dashboard/VerificationUploadCard.tsx` | Neue `isVerified` Prop, Logik anpassen |
| `src/pages/dashboard/ProfileEditor.tsx` | `isVerified` Props übergeben |

## Technische Details

Die Komponente erhält jetzt zwei Quellen für den Status:

1. **`isVerified` (boolean)** – Aus `designer_profiles` (experience_verified, is_student, is_award_winner)
2. **`currentStatus` (enum)** – Aus `verification_requests` (pending, approved, rejected)

Die finale Anzeige-Logik:
- `isVerified = true` → Immer "Verifiziert" anzeigen
- `isVerified = false` → Request-Status zeigen oder Upload erlauben


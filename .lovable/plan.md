

## Plan: Wording anpassen nach erstmaliger Freigabe

Nur Text-Änderungen, keine Logik-Änderungen. Die Sichtbarkeitslogik (Trigger macht Profil unsichtbar bei fehlenden Feldern) bleibt bestehen. Nur das Wording ändert sich, wenn das Profil bereits einmal freigegeben wurde (`approval_status === 'approved'`).

### 1. `src/components/dashboard/ProfileCompleteness.tsx`

- `useAuth` importieren, um `designerProfile?.approval_status` abzufragen
- Zeile 31-32: Wenn `approval_status === 'approved'`, Text ändern von:
  - *"Vervollständige alle Felder, um dein Profil zur Prüfung einzureichen"*
  - zu: *"Vervollständige alle Felder, um dein Profil wieder sichtbar zu machen"*

### 2. `src/components/dashboard/ApprovalStatusCard.tsx`

- Neuen Zustand hinzufügen: `approved && !isVisible` (Zeile 57 ff.)
  - Aktuell zeigt Zeile 57 nur `approved && isVisible` und fällt sonst in den Draft-State
  - Neuer Block für `approved && !isVisible`:
    - Icon: `EyeOff`
    - Text: **"Profil ist freigegeben, aber nicht sichtbar"**
    - Beschreibung: *"Kunden können dein Profil aktuell nicht sehen und dich nicht kontaktieren. Vervollständige alle Pflichtfelder, um wieder sichtbar zu werden."*
    - Kein "Zur Prüfung einreichen"-Button

### Betroffene Dateien
- `src/components/dashboard/ProfileCompleteness.tsx`
- `src/components/dashboard/ApprovalStatusCard.tsx`


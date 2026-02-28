

## Plan

**Datei:** `src/pages/dashboard/ProfileEditor.tsx`

Die ApprovalStatusCard (Sichtbarkeit) wird von ihrer aktuellen Position (Zeile 515-540, als eigene Card ganz unten) nach oben verschoben — direkt unter die ProfileCompleteness-Komponente (Zeile 249), ohne eigene Card-Wrapper. So sieht der Designer sofort nach der Fortschrittsanzeige seinen Sichtbarkeitsstatus und den „Zur Prüfung einreichen"-Button.

**Änderungen:**
1. Die `ApprovalStatusCard` direkt nach `<ProfileCompleteness />` (Zeile 249) einfügen — ohne umschließende `<Card>`
2. Den bisherigen Sichtbarkeits-Card-Block (Zeilen 515-540) entfernen


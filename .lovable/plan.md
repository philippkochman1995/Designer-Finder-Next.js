
# Profil-Sichtbarkeit im Dashboard verbessern

## Zusammenfassung
Zwei Verbesserungen werden implementiert:
1. Klare Anzeige des Sichtbarkeitsstatus im Dashboard-Header (neben dem Namen)
2. Sofortige Aktualisierung der ProfileCompleteness-Komponente nach dem Speichern

## Umsetzung

### Task 1: Sichtbarkeitsstatus im Header anzeigen

Im **DashboardLayout.tsx** wird neben dem Benutzernamen ein Badge angezeigt:
- Gruen mit Eye-Icon und "Sichtbar" wenn das Profil vollstaendig ist
- Orange/Gelb mit EyeOff-Icon und "Nicht sichtbar" wenn Felder fehlen

Der Status wird aus dem bestehenden `useProfileCompleteness` Hook gelesen.

### Task 2: Sofortige Aktualisierung nach Speichern

Im **ProfileEditor.tsx** wird nach erfolgreichem Speichern der React Query Cache invalidiert:
- `queryClient.invalidateQueries({ queryKey: ['profile-completeness'] })`

Dies zwingt den `useProfileCompleteness` Hook zum sofortigen Neu-Laden der Daten, wodurch die `ProfileCompleteness`-Komponente und der Header-Status sofort aktualisiert werden.

---

## Technische Details

### DashboardLayout.tsx Aenderungen
```typescript
import { useProfileCompleteness } from '@/hooks/useProfileCompleteness';
import { Badge } from '@/components/ui/badge';
import { Eye, EyeOff } from 'lucide-react';

// Im Header, neben dem Namen:
{isComplete ? (
  <Badge variant="outline" className="gap-1 border-green-500 text-green-600">
    <Eye className="h-3 w-3" />
    Sichtbar
  </Badge>
) : (
  <Badge variant="outline" className="gap-1 border-amber-500 text-amber-600">
    <EyeOff className="h-3 w-3" />
    Nicht sichtbar
  </Badge>
)}
```

### ProfileEditor.tsx Aenderungen
```typescript
import { useQueryClient } from '@tanstack/react-query';

const queryClient = useQueryClient();

// Nach erfolgreichem Speichern:
await refreshProfile();
queryClient.invalidateQueries({ queryKey: ['profile-completeness'] });
```

### Ablauf nach Speichern
1. User loescht Tagline und klickt "Speichern"
2. Daten werden in der Datenbank aktualisiert
3. `refreshProfile()` aktualisiert den AuthContext
4. `invalidateQueries` erzwingt Neu-Laden der Completeness-Daten
5. Header-Badge und ProfileCompleteness-Komponente zeigen sofort den neuen Status

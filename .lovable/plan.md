

## Problem

Nach dem Upload eines Portfolio-Bildes im PortfolioManager wird die **ProfileCompleteness**-Anzeige auf der Profil-Seite nicht aktualisiert. Der Grund: `useProfileCompleteness` nutzt React Query mit dem Key `['profile-completeness']` und 30s `staleTime`. Der PortfolioManager invalidiert diesen Query nach Add/Delete nicht.

## Fix

**Datei:** `src/pages/dashboard/PortfolioManager.tsx`

1. `useQueryClient` von `@tanstack/react-query` importieren
2. Nach erfolgreichem Bild-Upload (`onAddImage`) und nach erfolgreichem Löschen (`onDeleteImage`): `queryClient.invalidateQueries({ queryKey: ['profile-completeness'] })` aufrufen

Das stellt sicher, dass die Completeness-Anzeige sofort aktualisiert wird — ohne Page-Refresh, konsistent mit dem bestehenden Optimistic-UI-Prinzip (so wie es der ProfileEditor bereits macht, Zeile 207).


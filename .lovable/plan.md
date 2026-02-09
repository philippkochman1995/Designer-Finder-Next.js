
# Ungelesene Kontaktanfragen: Badge im Header und Dashboard-Sidebar

## Uebersicht

Ein neuer Hook `useUnreadContactRequests` liefert die Anzahl ungelesener Kontaktanfragen. Diese Zahl wird an zwei Stellen angezeigt:

1. **Header** (rechts oben): Ein Brief-Icon (Mail) mit rotem Badge -- analog zum Herz-Icon der Merkliste, nur mit rotem Hintergrund. Klick fuehrt direkt zu `/dashboard/anfragen`. Nur fuer eingeloggte Designer sichtbar.

2. **Dashboard-Sidebar**: Beim Menuepunkt "Kontaktanfragen" wird die Zahl in einem roten Badge angezeigt (z.B. "Kontaktanfragen (3)").

## Aenderungen

### 1. Neuer Hook: `src/hooks/useUnreadContactRequests.ts`

- Fragt `contact_requests` ab: `SELECT count` mit `is_read = false` und `designer_id = designerProfile.id`
- Gibt `unreadCount` zurueck (Zahl)
- Nutzt `useAuth()` fuer die `designerProfile.id`
- Aktualisiert sich beim Mount und kann manuell refreshed werden
- Gibt 0 zurueck, wenn kein Designer-Profil vorhanden

### 2. Header anpassen: `src/components/layout/Header.tsx`

- Zwischen Merkliste-Icon und User-Avatar: neues Mail-Icon mit rotem Badge
- Nur sichtbar wenn `user` eingeloggt UND `isDesigner` true UND `unreadCount > 0`
- Badge-Styling: `bg-destructive text-destructive-foreground` (rot) statt `bg-primary`
- Link zu `/dashboard/anfragen`
- Auch im Mobile-Menue einen Eintrag mit Badge hinzufuegen

### 3. Dashboard-Sidebar anpassen: `src/components/dashboard/DashboardSidebar.tsx`

- Den Hook `useUnreadContactRequests` einbinden
- Beim Menuepunkt "Kontaktanfragen" ein rotes Badge mit der Zahl anzeigen (rechts neben dem Text)
- Badge nur sichtbar wenn `unreadCount > 0`

### Technische Details

- Der Hook nutzt eine einfache `supabase.from('contact_requests').select('id', { count: 'exact', head: true }).eq('is_read', false).eq('designer_id', ...)` Abfrage -- effizient da nur der Count geladen wird
- Kein Realtime noetig, ein einfacher Fetch beim Mount reicht (aktualisiert sich bei Navigation)
- Bestehende RLS-Policies decken den Zugriff bereits ab (Designer koennen eigene Anfragen lesen)

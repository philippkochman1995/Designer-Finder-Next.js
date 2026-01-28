

# Stabile Sortierung - Bug-Fix

## Problem-Analyse

Die Reihenfolge ändert sich bei Tab-Wechsel aus zwei Gründen:

1. **React Query refetcht bei Tab-Fokus**: Standardmäßig ist `refetchOnWindowFocus: true`, d.h. bei jedem Tab-Wechsel wird die Datenbank erneut abgefragt

2. **Keine deterministische Datenbank-Reihenfolge**: Die Supabase-Query hat kein `ORDER BY`, also liefert PostgreSQL die Daten in beliebiger Reihenfolge. Selbst mit demselben Shuffle-Seed führt eine andere Eingabe-Reihenfolge zu einem anderen Ergebnis

## Lösung

Zwei Änderungen sind nötig:

### 1. Datenbank-Query mit ORDER BY

Die Designer-Query braucht eine explizite Sortierung, damit die Eingabedaten immer gleich sind:

**Datei: src/hooks/useDesigners.ts**

```text
// Zeile 152 ändern - ORDER BY hinzufügen
const { data: designers, error: designersError } = await query
  .order('id', { ascending: true });  // Stabile Basis-Sortierung
```

### 2. React Query: refetchOnWindowFocus deaktivieren

Für diesen spezifischen Query das automatische Refetching bei Tab-Wechsel deaktivieren:

**Datei: src/hooks/useDesigners.ts**

```text
export function useDesigners(filters: UseDesignersFilters = {}) {
  return useQuery({
    queryKey: ['designers', filters],
    queryFn: () => fetchDesigners(filters),
    refetchOnWindowFocus: false,  // NEU: Kein automatisches Neuladen bei Tab-Wechsel
    staleTime: 5 * 60 * 1000,     // NEU: 5 Minuten als "fresh" betrachten
  });
}
```

---

## Verhalten nach dem Fix

| Aktion | Ergebnis |
|--------|----------|
| Seite erstmals laden | Neuer Seed, neue Reihenfolge |
| Tab wechseln und zurück | Gleiche Reihenfolge (aus Cache) |
| Navigation innerhalb der App | Gleiche Reihenfolge |
| Filter ändern | Gleiche Basis-Reihenfolge, nur gefiltert |
| Browser Refresh (F5) | Neuer Seed, neue Reihenfolge |
| Tab schließen und neu öffnen | Neuer Seed (sessionStorage weg) |

---

## Datei-Änderungen

| Datei | Änderung |
|-------|----------|
| `src/hooks/useDesigners.ts` | `ORDER BY id` zur Query + `refetchOnWindowFocus: false` und `staleTime` zum useQuery |

---

## Warum beides nötig ist

- **Nur ORDER BY**: Bei Tab-Wechsel würde React Query trotzdem refetchen und shufflen
- **Nur refetchOnWindowFocus: false**: Die Daten könnten bei Filter-Änderungen in anderer Reihenfolge kommen
- **Beides zusammen**: Garantiert stabile Sortierung, egal wann die Daten geladen werden


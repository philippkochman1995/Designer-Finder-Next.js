

# Stabile Sortierung mit Browser-Refresh Erkennung

## Problem
Aktuell wird bei jedem Aufruf von `fetchDesigners` neu gemischt - auch wenn man nur den Tab wechselt oder die Seite erneut besucht. Die Sortierung soll aber nur bei einem echten Browser-Refresh (F5 / Strg+R) neu berechnet werden.

## Loesung
Einen Session-basierten Shuffle-Seed verwenden, der nur bei einem echten Page-Load neu generiert wird. React Query cached die Ergebnisse, aber das Problem ist, dass das Shuffling innerhalb der Query-Funktion passiert.

---

## Technische Umsetzung

### Ansatz: Shuffle-Seed via sessionStorage

Bei einem echten Browser-Refresh wird `sessionStorage` beibehalten, aber wir koennen einen Timestamp beim ersten Laden speichern. Der Seed bleibt konstant waehrend der gesamten Browser-Session, es sei denn der Benutzer macht einen harten Refresh.

### 1. Shuffle-Seed ausserhalb von React Query verwalten

**Datei: src/hooks/useDesigners.ts**

```text
// Am Anfang der Datei: Session-Seed generieren
function getSessionShuffleSeed(): number {
  const key = 'designer_shuffle_seed';
  const stored = sessionStorage.getItem(key);
  
  // Bei echtem Page-Load (performance.navigation.type === 1 = Reload)
  // oder wenn noch kein Seed existiert: neuen generieren
  const isHardRefresh = performance.getEntriesByType('navigation')[0]?.type === 'reload';
  
  if (!stored || isHardRefresh) {
    const newSeed = Date.now();
    sessionStorage.setItem(key, String(newSeed));
    return newSeed;
  }
  
  return parseInt(stored, 10);
}

// Seeded Random fuer konsistente Reihenfolge
function seededRandom(seed: number): () => number {
  return () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
}

function shuffleArrayWithSeed<T>(array: T[], seed: number): T[] {
  const shuffled = [...array];
  const random = seededRandom(seed);
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
```

### 2. Seed in fetchDesigners verwenden

```text
async function fetchDesigners(filters: UseDesignersFilters): Promise<DesignerWithPortfolio[]> {
  // ... bestehender Code ...
  
  // Am Ende: Mit Session-Seed shufflen
  const seed = getSessionShuffleSeed();
  const paidDesigners = transformedDesigners.filter(d => d.membershipTier !== 'free');
  const freeDesigners = transformedDesigners.filter(d => d.membershipTier === 'free');

  return [
    ...shuffleArrayWithSeed(paidDesigners, seed),
    ...shuffleArrayWithSeed(freeDesigners, seed + 1)
  ];
}
```

---

## Verhalten

| Aktion | Ergebnis |
|--------|----------|
| Seite erstmals laden | Neuer Seed → neue Reihenfolge |
| Tab wechseln und zurueck | Gleicher Seed → gleiche Reihenfolge |
| Navigation innerhalb der App | Gleicher Seed → gleiche Reihenfolge |
| Filter aendern | Gleicher Seed → konsistente Reihenfolge |
| Browser Refresh (F5) | Neuer Seed → neue Reihenfolge |
| Tab schliessen und neu oeffnen | Neuer Seed (sessionStorage weg) |

---

## Datei-Aenderungen

| Datei | Aenderung |
|-------|-----------|
| `src/hooks/useDesigners.ts` | `getSessionShuffleSeed()`, `seededRandom()`, `shuffleArrayWithSeed()` hinzufuegen und in `fetchDesigners` verwenden |

---

## Vorteile

1. **Stabile Reihenfolge**: Innerhalb einer Session bleibt die Reihenfolge konstant
2. **Neues Shuffling bei Refresh**: Ein echter Browser-Refresh generiert neuen Seed
3. **Keine UI-Aenderung noetig**: Die Logik ist komplett im Hook gekapselt
4. **Performance**: Kein zusaetzlicher State oder Re-Render noetig


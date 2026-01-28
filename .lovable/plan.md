

# Zufaellige Anzeige der Profile mit Tier-Priorisierung

## Anforderung aus dem Masterplan

> "Plus-Accounts (oder hoeher) werden immer vor Free-Accounts angezeigt. Innerhalb einer Kategorie (bezahlt oder unbezahlt) wird die Reihenfolge allerdings bei jedem Refresh neu gewuerfelt, damit alle Designer eine gleiche Chance haben gesehen zu werden."

## SEO-Ueberlegungen

Die zufaellige Reihenfolge in der Listenansicht beeinflusst das SEO nicht negativ, da:
- Jedes Designer-Profil eine eigene, statische URL bekommt (z.B. `/designer/felix-hauser-123abc`)
- Die Profil-Detailseiten sind die wichtigen SEO-Seiten mit strukturierten Daten
- Die Listenansicht ist eine Uebersichtsseite, deren Reihenfolge fuer SEO irrelevant ist
- Google indexiert einzelne Profilseiten, nicht die Reihenfolge der Liste

---

## Implementierung in 2 Schritten

### Schritt 1: Datenbank-Erweiterung

Aktuell fehlt das Feld fuer den Mitgliedschafts-Typ. Die `designer_profiles` Tabelle benoetigt:

```text
membership_tier ENUM ('free', 'plus', 'studio', 'agency') DEFAULT 'free'
```

**Migration:**
```sql
-- Neuen Enum-Typ erstellen
CREATE TYPE membership_tier_type AS ENUM ('free', 'plus', 'studio', 'agency');

-- Spalte zur designer_profiles Tabelle hinzufuegen
ALTER TABLE designer_profiles 
ADD COLUMN membership_tier membership_tier_type NOT NULL DEFAULT 'free';
```

### Schritt 2: Frontend-Sortierung

Die Sortierlogik wird im `useDesigners` Hook implementiert:

**Datei: src/hooks/useDesigners.ts**

1. Interface erweitern um `membershipTier`
2. Feld aus Datenbank laden
3. Nach dem Fetchen: Designers in zwei Gruppen teilen (bezahlt/unbezahlt)
4. Jede Gruppe zufaellig mischen
5. Bezahlte vor Unbezahlte sortieren

```text
// Sortier-Hilfsfunktion
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Nach dem Fetchen
const paidDesigners = designers.filter(d => d.membershipTier !== 'free');
const freeDesigners = designers.filter(d => d.membershipTier === 'free');

return [...shuffleArray(paidDesigners), ...shuffleArray(freeDesigners)];
```

---

## Datei-Aenderungen

| Datei | Aenderung |
|-------|-----------|
| Datenbank-Migration | Neuer ENUM + neue Spalte `membership_tier` |
| `src/hooks/useDesigners.ts` | Feld laden + Sortierlogik mit Zufallsmischung |
| `src/integrations/supabase/types.ts` | Wird automatisch aktualisiert nach Migration |

---

## Vorteile dieser Loesung

1. **Faire Chancen**: Innerhalb der Tier-Kategorien hat jeder Designer bei jedem Laden eine neue Chance auf eine gute Position
2. **SEO-freundlich**: Die Profil-Detailseiten bleiben stabil und indexierbar
3. **Business-Modell**: Bezahlte Accounts erhalten ihren versprochenen Vorteil (bevorzugtes Ranking)
4. **Einfache Implementierung**: Die Logik ist im Frontend, keine komplexe Datenbank-Randomisierung noetig

---

## Erwartetes Ergebnis

**Vor dem Refresh:**
```text
1. Anna (Plus)      <- zufaellig
2. Markus (Studio)  <- zufaellig
3. Felix (Free)     <- zufaellig  
4. Lena (Free)      <- zufaellig
```

**Nach dem Refresh:**
```text
1. Markus (Studio)  <- neue Reihenfolge
2. Anna (Plus)      <- neue Reihenfolge
3. Lena (Free)      <- neue Reihenfolge
4. Felix (Free)     <- neue Reihenfolge
```

Bezahlte bleiben immer vor Free, aber die Reihenfolge innerhalb der Gruppen aendert sich.


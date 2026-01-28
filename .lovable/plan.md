

# Bilder-Sortierung nach Branchen-Filter

## Zusammenfassung
Wenn ein Branchen-Filter aktiv ist, werden die Portfolio-Bilder so sortiert, dass Bilder der gefilterten Branchen zuerst angezeigt werden. Bei mehreren passenden Bildern erscheinen diese hintereinander am Anfang der Slideshow.

---

## Schritt 1: Interface erweitern

### 1.1 PortfolioImage Interface erstellen
Datei: `src/hooks/useDesigners.ts`

```text
Aktuell:
  portfolioImages: string[]

Neu:
  portfolioImages: {
    url: string;
    industry: IndustryType;
  }[]
```

---

## Schritt 2: useDesigners Hook anpassen

### 2.1 Portfolio-Abfrage erweitern
Statt nur `image_url` auch `industry` laden:

```text
SELECT designer_id, image_url, industry
FROM portfolio_images
WHERE designer_id IN (...)
ORDER BY display_order ASC
```

### 2.2 Daten-Transformation anpassen
Bilder als Objekte mit URL und Industrie speichern.

---

## Schritt 3: Bilder nach Filter sortieren

### 3.1 Sortier-Logik im Hook
Wenn `filters.industries` aktiv ist:

```text
Sortier-Algorithmus:
1. Bilder in zwei Gruppen teilen:
   - matchingImages: Bilder deren industry im Filter ist
   - otherImages: alle anderen Bilder
2. Ergebnis: [...matchingImages, ...otherImages]
```

### 3.2 Beispiel

```text
Filter: ["technologie", "mode"]

Vorher (nach display_order):
1. tourismus_gastronomie
2. technologie
3. mode
4. finanzen_recht

Nachher (sortiert):
1. technologie    <- Match
2. mode           <- Match
3. tourismus_gastronomie
4. finanzen_recht
```

---

## Schritt 4: DesignerCard aktualisieren

### 4.1 Props anpassen
Das Interface nutzt jetzt Objekte statt Strings:

```text
portfolioImages: { url: string; industry: IndustryType }[]
```

### 4.2 Bild-Anzeige anpassen
Zugriff auf `portfolioImages[currentImageIndex].url` statt `portfolioImages[currentImageIndex]`.

---

## Technische Details

### Datei-Aenderungen

| Datei | Aenderung |
|-------|-----------|
| `src/hooks/useDesigners.ts` | Interface erweitern, industry laden, Sortierung hinzufuegen |
| `src/components/designers/DesignerCard.tsx` | portfolioImages als Objekt-Array nutzen |

### Keine weiteren Aenderungen noetig
- `Designers.tsx` bleibt unveraendert
- Sortierung passiert automatisch im Hook basierend auf aktiven Filtern

---

## Erwartetes Verhalten

```text
1. Kein Branchen-Filter aktiv:
   -> Bilder in Original-Reihenfolge (display_order)

2. Filter "Technologie" aktiv:
   -> Alle Technologie-Bilder zuerst
   -> Dann restliche Bilder

3. Filter "Mode" + "Handel" aktiv:
   -> Alle Mode-Bilder zuerst
   -> Dann alle Handel-Bilder
   -> Dann restliche Bilder
```


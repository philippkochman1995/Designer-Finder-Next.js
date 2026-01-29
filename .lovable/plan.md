

# Portfolio-Bilder: Storage-Upload mit Komprimierung

## Uebersicht

Aktuell werden Portfolio-Bilder nur als URL gespeichert. Das aendern wir zu einem echten File-Upload mit:
- Speicherung in einem Storage-Bucket
- Client-seitige Bildkomprimierung vor dem Upload
- Maximale Dateigroesse (5 MB vor Komprimierung)
- Automatische Skalierung auf max. 1500px Breite/Hoehe

## Upload-Flow

```text
+------------------+     +-------------------+     +------------------+
|  Datei waehlen   | --> |   Validierung     | --> |  Komprimierung   |
|  (max 5 MB)      |     |  (Typ + Groesse)  |     |  (max 1500px,    |
+------------------+     +-------------------+     |   ~80% Qualitaet)|
                                                   +--------+---------+
                                                            |
                                                            v
                         +-------------------+     +------------------+
                         |  URL in DB        | <-- |  Upload zu       |
                         |  speichern        |     |  Storage-Bucket  |
                         +-------------------+     +------------------+
```

## Technische Aenderungen

### 1. Storage-Bucket erstellen (SQL-Migration)

Ein neuer oeffentlicher Bucket `portfolio-images` mit RLS-Policies:
- **Insert**: Nur authentifizierte Designer koennen in ihren eigenen Ordner hochladen
- **Select**: Oeffentlich lesbar fuer alle
- **Delete**: Designer koennen nur eigene Dateien loeschen

Dateistruktur: `portfolio-images/{designer_id}/{image_id}.webp`

### 2. Neue Dependency: browser-image-compression

NPM-Paket zur Client-seitigen Komprimierung:
- Nutzt Canvas API im Browser
- Unterstuetzt Web Worker fuer Performance
- Keine Server-Last durch Komprimierung

### 3. Neuer Hook: useImageUpload

Ein wiederverwendbarer Hook fuer den gesamten Upload-Prozess:

**Konfiguration:**
- `maxSizeMB`: 5 (maximale Original-Dateigroesse)
- `maxWidthOrHeight`: 1500 (Skalierung)
- `quality`: 0.8 (Komprimierungsqualitaet)
- `fileType`: image/webp (einheitliches Format)

**Funktionen:**
- Dateitypvalidierung (nur Bilder)
- Groessenvalidierung vor Upload
- Komprimierung (ohne Vorschau - direkter Upload)
- Upload zu Storage
- Rueckgabe der oeffentlichen URL

### 4. PortfolioManager UI-Anpassungen

Statt URL-Eingabe:
- Datei-Input mit Drag & Drop Unterstuetzung
- Fortschrittsbalken waehrend Komprimierung/Upload
- Fehlermeldungen fuer zu grosse/falsche Dateien
- Kein Vorschau-Schritt - Bild wird direkt hochgeladen

Bei Loeschung:
- Bild aus Storage-Bucket entfernen
- Datenbank-Eintrag loeschen

## Dateien

| Datei | Aenderung |
|-------|-----------|
| `supabase/migrations/...` | Bucket + RLS-Policies erstellen |
| `package.json` | browser-image-compression hinzufuegen |
| `src/hooks/useImageUpload.ts` | Neuer Hook (erstellen) |
| `src/pages/dashboard/PortfolioManager.tsx` | URL-Input durch File-Upload ersetzen |

## Sicherheit

- **RLS auf Bucket**: Nur der Besitzer kann in seinen Ordner hochladen/loeschen
- **Dateitypvalidierung**: Nur image/* wird akzeptiert
- **Groessenlimit**: 5 MB vor Komprimierung verhindert Missbrauch
- **Eindeutige Pfade**: `{designer_id}/{uuid}.webp` verhindert Kollisionen

## Limits

| Parameter | Wert |
|-----------|------|
| Max. Original-Dateigroesse | 5 MB |
| Max. komprimierte Breite/Hoehe | 1500 px |
| Komprimierungsqualitaet | 80% |
| Ausgabeformat | WebP |
| Max. Portfolio-Bilder | 10 (bestehend) |


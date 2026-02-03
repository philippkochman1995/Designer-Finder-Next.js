
# Plan: Suchfunktion implementieren

## Anforderungen aus dem Masterplan

Laut Masterplan.pdf soll die Suche folgende Eigenschaften haben:
- Textsuche im Menü verlinkt
- Fuzzy-Logik (verzeiht Rechtschreibfehler)
- Eigene Suchergebnisse-Seite (ohne zusätzliche Filtermöglichkeit)

## Übersicht

```text
┌────────────────┐     ┌─────────────────────┐     ┌──────────────────────┐
│  Such-Icon     │────▶│  Suchseite mit      │────▶│  Ergebnisse ohne     │
│  im Header     │     │  Eingabefeld        │     │  Filter anzeigen     │
└────────────────┘     └─────────────────────┘     └──────────────────────┘
```

## Umsetzung

### 1. Such-Icon im Header

- Neues Lupen-Icon neben Markt-Selector und Merkliste
- Klick führt zu `/suche` Seite
- Auf Mobil: auch im mobilen Menü sichtbar

### 2. Neue Seite: `/suche`

- Prominentes Suchfeld oben
- URL-Parameter `?q=suchbegriff` für teilbare Links
- Ergebnisse als Designer-Grid (gleiche Karten wie auf `/designer`)
- Keine zusätzlichen Filter

### 3. Fuzzy-Suche (Tippfehler-tolerant)

**Ansatz: PostgreSQL `ILIKE` mit Trigram-Similarity**

Für das MVP nutzen wir eine einfache Lösung:
- Suche in: Name, Tagline, Bio, Bundesland, Stadt
- PostgreSQL `ILIKE` für Teilübereinstimmungen
- Später erweiterbar mit `pg_trgm` Extension für echte Fuzzy-Suche

### 4. Suchlogik (Datenbank-Query)

```sql
-- Sucht in mehreren Feldern
SELECT dp.*, p.full_name
FROM designer_profiles dp
JOIN profiles p ON dp.user_id = p.id
WHERE dp.is_visible = true
  AND (
    p.full_name ILIKE '%suchbegriff%'
    OR dp.tagline ILIKE '%suchbegriff%'
    OR dp.bio ILIKE '%suchbegriff%'
    OR dp.bundesland ILIKE '%suchbegriff%'
    OR dp.city ILIKE '%suchbegriff%'
  )
```

## Neue Dateien

| Datei | Beschreibung |
|-------|--------------|
| `src/pages/Search.tsx` | Suchseite mit Eingabefeld und Ergebnissen |
| `src/hooks/useSearchDesigners.ts` | Hook für die Suchabfrage |

## Änderungen an bestehenden Dateien

| Datei | Änderung |
|-------|----------|
| `src/components/layout/Header.tsx` | Such-Icon hinzufügen |
| `src/App.tsx` | Route `/suche` registrieren |

## Technische Details

### Header-Komponente

```typescript
// Neues Such-Icon zwischen Nav und Market-Selector
<Link to="/suche">
  <Button variant="ghost" size="icon">
    <Search className="h-5 w-5" />
  </Button>
</Link>
```

### Search Page

- URL: `/suche` und `/suche?q=webdesign`
- Debounced Input (300ms) um unnötige Anfragen zu vermeiden
- Leerer Zustand: "Gib einen Suchbegriff ein"
- Keine Ergebnisse: "Keine Designer gefunden"
- Ergebnisse: Designer-Grid (gleiche Karten wie auf `/designer`)

### useSearchDesigners Hook

```typescript
// Supabase Query mit ILIKE für Fuzzy-Match
const { data } = await supabase
  .from('designer_profiles')
  .select(`
    id, profession, budget_level, tagline, bundesland, ...
    profiles!inner(full_name)
  `)
  .eq('is_visible', true)
  .or(`
    profiles.full_name.ilike.%${query}%,
    tagline.ilike.%${query}%,
    bio.ilike.%${query}%,
    bundesland.ilike.%${query}%,
    city.ilike.%${query}%
  `);
```

## UX-Details

- Suchfeld hat Auto-Focus beim Laden der Seite
- Enter-Taste oder Button zum Suchen
- URL wird bei Suche aktualisiert (teilbar)
- Browser-Back-Button funktioniert
- Ergebniszahl wird angezeigt ("5 Designer gefunden")

## Spätere Erweiterungen (nicht im MVP)

- `pg_trgm` PostgreSQL Extension für echte Fuzzy-Suche
- Suchvorschläge/Autocomplete
- Such-Historie (search_logs Tabelle)
- Hervorhebung der Treffer

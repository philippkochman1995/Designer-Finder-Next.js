# Analytics-System Dokumentation

## Übersicht

Das Analytics-System erfasst Interaktionen mit Designer-Profilen und stellt diese als Statistiken im Dashboard sowie per wöchentlicher E-Mail zur Verfügung.

## Getrackte Events

| Event | Trigger | Deduplizierung |
|-------|---------|----------------|
| `view` | DesignerCard wird 50% sichtbar für 1 Sekunde | 1x pro Session pro Designer |
| `page_one` | DesignerCard ist in den Top 16 Suchergebnissen | 1x pro Session pro Designer |
| `slideshow` | Nutzer klickt auf Pfeil/Dot oder wechselt per Swipe in der Galerie | Keine |
| `click` | Nutzer klickt auf Profil-Link | Keine |
| `contact` | Kontaktformular erfolgreich gesendet | Keine |
| `favorite` | Profil zur Merkliste hinzugefügt | Keine |

## Datenbank-Struktur

### Tabellen

#### `profile_analytics` (Rohdaten)
- Aufbewahrung: 90 Tage
- Enthält einzelne Events mit Metadaten
- Index auf `designer_id, created_at` für Performance

```sql
CREATE TABLE profile_analytics (
  id uuid PRIMARY KEY,
  designer_id uuid REFERENCES designer_profiles(id),
  event_type profile_event_type,
  viewer_id uuid REFERENCES profiles(id),
  session_id text,
  created_at timestamptz,
  metadata jsonb
);
```

#### `profile_analytics_daily` (Aggregiert)
- Aufbewahrung: Unbegrenzt
- Tägliche Zusammenfassung pro Designer
- Primary Key auf `(designer_id, date)`

```sql
CREATE TABLE profile_analytics_daily (
  designer_id uuid REFERENCES designer_profiles(id),
  date date,
  views integer,
  page_ones integer,
  slideshows integer,
  clicks integer,
  contacts integer,
  favorites integer,
  PRIMARY KEY (designer_id, date)
);
```

### Funktionen

#### `aggregate_and_cleanup_analytics()`
- Aggregiert Events älter als 7 Tage in `profile_analytics_daily`
- Löscht Rohdaten älter als 90 Tage
- Wird wöchentlich (Montag 03:00) via Cron aufgerufen

#### `get_designer_stats(p_designer_id, p_days)`
- Kombiniert Rohdaten und aggregierte Daten
- Liefert aktuelle Periode + Vorperiode für Trendberechnung
- Parameter: Designer-ID und Anzahl Tage (7, 30 oder 90)

## Frontend-Integration

### useTrackEvent Hook

```typescript
import { useTrackEvent } from '@/hooks/useTrackEvent';

function MyComponent() {
  const { trackEvent } = useTrackEvent();
  
  // Tracking aufrufen
  trackEvent('click', designerId);
  trackEvent('page_one', designerId, { position: 3 });
}
```

**Features:**
- Automatische Session-ID pro Browser-Tab
- Event-Batching (max 10 Events oder alle 2 Sekunden)
- Deduplizierung für `view` und `page_one` Events
- Automatisches Flush bei Seiten-Verlassen

### useDesignerStats Hook

```typescript
import { useDesignerStats, calculateTrend } from '@/hooks/useDesignerStats';

function StatsDisplay() {
  const { data: stats, isLoading } = useDesignerStats(designerId, 7);
  
  const viewsTrend = calculateTrend(stats.views, stats.prevViews);
  // { value: 12, isPositive: true } = +12%
}
```

## Dashboard-Widget

Das `AnalyticsWidget` zeigt 6 Metriken mit Trendvergleich:
- Profilansichten
- Seite-1-Platzierungen
- Slideshow-Interaktionen
- Profilklicks
- Kontaktanfragen
- Merklisten-Einträge

Zeitraum-Auswahl: 7 / 30 / 90 Tage

## Edge Functions

### cleanup-analytics
- **Trigger:** Cron jeden Montag 03:00 Uhr
- **Aufgabe:** Ruft `aggregate_and_cleanup_analytics()` auf
- **Ergebnis:** JSON mit Anzahl aggregierter/gelöschter Zeilen

### send-weekly-stats
- **Trigger:** Cron jeden Sonntag 10:00 Uhr
- **Aufgabe:** 
  1. Holt alle sichtbaren Designer
  2. Berechnet Stats der letzten 7 Tage
  3. Sendet personalisierte E-Mail via Resend
- **Skip-Bedingung:** Keine Aktivität in der Woche

## Cron-Jobs einrichten

Nach Deployment müssen die Cron-Jobs via SQL aktiviert werden:

```sql
-- pg_cron und pg_net Extensions aktivieren (einmalig)
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Cleanup jeden Montag um 03:00 Uhr
SELECT cron.schedule(
  'cleanup-analytics-weekly',
  '0 3 * * 1',
  $$
  SELECT net.http_post(
    url := 'https://envraxztvgjonlmaxuus.supabase.co/functions/v1/cleanup-analytics',
    headers := '{"Authorization": "Bearer YOUR_ANON_KEY"}'::jsonb
  );
  $$
);

-- Weekly Stats jeden Sonntag um 10:00 Uhr
SELECT cron.schedule(
  'send-weekly-stats',
  '0 10 * * 0',
  $$
  SELECT net.http_post(
    url := 'https://envraxztvgjonlmaxuus.supabase.co/functions/v1/send-weekly-stats',
    headers := '{"Authorization": "Bearer YOUR_ANON_KEY"}'::jsonb
  );
  $$
);
```

## Speicherplatz-Kalkulation

Bei 30.000 Besuchern/Monat:

| Tabelle | Zeilen | Größe |
|---------|--------|-------|
| `profile_analytics` (90 Tage) | ~270.000 | ~50-80 MB |
| `profile_analytics_daily` (pro Jahr) | ~3.650/Designer | <1 MB |

**Gesamt nach 5 Jahren:** Konstant ~270k Rohdaten + ~18k aggregierte Zeilen pro Designer

## RLS Policies

- **profile_analytics:**
  - INSERT: Jeder (anonyme Besucher müssen tracken können)
  - SELECT: Nur eigene Events (via `owns_designer_profile`)

- **profile_analytics_daily:**
  - SELECT: Nur eigene Statistiken (via `owns_designer_profile`)

## Datenschutz

- Anonyme Besucher: Nur Session-ID (kein permanentes Tracking)
- Session-ID wird pro Browser-Tab generiert
- Eingeloggte User: `viewer_id` für spätere Premium-Features
- Automatische Löschung nach 90 Tagen

## Komponenten-Tracking

| Komponente | Events | Implementierung |
|------------|--------|-----------------|
| `DesignerCard` | view, slideshow, click | IntersectionObserver + onClick |
| `Designers.tsx` | page_one | Bei Render für Index 0-15 |
| `ContactForm` | contact | Nach erfolgreichem Submit |
| `FavoriteButton` | favorite | Bei Hinzufügen (nicht Entfernen) |

## Upselling-Möglichkeiten

Die Daten ermöglichen Premium-Features:
1. Detaillierte Analytics (nur für zahlende Mitglieder)
2. "Wer hat mich angesehen" mit viewer_id
3. Benchmark-Vergleich ("Top 20% deiner Kategorie")
4. Echtzeit-Benachrichtigungen

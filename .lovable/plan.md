

# Designer-Seite mit Datenbank verbinden

## Zusammenfassung
Die Designer-Seite wird von Dummy-Daten auf echte Datenbank-Abfragen umgestellt. Filter werden serverseitig angewendet, wobei der Branchen-Filter ueber Portfolio-Bilder funktioniert.

---

## Schritt 1: TypeScript-Interface und Mappings

### 1.1 Industrie-Mapping erstellen
Datei: `src/lib/constants.ts` erweitern

| DB-Enum | Display-Label |
|---------|---------------|
| `events` | Events |
| `finanzen_recht` | Finanzen & Recht |
| `gesundheit` | Gesundheit |
| `handel` | Handel |
| `handwerk` | Handwerk |
| `immobilien` | Immobilien |
| `kunst_kultur` | Kunst & Kultur |
| `mode` | Mode |
| `soziales` | Soziales |
| `technologie` | Technologie |
| `tourismus_gastronomie` | Tourismus & Gastronomie |
| `umwelt` | Umwelt |

### 1.2 DesignerWithPortfolio Interface
Neues Interface das DB-Struktur mit Frontend vereint:
- Designer-Profil Felder
- Profil-Name (aus profiles Tabelle)
- Portfolio-Bilder Array
- Industrie-Tags (abgeleitet aus Bildern)

---

## Schritt 2: React Query Hook erstellen

### 2.1 Neue Datei: `src/hooks/useDesigners.ts`
- Nutzt `@tanstack/react-query` fuer Caching
- Supabase-Abfrage mit JOINs
- Akzeptiert Filter-Parameter

### 2.2 Query-Logik

```text
Filter-Parameter:
- professions: string[] (z.B. ['webdesign'])
- bundeslaender: string[]
- budgets: string[] (z.B. ['€€'])
- industries: string[] (z.B. ['technologie', 'mode'])
- showAwardWinners: boolean
- showStudents: boolean
```

### 2.3 Branchen-Filter Strategie

```text
Wenn Branchen-Filter aktiv:
1. Finde alle designer_ids die passende portfolio_images haben
2. Filtere designer_profiles nach diesen IDs

SQL-Logik:
SELECT DISTINCT dp.id
FROM designer_profiles dp
INNER JOIN portfolio_images pi ON pi.designer_id = dp.id
WHERE pi.industry IN ('technologie', 'mode')
```

---

## Schritt 3: Supabase-Abfrage aufbauen

### 3.1 Basis-Query
```text
SELECT
  dp.*,
  p.full_name,
  p.avatar_url
FROM designer_profiles dp
JOIN profiles p ON p.id = dp.user_id
WHERE dp.is_visible = true
```

### 3.2 Portfolio-Bilder laden
Separate Abfrage oder Supabase-Relation:
```text
SELECT * FROM portfolio_images
WHERE designer_id IN (...)
ORDER BY display_order ASC
```

### 3.3 Filter-Anwendung
- Alle Filter ausser Branchen: direkt auf Query
- Branchen-Filter: Subquery auf portfolio_images

---

## Schritt 4: Designer-Seite refactoren

### 4.1 Aenderungen in `src/pages/Designers.tsx`

**Entfernen:**
- Import `DUMMY_DESIGNERS`
- `useMemo` fuer clientseitiges Filtern

**Hinzufuegen:**
- Import `useDesigners` Hook
- Loading-State Anzeige
- Error-State Anzeige
- Filter-State an Hook uebergeben

### 4.2 Daten-Transformation
```text
DB-Struktur -> DesignerCard Props:
- dp.id -> id
- profiles.full_name -> name
- dp.profession -> profession
- dp.budget_level -> budget
- dp.years_experience -> yearsExperience
- dp.tagline -> tagline
- dp.street -> street
- dp.bundesland -> bundesland
- dp.is_verified -> isVerified
- dp.is_award_winner -> isAwardWinner
- dp.is_student -> isStudent
- portfolio_images[] -> portfolioImages (URLs)
```

---

## Schritt 5: DesignerCard aktualisieren

### 5.1 Aenderungen in `src/components/designers/DesignerCard.tsx`

**Aktualisieren:**
- Props-Interface an DB-Struktur anpassen
- `profession` Enum-Mapping nutzen
- Website-Link hinzufuegen (optional)

### 5.2 Neue Props-Struktur
```text
interface DesignerCardProps {
  designer: {
    id: string;
    name: string;
    profession: profession_type;
    budget: budget_level_type;
    yearsExperience: string | null;
    tagline: string | null;
    street: string | null;
    bundesland: string | null;
    isVerified: boolean;
    isAwardWinner: boolean;
    isStudent: boolean;
    portfolioImages: string[];
    website: string | null;
  };
  onToggleFavorite?: (id: string) => void;
}
```

---

## Schritt 6: FilterBar Industrie-Verknuepfung

### 6.1 Aktualisierung in `src/components/designers/FilterBar.tsx`

**Keine Aenderungen noetig** - FilterBar gibt bereits `selectedIndustries` zurueck

### 6.2 In Designers.tsx
- `selectedIndustries` an `useDesigners` Hook uebergeben
- Industrie-Label zu DB-Enum mappen

---

## Schritt 7: Loading und Error States

### 7.1 Loading-Skeleton
```text
<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
  {[1,2,3,4,5,6,7,8].map(i => (
    <Skeleton key={i} className="h-80 rounded-xl" />
  ))}
</div>
```

### 7.2 Error-State
```text
<Alert variant="destructive">
  Fehler beim Laden der Designer. Bitte versuche es erneut.
</Alert>
```

---

## Technische Details

### Datei-Aenderungen

| Datei | Aktion |
|-------|--------|
| `src/lib/constants.ts` | Erweitern: Industrie-Mapping hinzufuegen |
| `src/hooks/useDesigners.ts` | Neu: React Query Hook |
| `src/pages/Designers.tsx` | Refactoren: DB statt Dummy |
| `src/components/designers/DesignerCard.tsx` | Aktualisieren: Props anpassen |

### Abhaengigkeiten
- Keine neuen npm-Pakete erforderlich
- Nutzt vorhandenes: `@tanstack/react-query`, `@supabase/supabase-js`

### RLS-Policies
- Bereits konfiguriert: `Anyone can view visible designer profiles`
- Bereits konfiguriert: `Anyone can view portfolio images`

---

## Filter-Logik im Detail

### Ablauf bei Branchen-Filter

```text
Benutzer waehlt: "Mode" + "Technologie"
            |
            v
Frontend mappt zu: ['mode', 'technologie']
            |
            v
Supabase Query:
  1. Finde Designer mit Bildern in diesen Branchen
  2. Wende andere Filter an (Bundesland, Budget, etc.)
  3. Lade Portfolio-Bilder fuer jeden Designer
            |
            v
Ergebnis: Designer die min. 1 Bild
          in "mode" ODER "technologie" haben
```

### Performance-Ueberlegungen
- Pagination spaeter hinzufuegen (aktuell max 1000 Rows)
- Indexes bereits auf: profession, budget_level, bundesland, industry

---

## Erwartetes Ergebnis

Nach Implementierung:
- 5 Test-Designer werden angezeigt (alle "webdesign")
- Bundesland-Filter zeigt nur passende Designer
- Budget-Filter filtert nach Preisklasse
- **Branchen-Filter zeigt Designer deren Portfolio Bilder zur Branche passen**
- Preisgekroente/Studierende Toggle funktioniert
- Loading-Spinner waehrend Daten laden
- Fehlermeldung bei Problemen


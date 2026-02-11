

# Sprechende Profil-URLs (Slugs) statt UUIDs

## Ziel
URLs von `/profil/57413776-932d-4655-bed9-3fee518f7758` zu `/profil/anna-weber` umwandeln. Bei Namens-Duplikaten wird eine Zahl angehaengt (z.B. `/profil/anna-weber-2`).

## Vorteile
- Bessere SEO (sprechende URLs werden von Suchmaschinen bevorzugt)
- Bessere UX (lesbare, merkbare URLs)
- Professionellerer Eindruck beim Teilen von Links

## Umsetzung

### 1. Datenbank: Neues Feld `slug` in `designer_profiles`

- Neues Feld `slug TEXT UNIQUE` in der Tabelle `designer_profiles`
- Datenbank-Funktion `generate_designer_slug(user_id)` die:
  - Den `full_name` aus `profiles` holt
  - Umlaute ersetzt (ae, oe, ue, ss)
  - Sonderzeichen entfernt, Leerzeichen durch Bindestriche ersetzt
  - Lowercase
  - Bei Duplikaten automatisch `-2`, `-3` etc. anhaengt
- Trigger auf `profiles` (bei Name-Aenderung) und `designer_profiles` (bei Insert), der den Slug automatisch generiert/aktualisiert
- Migration befuellt bestehende Profile mit Slugs

### 2. Datenbank: RPC-Funktion fuer Slug-Lookup

- Neue Funktion `get_designer_by_slug(slug TEXT)` die die `designer_id` zurueckgibt
- Alternativ: Slug direkt im bestehenden Query per `.eq('slug', slug)` abfragen (da `designer_profiles` oeffentlich lesbar ist)

### 3. Frontend: Route und Hook anpassen

- **`App.tsx`**: Route von `/profil/:id` auf `/profil/:slug` aendern
- **`useDesignerProfile.ts`**: Lookup zuerst per Slug statt per UUID. Fallback auf UUID fuer Abwaertskompatibilitaet (alte Links)
- **`DesignerCard.tsx`**: Link zu `/profil/${designer.slug}` statt `/profil/${designer.id}`
- **`useDesigners.ts`**: Slug-Feld mitselecten und ins Interface aufnehmen
- **`DesignerProfile.tsx`**: JSON-LD URL auf Slug-basierte URL aktualisieren
- **`SimilarProfiles.tsx`**: Keine Aenderung noetig (nutzt DesignerCard)

### 4. Abwaertskompatibilitaet

- Wenn der URL-Parameter wie eine UUID aussieht (Regex-Check), wird per `id` gesucht
- Wenn nicht, wird per `slug` gesucht
- So funktionieren alte gebookmarkte/geteilte Links weiterhin

---

## Technische Details

### Slug-Generierung (DB-Funktion)

```text
"Anna Weber"       -> "anna-weber"
"Thomas Mueller"    -> "thomas-mueller"  
"Anna Weber" (2x)  -> "anna-weber-2"
"Studio Wiese"      -> "studio-wiese"
```

### Betroffene Dateien

| Datei | Aenderung |
|-------|-----------|
| Migration (neu) | `slug` Spalte, Generierungs-Funktion, Trigger, Seed |
| `src/hooks/useDesigners.ts` | `slug` mitselecten, ins Interface aufnehmen |
| `src/hooks/useDesignerProfile.ts` | Lookup per Slug mit UUID-Fallback |
| `src/components/designers/DesignerCard.tsx` | Link auf Slug umstellen |
| `src/pages/DesignerProfile.tsx` | JSON-LD URL auf Slug aendern |
| `src/App.tsx` | Route-Parameter benennen (`:slug`) |
| `src/lib/fetchDesignerNames.ts` | Keine Aenderung |


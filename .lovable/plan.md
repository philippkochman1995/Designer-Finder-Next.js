

## Plan: Admin-E-Mail um alle Profilfelder erweitern

**Datei:** `supabase/functions/notify-new-profile/index.ts`

### 1. Mehr Felder aus der DB abfragen

- **designer_profiles Query (Zeile 73):** `street`, `postal_code`, `city`, `bundesland` hinzufügen (fehlen aktuell)
- **profiles Query (Zeile 97):** `email` hinzufügen
- **portfolio_images Query (Zeile 104):** Limit von 3 entfernen, alle Bilder laden; zusätzlich `title`, `industry` selektieren

### 2. E-Mail-Tabelle erweitern (Zeile 133-139)

Aktuelle Felder: Name, Profession, Tagline, Bio, Stadt, Website

Neue Felder hinzufügen:
- **E-Mail** (aus `profile.email`)
- **Adresse** komplett: Straße, PLZ, Ort, Bundesland (statt nur Stadt)
- **Website** als klickbarer Link (statt nur Text)

### 3. Portfolio-Sektion erweitern (Zeile 122-127)

- Alle Portfolio-Bilder anzeigen (kein Limit)
- Unter jedem Bild den Titel und die Branche anzeigen
- Bilder als klickbare Links zur Bild-URL

### Betroffene Dateien
- `supabase/functions/notify-new-profile/index.ts`


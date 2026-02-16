

## Hero-Hintergrundbild dynamisch aus dem Backend laden

### Konzept
Das Hintergrundbild der Startseite wird nicht mehr fest im Code hinterlegt, sondern aus einem Storage-Bucket geladen. Uber eine Datenbank-Tabelle wird gespeichert, welches Bild gerade aktiv ist und welchem Designer-Profil es zugeordnet ist. Der Name des Designers erscheint in weiss rechts unten uber dem Bild und verlinkt auf das Profil.

### Umsetzung

**1. Neuer Storage-Bucket: `hero-images`**
- Offentlich lesbar, damit das Bild direkt als URL geladen werden kann.

**2. Neue Datenbank-Tabelle: `hero_images`**
Speichert die verfugbaren Hero-Bilder mit Zuordnung zum Designer-Profil:

```text
hero_images
-----------
id             uuid (PK)
image_url      text (NOT NULL)  -- URL zum Bild im Bucket
designer_id    uuid (NOT NULL)  -- FK auf designer_profiles.id
is_active      boolean (default false) -- welches Bild aktuell angezeigt wird
created_at     timestamptz
```

- RLS: SELECT fur alle offen (Bilder sind offentlich sichtbar)
- INSERT/UPDATE/DELETE nur fur Admins (uber `has_role(auth.uid(), 'admin')`)
- Es wird immer das Bild mit `is_active = true` geladen. Falls mehrere aktiv sind, wird das neueste genommen.

**3. Neuer Hook: `useHeroImage`**
- Ladt per React Query das aktive Hero-Bild inkl. Designer-Name und Slug aus der Datenbank.
- Query joint `hero_images` mit `designer_profiles` (fur Slug und full_name).

**4. HeroSection-Anpassung**
- Das statische Dribbble-URL wird ersetzt durch das dynamisch geladene Bild.
- Rechts unten im Bild erscheint ein halbtransparenter Credit-Text:
  - Weisse Schrift, klein, z.B. `Foto: [Designer-Name]`
  - Klick/Tap offnet das Designer-Profil (`/profil/{slug}`)
  - Nur auf Desktop sichtbar (da das Hintergrundbild nur auf Desktop angezeigt wird).
- Fallback: Wenn kein aktives Bild in der DB ist, wird kein Hintergrundbild angezeigt (oder ein Standard-Placeholder).

### Technische Details

```text
Datenfluss:
  hero_images (DB) --> useHeroImage (Hook) --> HeroSection (Component)
       |                                            |
  designer_profiles.slug + full_name         Bild + Credit-Link
```

**Dateien, die erstellt/geandert werden:**
- `supabase/migrations/...` -- Neue Tabelle `hero_images`, Bucket, RLS-Policies
- `src/hooks/useHeroImage.ts` -- Neuer Hook
- `src/components/home/HeroSection.tsx` -- Dynamisches Bild + Credit-Overlay

**Bilder hochladen:** Du kannst Bilder uber den Chat hochladen oder spater direkt in der Datenbank einen Eintrag mit `image_url` und `designer_id` anlegen. Fur eine komfortablere Verwaltung konnte spater ein Admin-Dashboard gebaut werden.


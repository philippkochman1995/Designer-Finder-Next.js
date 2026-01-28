
# Designer Profil-Detailseite

## Ueberblick

Die Detailseite zeigt das vollstaendige Profil eines Designers mit Portfolio-Galerie, Bio und Kontaktformular. Das Layout ist zweispaltig (Desktop) bzw. einspaltig (Mobile).

**Route:** `/profil/:id`

---

## Task-Aufschluesselung

### Task 1: Route und Basis-Seite anlegen
- Neue Route `/profil/:id` in `App.tsx` hinzufuegen
- Neue Seite `src/pages/DesignerProfile.tsx` erstellen mit Header/Footer Layout
- Parameter `:id` aus URL lesen

### Task 2: Designer-Daten Hook erstellen
- Neuer Hook `src/hooks/useDesignerProfile.ts`
- Einzelnen Designer per ID aus Supabase laden
- Portfolio-Bilder und Profil-Name (aus profiles) mitlesen

### Task 3: Linke Spalte - Header-Bereich
- Breadcrumbs: Startseite > Webdesign > Max Wagner
- Name mit Verifizierungs-Badge
- Badges: "Preisgekroenter Designer", "Student"
- Meta-Infos: Beruf, Budget, Erfahrung, Adresse
- Tagline

### Task 4: Linke Spalte - Portfolio Slideshow
- Grosse Hauptbild-Ansicht mit Pfeilen
- Thumbnail-Navigation darunter (kleine Vorschaubilder)
- Dots-Indikator
- embla-carousel verwenden (bereits installiert)

### Task 5: Linke Spalte - Biografie-Sektion
- Ueberschrift "Ueber [Name]"
- Bio-Text aus Datenbank
- Berufserfahrung Liste (falls vorhanden)
- Auszeichnungen (falls Award Winner)
- Kund:innen Tags (optional, spaeter)

### Task 6: Rechte Spalte - Sidebar (sticky)
- Profilbild (Avatar aus profiles.avatar_url)
- Name
- Basis-Infos mit Checkmarks: Beruf, Budget, Erfahrung, Adresse
- "Merken" Button
- Website-Link (falls vorhanden)

### Task 7: Rechte Spalte - Kontaktformular
- Formular-Ueberschrift: "[Name] fuer ein Projekt anfragen"
- Felder: Dein Name, E-Mail, Projekt-Details (Textarea), Zeitrahmen (Select), Budget (Select)
- Absenden an `contact_requests` Tabelle
- Validierung mit zod
- Erfolgs-Toast nach Absenden

### Task 8: Aehnliche Profile Sektion
- Ueberschrift "Aehnliche Profile"
- 4 Designer-Cards in einer Reihe
- Filter: Gleicher Beruf, gleiche Region (falls moeglich)
- Bestehende `DesignerCard` Komponente wiederverwenden
- Aktuellen Designer ausschliessen

### Task 9: Navigation und Verlinkung
- "Zurueck" Button (Browser-History)
- "Mehr Profile entdecken" Button (Link zu /designer mit Profession-Filter)
- DesignerCard auf Designers.tsx verlinkt jetzt zur Detailseite

---

## Komponenten-Struktur

```
src/pages/DesignerProfile.tsx
src/hooks/useDesignerProfile.ts
src/components/profile/
  ProfileHeader.tsx      (Task 3)
  PortfolioGallery.tsx   (Task 4)
  ProfileBio.tsx         (Task 5)
  ProfileSidebar.tsx     (Task 6)
  ContactForm.tsx        (Task 7)
  SimilarProfiles.tsx    (Task 8)
```

---

## Datei-Aenderungen

| Datei | Aenderung |
|-------|-----------|
| `src/App.tsx` | Route `/profil/:id` hinzufuegen |
| `src/pages/DesignerProfile.tsx` | **NEU** - Hauptseite |
| `src/hooks/useDesignerProfile.ts` | **NEU** - Daten-Hook |
| `src/components/profile/*` | **NEU** - 6 Komponenten |
| `src/components/designers/DesignerCard.tsx` | Link zur Detailseite hinzufuegen |

---

## Empfohlene Reihenfolge

1. Task 1 + 2 (Route + Hook) - Basis funktioniert
2. Task 3 (Header) - Erste sichtbare Inhalte
3. Task 4 (Galerie) - Visuelles Highlight
4. Task 6 (Sidebar) - Layout komplett
5. Task 5 (Bio) - Weitere Inhalte
6. Task 7 (Kontaktformular) - Interaktivitaet
7. Task 8 (Aehnliche Profile) - Abschluss
8. Task 9 (Verlinkung) - Integration

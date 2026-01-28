

# Designer Finder – MVP Implementierungsplan

## Übersicht
Eine Plattform, auf der Kunden verifizierte Designer aus verschiedenen Professionen finden und kontaktieren können. Designer können Profile anlegen und ihre Sichtbarkeit durch verschiedene Mitgliedschaftsstufen erhöhen.

---

## Phase 1: Grundstruktur & Startseite

### Startseite mit Kategorieauswahl
- **Hero-Bereich** mit Überschrift "Finde den richtigen Designer in 30 Sekunden"
- **Professions-Auswahl** als anklickbare Karten/Buttons:
  - Grafikdesign, Webdesign, Animation, Illustration, Fotografie, Videografie, 3D Artist
- **Budget-Schnellauswahl** (€, €€, €€€)
- **"Designer anzeigen" Button** der zur gefilterten Übersicht führt

### Navigation
- Logo "DesignerFinder"
- Links: Designer finden, Warum DesignerFinder
- Marktauswahl (AT/DE)
- Merkliste mit Anzahl
- Anmelden/Beitreten Buttons

---

## Phase 2: Designer-Übersichtsseite (Professions-Seite)

### Filterleiste
- **Bundesland** (Dropdown mit Checkboxen)
- **Budget** (€, €€, €€€ als Checkboxen)
- **Branchen** (Events, Finanzen & Recht, Gesundheit, Handel, etc.)
- **Preisgekrönte Designer** (Toggle)
- **Studierende** (Toggle)
- **"Alle Filter löschen"** Button + einzelne Filter-Pillen entfernbar

### Designer-Karten Grid (4x4)
- Portfolio-Slideshow (klickbar)
- Name & Badges (Preisgekrönter Designer, Student, Pro)
- Profession, Budget-Symbol, Jahre Erfahrung
- Tag-Line
- Adresse (Straße, Bundesland)
- Herz-Icon zum Merken

### Pagination
- Maximal 16 Profile pro Seite
- Bezahlte Accounts vor Free-Accounts
- Zufällige Reihenfolge innerhalb der Kategorien

---

## Phase 3: Designer-Detailseite

### Profil-Header
- Profilbild
- Name mit Badges
- Profession, Budget, Erfahrungsjahre
- Tag-Line
- Website-Link & Social Links

### Portfolio-Galerie
- Erweiterte Slideshow
- Branchen-Tags pro Bild

### Informations-Bereiche
- **Biografie** (ausführlicher Text)
- **Berufserfahrung**
- **Auszeichnungen** (falls vorhanden)
- **Bisherige Kunden**

### Kontaktformular
- Name, E-Mail, Nachricht
- "Nachricht senden" Button

### Interaktionen
- Herz-Icon zum Merken
- Share-Funktion

---

## Phase 4: Merkliste & Suche

### Merkliste-Seite
- Liste aller gemerkten Profile
- Entfernen-Funktion
- Teilbarer Link zur Liste

### Text-Suche
- Suchfeld mit Fehlertoleranz (Fuzzy Search)
- Eigene Suchergebnisse-Seite
- Profile ohne zusätzliche Filter anzeigen

---

## Phase 5: Designer-Bereich

### Registrierung & Login
- E-Mail/Passwort Authentifizierung
- Manuelle Überprüfung vor Freischaltung

### Profil-Verwaltung (Dashboard)
- Alle Profilinformationen bearbeiten
- Portfolio-Bilder hochladen & Branchen zuordnen
- Mitgliedschaft verwalten

### Reporting/Analytics
- Profil-Views
- Profil-Klicks
- Slideshow-Interaktionen
- Kontaktanfragen
- Website-Klicks

---

## Phase 6: Pricing & Mitgliedschaften

### 4 Stufen im MVP
| Feature | Free | Plus (24€) | Studio (44€) | Agency (110€) |
|---------|------|------------|--------------|---------------|
| Bevorzugtes Ranking | ❌ | ✅ | ✅ | ✅ |
| Professionen | 1 | 1 | 3 | 5 |
| Slideshow Fotos | 5 | 7 | 10 | 15 |
| Awards anzeigen | ❌ | ✅ | ✅ | ✅ |
| Mehrere Locations | ❌ | ❌ | ✅ | ✅ |
| Branchen-Match | ❌ | ❌ | ✅ | ✅ |

---

## Technische Grundlagen

### Backend (Supabase)
- **Datenbank-Tabellen**: profiles, portfolio_images, favorites, contact_requests, analytics
- **Authentifizierung**: E-Mail/Passwort für Designer
- **Storage**: Portfolio-Bilder, Profilbilder
- **Row Level Security**: Datenschutz & Zugriffsrechte

### Design-Stil
- **Modern & Lebhaft**: Klare Linien, lebendige Akzentfarben
- **Professionelle Typografie**
- **Responsive Design** für alle Geräte
- **Sprache**: Nur Deutsch

### SEO
- Jedes Profil als eigene indexierbare Seite
- Semantische HTML-Struktur
- Meta-Tags für alle Seiten

---

## MVP-Reihenfolge

1. **Startseite** mit Kategorieauswahl
2. **Designer-Übersicht** mit Filtern (Dummy-Daten)
3. **Supabase-Integration** mit echten Daten
4. **Designer-Detailseite**
5. **Merkliste** (ohne Login für Kunden)
6. **Designer-Registrierung & Login**
7. **Dashboard für Designer**
8. **Kontaktformular**
9. **Suche mit Fuzzy-Matching**
10. **Analytics & Reporting**


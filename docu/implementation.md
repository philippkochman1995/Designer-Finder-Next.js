## Designer Finder — Implementierungsplan

### 🛠 Schritt-für-Schritt Umsetzung (Micro-Tasks)

#### 🔹 Woche 1–2: MVP-Grundlagen
- [ ] Projekt-Repo anlegen (Vite + React + Tailwind + shadcn/ui)
- [ ] Supabase-Projekt erstellen (Datenbank + Auth aktivieren)
- [ ] Auth-Flows umsetzen (E-Mail/Passwort + Google optional)
- [ ] Datenmodell in Supabase anlegen (User, Profile, PortfolioItem etc.)
- [ ] Startseite mit zentriertem Formular (Beruf + Budget)
- [ ] Fuzzy-Suche via Supabase Functions einbauen
- [ ] Ergebnis-Seite mit Kartenraster (4x4) + Paginierung
- [ ] Detailansicht als neues Tab-Layout mit Portfolio, Bio & Kontakt
- [ ] Favoritenlogik: Herz-Icon + lokale Speicherung

#### 🔹 Woche 3: Designer:innen-Dashboard
- [ ] Auth-geschützter Bereich mit Profil-Editor
- [ ] Formular für Portfolio-Uploads mit Live-Vorschau
- [ ] Auswahl von Tags (Freitext oder vordefinierte Branchen-Tags)
- [ ] Anzeige der eigenen Sichtbarkeit (Live oder in Prüfung)
- [ ] Preismodell-Auswahl (Free, Plus, Studio)
- [ ] Interne Admin-Flag zum Markieren als "verifiziert"

#### 🔹 Woche 4: QA & Verifizierung
- [ ] Admin-Ansicht zum Freischalten neuer Profile
- [ ] Basis-Validierung für Uploads und Felder
- [ ] Leere Zustände definieren (freundlich, ruhig, hilfsbereit)
- [ ] Keyboard-Navigation + ARIA-Rollen testen
- [ ] SEO-Basics (Meta Tags, OG-Tags, saubere URLs)
- [ ] Deployment auf Lovable Cloud

---

### ⏱ Zeitplan & Meilensteine

| Woche | Ziel | Deliverables |
|-------|------|--------------|
| 1     | Setup & Auth       | Repo, Supabase, Login-Flow |
| 2     | Suche + Profile    | Startseite, Ergebnisraster, Detailseite |
| 3     | Dashboard & Upload | Designer-Dashboard, Portfolio-Logik |
| 4     | Review & Launch    | Admin-Check, QA, Deployment |

---

### 👥 Teamrollen & Arbeitsrhythmen

- **Frontend Dev**  
  Setzt UI-Komponenten, State-Management und Interaktionen um

- **Backend Dev**  
  Kümmert sich um Supabase-Logik, Policies, DB-Integrität

- **Design Lead**  
  Prüft Layout-Konsistenz, UI-Ton und Motion-Verhalten

- **Product Owner**  
  Testet, priorisiert Features, hält Fokus auf Nutzer:innen

#### 🔁 Empfohlene Rituale
- Wöchentliches Review + Retro (30 Min)
- 1x Usability-Test/Woche (3 Nutzer:innen, max. 30 Min)
- Async Status-Update via Slack oder Notion

---

### 🎯 Stretch Goals & Integrationen

- 🛡 **Rate Limiting** für Spam-Schutz bei Formularen
- 📬 **E-Mail-Reminder** bei neuem Favorit oder Kontaktanfrage
- 🧩 **Zapier/Webhook-Integration** für CRM-Anbindung

## Designer Finder — Masterplan

### 🟦 Elevator Pitch
Eine klare Plattform, die Unternehmen und Einzelpersonen hilft, geprüfte Design-Talente in Deutschland und Österreich zu finden – ohne das Chaos klassischer Marktplätze.

### 🧩 Problem & Mission
Viele Auftraggeber:innen verlieren sich in überladenen Verzeichnissen oder irrelevanten Portfolios. Designer Finder schafft Abhilfe durch eine kuratierte, durchsuchbare Übersicht geprüfter Designer:innen – in einer fokussierten, vertrauensvollen Umgebung.

### 🧑‍🎯 Zielgruppen
- Kleine bis mittlere Unternehmen auf der Suche nach zuverlässigen Designer:innen  
- Startups oder Gründer:innen mit projektbasiertem Bedarf  
- Kreative (von Studierenden bis zu Ausgezeichneten), die sichtbar werden wollen

### ✨ Hauptfunktionen
- 🎯 **Schnellsuche**: Beruf + Budget auswählen → sofort passende Designer:innen  
- 📂 **Berufskategorien**: Filterbare Übersicht mit Vorschaubildern  
- 🧑‍🎨 **Designer-Profile**: Portfolio, Biografie, Badges & Kontaktformular  
- 💾 **Fuzzy-Suche & Merkliste**: Tippfehlerfreundlich + Favoriten teilen  
- 🛠 **Dashboard für Designer:innen**: Profilpflege, Tags, Statistik, Preismodelle  
- ✅ **Manuelle Prüfung**: Alle Profile werden redaktionell freigegeben  

### 🏗 Technologiestack (High-Level)
- **Frontend**: Vite + React + shadcn/ui + Tailwind → Klar, schnell, modular  
- **Backend**: Supabase → Auth, Datenbank, Edge Functions – skalierbar & sicher  
- **Auth**: E-Mail/Passwort + optional Google Login  
- **Hosting**: Lovable Cloud → Datenschutzkonform & wartungsarm

### 📊 Datenmodell (in Worten)
- `User` (Designer:in oder Auftraggeber:in)  
  - name, email, rolle, login-provider  
- `DesignerProfile`  
  - user_id, bio, skills, auszeichnungen, preismodell, geprüft  
- `PortfolioItem`  
  - profile_id, bild, beschreibung, tags  
- `Category`  
  - name, icon, beschreibung  
- `Favorite`  
  - user_id, profile_id  
- `SearchLog`  
  - user_id (optional), suchtext, zeitstempel

### 🎨 UX-Prinzipien
- **Don’t make me think**: Klarheit vor Klicktiefe  
- **Motion = Freundlichkeit**: Sanfte Übergänge, keine Ablenkung  
- **Konsistenz schafft Vertrauen**: Einheitliche Layouts & Icon-Systeme  
- **Mikrocopy mit Respekt**: Hilfreich, nicht belehrend

### 🔐 Sicherheit & Datenschutz
- Supabase Auth mit verschlüsselten Tokens  
- Öffentliche Daten: Nur Portfolios, keine sensiblen Angaben  
- Verifizierung ausschließlich durch Admins  
- DSGVO-konform: EU-Hosting + Datenexport/-löschung auf Anfrage

### 🛣 Phasenplan

#### 🚀 MVP (4–6 Wochen)
- Startseite mit Schnellsuche  
- 3–4 Berufskategorien  
- Suchfunktion mit Fuzzy-Logik  
- Designer:innen-Profile (statisch)  
- Manuelle Verifizierungslogik  
- Dashboard für Designer:innen (v1)

#### 🎯 V1 Launch (6–8 Wochen)
- Merkliste & Teilen von Favoriten  
- Portfolio-Tags & Filter  
- Mobile-optimiertes Design  
- Login-Stufen (Free, Plus, Studio)  
- Basis-Statistik für Designer:innen

#### 🚀 V2 (nach Launch)
- KI-Suchassistent  
- Bewertungen & Testimonials  
- Admin-CMS zur Profilverwaltung  
- Mehrsprachigkeit (DE/EN)  
- EU-weite Ausweitung

### ⚠️ Risiken & Gegenmaßnahmen
- **Risiko**: Qualitätsverlust bei wachsender Designer-Zahl  
  → *Lösung*: Manuelle Prüfung + Badge-Logik bei Preismodellen  
- **Risiko**: „Noch ein Verzeichnis“-Fatigue  
  → *Lösung*: Klarer emotionaler Fokus, werbefreie UI  

### 🌱 Zukunftsideen
- Matchmaking durch KI + Redaktion  
- Projekt-Briefings mit Auto-Vorschlägen  

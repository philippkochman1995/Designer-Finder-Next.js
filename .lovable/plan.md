
# Designer Login und Dashboard

## Uebersicht

Designer sollen sich einloggen und ihr Profil bearbeiten koennen. Die Datenbank ist bereits vorbereitet (profiles, designer_profiles, user_roles mit RLS Policies).

---

## Task-Aufschluesselung

### Task 1: Auth-Provider und Session-Hook
- AuthContext erstellen fuer globalen Auth-State
- useAuth Hook fuer Login-Status und User-Daten
- Session-Listener mit onAuthStateChange
- Auto-Confirm fuer E-Mail-Signups aktivieren

### Task 2: Login-Seite
- Neue Seite `/login`
- E-Mail und Passwort Formular
- Validierung mit zod
- Fehlerbehandlung (falsche Credentials, etc.)
- Link zur Registrierung
- Redirect nach Login zum Dashboard

### Task 3: Registrierung-Seite
- Neue Seite `/registrieren`
- Felder: Name, E-Mail, Passwort, Passwort bestaetigen
- Designer-Rolle wird automatisch zugewiesen
- Validierung und Fehlerbehandlung
- Redirect zum Dashboard nach Registrierung

### Task 4: Protected Route Wrapper
- ProtectedRoute Komponente erstellen
- Leitet nicht-eingeloggte User zu /login
- Prueft ob User designer_profile hat
- Loading-State waehrend Session-Check

### Task 5: Dashboard Layout
- Neue Seite `/dashboard`
- Sidebar mit Navigation: Profil, Portfolio, Kontaktanfragen, Einstellungen
- Header mit User-Info und Logout
- Responsive: Mobile als Dropdown-Menu

### Task 6: Profil-Editor (Basis-Infos)
- `/dashboard/profil` Route
- Formular fuer: Name, Tagline, Bio, Beruf, Budget-Level
- Formular fuer Adresse: Strasse, PLZ, Ort, Bundesland, Markt
- Website-URL Feld
- Speichern-Button mit Erfolgs-Feedback

### Task 7: Profil-Editor (Status-Felder)
- Student-Checkbox (kann selbst gesetzt werden)
- Sichtbarkeits-Toggle (Profil online/offline)
- Verifiziert und Award-Winner sind nur lesbar (Admin-gesteuert)

### Task 8: Portfolio-Verwaltung
- `/dashboard/portfolio` Route
- Liste aller Portfolio-Bilder mit Drag-and-Drop Reihenfolge
- Bild hinzufuegen: URL eingeben + Branche auswaehlen + optionaler Titel
- Bild loeschen mit Bestaetigung
- Maximal 10 Bilder (oder nach Mitgliedschafts-Tier)

### Task 9: Kontaktanfragen
- `/dashboard/anfragen` Route
- Liste aller Kontaktanfragen an den Designer
- Als gelesen markieren
- Anfrage loeschen
- Leerer Zustand wenn keine Anfragen

### Task 10: Header-Navigation Update
- Anmelden/Registrieren Links zeigen wenn nicht eingeloggt
- Dashboard-Link und User-Avatar zeigen wenn eingeloggt
- Logout-Button im Dropdown

---

## Komponenten-Struktur

```
src/contexts/AuthContext.tsx
src/hooks/useAuth.ts
src/components/auth/ProtectedRoute.tsx
src/pages/Login.tsx
src/pages/Register.tsx
src/pages/Dashboard.tsx
src/components/dashboard/
  DashboardLayout.tsx
  DashboardSidebar.tsx
  ProfileEditor.tsx
  PortfolioManager.tsx
  ContactRequestsList.tsx
```

---

## Datei-Aenderungen

| Datei | Aenderung |
|-------|-----------|
| src/App.tsx | Neue Routen: /login, /registrieren, /dashboard/* |
| src/contexts/AuthContext.tsx | NEU - Auth State Management |
| src/hooks/useAuth.ts | NEU - Auth Hook |
| src/components/auth/ProtectedRoute.tsx | NEU - Route Protection |
| src/pages/Login.tsx | NEU - Login Seite |
| src/pages/Register.tsx | NEU - Registrierung |
| src/pages/Dashboard.tsx | NEU - Dashboard Container |
| src/components/dashboard/* | NEU - Dashboard Komponenten |
| src/components/layout/Header.tsx | Auth-Status anzeigen |

---

## Empfohlene Reihenfolge

1. Task 1 (AuthContext) - Basis fuer alles
2. Task 2 + 3 (Login + Registrierung) - Einloggen moeglich
3. Task 4 (ProtectedRoute) - Dashboard schuetzen
4. Task 5 (Dashboard Layout) - Grundstruktur
5. Task 6 + 7 (Profil-Editor) - Kernfunktion
6. Task 8 (Portfolio) - Bilder verwalten
7. Task 9 (Kontaktanfragen) - Anfragen sehen
8. Task 10 (Header) - Navigation anpassen

---

## Technische Details

### Auth-Konfiguration
- E-Mail Auto-Confirm aktivieren (keine E-Mail-Verifizierung)
- Nach Registrierung: trigger erstellt automatisch profiles-Eintrag und customer-Rolle
- Designer muessen manuell designer-Rolle bekommen ODER wir erstellen sie bei Registrierung

### RLS Policies (bereits vorhanden)
- Designer koennen nur ihr eigenes Profil updaten (user_id = auth.uid())
- Portfolio-Bilder: owns_designer_profile() Funktion prueft Besitz
- Contact Requests: Designer sehen nur ihre eigenen Anfragen

### Designer-Profil Erstellung
Bei der Registrierung als Designer:
1. User wird in auth.users erstellt
2. Trigger erstellt profiles-Eintrag
3. Trigger erstellt user_roles mit 'customer'
4. Wir fuegen 'designer' Rolle hinzu
5. Wir erstellen designer_profiles-Eintrag mit user_id

## Designer Finder — App-Flows, Seiten & Rollen

### 🗺 Seitenstruktur (Top-Level Sitemap)

- `/` Startseite  
  → Beruf + Budget auswählen → Ergebnisse anzeigen  

- `/kategorie/:slug` Berufskategorie  
  → Filterbare Kartenansicht mit Designer:innen-Vorschau  

- `/profil/:id` Profil-Detail  
  → Portfolio, Biografie, Kontaktformular  

- `/suche?q=...` Suchergebnisse  
  → Fuzzy-Search mit Favoritenoption  

- `/merkliste` Favoriten  
  → Gespeicherte Designer:innen teilen oder exportieren  

- `/dashboard` Designer:innen-Portal  
  → Profil bearbeiten, Portfolio verwalten, Statistiken  

- `/login` / `/registrieren` Auth-Seiten  

- `/admin/verifizieren` (nur intern)  
  → Freigabe von neuen Designer-Profilen

---

### 🎯 Zweck jeder Seite (1 Satz)

- **Startseite**: Einstiegspunkt mit Schnellfilter – fokussiert und ohne Ablenkung  
- **Kategorien**: Visualisierte Übersicht aller Designer:innen pro Berufsfeld  
- **Profilseite**: Detaillierte Einsicht in Design-Stil und Fähigkeiten  
- **Suchseite**: Flexible Volltextsuche mit Fuzzy-Matching  
- **Merkliste**: Ort zum Sammeln, Vergleichen und Weiterleiten  
- **Dashboard**: Eigenes Profil aufbauen, verwalten und sichtbar machen  
- **Login/Registrieren**: Zugang zum persönlichen Bereich  
- **Admin-Verifizierung**: Qualität sichern durch manuelle Kontrolle

---

### 🧑‍🤝‍🧑 Nutzerrollen & Berechtigungen

| Rolle              | Zugriff auf                          | Berechtigungen                     |
|--------------------|---------------------------------------|------------------------------------|
| **Gast**           | Startseite, Kategorien, Suche, Profile | Merkliste lokal, Profil ansehen    |
| **Kund:in**        | + Merkliste, Kontaktformulare         | Favoriten speichern, Kontakt aufnehmen |
| **Designer:in**    | + Dashboard                           | Profil pflegen, Portfolio hochladen |
| **Admin**          | + Admin-Verifizierung                 | Profile prüfen & freigeben         |

---

### 🚶‍♂️ Primäre Nutzerpfade (max. 3 Schritte)

#### 🟦 1. Designer:in finden
1. Beruf + Budget wählen  
2. Ergebnisse scannen → Profil öffnen  
3. Kontaktformular ausfüllen oder merken

#### 🟦 2. Als Designer:in sichtbar werden
1. Registrieren und einloggen  
2. Profil anlegen + Portfolio hochladen  
3. Auf Freigabe warten → dann öffentlich sichtbar

#### 🟦 3. Designer:innen merken & teilen
1. Herz-Icon klicken → Favorit speichern  
2. Merkliste aufrufen  
3. Link teilen oder als PDF exportieren


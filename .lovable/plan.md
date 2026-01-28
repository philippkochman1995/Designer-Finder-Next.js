
# Supabase Backend mit erweiterten Designer-Feldern

## Zusammenfassung
Einrichtung der Datenbank mit korrekter Datenstruktur. Designer erhalten zusätzlich Website-URL und vollständige Adressfelder. Portfolio-Bilder werden mit Industrie-Tags versehen.

---

## Erweiterte Designer-Felder

### Neue Felder im Designer-Profil

| Feld | Typ | Beschreibung |
|------|-----|--------------|
| `website` | TEXT | Website-URL des Designers (optional) |
| `street` | TEXT | Straße und Hausnummer |
| `postal_code` | TEXT | Postleitzahl |
| `city` | TEXT | Ort/Stadt |
| `bundesland` | TEXT | Bundesland (AT/DE) |
| `market` | ENUM | Land ('AT', 'DE') |

### Vorher vs. Nachher

```text
VORHER (aktuell):
- street: "Bahnhofstraße 42"
- bundesland: "Tirol"

NACHHER (erweitert):
- street: "Bahnhofstraße 42"
- postal_code: "6020"
- city: "Innsbruck"
- bundesland: "Tirol"
- market: "AT"
- website: "https://felix-schneider.at"
```

---

## Vollständiges Datenbank-Schema

### 1. `profiles` (Basis-Benutzerprofil)
- id: UUID (Referenz zu auth.users)
- email: TEXT
- full_name: TEXT
- avatar_url: TEXT (optional)
- created_at: TIMESTAMP
- updated_at: TIMESTAMP

### 2. `user_roles` (Rollenverwaltung)
- id: UUID
- user_id: UUID (FK zu profiles)
- role: ENUM ('admin', 'designer', 'customer')
- created_at: TIMESTAMP

### 3. `designer_profiles` (Designer-Daten) - ERWEITERT
```text
Basis-Felder:
- id: UUID
- user_id: UUID (FK zu profiles)
- profession: ENUM (7 Berufe)

Beschreibung:
- tagline: TEXT (kurzer Slogan)
- bio: TEXT (ausführliche Beschreibung)
- years_experience: TEXT

Preisgestaltung:
- budget_level: ENUM ('€', '€€', '€€€')

Adresse (NEU erweitert):
- street: TEXT              → Straße + Hausnummer
- postal_code: TEXT         → PLZ (NEU)
- city: TEXT                → Ort (NEU)
- bundesland: TEXT          → Bundesland
- market: ENUM ('AT', 'DE') → Land

Kontakt (NEU):
- website: TEXT             → Website-URL (NEU)

Status-Flags:
- is_verified: BOOLEAN
- is_award_winner: BOOLEAN
- is_student: BOOLEAN
- is_visible: BOOLEAN
```

### 4. `portfolio_images` (Mit Industrie-Zuordnung)
- id: UUID
- designer_id: UUID (FK zu designer_profiles)
- image_url: TEXT
- title: TEXT (optional)
- description: TEXT (optional)
- industry: ENUM (12 Branchen)
- display_order: INTEGER
- created_at: TIMESTAMP

### 5. `favorites` (Merkliste)
- id: UUID
- user_id: UUID (FK zu profiles)
- designer_id: UUID (FK zu designer_profiles)
- created_at: TIMESTAMP
- UNIQUE(user_id, designer_id)

### 6. `contact_requests` (Kontaktanfragen)
- id: UUID
- designer_id: UUID (FK zu designer_profiles)
- sender_name: TEXT
- sender_email: TEXT
- message: TEXT
- is_read: BOOLEAN (default false)
- created_at: TIMESTAMP

---

## Enum-Typen

### profession_type
```text
'grafikdesign', 'webdesign', 'animation', 'illustration',
'fotografie', 'videografie', '3d_artist'
```

### industry_type
```text
'events', 'finanzen_recht', 'gesundheit', 'handel',
'handwerk', 'immobilien', 'kunst_kultur', 'mode',
'soziales', 'technologie', 'tourismus_gastronomie', 'umwelt'
```

### budget_level_type
```text
'€', '€€', '€€€'
```

### market_type
```text
'AT', 'DE'
```

### user_role_type
```text
'admin', 'designer', 'customer'
```

---

## Datenbank-Beziehungen

```text
auth.users
    │
    ▼
profiles (1:1)
    │
    ├──► user_roles (1:n)
    │
    ├──► designer_profiles (1:1, optional)
    │         │
    │         ├──► portfolio_images (1:n, mit industry)
    │         │
    │         └──► contact_requests (1:n)
    │
    └──► favorites (n:m zu designer_profiles)
```

---

## RLS-Policies (Sicherheit)

| Tabelle | Lesen | Erstellen | Bearbeiten | Löschen |
|---------|-------|-----------|------------|---------|
| profiles | Eigenes | Automatisch | Eigenes | - |
| user_roles | Eigenes | Automatisch | - | - |
| designer_profiles | Alle sichtbaren | Auth User | Eigenes | Eigenes |
| portfolio_images | Alle | Designer | Eigenes | Eigenes |
| favorites | Eigene | Auth User | - | Eigene |
| contact_requests | Empfänger | Jeder | Empfänger | Empfänger |

---

## Automatische Trigger

1. **handle_new_user**: Bei Registrierung automatisch Profil erstellen
2. **handle_updated_at**: Timestamp bei Änderungen aktualisieren

---

## Implementierungsschritte

1. **ENUM-Typen erstellen** - Alle benötigten Enums definieren
2. **Tabellen erstellen** - Alle 6 Tabellen mit korrekten Beziehungen
3. **RLS aktivieren** - Sicherheitsregeln für jede Tabelle
4. **Trigger einrichten** - Automatische Profilerstellung und Timestamps
5. **Indizes anlegen** - Performance-Optimierung für häufige Filter
6. **Auth konfigurieren** - Auto-Confirm für E-Mails aktivieren
7. **Frontend anpassen** - TypeScript-Interface und Komponenten aktualisieren

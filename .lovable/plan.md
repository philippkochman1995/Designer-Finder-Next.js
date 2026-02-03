
# Plan: Automatische Profil-Sichtbarkeit & Vollständigkeits-Anzeige

## Überblick

Die Sichtbarkeit eines Profils wird **automatisch** berechnet: Wenn alle 8 Pflichtfelder ausgefüllt sind, ist das Profil sichtbar - andernfalls nicht. Der User kann dies nicht manuell steuern. Zusätzlich wird eine Fortschrittsanzeige im Dashboard implementiert.

---

## Pflichtfelder für Sichtbarkeit

| Nr | Feld | Prüfung | Tabelle |
|----|------|---------|---------|
| 1 | Portfolio | min. 1 Bild | `portfolio_images` |
| 2 | Profilbild | `avatar_url` vorhanden | `profiles` |
| 3 | Name | `full_name` ausgefüllt | `profiles` |
| 4 | Profession | `profession` gesetzt | `designer_profiles` |
| 5 | Budget | `budget_level` gesetzt | `designer_profiles` |
| 6 | Adresse | `city` ODER `bundesland` ausgefüllt | `designer_profiles` |
| 7 | Über Mich | `bio` ausgefüllt | `designer_profiles` |
| 8 | Tagline | `tagline` ausgefüllt | `designer_profiles` |

---

## Architektur-Entscheidung

Die Sichtbarkeit wird über einen **Datenbank-Trigger** automatisch gesetzt:

```text
┌─────────────────────┐     ┌─────────────────────────┐
│  profiles UPDATE    │────▶│                         │
└─────────────────────┘     │  update_visibility()    │
┌─────────────────────┐     │  Trigger Function       │
│ designer_profiles   │────▶│                         │
│     UPDATE          │     │  Prüft alle 8 Felder    │
└─────────────────────┘     │  Setzt is_visible       │
┌─────────────────────┐     │                         │
│ portfolio_images    │────▶│                         │
│  INSERT/DELETE      │     └─────────────────────────┘
└─────────────────────┘
```

**Vorteile dieser Lösung:**
- Konsistente Datenintegrität
- Keine Race Conditions
- Funktioniert auch bei direkten DB-Änderungen
- Frontend muss sich nicht um is_visible kümmern

---

## Datenbank-Änderungen

### 1. Neue Funktion: check_profile_completeness

```sql
CREATE OR REPLACE FUNCTION check_profile_completeness(designer_profile_id uuid)
RETURNS boolean AS $$
DECLARE
  profile_complete boolean;
  has_portfolio boolean;
  has_avatar boolean;
  has_name boolean;
  dp_record RECORD;
BEGIN
  -- Get designer profile data
  SELECT * INTO dp_record FROM designer_profiles WHERE id = designer_profile_id;
  
  -- Check portfolio images
  SELECT EXISTS (
    SELECT 1 FROM portfolio_images WHERE designer_id = designer_profile_id
  ) INTO has_portfolio;
  
  -- Check profile data (avatar, name)
  SELECT 
    avatar_url IS NOT NULL AND avatar_url != '',
    full_name IS NOT NULL AND full_name != ''
  INTO has_avatar, has_name
  FROM profiles WHERE id = dp_record.user_id;
  
  -- Calculate completeness
  profile_complete := 
    has_portfolio AND
    has_avatar AND
    has_name AND
    dp_record.profession IS NOT NULL AND
    dp_record.budget_level IS NOT NULL AND
    (dp_record.city IS NOT NULL AND dp_record.city != '' OR 
     dp_record.bundesland IS NOT NULL AND dp_record.bundesland != '') AND
    dp_record.bio IS NOT NULL AND dp_record.bio != '' AND
    dp_record.tagline IS NOT NULL AND dp_record.tagline != '';
    
  RETURN profile_complete;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### 2. Trigger-Funktion: update_designer_visibility

```sql
CREATE OR REPLACE FUNCTION update_designer_visibility()
RETURNS TRIGGER AS $$
DECLARE
  dp_id uuid;
  new_visibility boolean;
BEGIN
  -- Determine which designer_profile to update
  IF TG_TABLE_NAME = 'designer_profiles' THEN
    dp_id := NEW.id;
  ELSIF TG_TABLE_NAME = 'profiles' THEN
    SELECT id INTO dp_id FROM designer_profiles WHERE user_id = NEW.id;
  ELSIF TG_TABLE_NAME = 'portfolio_images' THEN
    dp_id := COALESCE(NEW.designer_id, OLD.designer_id);
  END IF;
  
  IF dp_id IS NOT NULL THEN
    new_visibility := check_profile_completeness(dp_id);
    UPDATE designer_profiles SET is_visible = new_visibility WHERE id = dp_id;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### 3. Triggers erstellen

```sql
-- Trigger für designer_profiles
CREATE TRIGGER on_designer_profile_change
  AFTER INSERT OR UPDATE ON designer_profiles
  FOR EACH ROW EXECUTE FUNCTION update_designer_visibility();

-- Trigger für profiles (avatar, name)
CREATE TRIGGER on_profile_change
  AFTER UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_designer_visibility();

-- Trigger für portfolio_images
CREATE TRIGGER on_portfolio_change
  AFTER INSERT OR DELETE ON portfolio_images
  FOR EACH ROW EXECUTE FUNCTION update_designer_visibility();
```

---

## Frontend-Änderungen

### 1. Neuer Hook: useProfileCompleteness

Datei: `src/hooks/useProfileCompleteness.ts`

```typescript
interface CompletenessItem {
  key: string;
  label: string;
  completed: boolean;
  link: string;
}

interface UseProfileCompletenessReturn {
  items: CompletenessItem[];
  completedCount: number;
  totalCount: number;
  percentage: number;
  isComplete: boolean;
  isLoading: boolean;
}
```

Der Hook:
- Nutzt AuthContext für Profil-Daten
- Lädt Portfolio-Count via separater Query
- Berechnet Status aller 8 Felder

### 2. Neue Komponente: ProfileCompleteness

Datei: `src/components/dashboard/ProfileCompleteness.tsx`

Zeigt:
- Fortschrittsbalken mit Prozentanzeige
- Checkliste aller Pflichtfelder
- Klickbare Links zu fehlenden Feldern
- Erfolgsmeldung wenn vollständig

```text
┌─────────────────────────────────────────────────────────────┐
│  🎯 Profil-Vollständigkeit                     ████████░░  │
│                                                     75%    │
├─────────────────────────────────────────────────────────────┤
│  ✓ Portfolio (min. 1 Bild)                                 │
│  ✓ Profilbild                                              │
│  ✓ Name                                                    │
│  ○ Profession                                      → Link  │
│  ✓ Budget                                                  │
│  ○ Adresse                                         → Link  │
│  ✓ Über Mich                                               │
│  ✓ Tagline                                                 │
├─────────────────────────────────────────────────────────────┤
│  ⚠️ Dein Profil wird sichtbar, sobald alle Felder          │
│     ausgefüllt sind.                                       │
└─────────────────────────────────────────────────────────────┘
```

### 3. DashboardLayout anpassen

Die ProfileCompleteness-Komponente wird oben im Dashboard eingebunden (nur wenn Profil unvollständig):

```text
┌──────────────────────────────────────────────────────┐
│  [Sidebar]  │  ProfileCompleteness (wenn <100%)     │
│             │─────────────────────────────────────────
│             │  [Dashboard-Inhalt via Outlet]        │
└──────────────────────────────────────────────────────┘
```

### 4. ProfileEditor anpassen

Änderungen:
- **Entfernen**: Visibility-Toggle (Switch) komplett entfernen
- **Neu**: Statusanzeige ob Profil sichtbar ist (read-only)
- **Reorganisieren**: "Zusätzliche Angaben" Sektion für:
  - Berufserfahrung (years_experience)
  - Student-Checkbox (is_student)
  - Admin-Felder (is_verified, is_award_winner) - nur Anzeige

---

## Dateien

| Datei | Aktion |
|-------|--------|
| `src/hooks/useProfileCompleteness.ts` | Neu erstellen |
| `src/components/dashboard/ProfileCompleteness.tsx` | Neu erstellen |
| `src/components/dashboard/DashboardLayout.tsx` | Komponente einbinden |
| `src/pages/dashboard/ProfileEditor.tsx` | Visibility-Toggle entfernen, Sektion reorganisieren |

---

## Sicherheit

- Die Trigger-Funktionen sind `SECURITY DEFINER` damit sie RLS umgehen können
- `is_visible` kann vom User nicht mehr direkt gesetzt werden (nur durch Trigger)
- RLS-Policy für UPDATE auf `designer_profiles` bleibt bestehen, aber `is_visible` Änderungen werden durch den Trigger überschrieben

---

## Zusammenfassung

1. **Automatische Sichtbarkeit**: Datenbank-Trigger berechnet `is_visible` automatisch bei jeder relevanten Änderung
2. **Fortschrittsanzeige**: Neue Komponente zeigt Usern klar, was noch fehlt
3. **Keine manuelle Kontrolle**: Visibility-Toggle wird entfernt
4. **Zusätzliche Angaben**: Optionale Felder werden in eigene Sektion verschoben

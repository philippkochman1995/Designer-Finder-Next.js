-- Neuen Enum-Typ für Mitgliedschaftsstufen erstellen
CREATE TYPE membership_tier_type AS ENUM ('free', 'plus', 'studio', 'agency');

-- Spalte zur designer_profiles Tabelle hinzufügen
ALTER TABLE designer_profiles 
ADD COLUMN membership_tier membership_tier_type NOT NULL DEFAULT 'free';
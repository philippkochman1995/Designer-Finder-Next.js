
# Plan: Suche auf Namen beschränken + pg_trgm Fuzzy-Suche

## Übersicht

Die Suche wird vereinfacht und gleichzeitig mit Tippfehler-Toleranz verbessert:
1. **Nur Namenssuche**: Sucht ausschließlich in `profiles.full_name`
2. **pg_trgm Extension**: Ermöglicht echte Fuzzy-Suche (z.B. "Mayer" findet auch "Maier")

## Technische Umsetzung

### 1. Datenbank-Migration

```sql
-- pg_trgm Extension aktivieren
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Index für schnelle Trigram-Suche auf Namen
CREATE INDEX idx_profiles_full_name_trgm 
ON profiles USING gin (full_name gin_trgm_ops);

-- Funktion für Fuzzy-Namenssuche
CREATE OR REPLACE FUNCTION search_designers_by_name(search_term text)
RETURNS TABLE (
  designer_id uuid,
  similarity_score real
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    dp.id as designer_id,
    similarity(p.full_name, search_term) as similarity_score
  FROM designer_profiles dp
  JOIN profiles p ON dp.user_id = p.id
  WHERE dp.is_visible = true
    AND (
      p.full_name ILIKE '%' || search_term || '%'
      OR similarity(p.full_name, search_term) > 0.2
    )
  ORDER BY similarity_score DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### 2. Frontend-Hook vereinfachen

Die Suche nutzt nur noch die Datenbankfunktion für Namenssuche:

```typescript
// Vereinfachte Suche: nur über Namen
const { data, error } = await supabase
  .rpc('search_designers_by_name', { search_term: query });
```

## Änderungen

| Datei/Bereich | Änderung |
|---------------|----------|
| Datenbank | pg_trgm Extension + Index + RPC-Funktion |
| `src/hooks/useSearchDesigners.ts` | Vereinfachen auf RPC-Aufruf für Namenssuche |

## Vorteile von pg_trgm

- **Tippfehler-tolerant**: "Müler" findet "Müller"
- **Ähnlichkeitsranking**: Bessere Treffer werden höher sortiert
- **Performant**: GIN-Index für schnelle Suche
- **Einfacher Code**: Eine Datenbankfunktion statt komplexer Frontend-Logik

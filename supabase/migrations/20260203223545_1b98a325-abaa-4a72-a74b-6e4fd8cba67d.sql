-- Enable pg_trgm extension for fuzzy text search
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Create GIN index for fast trigram search on full_name
CREATE INDEX idx_profiles_full_name_trgm 
ON profiles USING gin (full_name gin_trgm_ops);

-- Function for fuzzy name search
CREATE OR REPLACE FUNCTION search_designers_by_name(search_term text)
RETURNS TABLE (
  designer_id uuid,
  similarity_score real
) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
$$;
CREATE OR REPLACE FUNCTION public.search_designers_by_name(search_term text)
 RETURNS TABLE(designer_id uuid, similarity_score real)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $$
DECLARE
  escaped_term text;
BEGIN
  -- Escape ILIKE special characters to prevent pattern injection
  escaped_term := replace(replace(replace(search_term, '\', '\\'), '%', '\%'), '_', '\_');

  RETURN QUERY
  SELECT 
    dp.id as designer_id,
    similarity(p.full_name, search_term) as similarity_score
  FROM designer_profiles dp
  JOIN profiles p ON dp.user_id = p.id
  WHERE dp.is_visible = true
    AND (
      p.full_name ILIKE '%' || escaped_term || '%'
      OR similarity(p.full_name, search_term) > 0.2
    )
  ORDER BY similarity_score DESC;
END;
$$;
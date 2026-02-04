-- Function to extract root domain from a URL
-- Handles: protocol removal, www removal, path removal, subdomain extraction
CREATE OR REPLACE FUNCTION public.extract_root_domain(p_url text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
SET search_path TO 'public'
AS $function$
DECLARE
  cleaned text;
  domain_parts text[];
  num_parts int;
BEGIN
  IF p_url IS NULL OR p_url = '' THEN
    RETURN NULL;
  END IF;
  
  -- Remove protocol (http://, https://)
  cleaned := regexp_replace(p_url, '^https?://', '', 'i');
  
  -- Remove path and query string
  cleaned := split_part(cleaned, '/', 1);
  cleaned := split_part(cleaned, '?', 1);
  cleaned := split_part(cleaned, '#', 1);
  
  -- Convert to lowercase
  cleaned := lower(cleaned);
  
  -- Remove port if present
  cleaned := split_part(cleaned, ':', 1);
  
  -- Split by dots
  domain_parts := string_to_array(cleaned, '.');
  num_parts := array_length(domain_parts, 1);
  
  -- If only one part or empty, return as is
  IF num_parts IS NULL OR num_parts <= 1 THEN
    RETURN cleaned;
  END IF;
  
  -- Return last two parts (root domain)
  -- This handles: www.example.com -> example.com
  --               sub.example.com -> example.com
  --               example.com -> example.com
  RETURN domain_parts[num_parts - 1] || '.' || domain_parts[num_parts];
END;
$function$;

-- Function to check if a website domain is unique
CREATE OR REPLACE FUNCTION public.check_website_domain_unique(
  p_website text,
  p_current_designer_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  input_root_domain text;
  conflict_count int;
BEGIN
  -- If website is empty, it's always valid
  IF p_website IS NULL OR p_website = '' THEN
    RETURN true;
  END IF;
  
  -- Extract root domain from input
  input_root_domain := extract_root_domain(p_website);
  
  -- If we couldn't extract a domain, allow it
  IF input_root_domain IS NULL OR input_root_domain = '' THEN
    RETURN true;
  END IF;
  
  -- Check for conflicts with other designers
  SELECT COUNT(*) INTO conflict_count
  FROM designer_profiles dp
  WHERE dp.id != p_current_designer_id
    AND dp.website IS NOT NULL
    AND dp.website != ''
    AND extract_root_domain(dp.website) = input_root_domain;
  
  -- Return true if no conflicts (unique), false if duplicates exist
  RETURN conflict_count = 0;
END;
$function$;
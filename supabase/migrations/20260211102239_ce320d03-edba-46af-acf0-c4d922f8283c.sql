
-- 1. Add slug column
ALTER TABLE public.designer_profiles ADD COLUMN slug TEXT UNIQUE;

-- 2. Function to generate a unique slug from a user's full_name
CREATE OR REPLACE FUNCTION public.generate_designer_slug(p_user_id UUID)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  raw_name TEXT;
  base_slug TEXT;
  candidate TEXT;
  counter INTEGER := 1;
  dp_id UUID;
BEGIN
  -- Get the designer_profile id for this user
  SELECT id INTO dp_id FROM designer_profiles WHERE user_id = p_user_id;

  -- Get full_name from profiles
  SELECT COALESCE(full_name, '') INTO raw_name FROM profiles WHERE id = p_user_id;

  -- If no name, use 'designer'
  IF raw_name = '' OR raw_name IS NULL THEN
    raw_name := 'designer';
  END IF;

  -- Lowercase
  base_slug := lower(raw_name);

  -- Replace German umlauts
  base_slug := replace(base_slug, 'ä', 'ae');
  base_slug := replace(base_slug, 'ö', 'oe');
  base_slug := replace(base_slug, 'ü', 'ue');
  base_slug := replace(base_slug, 'ß', 'ss');

  -- Remove everything except letters, digits, spaces, hyphens
  base_slug := regexp_replace(base_slug, '[^a-z0-9 -]', '', 'g');

  -- Replace spaces with hyphens
  base_slug := regexp_replace(base_slug, '\s+', '-', 'g');

  -- Collapse multiple hyphens
  base_slug := regexp_replace(base_slug, '-+', '-', 'g');

  -- Trim hyphens from edges
  base_slug := trim(both '-' from base_slug);

  -- Fallback
  IF base_slug = '' THEN
    base_slug := 'designer';
  END IF;

  -- Check uniqueness (excluding own profile)
  candidate := base_slug;
  WHILE EXISTS (
    SELECT 1 FROM designer_profiles
    WHERE slug = candidate AND id IS DISTINCT FROM dp_id
  ) LOOP
    counter := counter + 1;
    candidate := base_slug || '-' || counter;
  END LOOP;

  RETURN candidate;
END;
$$;

-- 3. Trigger function to auto-set slug on designer_profiles insert/update
CREATE OR REPLACE FUNCTION public.trigger_set_designer_slug()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  NEW.slug := generate_designer_slug(NEW.user_id);
  RETURN NEW;
END;
$$;

-- Trigger on designer_profiles INSERT
CREATE TRIGGER trg_designer_slug_on_insert
BEFORE INSERT ON public.designer_profiles
FOR EACH ROW
EXECUTE FUNCTION public.trigger_set_designer_slug();

-- 4. Trigger function to update slug when profile name changes
CREATE OR REPLACE FUNCTION public.trigger_update_slug_on_name_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF OLD.full_name IS DISTINCT FROM NEW.full_name THEN
    UPDATE designer_profiles
    SET slug = generate_designer_slug(NEW.id)
    WHERE user_id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$;

-- Trigger on profiles name change
CREATE TRIGGER trg_update_designer_slug_on_name_change
AFTER UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.trigger_update_slug_on_name_change();

-- 5. Seed existing profiles with slugs
DO $$
DECLARE
  rec RECORD;
BEGIN
  FOR rec IN SELECT id, user_id FROM designer_profiles WHERE slug IS NULL
  LOOP
    UPDATE designer_profiles
    SET slug = generate_designer_slug(rec.user_id)
    WHERE id = rec.id;
  END LOOP;
END;
$$;

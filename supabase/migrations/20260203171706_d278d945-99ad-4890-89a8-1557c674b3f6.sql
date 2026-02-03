-- Make profession nullable in designer_profiles
ALTER TABLE public.designer_profiles 
ALTER COLUMN profession DROP NOT NULL;

-- Update register_as_designer function to work without profession parameter
CREATE OR REPLACE FUNCTION public.register_as_designer()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Add designer role (only if not already exists)
  INSERT INTO user_roles (user_id, role)
  VALUES (auth.uid(), 'designer')
  ON CONFLICT DO NOTHING;
  
  -- Create designer profile without profession (only if not already exists)
  INSERT INTO designer_profiles (user_id, is_visible)
  VALUES (auth.uid(), false)
  ON CONFLICT (user_id) DO NOTHING;
END;
$$;

-- Drop the old function signature with profession parameter
DROP FUNCTION IF EXISTS public.register_as_designer(profession_type);
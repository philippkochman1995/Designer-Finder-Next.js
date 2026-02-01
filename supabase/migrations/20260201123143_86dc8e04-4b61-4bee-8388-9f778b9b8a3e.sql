-- Create a stored procedure for designer registration
-- This uses SECURITY DEFINER to bypass RLS and properly assign the designer role
CREATE OR REPLACE FUNCTION public.register_as_designer(
  _profession profession_type
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Add designer role (only if not already exists)
  INSERT INTO user_roles (user_id, role)
  VALUES (auth.uid(), 'designer')
  ON CONFLICT DO NOTHING;
  
  -- Create designer profile (only if not already exists)
  INSERT INTO designer_profiles (user_id, profession, is_visible)
  VALUES (auth.uid(), _profession, false)
  ON CONFLICT (user_id) DO NOTHING;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.register_as_designer(profession_type) TO authenticated;
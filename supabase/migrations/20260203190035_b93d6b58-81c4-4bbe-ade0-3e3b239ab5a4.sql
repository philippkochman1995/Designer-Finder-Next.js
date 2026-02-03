-- Function to check if a designer profile has all required fields for visibility
CREATE OR REPLACE FUNCTION public.check_profile_completeness(designer_profile_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  profile_complete boolean;
  has_portfolio boolean;
  has_avatar boolean;
  has_name boolean;
  dp_record RECORD;
BEGIN
  -- Get designer profile data
  SELECT * INTO dp_record FROM designer_profiles WHERE id = designer_profile_id;
  
  IF dp_record IS NULL THEN
    RETURN false;
  END IF;
  
  -- Check portfolio images (at least 1)
  SELECT EXISTS (
    SELECT 1 FROM portfolio_images WHERE designer_id = designer_profile_id
  ) INTO has_portfolio;
  
  -- Check profile data (avatar, name)
  SELECT 
    (avatar_url IS NOT NULL AND avatar_url != ''),
    (full_name IS NOT NULL AND full_name != '')
  INTO has_avatar, has_name
  FROM profiles WHERE id = dp_record.user_id;
  
  -- Calculate completeness based on all 8 required fields
  profile_complete := 
    has_portfolio AND
    has_avatar AND
    has_name AND
    dp_record.profession IS NOT NULL AND
    dp_record.budget_level IS NOT NULL AND
    ((dp_record.city IS NOT NULL AND dp_record.city != '') OR 
     (dp_record.bundesland IS NOT NULL AND dp_record.bundesland != '')) AND
    (dp_record.bio IS NOT NULL AND dp_record.bio != '') AND
    (dp_record.tagline IS NOT NULL AND dp_record.tagline != '');
    
  RETURN COALESCE(profile_complete, false);
END;
$$;

-- Trigger function to automatically update is_visible based on profile completeness
CREATE OR REPLACE FUNCTION public.update_designer_visibility()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  dp_id uuid;
  new_visibility boolean;
BEGIN
  -- Determine which designer_profile to update based on the trigger source
  IF TG_TABLE_NAME = 'designer_profiles' THEN
    dp_id := NEW.id;
  ELSIF TG_TABLE_NAME = 'profiles' THEN
    SELECT id INTO dp_id FROM designer_profiles WHERE user_id = NEW.id;
  ELSIF TG_TABLE_NAME = 'portfolio_images' THEN
    dp_id := COALESCE(NEW.designer_id, OLD.designer_id);
  END IF;
  
  -- Only update if we have a valid designer profile ID
  IF dp_id IS NOT NULL THEN
    new_visibility := check_profile_completeness(dp_id);
    
    -- Update the visibility flag
    UPDATE designer_profiles 
    SET is_visible = new_visibility 
    WHERE id = dp_id 
    AND is_visible IS DISTINCT FROM new_visibility;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$;

-- Trigger for designer_profiles changes
CREATE TRIGGER on_designer_profile_change
  AFTER INSERT OR UPDATE ON designer_profiles
  FOR EACH ROW EXECUTE FUNCTION update_designer_visibility();

-- Trigger for profiles changes (avatar, name)
CREATE TRIGGER on_profile_change_visibility
  AFTER UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_designer_visibility();

-- Trigger for portfolio_images changes
CREATE TRIGGER on_portfolio_change_visibility
  AFTER INSERT OR DELETE ON portfolio_images
  FOR EACH ROW EXECUTE FUNCTION update_designer_visibility();
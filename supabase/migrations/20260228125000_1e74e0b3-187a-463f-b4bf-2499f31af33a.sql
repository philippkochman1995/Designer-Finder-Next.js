
-- Add approval_status and admin_notes columns
ALTER TABLE public.designer_profiles
  ADD COLUMN IF NOT EXISTS approval_status text NOT NULL DEFAULT 'draft',
  ADD COLUMN IF NOT EXISTS admin_notes text;

-- Update check_profile_completeness to include approval_status
CREATE OR REPLACE FUNCTION public.check_profile_completeness(designer_profile_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  profile_complete boolean;
  has_portfolio boolean;
  has_avatar boolean;
  has_name boolean;
  dp_record RECORD;
BEGIN
  SELECT * INTO dp_record FROM designer_profiles WHERE id = designer_profile_id;
  
  IF dp_record IS NULL THEN
    RETURN false;
  END IF;
  
  -- Must be approved
  IF dp_record.approval_status != 'approved' THEN
    RETURN false;
  END IF;
  
  SELECT EXISTS (
    SELECT 1 FROM portfolio_images WHERE designer_id = designer_profile_id
  ) INTO has_portfolio;
  
  SELECT 
    (avatar_url IS NOT NULL AND avatar_url != ''),
    (full_name IS NOT NULL AND full_name != '')
  INTO has_avatar, has_name
  FROM profiles WHERE id = dp_record.user_id;
  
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
$function$;

-- Set existing visible profiles to 'approved' so they stay visible
UPDATE public.designer_profiles
SET approval_status = 'approved'
WHERE is_visible = true;

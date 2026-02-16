
-- Add full_name column to designer_profiles
ALTER TABLE public.designer_profiles
ADD COLUMN full_name text;

-- Populate existing rows from profiles table
UPDATE public.designer_profiles dp
SET full_name = p.full_name
FROM public.profiles p
WHERE dp.user_id = p.id;

-- Create trigger to keep full_name in sync: when profiles.full_name changes, update designer_profiles
CREATE OR REPLACE FUNCTION public.sync_designer_full_name()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.designer_profiles
  SET full_name = NEW.full_name
  WHERE user_id = NEW.id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER sync_profile_name_to_designer
AFTER UPDATE OF full_name ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.sync_designer_full_name();

-- Also sync the other direction: when designer_profiles.full_name is edited, update profiles
CREATE OR REPLACE FUNCTION public.sync_profile_full_name()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.full_name IS DISTINCT FROM OLD.full_name THEN
    UPDATE public.profiles
    SET full_name = NEW.full_name
    WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER sync_designer_name_to_profile
AFTER UPDATE OF full_name ON public.designer_profiles
FOR EACH ROW
EXECUTE FUNCTION public.sync_profile_full_name();

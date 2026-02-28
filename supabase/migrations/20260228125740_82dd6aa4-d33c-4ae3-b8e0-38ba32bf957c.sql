
-- Cleanup function that deletes all user data when an auth user is deleted
CREATE OR REPLACE FUNCTION public.handle_user_deletion()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  designer_id_val uuid;
BEGIN
  -- Get designer profile id
  SELECT id INTO designer_id_val FROM designer_profiles WHERE user_id = OLD.id;

  -- Delete designer-related data if designer profile exists
  IF designer_id_val IS NOT NULL THEN
    DELETE FROM contact_requests WHERE designer_id = designer_id_val;
    DELETE FROM portfolio_images WHERE designer_id = designer_id_val;
    DELETE FROM verification_requests WHERE designer_id = designer_id_val;
    DELETE FROM subscriptions WHERE designer_id = designer_id_val;
    DELETE FROM profile_analytics WHERE designer_id = designer_id_val;
    DELETE FROM profile_analytics_daily WHERE designer_id = designer_id_val;
    DELETE FROM designer_profiles WHERE id = designer_id_val;
  END IF;

  -- Delete user-level data
  DELETE FROM favorites WHERE user_id = OLD.id;
  DELETE FROM user_roles WHERE user_id = OLD.id;
  DELETE FROM profiles WHERE id = OLD.id;

  RETURN OLD;
END;
$$;

-- Trigger on auth.users deletion
CREATE TRIGGER on_auth_user_deleted
  BEFORE DELETE ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_user_deletion();

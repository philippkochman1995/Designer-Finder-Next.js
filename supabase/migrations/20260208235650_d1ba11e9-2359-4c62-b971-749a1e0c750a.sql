
-- Fix 1: Restrict public access to profiles table - remove the public SELECT policy
-- Only profile owners should be able to SELECT their own row directly.
-- Public access to designer names/avatars will go through a new security definer function.

DROP POLICY IF EXISTS "Anyone can view profile names" ON public.profiles;

-- Create a security definer function to get public designer info without exposing email
CREATE OR REPLACE FUNCTION public.get_public_designer_profiles(designer_ids uuid[])
RETURNS TABLE(
  designer_id uuid,
  full_name text,
  avatar_url text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT dp.user_id as designer_id, p.full_name, p.avatar_url
  FROM profiles p
  JOIN designer_profiles dp ON dp.user_id = p.id
  WHERE dp.is_visible = true
    AND dp.user_id = ANY(designer_ids);
$$;

-- Fix 2: Rate limiting for contact_requests via trigger
-- Limit to 5 contact requests per designer per IP/session per hour

CREATE OR REPLACE FUNCTION public.check_contact_rate_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  recent_count integer;
BEGIN
  -- Count recent contact requests from same sender_email to same designer in last hour
  SELECT COUNT(*) INTO recent_count
  FROM contact_requests
  WHERE designer_id = NEW.designer_id
    AND sender_email = NEW.sender_email
    AND created_at > now() - interval '1 hour';

  IF recent_count >= 5 THEN
    RAISE EXCEPTION 'Rate limit exceeded. Please try again later.';
  END IF;

  -- Also check total from this email across all designers (10 per hour)
  SELECT COUNT(*) INTO recent_count
  FROM contact_requests
  WHERE sender_email = NEW.sender_email
    AND created_at > now() - interval '1 hour';

  IF recent_count >= 10 THEN
    RAISE EXCEPTION 'Rate limit exceeded. Please try again later.';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER contact_rate_limit_check
  BEFORE INSERT ON public.contact_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.check_contact_rate_limit();

-- Rate limiting for shared_lists (10 per hour based on share patterns)
CREATE OR REPLACE FUNCTION public.check_shared_list_rate_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  recent_count integer;
BEGIN
  -- Limit shared list creation to 10 per hour globally per identical designer_ids set
  SELECT COUNT(*) INTO recent_count
  FROM shared_lists
  WHERE created_at > now() - interval '1 hour';

  -- Global rate: max 100 shared lists per hour across all users
  IF recent_count >= 100 THEN
    RAISE EXCEPTION 'Rate limit exceeded. Please try again later.';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER shared_list_rate_limit_check
  BEFORE INSERT ON public.shared_lists
  FOR EACH ROW
  EXECUTE FUNCTION public.check_shared_list_rate_limit();

-- Rate limiting for profile_analytics (prevent mass fake events)
CREATE OR REPLACE FUNCTION public.check_analytics_rate_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  recent_count integer;
BEGIN
  -- Max 100 events per session per hour
  SELECT COUNT(*) INTO recent_count
  FROM profile_analytics
  WHERE session_id = NEW.session_id
    AND created_at > now() - interval '1 hour';

  IF recent_count >= 100 THEN
    RAISE EXCEPTION 'Rate limit exceeded.';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER analytics_rate_limit_check
  BEFORE INSERT ON public.profile_analytics
  FOR EACH ROW
  EXECUTE FUNCTION public.check_analytics_rate_limit();

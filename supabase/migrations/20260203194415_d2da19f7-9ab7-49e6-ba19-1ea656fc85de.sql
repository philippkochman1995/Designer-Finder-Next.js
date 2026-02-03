-- Add years_experience_value field for experience verifications
ALTER TABLE public.verification_requests
ADD COLUMN years_experience_value text;

-- Update the trigger to also copy years_experience_value
CREATE OR REPLACE FUNCTION public.handle_verification_approval()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- Only act when status changes to 'approved'
  IF NEW.status = 'approved' AND (OLD.status IS NULL OR OLD.status != 'approved') THEN
    CASE NEW.type
      WHEN 'experience' THEN
        UPDATE designer_profiles 
        SET 
          experience_verified = true,
          years_experience = COALESCE(NEW.years_experience_value, years_experience)
        WHERE id = NEW.designer_id;
      WHEN 'student' THEN
        UPDATE designer_profiles 
        SET is_student = true 
        WHERE id = NEW.designer_id;
      WHEN 'award_winner' THEN
        UPDATE designer_profiles 
        SET is_award_winner = true 
        WHERE id = NEW.designer_id;
    END CASE;
    
    NEW.reviewed_at = now();
  END IF;
  
  -- Reset flags if rejected
  IF NEW.status = 'rejected' AND (OLD.status IS NULL OR OLD.status != 'rejected') THEN
    CASE NEW.type
      WHEN 'experience' THEN
        UPDATE designer_profiles 
        SET experience_verified = false 
        WHERE id = NEW.designer_id;
      WHEN 'student' THEN
        UPDATE designer_profiles 
        SET is_student = false 
        WHERE id = NEW.designer_id;
      WHEN 'award_winner' THEN
        UPDATE designer_profiles 
        SET is_award_winner = false 
        WHERE id = NEW.designer_id;
    END CASE;
    
    NEW.reviewed_at = now();
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Enable pg_cron and pg_net extensions for scheduled cleanup
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;
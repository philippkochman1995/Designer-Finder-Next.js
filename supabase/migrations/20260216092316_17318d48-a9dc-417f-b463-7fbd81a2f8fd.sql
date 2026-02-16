
-- Add approved_at column to verification_requests for tracking expiry
ALTER TABLE public.verification_requests 
ADD COLUMN IF NOT EXISTS approved_at timestamptz;

-- Backfill approved_at from reviewed_at for existing approved requests
UPDATE public.verification_requests 
SET approved_at = reviewed_at 
WHERE status = 'approved' AND approved_at IS NULL AND reviewed_at IS NOT NULL;

-- Update the handle_verification_approval function to set approved_at
CREATE OR REPLACE FUNCTION public.handle_verification_approval()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- Only act when status changes to 'approved'
  IF NEW.status = 'approved' AND (OLD.status IS NULL OR OLD.status != 'approved') THEN
    NEW.approved_at = now();
    NEW.reviewed_at = now();
    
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
  END IF;
  
  -- Reset flags if rejected
  IF NEW.status = 'rejected' AND (OLD.status IS NULL OR OLD.status != 'rejected') THEN
    NEW.reviewed_at = now();
    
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
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Create function to expire student verifications older than 1 year
CREATE OR REPLACE FUNCTION public.expire_student_verifications()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  expired_count integer;
BEGIN
  -- Find approved student verifications older than 1 year and reset them
  WITH expired AS (
    UPDATE verification_requests
    SET status = 'rejected',
        admin_notes = 'Automatisch abgelaufen nach 1 Jahr. Bitte lade ein neues Dokument hoch.',
        reviewed_at = now()
    WHERE type = 'student'
      AND status = 'approved'
      AND approved_at IS NOT NULL
      AND approved_at < now() - interval '1 year'
    RETURNING designer_id
  )
  UPDATE designer_profiles
  SET is_student = false
  WHERE id IN (SELECT designer_id FROM expired);
  
  GET DIAGNOSTICS expired_count = ROW_COUNT;
  
  RETURN jsonb_build_object(
    'expired_count', expired_count,
    'ran_at', now()
  );
END;
$function$;

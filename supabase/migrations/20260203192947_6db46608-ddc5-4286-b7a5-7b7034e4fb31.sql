-- Create enums for verification system
CREATE TYPE public.verification_type AS ENUM ('experience', 'student', 'award_winner');
CREATE TYPE public.verification_status AS ENUM ('pending', 'approved', 'rejected');

-- Add experience_verified column to designer_profiles
ALTER TABLE public.designer_profiles 
ADD COLUMN IF NOT EXISTS experience_verified boolean NOT NULL DEFAULT false;

-- Create verification_requests table
CREATE TABLE public.verification_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  designer_id uuid NOT NULL REFERENCES public.designer_profiles(id) ON DELETE CASCADE,
  type public.verification_type NOT NULL,
  document_url text NOT NULL,
  status public.verification_status NOT NULL DEFAULT 'pending',
  submitted_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  admin_notes text,
  UNIQUE(designer_id, type)
);

-- Enable RLS on verification_requests
ALTER TABLE public.verification_requests ENABLE ROW LEVEL SECURITY;

-- RLS Policies for verification_requests
-- Designers can view their own requests
CREATE POLICY "Designers can view own verification requests"
ON public.verification_requests
FOR SELECT
USING (owns_designer_profile(auth.uid(), designer_id));

-- Designers can create requests for their own profile
CREATE POLICY "Designers can create verification requests"
ON public.verification_requests
FOR INSERT
WITH CHECK (owns_designer_profile(auth.uid(), designer_id));

-- Designers can update their own pending requests (to resubmit)
CREATE POLICY "Designers can update own pending requests"
ON public.verification_requests
FOR UPDATE
USING (owns_designer_profile(auth.uid(), designer_id) AND status = 'pending');

-- Designers can delete their own pending requests
CREATE POLICY "Designers can delete own pending requests"
ON public.verification_requests
FOR DELETE
USING (owns_designer_profile(auth.uid(), designer_id) AND status = 'pending');

-- Create storage bucket for verification documents (private)
INSERT INTO storage.buckets (id, name, public)
VALUES ('verification-documents', 'verification-documents', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for verification-documents bucket
-- Designers can upload to their own folder
CREATE POLICY "Designers can upload verification documents"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'verification-documents' 
  AND auth.role() = 'authenticated'
  AND (storage.foldername(name))[1] = (
    SELECT dp.id::text 
    FROM designer_profiles dp 
    WHERE dp.user_id = auth.uid()
  )
);

-- Designers can view their own documents
CREATE POLICY "Designers can view own verification documents"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'verification-documents'
  AND (storage.foldername(name))[1] = (
    SELECT dp.id::text 
    FROM designer_profiles dp 
    WHERE dp.user_id = auth.uid()
  )
);

-- Designers can delete their own documents
CREATE POLICY "Designers can delete own verification documents"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'verification-documents'
  AND (storage.foldername(name))[1] = (
    SELECT dp.id::text 
    FROM designer_profiles dp 
    WHERE dp.user_id = auth.uid()
  )
);

-- Trigger function to update designer profile when verification is approved
CREATE OR REPLACE FUNCTION public.handle_verification_approval()
RETURNS TRIGGER AS $$
BEGIN
  -- Only act when status changes to 'approved'
  IF NEW.status = 'approved' AND (OLD.status IS NULL OR OLD.status != 'approved') THEN
    CASE NEW.type
      WHEN 'experience' THEN
        UPDATE designer_profiles 
        SET experience_verified = true 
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
  
  -- Reset flags if rejected (optional - for re-verification)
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
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for verification approval
CREATE TRIGGER on_verification_status_change
  BEFORE UPDATE ON public.verification_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_verification_approval();
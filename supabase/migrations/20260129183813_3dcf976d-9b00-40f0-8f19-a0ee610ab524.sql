-- Create public storage bucket for portfolio images
INSERT INTO storage.buckets (id, name, public)
VALUES ('portfolio-images', 'portfolio-images', true);

-- Policy: Anyone can view portfolio images (public bucket)
CREATE POLICY "Anyone can view portfolio images"
ON storage.objects
FOR SELECT
USING (bucket_id = 'portfolio-images');

-- Policy: Designers can upload to their own folder
CREATE POLICY "Designers can upload own portfolio images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'portfolio-images' 
  AND public.owns_designer_profile(auth.uid(), (storage.foldername(name))[1]::uuid)
);

-- Policy: Designers can update their own images
CREATE POLICY "Designers can update own portfolio images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'portfolio-images' 
  AND public.owns_designer_profile(auth.uid(), (storage.foldername(name))[1]::uuid)
);

-- Policy: Designers can delete their own images
CREATE POLICY "Designers can delete own portfolio images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'portfolio-images' 
  AND public.owns_designer_profile(auth.uid(), (storage.foldername(name))[1]::uuid)
);